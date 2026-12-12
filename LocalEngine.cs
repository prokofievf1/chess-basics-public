using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.Core;

internal sealed class LocalEngine : IDisposable
{
    public sealed class Line
    {
        public string kind { get; set; }
        public int score { get; set; }
        public string[] moves { get; set; }
    }

    private static readonly Regex Fen = new Regex(@"\A[prnbqkPRNBQK1-8/]{15,71} [wb] (-|K?Q?k?q?) (-|[a-h][36]) [0-9]{1,6} [0-9]{1,6}\z");
    private static readonly Regex Move = new Regex(@"^[a-h][1-8][a-h][1-8][qrbn]?$");
    private static readonly Regex Info = new Regex(@"\bscore (cp|mate) (-?\d+)\b.*?\bpv (.+)$");
    private readonly SemaphoreSlim queue = new SemaphoreSlim(1);
    private readonly CancellationTokenSource shutdown = new CancellationTokenSource();
    private readonly object sessionLock = new object();
    private readonly JavaScriptSerializer json = new JavaScriptSerializer();
    private readonly string executable = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "engine", "stockfish.exe");
    private Process session;
    private volatile bool closed;

    public void Attach(CoreWebView2 view)
    {
        view.WebMessageReceived += async delegate(object sender, CoreWebView2WebMessageReceivedEventArgs eventArgs)
        {
            if (closed || eventArgs.Source != "https://chessbasics.invalid/index.html") return;
            var message = eventArgs.WebMessageAsJson;
            // Host commands use JSON strings. Only objects belong to the engine.
            if (String.IsNullOrEmpty(message) || message.Length > 512 || message[0] != '{') return;
            Dictionary<string, object> input;
            try { input = json.DeserializeObject(message) as Dictionary<string, object>; }
            catch (ArgumentException) { return; }
            catch (InvalidOperationException) { return; }
            object idValue, fenValue;
            if (input == null || !input.TryGetValue("id", out idValue) || !(idValue is int)) return;
            var id = (int)idValue;
            if (id <= 0) return;
            var fen = input.TryGetValue("fen", out fenValue) ? fenValue as string : null;
            if (fen == null || !Fen.IsMatch(fen))
            {
                PostResponse(view, json.Serialize(new { id, error = true }));
                return;
            }
            string response;
            try { await queue.WaitAsync(shutdown.Token); }
            catch (OperationCanceledException) { return; }
            try
            {
                var result = await Task.Run(() => Evaluate(fen), shutdown.Token);
                response = json.Serialize(new { id, best = result });
            }
            catch (Exception)
            {
                response = json.Serialize(new { id, error = true });
            }
            finally { queue.Release(); }
            PostResponse(view, response);
        };
    }

    private void PostResponse(CoreWebView2 view, string response)
    {
        if (closed) return;
        try { view.PostWebMessageAsJson(response); }
        catch (InvalidOperationException) { }
        catch (COMException) { }
    }

    private Line Evaluate(string fen)
    {
        Process engine;
        bool starting;
        lock (sessionLock)
        {
            if (closed) throw new ObjectDisposedException("LocalEngine");
            engine = session;
            starting = engine == null || engine.HasExited;
            if (starting)
            {
                if (engine != null) engine.Dispose();
                var start = new ProcessStartInfo(executable) {
                    UseShellExecute = false, CreateNoWindow = true,
                    RedirectStandardInput = true, RedirectStandardOutput = true,
                    WorkingDirectory = Path.GetDirectoryName(executable)
                };
                session = null;
                session = engine = Process.Start(start);
            }
        }
        using (var timeout = new CancellationTokenSource(10000))
        using (timeout.Token.Register(() => Stop(engine)))
        {
            try
            {
                if (closed) throw new ObjectDisposedException("LocalEngine");
                if (starting)
                {
                    engine.StandardInput.WriteLine("uci");
                    ReadUntil(engine, "uciok");
                    engine.StandardInput.WriteLine("setoption name Hash value 16");
                }
                engine.StandardInput.WriteLine("ucinewgame");
                engine.StandardInput.WriteLine("isready");
                ReadUntil(engine, "readyok");
                var result = Search(engine, fen);
                timeout.CancelAfter(Timeout.Infinite);
                timeout.Token.ThrowIfCancellationRequested();
                return result;
            }
            catch
            {
                ReleaseSession();
                throw;
            }
        }
    }

    public void Dispose()
    {
        lock (sessionLock)
        {
            if (closed) return;
            closed = true;
            if (session != null) Stop(session);
        }
        shutdown.Cancel();
        ReleaseSessionWhenIdle();
    }

    private async void ReleaseSessionWhenIdle()
    {
        // The outstanding search still owns the redirected process streams.
        await queue.WaitAsync().ConfigureAwait(false);
        try { ReleaseSession(); }
        finally { queue.Release(); }
    }

    private void ReleaseSession()
    {
        lock (sessionLock)
        {
            var engine = session;
            session = null;
            if (engine == null) return;
            Stop(engine);
            engine.Dispose();
        }
    }

    private static void ReadUntil(Process engine, string marker)
    {
        string text;
        while ((text = engine.StandardOutput.ReadLine()) != null)
            if (text == marker) return;
        throw new IOException("Stockfish exited before " + marker);
    }

    private static Line Search(Process engine, string fen)
    {
        engine.StandardInput.WriteLine("position fen " + fen);
        engine.StandardInput.WriteLine("go nodes 90000 movetime 1300");
        string text;
        var exact = new Dictionary<string, Line>();
        var bounds = new Dictionary<string, Line>();
        while ((text = engine.StandardOutput.ReadLine()) != null)
        {
            if (text.StartsWith("bestmove ", StringComparison.Ordinal))
            {
                var best = text.Split(' ')[1];
                Line result;
                if (exact.TryGetValue(best, out result) || bounds.TryGetValue(best, out result)) return result;
                break;
            }
            var match = Info.Match(text);
            if (match.Success)
            {
                var line = new Line { kind = match.Groups[1].Value, score = Int32.Parse(match.Groups[2].Value),
                    moves = match.Groups[3].Value.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries) };
                if (line.moves.Length == 0 || !Move.IsMatch(line.moves[0])) continue;
                var scores = text.Contains(" lowerbound ") || text.Contains(" upperbound ") ? bounds : exact;
                scores[line.moves[0]] = line;
            }
        }
        throw new IOException("Missing Stockfish evaluation for its chosen move.");
    }

    private static void Stop(Process engine)
    {
        try { if (!engine.HasExited) engine.Kill(); }
        catch (InvalidOperationException) { }
        catch (System.ComponentModel.Win32Exception) { }
    }
}
