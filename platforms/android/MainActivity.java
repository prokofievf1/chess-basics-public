package org.chessbasics.offline;

import android.app.Activity;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.concurrent.*;

public final class MainActivity extends Activity {
    private static final String BASE = "http://127.0.0.1:39735/";
    private final ExecutorService requests = Executors.newFixedThreadPool(6);
    private final Set<Socket> clients = ConcurrentHashMap.newKeySet();
    private ServerSocket listener;
    private WebView web;
    private boolean fullscreen = true;
    private boolean handlingBack;
    private int densityDpi;
    private ValueCallback<Uri[]> fileResult;

    @Override protected void onActivityResult(int code, int result, Intent intent) {
        super.onActivityResult(code, result, intent);
        if (code != 71 || fileResult == null) return;
        java.util.LinkedHashSet<Uri> files = new java.util.LinkedHashSet<>();
        if (result == RESULT_OK && intent != null) {
            android.content.ClipData clip = intent.getClipData();
            if (clip != null) {
                for (int i = 0; i < clip.getItemCount(); i++) {
                    Uri uri = clip.getItemAt(i).getUri();
                    if (uri != null && "content".equals(uri.getScheme())) files.add(uri);
                }
            }
            Uri uri = intent.getData();
            if (uri != null && "content".equals(uri.getScheme())) files.add(uri);
        }
        ValueCallback<Uri[]> callback = fileResult;
        fileResult = null;
        callback.onReceiveValue(files.isEmpty() ? null : files.toArray(new Uri[0]));
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) fullscreen = state.getBoolean("fullscreen", true);
        try {
            listener = new ServerSocket();
            listener.setReuseAddress(true);
            listener.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), 39735));
            new Thread(this::accept, "chess-assets").start();
        } catch (IOException error) {
            try { if (listener != null) listener.close(); } catch (IOException ignored) { }
            TextView message = new TextView(this);
            message.setText("Chess Basics could not start its offline service.");
            setContentView(message);
            return;
        }
        densityDpi = getResources().getConfiguration().densityDpi;
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        String defaultAgent = web.getSettings().getUserAgentString();
        java.util.regex.Matcher version = java.util.regex.Pattern.compile("Chrome/([0-9]+)").matcher(defaultAgent);
        String webVersion = version.find() ? version.group(1) : "83";
        web.getSettings().setUserAgentString("ChessBasics/1.28.1 (+https://github.com/prokofievf1/chess-basics-public) AndroidWebView/" + webVersion);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setSupportMultipleWindows(false);
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result, FileChooserParams params) {
                if (view.getUrl() == null || !view.getUrl().startsWith(BASE)) return false;
                if (fileResult != null) fileResult.onReceiveValue(null);
                fileResult = result;
                Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(pick, 71); }
                catch (android.content.ActivityNotFoundException e) { fileResult = null; result.onReceiveValue(null); }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public android.webkit.WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (!"GET".equals(request.getMethod()) || !url.startsWith(BASE + "pub/player/")) return null;
                String path = url.substring(BASE.length());
                if (!path.matches("pub/player/[a-z0-9_-]{2,40}/games/(archives|[0-9]{4}/(0[1-9]|1[0-2]))")) return null;
                HttpURLConnection conn = null;
                int status = 502;
                byte[] result = new byte[0];
                try {
                    conn = (HttpURLConnection)new URL("https://api.chess.com/" + path).openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(30000);
                    conn.setRequestProperty("User-Agent","ChessBasics/1.28.1 (+https://github.com/prokofievf1/chess-basics-public)");
                    conn.setRequestProperty("Accept","application/json");
                    status = conn.getResponseCode();
                    if (status == 200 && conn.getContentType() != null && conn.getContentType().contains("json")) {
                        try (InputStream input = conn.getInputStream(); ByteArrayOutputStream data = new ByteArrayOutputStream()) {
                            byte[] buf = new byte[16384];
                            int n;
                            while ((n = input.read(buf)) != -1) {
                                if (data.size() + n > 32000000) throw new IOException("Archive too large");
                                data.write(buf,0,n);
                            }
                            result = data.toByteArray();
                        }
                    } else if (status < 400 || status > 599) status = 502;
                } catch (IOException unavailable) { status = 502; }
                finally { if (conn != null) conn.disconnect(); }
                return new android.webkit.WebResourceResponse("application/json","UTF-8",status,
                    status == 200 ? "OK" : "Archive unavailable",java.util.Collections.singletonMap("Cache-Control","no-store"),new ByteArrayInputStream(result));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (request.isForMainFrame() && request.hasGesture() && view.getUrl() != null
                        && view.getUrl().startsWith(BASE) && "https".equals(url.getScheme())
                        && "lichess.org".equals(url.getEncodedAuthority()) && "/oauth".equals(url.getEncodedPath())
                        && "chess-basics-public".equals(url.getQueryParameter("client_id"))
                        && "https://prokofievf1.github.io/chess-basics-public/return.html".equals(url.getQueryParameter("redirect_uri"))
                        && ("puzzle:read puzzle:write".equals(url.getQueryParameter("scope"))
                            || "".equals(url.getQueryParameter("scope")))) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, url).addCategory(Intent.CATEGORY_BROWSABLE)); }
                    catch (android.content.ActivityNotFoundException ignored) { /* Link remains selectable. */ }
                    return true;
                }
                return !url.toString().startsWith(BASE);
            }
        });
        setContentView(web);
        applyFullscreen();
        web.loadUrl(BASE + "index.html");
    }

    @Override public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        if (densityDpi == config.densityDpi) return;
        densityDpi = config.densityDpi;
        // A display-size change can leave WebView using its previous CSS viewport
        // when the physical window is unchanged. Request a real resize without
        // reloading the document or losing the learner's current decision.
        if (web == null) return;
        web.post(() -> {
            if (web == null || web.getWidth() < 2) return;
            ViewGroup.LayoutParams params = web.getLayoutParams();
            params.width = web.getWidth() - 1;
            web.setLayoutParams(params);
            WebView current = web;
            current.postOnAnimation(() -> current.postOnAnimation(() -> {
                if (web == null) return;
                ViewGroup.LayoutParams normal = web.getLayoutParams();
                normal.width = ViewGroup.LayoutParams.MATCH_PARENT;
                web.setLayoutParams(normal);
            }));
        });
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putBoolean("fullscreen", fullscreen);
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused && fullscreen) applyFullscreen();
    }

    @Override public boolean dispatchKeyEvent(KeyEvent event) {
        int key = event.getKeyCode();
        if (key == KeyEvent.KEYCODE_F11 || (key == KeyEvent.KEYCODE_ESCAPE && fullscreen)) {
            if (event.getAction() == KeyEvent.ACTION_DOWN && event.getRepeatCount() == 0) {
                fullscreen = key == KeyEvent.KEYCODE_F11 && !fullscreen;
                applyFullscreen();
            }
            return true;
        }
        return super.dispatchKeyEvent(event);
    }

    private void applyFullscreen() {
        getWindow().getDecorView().setSystemUiVisibility(fullscreen
            ? View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
              | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            : View.SYSTEM_UI_FLAG_VISIBLE);
    }

    private void accept() {
        while (!listener.isClosed()) {
            try {
                Socket socket = listener.accept();
                clients.add(socket);
                try { requests.submit(() -> serve(socket)); }
                catch (RejectedExecutionException closed) {
                    clients.remove(socket);
                    socket.close();
                }
            } catch (IOException closed) { return; }
        }
    }

    private void serve(Socket socket) {
        try (Socket client = socket) {
            client.setSoTimeout(3500);
            BufferedReader reader = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.US_ASCII));
            String request = reader.readLine();
            if (request == null || request.length() > 2048) return;
            for (int i = 0; i < 80; i++) {
                String line = reader.readLine();
                if (line == null || line.isEmpty()) break;
                if (i == 79) return;
            }
            String[] parts = request.split(" ");
            if (parts.length != 3 || !parts[0].equals("GET")) return;
            String path = parts[1].split("\\?", 2)[0];
            if (path.equals("/")) path = "/index.html";
            if (!path.matches("/[A-Za-z0-9._/-]+") || path.contains("..")) return;
            OutputStream output = client.getOutputStream();
            InputStream asset;
            try { asset = getAssets().open("ui" + path); }
            catch (IOException missing) {
                output.write("HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 0\r\n\r\n".getBytes(StandardCharsets.US_ASCII));
                return;
            }
            try (InputStream input = asset) {
                String header = "HTTP/1.1 200 OK\r\nConnection: close\r\nContent-Type: " + mime(path)
                    + "\r\nContent-Security-Policy: default-src 'self'; connect-src 'self' https://ahxfkekhuihrjsmoeuve.supabase.co https://lichess.org https://explorer.lichess.ovh https://api.chess.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
                    + "script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; object-src 'none'; frame-src 'none'; base-uri 'none'\r\n\r\n";
                output.write(header.getBytes(StandardCharsets.US_ASCII));
                byte[] buffer = new byte[16384];
                int count;
                while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
            }
        } catch (IOException ignored) { }
        finally { clients.remove(socket); }
    }

    private static String mime(String path) {
        if (path.endsWith(".js")) return "application/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".html")) return "text/html; charset=utf-8";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".jpg")) return "image/jpeg";
        if (path.endsWith(".mp3")) return "audio/mpeg";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.endsWith(".wasm")) return "application/wasm";
        return "application/octet-stream";
    }

    @Override public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        if (handlingBack) return;
        handlingBack = true;
        web.evaluateJavascript("(() => {"
            + "const dialogs = document.querySelectorAll('dialog[open]');"
            + "const dialog = dialogs[dialogs.length - 1];"
            + "if (dialog) { if (dialog.dispatchEvent(new Event('cancel', {cancelable: true}))) dialog.close(); return true; }"
            + "if (window.dismissStudyLayer?.(true)) return true;"
            + "if (typeof mode !== 'undefined' && mode === 'lichess-training') { showHub(); return true; }"
            + "if (typeof mode !== 'undefined' && mode === 'analysis' && analysis?.returnMode === 'lichess-training') { mode='lichess-training'; render(); return true; }"
            + "if (typeof mode !== 'undefined' && mode === 'match-review') { GameReview.back(); return true; }"
            + "if (typeof mode !== 'undefined' && mode === 'hub') return false;"
            + "if (typeof mode !== 'undefined' && mode !== 'menu') { menu(); return true; }"
            + "return false;"
            + "})()", handled -> {
                handlingBack = false;
                if (!isDestroyed() && !"true".equals(handled)) finish();
            });
    }

    @Override protected void onDestroy() {
        try { if (listener != null) listener.close(); } catch (IOException ignored) { }
        requests.shutdownNow();
        for (Socket client : clients) {
            try { client.close(); } catch (IOException ignored) { }
        }
        clients.clear();
        if (web != null) {
            if (web.getParent() instanceof ViewGroup) ((ViewGroup) web.getParent()).removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
