using System;
using System.Drawing;
using System.IO;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal sealed class ChessBasics : Form
{
    private const string LocalHost = "chessbasics.invalid";
    private const string Home = "https://chessbasics.invalid/index.html";
    private readonly WebView2 browser = new WebView2();
    private readonly string smoke;
    private readonly string profile;
    private bool fullscreen;
    private Rectangle windowedBounds;
    private Size windowedMinimum;
    private FormWindowState windowedState;

    private ChessBasics(string smoke)
    {
        this.smoke = smoke;
        Text = "西洋棋入门";
        Icon = System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.White;
        StartPosition = FormStartPosition.CenterScreen;
        var area = Screen.PrimaryScreen.WorkingArea;
        MinimumSize = new Size(Math.Min(720, area.Width), Math.Min(580, area.Height));
        Size = new Size(Math.Min(1300, area.Width), Math.Min(960, area.Height));
        profile = smoke == null
            ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "ChessBasics", "Profile")
            : Path.GetFullPath(smoke) + ".profile";
        browser.Dock = DockStyle.Fill;
        Controls.Add(browser);
        if (smoke != null) { ShowInTaskbar = false; Opacity = 0; }
        Shown += async delegate
        {
            try
            {
                if (smoke == null) SetFullscreen(true);
                await Open();
            }
            catch (Exception e)
            {
                if (Disposing || IsDisposed) return;
                if (smoke != null) File.WriteAllText(smoke, "ERROR: " + e);
                else MessageBox.Show("启动失败：" + e.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Error);
                Close();
            }
        };
    }

    private void SetFullscreen(bool enabled)
    {
        if (fullscreen == enabled) return;
        if (enabled)
        {
            var display = Screen.FromControl(this);
            windowedBounds = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            windowedState = WindowState == FormWindowState.Maximized ? FormWindowState.Maximized : FormWindowState.Normal;
            windowedMinimum = MinimumSize;
            WindowState = FormWindowState.Normal;
            MinimumSize = Size.Empty;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = display.Bounds;
        }
        else
        {
            FormBorderStyle = FormBorderStyle.Sizable;
            MinimumSize = windowedMinimum;
            Bounds = windowedBounds;
            WindowState = windowedState;
        }
        fullscreen = enabled;
    }

    protected override bool ProcessCmdKey(ref Message msg, Keys keyData)
    {
        if (keyData == Keys.F11)
        {
            // The previous-key-state bit is set on native auto-repeat messages.
            if ((msg.LParam.ToInt64() & 0x40000000L) == 0)
                SetFullscreen(!fullscreen);
            return true;
        }
        if (keyData == Keys.Escape && fullscreen && !browser.ContainsFocus)
        {
            SetFullscreen(false);
            return true;
        }
        return base.ProcessCmdKey(ref msg, keyData);
    }

    private async Task Open()
    {
        var env = await CoreWebView2Environment.CreateAsync(null, profile,
            new CoreWebView2EnvironmentOptions("--disable-background-networking --disable-component-update"));
        if (Disposing || IsDisposed) return;
        await browser.EnsureCoreWebView2Async(env);
        if (Disposing || IsDisposed) return;
        var view = browser.CoreWebView2;
        view.Settings.AreBrowserAcceleratorKeysEnabled = false;
        view.Settings.UserAgent += " ChessBasics/1.28.0 (+https://github.com/prokofievf1/chess-basics-public)";
        view.WebMessageReceived += delegate(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            if (e.Source != Home) return;
            switch (e.WebMessageAsJson)
            {
                case "\"toggleFullscreen\"": SetFullscreen(!fullscreen); break;
                case "\"exitFullscreen\"": SetFullscreen(false); break;
            }
        };
        await view.AddScriptToExecuteOnDocumentCreatedAsync(@"window.addEventListener('keydown', function(e) {
            if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (e.key === 'F11') {
                e.preventDefault();
                chrome.webview.postMessage('toggleFullscreen');
            } else if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
                chrome.webview.postMessage('exitFullscreen');
            }
        });");
        using (var settings = Microsoft.Win32.Registry.CurrentUser.OpenSubKey(@"Software\ChessBasics"))
        {
            var launchLanguage = settings == null ? "" : settings.GetValue("FirstLaunchLanguage", "").ToString();
            int languageIndex;
            if (Int32.TryParse(launchLanguage, out languageIndex) && languageIndex >= 0 && languageIndex <= 8)
                await view.AddScriptToExecuteOnDocumentCreatedAsync("window.__installLanguage=" + languageIndex + ";");
        }
        if (File.Exists(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "engine", "stockfish.exe")))
        {
            var localEngine = new LocalEngine();
            localEngine.Attach(view);
            FormClosed += delegate { localEngine.Dispose(); };
        }
        else await view.AddScriptToExecuteOnDocumentCreatedAsync("window.__portableEngine=true;");
        view.SetVirtualHostNameToFolderMapping(LocalHost, Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "ui"),
            CoreWebView2HostResourceAccessKind.Deny);
        view.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
        view.WebResourceRequested += delegate(object sender, CoreWebView2WebResourceRequestedEventArgs e)
        {
            Uri url;
            if (!Uri.TryCreate(e.Request.Uri, UriKind.Absolute, out url) || (url.Host != LocalHost && !(url.Scheme == "https" && url.IsDefaultPort && url.Host == "ahxfkekhuihrjsmoeuve.supabase.co" && Array.IndexOf(new[] {"GET","POST","PATCH","OPTIONS","PUT"}, e.Request.Method) >= 0) && !(url.Scheme == "https" && url.IsDefaultPort && e.Request.Method == "GET" && (url.Host == "lichess.org" || url.Host == "explorer.lichess.ovh" || url.Host == "api.chess.com"))))
                e.Response = env.CreateWebResourceResponse(new MemoryStream(), 403, "Offline", "");
        };
        view.NavigationStarting += delegate(object sender, CoreWebView2NavigationStartingEventArgs e)
        {
            Uri url;
            e.Cancel = !Uri.TryCreate(e.Uri, UriKind.Absolute, out url) || url.Scheme != "https"
                || url.Host != LocalHost || url.AbsolutePath != "/index.html";
        };
        view.NewWindowRequested += delegate(object sender, CoreWebView2NewWindowRequestedEventArgs e)
        {
            e.Handled = true;
        };
        if (smoke != null)
        {
            await view.AddScriptToExecuteOnDocumentCreatedAsync(@"window.__offlineSmoke=true; window.__installLanguage=0;
                window.__smokeErrors=[];
                addEventListener('error',e=>{if(e.message)__smokeErrors.push(e.message);});
                addEventListener('unhandledrejection',e=>__smokeErrors.push(String(e.reason)));");
            view.NavigationCompleted += async delegate(object sender, CoreWebView2NavigationCompletedEventArgs e)
            {
                try
                {
                    if (!e.IsSuccess) throw new Exception(e.WebErrorStatus.ToString());
                    await CheckCourse(view);
                }
                catch (Exception error) { File.WriteAllText(smoke, "ERROR: " + error); }
                Close();
            };
        }
        view.Navigate(Home);
    }

    private async Task CheckCourse(CoreWebView2 view)
    {
        for (var i = 0; i < 50; i++)
        {
            if (await view.ExecuteScriptAsync("window.__courseReady===true") == "true") break;
            await Task.Delay(100);
        }
        await Require(view, "window.__courseReady===true", "Course initialization");
        SetFullscreen(true);
        if (Bounds != Screen.FromControl(this).Bounds)
            throw new Exception("Fullscreen does not fill the display");
        await view.ExecuteScriptAsync(@"(()=>{
            const event=new KeyboardEvent('keydown',{key:'Escape',cancelable:true});
            event.preventDefault();
            window.dispatchEvent(event);
        })()");
        await Task.Delay(150);
        if (!fullscreen) throw new Exception("Handled Escape left fullscreen");
        await view.ExecuteScriptAsync("window.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'}))");
        await Task.Delay(150);
        if (fullscreen || FormBorderStyle != FormBorderStyle.Sizable)
            throw new Exception("Escape did not restore the window");
        await view.ExecuteScriptAsync("window.dispatchEvent(new KeyboardEvent('keydown', {key:'F11'}))");
        await Task.Delay(150);
        if (!fullscreen)
            throw new Exception("F11 did not enter fullscreen");
        SetFullscreen(false);
        var repeat = Message.Create(Handle, 0x100, (IntPtr)Keys.F11, (IntPtr)0x40000000);
        if (!ProcessCmdKey(ref repeat, Keys.F11) || fullscreen)
            throw new Exception("Holding F11 should not toggle fullscreen again");
        WindowState = FormWindowState.Maximized;
        SetFullscreen(true);
        SetFullscreen(false);
        if (WindowState != FormWindowState.Maximized)
            throw new Exception("Leaving fullscreen should restore the maximized window");
        WindowState = FormWindowState.Normal;
        if (File.Exists(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "engine", "stockfish.exe")))
        {
            await view.ExecuteScriptAsync("chrome.webview.postMessage({id: {}, fen: []})");
            await Task.Delay(150);
            await view.ExecuteScriptAsync(@"window.__nativeAfterFullscreen=null;
                engineSearch('8/8/8/8/4k3/8/8/R3K2R w KQ - 0 1').then(
                    result=>{__nativeAfterFullscreen=!!result.best;},
                    ()=>{__nativeAfterFullscreen=false;});");
            for (var i = 0; i < 320; i++)
            {
                if (await view.ExecuteScriptAsync("__nativeAfterFullscreen!==null") == "true") break;
                await Task.Delay(100);
            }
            await Require(view, "__nativeAfterFullscreen===true",
                "Native engine accepts valid analysis after fullscreen commands and malformed input");
        }
        await view.ExecuteScriptAsync("localStorage.removeItem(storage); saved.best={}; saved.attempts={}; menu(0)");
        await Require(view, "$('sound').getAttribute('aria-pressed')==='false'", "A clean installation starts muted");
        await Require(view, @"[...new Set(Array.from(document.querySelectorAll('[data-topic]')).map(row=>themeFor(row.dataset.topic)))].slice(0,7)
            .join(',')==='rook,bishop,queen,king,knight,pawn,setup'
            && Object.values(exerciseBank).every(q=>q.length===20)", "First lesson order");
        await CaptureScreenshot(view, ".map.png");
        await Require(view, @"(()=>{menu(1);return new Set([...document.querySelectorAll('[data-topic]')].map(row=>themeFor(row.dataset.topic))).size===7
            && !document.querySelector('.course-contents img');})()", "Second lesson directory");
        await Require(view, @"(()=>{menu(0);topic('setup');
            if(!ground.state.viewOnly || board.board().flat().some(Boolean)) return false;
            window.__placed=[];
            const put=Chess.prototype.put;
            Chess.prototype.put=function(piece,square){__placed.push(piece.color+piece.type+square);return put.call(this,piece,square);};
            window.__setupDone=false;
            replay().then(()=>{Chess.prototype.put=put;__setupDone=true;});
            return true;
        })()", "Empty read-only setup board");
        await Task.Delay(750);
        await Require(view, @"(()=>{
            const expected='wra1 wrh1 wnb1 wng1 wbc1 wbf1 wqd1 wke1 wpa2 wpb2 wpc2 wpd2 wpe2 wpf2 wpg2 wph2';
            return __setupDone && __placed.join(' ')===expected && board.fen().startsWith('8/8/8/8/8/8/PPPPPPPP/RNBQKBNR ')
                && $('feedback').textContent.includes('对称');
        })()", "White-only setup playback");
        await CaptureScreenshot(view, ".setup.png");
        await Require(view, @"(()=>{start();answer(item.answer);return solved && scores[0]===10;})()", "Setup practice");
        await Require(view, @"(()=>{menu(0);topic('setup');return solved && scores[0]===10 && number===0;})()", "Resumed score");
        await Require(view, @"(()=>{
            menu(pageFor('checkmate1'));
            if(!Array.from(document.querySelectorAll('.course-topic')).some(n=>n.textContent==='将杀 1') ||
               !Array.from(document.querySelectorAll('.course-topic')).some(n=>n.textContent==='逼和 1')) return false;
            menu(1);
            const options=[...document.querySelectorAll('.lesson-select option')];
            const sizes=pages.map(ids=>ids.reduce((sum,id)=>sum+questions[id].length,0));
            return document.querySelector('.lesson-heading h1').textContent==='第 2 课 · 特殊规则与吃子'
                && options.length===7 && pages.length===69 && Courses.list(1).length===40 && Courses.list(2).length===18 && Courses.list(4).length===4 && options.every((option,index)=>option.textContent.startsWith('第 '+(index+1)+' 课 · '))
                && pageFor('ladderMate')===5 && sizes[5]===89
                && sizes.slice(0,28).every((size,index)=>index===5||(size>=155&&size<=245))
                && sizes.slice(28,47).every((size,index)=>size===Object.values(patternBank)[index].length-2) && sizes.slice(47).every((size,index)=>size===66*positionBook.books[index].keys.length);
        })()", "Course labels");
        await CaptureScreenshot(view, ".second.png");
        await Require(view, @"(()=>{
            saved.scoreVersion=1;
            saved.best={setup:88};
            delete saved.attempts.setup;
            upgradeScores();
            if(saved.legacyBest.setup!==88||!resume('setup')||number!==10||carried!==88)return false;
            for(let question=10;question<20;question++){
                answer(item.answer);
                if(!solved)return false;
                next();
            }
            return mode==='result' && saved.best.setup===188 &&
                document.querySelector('.score-total').textContent==='188 / 200';
        })()", "Legacy progress and twenty-question scoring");
        await Require(view, @"(()=>{
            menu(pageFor('squareLoose'));
            if(document.querySelectorAll('[data-topic]').length<10)return false;
            const identification=pages[page][0];
            topic(identification);start();answer(item.answer);
            if(!solved)return false;
            if(!(pageFor('freeCapture')<pageFor('fork')&&pageFor('countAttack')<pageFor('fork')))return false;
            menu(pageFor('fork'));
            if(document.querySelectorAll('[data-topic]').length<10)return false;
            const group=pages[pageFor('fork')].find(group=>questions[group][0].line.length>1);
            topic(group);start();
            const first=board.fen(), expected=item.line[0];
            move(expected.slice(0,2),expected.slice(2,4),expected[4]);
            if(puzzlePly!==2||board.fen()===first||solved)return false;
            const checkpoint=board.fen();
            menu(pageFor('ladderMate'));
            if([...new Set(pages[page].map(themeFor))].join(',')!=='ladderMate,queenMate,rookMate,kingPawn,bishopsMate')return false;
            topic(group);
            return page===pageFor('fork')&&board.fen()===checkpoint&&puzzlePly===2;
        })()", "Themed directory, automatic opponent response and resume");
        await Require(view, @"(()=>{
            topic('mateOne');start();
            const nonmate=board.moves({verbose:true}).find(m=>!m.san.endsWith('#'));
            if(!nonmate)return false;
            window.__wrongDestination=nonmate.to;
            window.__wrongUci=nonmate.from+nonmate.to;
            window.__puzzleEngineRequests=sequence;
            ground.state.movable.events.after(nonmate.from,nonmate.to,{premove:false,captured:null});
            return !$('analyze').hidden&&!$('retry-move').hidden&&!solved;
        })()", "Incorrect move offers explicit retry");
        await Task.Delay(350);
        await Require(view, @"wrongMove===__wrongUci && !wrongPreview && $('feedback').classList.contains('fail')
            && board.fen()===item.fen && ground.state.movable.color!==undefined && sequence===__puzzleEngineRequests",
            "A genuine mistake flashes briefly, then enables retry as in Lichess");
        await Require(view, @"(()=>{
            openAnalysis();
            return mode==='analysis'&&!analysis.loading&&analysis.lines.length===2
                && analysis.lines[0].moves[0]===analysis.wrong
                && analysis.lines[1].label==='sourceLine'&&sequence===__puzzleEngineRequests;
        })()", "Wrong move and prepared solution open immediately without engine calls");
        await CaptureScreenshot(view, ".analysis.png");
        await Require(view, @"(()=>{
            const position=getPosition(analysis.fen,analysis.lines[0].moves);
            const reply=position.moves({verbose:true})[0];
            ground.state.movable.events.after(reply.from,reply.to);
            return analysis.ply===2&&analysis.lines[analysis.selected].label==='exploreLine';
        })()", "Free analysis move branches from the puzzle");
        await Require(view, @"(()=>{
            mode='play';render();
            retryMove();
            const mate=board.moves({verbose:true}).find(m=>m.san.endsWith('#'));
            move(mate.from,mate.to,mate.promotion);
            return solved&&scores[0]===6;
        })()", "Corrected puzzle scores six");
        await Require(view, @"(()=>{
            const theme=Object.keys(puzzleReplies).find(id=>Object.values(puzzleReplies[id]).some(set=>set[0]));
            const index=Object.keys(puzzleReplies[theme]).find(index=>puzzleReplies[theme][index][0]);
            const example=puzzleBank[theme][index];
            const group=pages.flat().find(id=>themeFor(id)===theme&&questions[id].includes(example));
            const [alternative,line]=Object.entries(offlineReplies.get(example)[0])[0];
            topic(group);start();number=questions[group].indexOf(example);prepare();saveAttempt();render();
            const requests=sequence;
            move(alternative.slice(0,2),alternative.slice(2,4),alternative[4]);
            return sequence===requests&&!wrongMove&&(line.length===1?solved:puzzlePly===2);
        })()", "A prepared alternative is accepted immediately without an engine request");
        await Require(view, @"(()=>{
            const counted=pages[pageFor('countAttack')].find(id=>themeFor(id)==='countAttack');
            topic(counted);start();answer(item.count);
            if(!solved||scores[0]!==10)return false;
            topic('ladderMate');start();
            if(board.fen()!=='8/8/8/8/4k3/8/8/R3K2R w KQ - 0 1')return false;
            window.__practiceDone=false;
            playPuzzleMove('a1a3').then(()=>{__practiceDone=true;});
            return true;
        })()", "Count attacks and reproduce two-rook practice position");
        for(var i=0;i<100;i++)
        {
            if(await view.ExecuteScriptAsync("__practiceDone&&!busy")=="true") break;
            await Task.Delay(150);
        }
        await Require(view, @"__practiceDone&&!busy&&puzzlePly===2&&board.turn()==='w'&&board.get('a3')?.type==='r'
            &&!board.get('e4')", "Two-rook practice engine plays a legal reply from the screenshot position");
        await view.ExecuteScriptAsync(@"window.__rolloutDone=false;
            (async()=>{
                for(let turn=0;turn<24&&!solved;turn++){
                    const evaluation=await engineSearch(board.fen());
                    if(!evaluation.best)break;
                    const before=board.fen();
                    await playPuzzleMove(evaluation.best.moves[0]);
                    if(board.fen()===before)break;
                    while(busy)await new Promise(resolve=>setTimeout(resolve,35));
                }
                __rolloutDone=true;
            })();");
        for(var i=0;i<180;i++)
        {
            if(await view.ExecuteScriptAsync("__rolloutDone")=="true") break;
            await Task.Delay(150);
        }
        await Require(view, @"__rolloutDone && solved && board.isCheckmate()", "Screenshot game plays through to checkmate");
        await view.ExecuteScriptAsync(@"window.__comparison=null;
            (async()=>{
                const fen='r1bqk2r/ppp2p1p/2n3pQ/2bpP3/8/2PPnN2/PP4PP/R1B1KB1R w KQkq - 0 1';
                const position=new Chess(fen);
                const failures=[];
                for(const move of position.moves({verbose:true})){
                    const uci=move.from+move.to+(move.promotion??'');
                    const result=await engineSearch(fen,uci);
                    if(!result.best||result.played?.moves[0]!==uci||result.error)failures.push(uci);
                }
                const group=pages[pageFor('counting')].find(id=>questions[id].some(row=>row.fen===fen));
                if(!group){__comparison=['missing screenshot group'];return;}
                topic(group);start();
                number=questions[group].findIndex(row=>row.fen===fen);prepare();saveAttempt();render();
                const requests=sequence;
                await playPuzzleMove('h6e3');
                if(solved||wrongMove!=='h6e3'||$('analyze').hidden||busy)failures.push('wrong move did not open analysis');
                retryMove();
                saved.attempts[group].wrongMove='c1e3[object Object]';
                saved.attempts[group].assisted=true;
                if(!resume(group)||wrongMove||assisted)failures.push('incorrect penalty not repaired');
                ground.state.movable.events.after('c1','e3',{premove:false,captured:{role:'knight',color:'black'}});
                if(wrongMove||puzzlePly!==2)failures.push('real chessground capture event was rejected');
                await new Promise(resolve=>setTimeout(resolve,300));
                ground.state.movable.events.after('h6','e3',{premove:false,captured:{role:'bishop',color:'black'}});
                if(!solved||scores[number]!==10||sequence!==requests)failures.push('could not finish the published solution offline');
                for(const id of ['queenMate','rookMate','bishopsMate','kingPawn']){
                    topic(id);start();
                    await showEngineHint();
                    const best=(await engineSearch(board.fen())).best;
                    if(!best||busy){failures.push(id+' hint');continue;}
                    await playPuzzleMove(best.moves[0]);
                    if(!solved&&(puzzlePly!==2||board.turn()!==item.fen.split(' ')[1]))failures.push(id+' reply');
                }
                __comparison=failures;
            })().catch(error=>{__comparison=[String(error)];});");
        for(var i=0;i<270;i++)
        {
            if(await view.ExecuteScriptAsync("__comparison!==null")=="true") break;
            await Task.Delay(150);
        }
        await Require(view, @"Array.isArray(__comparison)&&__comparison.length===0", "All legal moves in the exchange screenshot evaluate");
        await view.ExecuteScriptAsync(@"(()=>{
            const fen='r1bqk2r/ppp2p1p/2n3pQ/2bpP3/8/2PPnN2/PP4PP/R1B1KB1R w KQkq - 0 1';
            const group=pages[pageFor('counting')].find(id=>questions[id].some(row=>row.fen===fen));
            topic(group);start();
            number=questions[group].findIndex(row=>row.fen===fen);prepare();saveAttempt();render();
            window.__exchangeIndex=number;
        })()");
        await ClickSquare(view, "c1");
        await ClickSquare(view, "e3");
        await Task.Delay(350);
        await Require(view, "puzzlePly===2&&!wrongMove&&$('feedback').classList.contains('good')",
            "White bishop capture succeeds through actual WebView board clicks");
        await Require(view, @"(()=>{
            const token=document.querySelector('.puzzle__moves .move-san');
            return token.textContent==='Bxe3' && getComputedStyle(token).textTransform==='none'
                && getComputedStyle(token).fontFamily.includes('Consolas')
                && getComputedStyle(document.querySelector('coords.files')).textTransform==='none';
        })()", "Standard notation preserves lowercase capture and file letters");
        await Task.Delay(1800);
        await Require(view, @"(()=>{
            const requests=sequence;
            if($('puzzle-help').hidden)return false;
            $('hint').click();
            const marks=ground.state.drawable.autoShapes;
            if($('hint').getAttribute('aria-pressed')!=='true'||ground.state.selected!==undefined
                ||marks.length!==1||marks[0].orig!=='h6'||marks[0].dest)return false;
            $('hint').click();
            if(mode!=='studyStep'||!ground.state.viewOnly||ground.state.pieces.get('e3')?.role!=='queen')return false;
            document.querySelector('.study-next').click();
            if(mode!=='play'||puzzlePly!==2||!assisted||ground.state.pieces.get('e3')?.role!=='bishop')return false;
            $('show-solution').click();
            if(mode!=='solution'||solutionPly!==3||!document.querySelector('.puzzle__feedback.after')
                ||!ground.state.viewOnly||ground.state.pieces.get('e3')?.role!=='queen'
                ||sequence!==requests)return false;
            const controls=document.querySelectorAll('.puzzle__solution-nav button');
            controls[1].click();
            if(solutionPly!==2||ground.state.pieces.get('e3')?.role!=='bishop')return false;
            controls[2].click();
            document.querySelector('.study-result-tools .continue').click();
            return mode==='play'&&number===__exchangeIndex+1&&scores[__exchangeIndex]===0;
        })()", "Hint, one-move demonstration, unaided retry and full solution navigation");
        await Require(view, @"(()=>{
            menu(pageFor('overload'));
            const sets=pages[page].filter(id=>themeFor(id)==='overload');
            if(sets.length!==3||sets.some(id=>questions[id].length!==12))return false;
            const added=sets[2];
            topic(added);start();
            const uci=item.line[0];
            move(uci.slice(0,2),uci.slice(2,4),uci[4]);
            return !wrongMove&&(solved||puzzlePly===2);
        })()", "Supplemental overload problems are accessible and playable");
        await Require(view, @"(()=>{
            const previous={...saved};
            const replaceSaved=next=>{
                for(const key of Object.keys(saved)) delete saved[key];
                Object.assign(saved,next);
            };
            const oldId='overload~~1';
            const old=oldQuestions[oldId][1];
            replaceSaved({best:{'overload~extra~1':72},attempts:{
                [oldId]:{...initialCheckpoint(old),number:1,scores:[10],revised:true}
            },location:{key:oldId,screen:'play',page:pageFor('overload')}});
            try{
                migrateGroups();
                const migrated=saved.attempts[saved.location.key];
                return migrated?.questionFen===old.fen&&migrated.scores[0]===10
                    &&saved.groupArchive.some(entry=>entry.total===72);
            }finally{
                replaceSaved(previous);
                remember();
            }
        })()", "Old individual grades, active position and completed total survive regrouping");
        await Require(view, @"(()=>{
            const group=pages[pageFor('developKnight')].find(id=>themeFor(id)==='developKnight'
                && questions[id].some(row=>row.fen.split(' ')[1]==='b'));
            topic(group);start();
            number=questions[group].findIndex(row=>row.fen.split(' ')[1]==='b');prepare();saveAttempt();render();
            if(ground.state.orientation!=='black'||!$('task-prompt').textContent.includes('中心'))return false;
            const position=new Chess();
            position.move('e4');
            const result=developmentOptions(position,'developKnight');
            const edge=result.options.find(entry=>entry.move.from==='g8'&&entry.move.to==='h6');
            if(!edge||edge.capturedBy||edge.score>=result.best)return false;
            for(const id of pages[pageFor('developKnight')].filter(id=>themeFor(id)==='developKnight')){
                const index=questions[id].findIndex(row=>{
                    const ranked=developmentOptions(new Chess(row.fen),row.goal);
                    return ranked.options.some(candidate=>!candidate.capturedBy&&candidate.score<ranked.best);
                });
                if(index<0)continue;
                topic(id);start();number=index;prepare();saveAttempt();render();
                const ranked=developmentOptions(board,item.goal);
                const candidate=ranked.options.find(option=>!option.capturedBy&&option.score<ranked.best).move;
                move(candidate.from,candidate.to);
                return solved&&scores[number]===6&&$('feedback').textContent.includes('6 分');
            }
            return false;
        })()", "Black orientation and distinct central and flank development grades");
        await Require(view, @"(()=>{topic('setup');start();answer(item.answer);return solved&&number===0;})()", "Solved question stays visible by default");
        await Task.Delay(1900);
        await Require(view, @"(()=>{if(number!==0||!solved)return false;$('review-question').click();return mode==='record'&&reviewEntry.score===10;})()", "Review the solved puzzle without restarting");
        await Require(view, @"(()=>{mode=reviewFrom;render();next();answer(item.answer==='a1'?'h8':'a1');answer(item.answer);$('review-library').click();if(reviewFilter!=='all'||$('review-library').getAttribute('aria-label')!==app.querySelector('h1').textContent||!$('review-library').textContent.trim())return false;reviewFilter='wrong';render();return mode==='library'&&reviewEntries().some(entry=>entry.id==='setup'&&entry.index===1&&entry.mistakes.length===1);})()", "Solve history opens on all results and keeps corrected mistakes");
        await Require(view, @"(()=>{mode=libraryFrom;render();next();saved.autoAdvance=true;answer(item.answer);return solved;})()", "Opt into automatic advance");
        await Task.Delay(2000);
        await Require(view, @"mode==='play'&&number===3&&!solved&&saved.attempts.setup.scores[2]===10", "Enabled automatic advance saves score and opens the next question");
        await Require(view, @"(()=>{
            number=questions.setup.length-1;
            scores=Array(number).fill(10);
            prepare();render();answer(item.answer);
            return solved;
        })()", "Final question is solved");
        await Task.Delay(2000);
        await Require(view, @"mode==='result'&&document.querySelector('.score-total').textContent==='200 / 200'", "Last answer advances to results");
        await Require(view, @"(()=>{
            Endgames.open();
            if(app.querySelectorAll('.course-volume').length!==3)return false;
            app.querySelectorAll('.course-volume')[2].click();
            if(app.querySelectorAll('.eg-row').length!==13 || EndgameData.filter(q=>q.group==='BN').length!==17)return false;
            Endgames.open();app.querySelector('.course-volume').click();
            app.querySelector('.eg-row').click();

            const list=[...app.querySelectorAll('.eg-list .eg-row')];
            const row=list.find(r=>r.dataset.line==='3d8fcb843d5c');
            if(!row)return false;
            row.querySelector('button').click();
            if(!app.querySelector('.eg-theory'))return false;
                      for(let i=0;i<2;i++)app.querySelector('.eg-advance').click();
            return saved.endgames.session.id==='3d8fcb843d5c'&&!app.querySelector('.eg-theory');
        })()", "Endgame theory catalog");
        await Task.Delay(350);
        await ClickSquare(view,"e6");
        await ClickSquare(view,"e7");
        await Task.Delay(450);
        await Require(view, @"(()=>{
            if(saved.endgames.session.ply!==2)return false;
            Endgames.open();
            app.querySelector('.course-volume').click();
            app.querySelector('.eg-bar button').click();
            return saved.endgames.session.ply===2&&!!app.querySelector('.eg-panel');
        })()", "Endgame move and resume");
        await Require(view, @"(()=>{
            window.__pgnTest=false;
            const worker=new Worker('opening-import-worker.js');
            worker.onmessage=({data})=>{
                if(!data.result&&!data.error)return;
                worker.terminate();
                const c=data.result?.book?.chapters?.[0];
                window.__pgnTest=!!c&&c.line.join(' ')==='d4 d5 c4'&&c.notes[2]==='centre'&&c.variations.length===1;
            };
            worker.postMessage({text:'1.d4 d5 {centre} (1... Nf6) 2.c4 *',settings:{side:'w',field:'Auto',include:true}});
            return true;
        })()", "Start PGN worker");
        for(int i=0;i<80 && await view.ExecuteScriptAsync("window.__pgnTest")!="true";i++)
            await Task.Delay(150);
        await Require(view, "window.__pgnTest", "PGN worker variations and annotations");
        await Require(view, @"(()=>{
            language=2;saved.autoAdvance=false;showHub();
            return !!app.querySelector('.hub-opening')
        })()", "Opening library on the training home");
        await WaitForStudy(view,"!!app.querySelector('.ac-home-import')","Opening import shortcut");
        await view.ExecuteScriptAsync("app.querySelector('.ac-home-import').click()");
        await WaitForStudy(view,"!!app.querySelector('.ac-import textarea')","Opening paste field");
        await Require(view, @"(()=>{
            const field=app.querySelector('.ac-import textarea');
            field.value='1.d4 d5 {central reply} (1... Nf6) 2.c4 e6 3.Nc3 *';
            field.dispatchEvent(new Event('input'));
            const save=[...app.querySelectorAll('.ac-import button')].find(x=>x.textContent==='Import course');
            if(!save)return false;save.click();return true
        })()", "Submit annotated opening course");
        await WaitForStudy(view,"!!app.querySelector('.ac-import-result')","Stored annotated opening");
        await view.ExecuteScriptAsync("showHub()");
        await WaitForStudy(view,"!!app.querySelector('.hub-opening .eg-learn:enabled')","Learn on the home screen");
        await view.ExecuteScriptAsync("app.querySelector('.hub-opening .eg-learn').click()");
        await WaitForStudy(view,"!!app.querySelector('.ac-recall')","Guided first move");
        await view.ExecuteScriptAsync("app.querySelector('.ac-recall').click()");
        await Task.Delay(350);
        await ClickSquare(view,"d2");
        await ClickSquare(view,"d4");
        await WaitForStudy(view,"!!app.querySelector('.ac-demo-own')?.textContent.includes('c4')","Opening reply after d4");
        await Require(view,"app.querySelector('.ac-panel').innerText.includes('central reply')","Annotation at the reply");
        await view.ExecuteScriptAsync("showHub()");
        await WaitForStudy(view,"!!app.querySelector('.hub-opening .eg-learn:enabled')","Resume shortcut");
        await view.ExecuteScriptAsync("app.querySelector('.hub-opening .eg-learn').click()");
        await WaitForStudy(view,"!!app.querySelector('.ac-demo-own')?.textContent.includes('c4')","Return to second decision");
        await CaptureScreenshot(view, ".opening.png");
        File.WriteAllText(smoke, "PASS: opening import, annotated reply and home resume, endgame move and resume, puzzle regression, saved progress, and automatic advance through the results screen");
    }

    private static async Task WaitForStudy(CoreWebView2 view,string script,string operation)
    {
        for(int i=0;i<80;i++){
            if(await view.ExecuteScriptAsync(script)=="true")return;
            await Task.Delay(150);
        }
        await Require(view,script,operation);
    }

    private static async Task Require(CoreWebView2 view,string script,string operation)
    {
        if (await view.ExecuteScriptAsync(script) != "true")
            throw new Exception(operation + ": " + await view.ExecuteScriptAsync("({errors:window.__smokeErrors, comparison:window.__comparison})"));
    }

    private static async Task ClickSquare(CoreWebView2 view, string square)
    {
        var json = new System.Web.Script.Serialization.JavaScriptSerializer();
        var point = json.Deserialize<double[]>(await view.ExecuteScriptAsync(@"(()=>{
            const r=document.querySelector('cg-board').getBoundingClientRect();
            return [r.left+(" + (square[0]-'a') + @"+.5)*r.width/8,
                r.top+(" + ('8'-square[1]) + @"+.5)*r.height/8];
        })()"));
        foreach (var type in new[] {"mousePressed", "mouseReleased"})
            await view.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent", json.Serialize(
                new {type, x=point[0], y=point[1], button="left", clickCount=1}));
    }

    private async Task CaptureScreenshot(CoreWebView2 view,string suffix)
    {
        using (var file = File.Create(smoke + suffix))
            await view.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, file);
    }

    [STAThread]
    private static void Main(string[] args)
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new ChessBasics(args.Length == 2 && args[0] == "--smoke" ? args[1] : null));
    }
}
