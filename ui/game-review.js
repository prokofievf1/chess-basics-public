'use strict';
const GameReview=(()=>{
 const reviewLabels={
   "Incomplete. Retry":["Nedokončeno. Zkuste to znovu","Kesken. Yritä uudelleen","Не завершено. Повторите попытку","Nie ukończono. Spróbuj ponownie","Unvollständig. Erneut versuchen","未完了です。もう一度お試しください"],
   "Or enter the player name and import a PGN":["Nebo zadejte jméno hráče a importujte PGN","Tai syötä pelaajan nimi ja tuo PGN","Или введите имя игрока и импортируйте PGN","Możesz też wpisać nazwę gracza i zaimportować PGN","Oder Spielernamen eingeben und PGN importieren","プレイヤー名を入力して PGN を読み込むこともできます"],
   "Please wait before retrying":["Chvíli počkejte a zkuste to znovu","Odota hetki ja yritä uudelleen","Немного подождите и повторите попытку","Poczekaj chwilę i spróbuj ponownie","Kurz warten und erneut versuchen","少し待ってから再試行してください"],
   "games scanned":["analyzovaných partií","analysoitua peliä","партий проверено","przeanalizowanych partii","Partien geprüft","局を解析"],
   "blunders":["hrubých chyb","vakavaa virhettä","грубых ошибок","poważnych błędów","grobe Fehler","件の悪手"],
   "skipped":["přeskočeno","ohitettua","пропущено","pominiętych","übersprungen","局をスキップ"],
   "Engine interrupted":["Analýza přerušena","Analyysi keskeytyi","Анализ прерван","Analiza przerwana","Analyse unterbrochen","解析が中断されました"],
   "No games with player names":["Nenalezeny partie se jmény hráčů","Pelaajien nimiä ei löytynyt peleistä","Нет партий с именами игроков","Brak partii z nazwami graczy","Keine Partien mit Spielernamen","プレイヤー名のある対局が見つかりません"],
   "Loading games…":["Načítání partií…","Ladataan pelejä…","Загрузка партий…","Wczytywanie partii…","Partien werden geladen…","対局を読み込み中…"],
   "Paused":["Pozastaveno","Keskeytetty","Приостановлено","Wstrzymano","Pausiert","一時停止中"],
   "Available history checked":["Dostupná historie zkontrolována","Saatavilla olevat pelit tarkistettu","Доступные партии проверены","Sprawdzono dostępne partie","Verfügbare Partien geprüft","取得できた対局の確認が完了しました"],
   "Scanning":["Kontrola","Tarkistetaan","Проверка","Sprawdzanie","Prüfung läuft","確認中"],
   "mistakes":["chyb","virhettä","ошибок","błędów","Fehler","件のミス"],
   "Review":["Opakovat","Kertaa","Повторить","Powtórz","Wiederholen","復習"],
   "Check username":["Zkontrolujte uživatelské jméno","Tarkista käyttäjänimi","Проверьте имя пользователя","Sprawdź nazwę użytkownika","Benutzernamen prüfen","ユーザー名を確認してください"],
   "One-time code":["Jednorázový kód","Kertakäyttökoodi","Одноразовый код","Kod jednorazowy","Einmalcode","ワンタイムコード"],
   "Connect":["Připojit","Yhdistä","Подключить","Połącz","Verbinden","連携"],
   "Open this link in your browser, then paste the one-time code here.":["Otevřete odkaz v prohlížeči a sem vložte jednorázový kód.","Avaa linkki selaimessa ja liitä kertakäyttökoodi tähän.","Откройте ссылку в браузере и вставьте сюда одноразовый код.","Otwórz link w przeglądarce i wklej tutaj kod jednorazowy.","Link im Browser öffnen und den Einmalcode hier einfügen.","ブラウザでリンクを開き、ワンタイムコードをここに貼り付けてください。"],
   "Authorize Lichess":["Propojit s Lichess","Yhdistä Lichess-tili","Подключить Lichess","Połącz z Lichess","Lichess verbinden","Lichess と連携"],
   "Missed mates":["Přehlédnuté maty","Huomaamatta jääneet matit","Упущенные маты","Przeoczone maty","Verpasste Matts","逃したメイト"],
   "Mate defence":["Obrana proti matu","Matin torjunta","Защита от мата","Obrona przed matem","Mattabwehr","メイトを防ぐ"],
   "Opening mistakes":["Chyby v zahájení","Avausvirheet","Ошибки в дебюте","Błędy w debiucie","Eröffnungsfehler","序盤のミス"],
   "Middlegame mistakes":["Chyby ve střední hře","Keskipelivirheet","Ошибки в миттельшпиле","Błędy w grze środkowej","Mittelspielfehler","中盤のミス"],
   "Endgame mistakes":["Chyby v koncovce","Loppupelivirheet","Ошибки в эндшпиле","Błędy w końcówce","Endspielfehler","終盤のミス"],
   "Synced players":["Synchronizovaní hráči","Synkronoidut pelaajat","Синхронизированные игроки","Zsynchronizowani gracze","Synchronisierte Spieler","同期済みのプレイヤー"],
   "Player username":["Uživatelské jméno hráče","Pelaajan käyttäjänimi","Имя игрока","Nazwa gracza","Spielername","プレイヤー名"],
   "Scan all games":["Prověřit všechny partie","Tarkista kaikki pelit","Проверить все партии","Sprawdź wszystkie partie","Alle Partien prüfen","全対局を確認"],
   "Resume scan":["Pokračovat v kontrole","Jatka tarkistusta","Продолжить проверку","Wznów sprawdzanie","Prüfung fortsetzen","確認を再開"],
   "Import game PGN":["Importovat partii z PGN","Tuo peli PGN-tiedostosta","Импорт партии из PGN","Importuj partię z PGN","PGN importieren","対局の PGN を読み込む"],
   "Due mistakes":["Chyby k opakování","Kerrattavat virheet","Ошибки к повторению","Błędy do powtórki","Fällige Fehler","復習するミス"],
   "Check new games on launch":["Při spuštění zkontrolovat nové partie","Tarkista uudet pelit käynnistettäessä","Проверять новые партии при запуске","Sprawdzaj nowe partie przy uruchomieniu","Beim Start neue Partien prüfen","起動時に新しい対局を確認"],
   "Deep scan every move (slower)":["Podrobně analyzovat každý tah (pomalejší)","Analysoi jokainen siirto tarkasti (hitaampi)","Глубокий анализ каждого хода (медленнее)","Dogłębna analiza każdego ruchu (wolniej)","Jeden Zug gründlich prüfen (langsamer)","全手を詳しく解析（低速）"],
   "Pause scan":["Pozastavit kontrolu","Keskeytä tarkistus","Приостановить проверку","Wstrzymaj sprawdzanie","Prüfung pausieren","確認を一時停止"],
   "Exercises and progress sync. Original files stay on this device.":["Úlohy a postup se synchronizují. Původní soubory zůstávají na tomto zařízení.","Tehtävät ja edistyminen synkronoidaan. Alkuperäiset tiedostot jäävät tälle laitteelle.","Упражнения и прогресс синхронизируются. Исходные файлы остаются на устройстве.","Ćwiczenia i postępy są synchronizowane. Pliki źródłowe zostają na tym urządzeniu.","Aufgaben und Fortschritt werden synchronisiert. Die Originaldateien bleiben auf diesem Gerät.","問題と進捗は同期されます。元のファイルはこの端末に残ります。"],
   "Finished standard games only. Results stay on this device. Keep the app open while scanning.":["Pouze dokončené partie klasického šachu. Výsledky zůstanou v zařízení. Během kontroly aplikaci nezavírejte.","Vain päättyneet tavalliset shakkipelit. Tulokset jäävät tälle laitteelle. Pidä sovellus auki tarkistuksen ajan.","Только завершённые партии по обычным правилам. Результаты остаются на устройстве. Не закрывайте приложение до конца проверки.","Tylko zakończone partie zwykłych szachów. Wyniki pozostają na urządzeniu. Nie zamykaj aplikacji podczas analizy.","Nur beendete Partien nach Standardregeln. Ergebnisse bleiben auf diesem Gerät. Die App während der Prüfung geöffnet lassen.","終了した通常のチェスの対局のみ対象です。結果は端末に保存されます。確認中はアプリを閉じないでください。"],
   "Please retry":["Zkuste to znovu","Yritä uudelleen","Повторите попытку","Spróbuj ponownie","Erneut versuchen","もう一度お試しください"],
   "Try again":["Zkuste jiný tah","Kokeile toista siirtoa","Попробуйте другой ход","Spróbuj innego ruchu","Anderen Zug versuchen","別の手を試しましょう"],
   "Draw":["Remíza","Tasapeli","Ничья","Remis","Remis","引き分け"],
   "Find a better move than in the game.":["Najděte lepší tah, než jaký se hrál v partii.","Etsi pelissä tehtyä siirtoa parempi siirto.","Найдите ход сильнее сыгранного в партии.","Znajdź lepszy ruch niż w partii.","Finde einen besseren Zug als in der Partie.","実戦より良い手を見つけましょう。"],
   "Played":["V partii","Pelattu","В партии","W partii","Gespielt","実戦"],
   "Best":["Nejlepší","Paras","Лучший ход","Najlepszy ruch","Bester Zug","最善手"]
 };
 const T=(a,b,c)=>[a,b][language]||reviewLabels[c]?.[language-3]||c;
 const loginLabel=()=>['登录','登入','Sign in','Přihlásit','Kirjaudu','Войти','Zaloguj','Anmelden','ログイン'][language];
 const title=()=>['错题复习','錯題複習','Mistake review','Opakování chyb','Virheiden kertaus','Повторение ошибок','Powtórka błędów','Fehlertraining','ミスの復習'][language];
 const site='https://prokofievf1.github.io/chess-basics-public/';
 const prefix=()=> 'game-review-v1:'+(window.ChessCloud?.userId||'guest');
 let connecting=false,db,profile,running=false,stop=false,controller,message='',task,report,progress,selected,notice='',solved=false,pv=[],cursor=0;
 const requestDB=()=>db??=new Promise((resolve,reject)=>{
   const q=indexedDB.open('chess-basics-match-review',1);
   q.onupgradeneeded=()=>q.result.createObjectStore('accounts');
   q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
 });
 const signedIn=()=>typeof window!=='undefined'&&window.ChessCloud?.active;
 const slot=p=>p.network+':'+p.user;
 const encodeId=id=>'g'+encodeURIComponent(id).split('.').join('%2E');
 const itemId=q=>encodeId(q.id)+':'+q.ply;
 const snapshot=p=>signedIn()?saved.matchReviews?.[slot(p)]:null;
 function reconcile(p,remote){
   if(!remote)return p;
   const byKey=new Map(p.puzzles.map(q=>[itemId(q),q]));
   for(const [key,q] of Object.entries(remote.items||{})){
     const local=byKey.get(key);
     if(!local){p.puzzles.push({...q});continue}
     const missed=!!(q.missed||local.missed);
     if((q.updated||0)>(local.updated||0))Object.assign(local,q,{done:!!q.done});
     local.missed=missed
   }
   const seen=new Set(p.seen);
   for(const [key,result] of Object.entries(remote.finished||{})){
     const id=decodeURIComponent(key.slice(1));
     if(seen.has(id))continue;
     seen.add(id);p.seen.push(id);
     if(result===-1){p.skipped++;(p.skippedIds??=[]).push(id)}else p.count++;
     delete p.resume[id]
   }
   if((remote.scan?.updated||0)>(p.scanTime||0)){
     p.scanTime=remote.scan.updated;p.checked=remote.scan.checked||0;
     p.checkpoint=remote.scan.checkpoint?JSON.parse(JSON.stringify(remote.scan.checkpoint)):null;
     for(const [id,n] of Object.entries(remote.scan.resume||{}))if(!seen.has(id))p.resume[id]=Math.max(n,p.resume[id]||0)
   }
   if(remote.legacySkipped>0&&p.skipped<remote.legacySkipped){
     const n=Math.min(p.count,remote.legacySkipped-p.skipped);p.count-=n;p.skipped+=n
   }
   return p
 }
 function publish(p,scanChanged=false){
   if(!signedIn()||!p.id.startsWith(prefix()+':'))return;
   const all=saved.matchReviews??={},remote=all[slot(p)]??={items:{},finished:{}};
   for(const q of p.puzzles){
     const k=itemId(q),prev=remote.items[k];
     if(!prev||(q.updated||0)>(prev.updated||0))remote.items[k]={...q,done:!!q.done,updated:q.updated||0}
   }
   const skipped=new Set(p.skippedIds);
   for(const id of p.seen)remote.finished[encodeId(id)]??=skipped.has(id)?-1:1;
   remote.legacySkipped=Math.max(p.skipped,remote.legacySkipped||0);
   if(scanChanged||!remote.scan){
     p.scanTime=Date.now();
     remote.scan={updated:p.scanTime,checked:p.checked||0,checkpoint:p.checkpoint?JSON.parse(JSON.stringify(p.checkpoint)):null,resume:{...p.resume}}
   }
   remember()
 }
 function receive(){
   if(!signedIn()||running||connecting||selected)return;
   if(profile){reconcile(profile,snapshot(profile));Mistakes.games(profile);Mistakes.refresh()}
   if(mode==='match-review'&&!app.querySelector('.match-form :focus'))refresh()
 }
 function empty(network,user){return {network,user,id:prefix()+':'+network+':'+user,count:0,skipped:0,puzzles:[],resume:{},seen:[]}}
 async function readAccount(network,user){
   const initial=empty(network,user);
   const p=(await persist(initial,false))||initial;
   reconcile(p,snapshot(p));
   if(p.puzzles.length||p.seen.length)publish(p);
   return p
 }
 function saveAnswer(q){
   checkpointRound();
   q.updated=Date.now();
   publish(profile);
   persist(profile).catch(e=>{message=fail(e)})
 }
 async function persist(p,write=true){
   const store=await requestDB();
   return new Promise((resolve,reject)=>{
     const tx=store.transaction('accounts',write?'readwrite':'readonly'),table=tx.objectStore('accounts');
     const req=write?table.put(p,p.id):table.get(p.id);
     tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error)
   })
 }
 function fail(e){return T('未完成，可重试','未完成，可重試','Incomplete. Retry')+' · '+e.message+' · '+T('也可输入用户名后导入 PGN','也可輸入使用者名稱後匯入 PGN','Or enter the player name and import a PGN')}
 async function get(url,nd=false){
   const headers={Accept:nd?'application/x-ndjson':'application/json'};
   if(url.startsWith('https://lichess.org/api/')&&openingAuth.token)headers.Authorization='Bearer '+openingAuth.token;
   controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),60000);
   try{
     const nativeArchive=typeof location!=='undefined'&&location.origin==='http://127.0.0.1:39735'&&url.startsWith('https://api.chess.com/pub/player/');
     const r=await fetch(nativeArchive?new URL(url).pathname:url,{headers,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
     if(!r.ok)throw Error('HTTP '+r.status+(r.status===429?' · '+T('请稍后再试','請稍後再試','Please wait before retrying'):''));
     return nd?(await r.text()).trim().split(/\r?\n/).filter(Boolean).map(s=>JSON.parse(s)):await r.json()
   }finally{clearTimeout(timeout)}
 }
 const cp=v=>v.kind==='mate'?Math.sign(v.score)*10000:v.score;
 function loss(r){
   const a=cp(r.best),b=cp(r.played);
   return a-b>=200&&(1/(1+Math.exp(-a/250))-1/(1+Math.exp(-b/250))>=.12||a===10000&&b<10000||b===-10000&&a> -10000)
 }
 function normalize(g,p){
   const lich=p.network==='lichess';
   if(lich?(g.variant!=='standard'||!g.moves||['started','created','aborted'].includes(g.status)):(g.rules!=='chess'||!g.pgn))return;
   const name=side=>lich?g.players[side]?.user?.name:g[side]?.username;
   const side=['white','black'].find(s=>name(s)?.toLowerCase()===p.user);
   if(!side)return;
   let moves;
   if(lich){
     moves=g.moves.trim().split(/\s+/);
     // Validate the entire sequence before saving any partial puzzle.
     const check=new Chess();
     for(const san of moves)check.move(san)
   }
   else{
     const board=new Chess();
     board.loadPgn(g.pgn.replace(/\{[^}]*\}/g,''));
     const history=board.history({verbose:true});
     if(!history.length||history[0].before!==new Chess().fen())return;
     moves=history.map(m=>m.san)
   }
   return {id:lich?g.id:g.url,side:side[0],opponent:name(side==='white'?'black':'white')||'?',date:lich?g.createdAt:g.end_time*1000,moves}
 }
 function update(){
   if(typeof Mistakes!=='undefined'&&mode==='hub'&&running)Mistakes.refresh();
   if(!progress?.isConnected||!profile)return;
   progress.textContent=profile.count+' '+T('盘已分析','盤已分析','games scanned')+' · '+profile.puzzles.length+' '+T('处明显错误','處明顯錯誤','blunders')+' · '+profile.skipped+' '+T('盘跳过','盤跳過','skipped');
   report.textContent=message;
 }
 async function scan(g,p){
   const b=new Chess();
   for(let i=0;i<g.moves.length;i++){
     if(stop)return;
     const fen=b.fen(),own=b.turn()===g.side;
     let move;
     try{move=b.move(g.moves[i])}catch{return false}
     if(!own||i<(p.resume[g.id]||0))continue;
     message='vs '+g.opponent+' · '+(1+(i>>1))+(own&&g.side==='b'?'... ':'. ')+move.san+' · '+(i+1)+' / '+g.moves.length;update();
     while(!stop&&typeof Mistakes!=='undefined'&&!['hub','match-review','help','basics','volume','end-shelf','menu'].includes(mode))await new Promise(r=>setTimeout(r,700));
     if(stop)return;
     const result=await (typeof screenCandidate==='function'?screenCandidate:engineSearch)(fen,move.from+move.to+(move.promotion||''));
     if(result.terminal)return false;
     if(result.error||!result.best||!result.played)throw Error(T('引擎分析中断','引擎分析中斷','Engine interrupted'));
     if(loss(result)&&!p.puzzles.some(q=>q.id===g.id&&q.ply===i))p.puzzles.push({id:g.id,opponent:g.opponent,date:g.date,side:g.side,ply:i,fen,actual:move.san,best:result.best,played:result.played});
     p.resume[g.id]=i+1;
     if(i%20<2||loss(result)){
       await persist(p);
       if(Date.now()-(p.scanTime||0)>30000)publish(p,true)
     }
   }
   return true
 }
 function canonical(id){
   const chess=/^https?:\/\/(?:www\.)?chess\.com\/game\/(live|daily)\/(\d+)/i.exec(id);
   if(chess)return 'https://www.chess.com/game/'+chess[1].toLowerCase()+'/'+chess[2];
   return /^https?:\/\/lichess\.org\/([a-zA-Z0-9]{8})(?:[a-zA-Z0-9]{4})?(?:[/?#]|$)/i.exec(id)?.[1]||id
 }
 async function localGames(files){
   const records=[];
   for(const file of files){
     const text=await file.text();
     for(const pgn of text.replace(/^\uFEFF/,'').split(/(?=^\[Event\s+")/m)){
       if(!pgn.trim())continue;
       const tag=k=>new RegExp('^\\['+k+'\\s+"([^"]*)"','m').exec(pgn)?.[1]||'';
       if(!tag('White')||!tag('Black')||tag('Result')==='*')continue;
       const site=tag('Link')||tag('Site');
       const id=/^https:\/\/lichess\.org\/([a-zA-Z0-9]{8})/.exec(site)?.[1];
       const date=Date.parse((tag('UTCDate')||tag('Date')).split('.').join('-'))||0;
       const legacy=file.name+'-'+date+'-'+Array.from(pgn).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
       const url=id||(/^https?:\/\/(www\.)?chess\.com\/game\//i.test(site)?canonical(site):'pgn-'+date+'-'+legacy.split('-').pop()+'-'+pgn.length);
       records.push({url,legacy,rules:'chess',white:{username:tag('White')},black:{username:tag('Black')},end_time:date/1000,pgn})
     }
   }
   if(!records.length)throw Error(T('没有找到含双方姓名的棋局','找不到含雙方姓名的棋局','No games with player names'));
   return records
 }
 async function run(files,automatic=false){
   if(running||!profile)return;
   const p=profile;
   running=true;stop=false;message=T('读取历史对局…','讀取歷史對局…','Loading games…');refresh();
   try{
     const known=new Set(p.seen.map(canonical)),base='https://api.chess.com/pub/player/'+p.user+'/games/';
     const lich=!files&&p.network==='lichess';
     if(!files&&!p.checkpoint){
       const months=lich?[]:(await get(base+'archives')).archives.map(url=>url.slice(-7)).reverse();
       const since=automatic&&p.checked?Math.max(0,p.checked-86400000):0;
       p.checkpoint={since,started:Date.now(),months:months.filter(m=>!since||m>=new Date(since).toISOString().slice(0,7).replace('-','/')),until:Date.now()};
       await persist(p)
     }
     const checkpoint=files?{months:[]}:p.checkpoint;
     const months=checkpoint.months;
     let until=checkpoint.until;
     while(!stop){
       let batch;
       if(files)batch=await localGames(files);
       else if(lich){
         batch=await get('https://lichess.org/api/games/user/'+p.user+'?max=50&moves=true&clocks=false&sort=dateDesc&until='+until+(checkpoint.since?'&since='+checkpoint.since:''),true);
         if(!batch.length)break;
         const next=Math.min(...batch.map(g=>g.createdAt))-1;
         if(!Number.isFinite(next)||next>=until)throw Error('Lichess · date');
         until=next
       }else{
         if(!months.length)break;
         const month=months[0];
         if(!/^\d{4}\/\d{2}$/.test(month))throw Error('Chess.com · date');
         batch=(await get(base+month)).games.reverse()
       }
       for(const item of batch){
         if(stop)break;
         const id=canonical(lich?item.id:item.url);
         if(item.legacy&&known.has(item.legacy)){
           if(!known.has(id)){p.seen.push(id);known.add(id)}
           continue
         }
         if(!id||known.has(id)||['started','created'].includes(item.status))continue;
         let game;
         try{game=normalize(item,files?{network:"chess",user:p.user}:p)}catch{
           // Bad notation skips this record only. Network and engine failures still pause the scan.
           game=undefined
         }
         if(game)game.id=id;
         const done=game&&await scan(game,p);
         if(done===undefined&&stop)break;
         if(done)p.count++;else{p.skipped++;(p.skippedIds??=[]).push(id)}
         delete p.resume[id];known.add(id);p.seen.push(id);
         await persist(p);if(p.seen.length%5===0)publish(p,true);update();
         if(mode==='match-review'&&!selected&&task?.isConnected)showList(task)
       }
       if(files||stop)break;
       // Commit a page boundary only after the games and their puzzles are durable.
       if(lich)checkpoint.until=until;else months.shift();
       if(lich&&batch.length<50)break;
       await persist(p);
       if(!stop&&(lich||months.length))await new Promise(r=>setTimeout(r,1100))
     }
     if(!stop&&!files){p.checked=checkpoint.started||Date.now();delete p.checkpoint}
     message=stop?T('已暂停','已暫停','Paused'):T('已检查可获取的历史对局','已檢查可取得的歷史對局','Available history checked')
   }catch(e){message=stop?T('已暂停','已暫停','Paused'):fail(e)}
   finally{running=false;try{if(typeof Mistakes!=='undefined')Mistakes.games(p);if(signedIn()){publish(p,true);reconcile(p,snapshot(p))}await persist(p)}catch(e){message=fail(e)}refresh()}
 }
 open.info=()=>profile?profile.user+' · '+(running?T('正在扫描','正在掃描','Scanning')+' · '+profile.count:message)+' · '+profile.puzzles.length+' '+T('处失误','處失誤','mistakes') : message;
 function bind(network,user,auto){
   const player={network,user,auto,updated:Date.now()};
   localStorage.setItem(prefix(),JSON.stringify(player));saved.scanPlayer=player;remember()
 }
 open.boot=async()=>{
   if(profile||running||connecting)return;
   try{
     const owner=prefix(),[network,user]=(Object.keys(saved.matchReviews||{})[0]||'').split(':');
     const last=saved.scanPlayer||JSON.parse(localStorage.getItem(owner)||'null')||(user?{network,user}:null);
     if(!last||!['lichess','chess'].includes(last.network)||!/^[a-z0-9_-]{2,40}$/.test(last.user))return;
     const p=await readAccount(last.network,last.user);
     if(owner!==prefix()||profile||connecting)return;
     profile=p;Mistakes.games(p);
     if(!saved.scanPlayer)bind(last.network,last.user,last.auto!==false);
     if(last.auto!==false)await run(null,true);else refresh()
   }catch(e){message=fail(e);refresh()}
 };
 function refresh(){if(typeof Mistakes!=='undefined')Mistakes.refresh();if(mode==='match-review'&&!selected)render()}

 let round=null;
 const words=()=>[
 ['开始训练','本轮结束','独立答对','重练错题','再来一轮','对局与导入','返回首页','完成本轮'],
 ['開始訓練','本輪結束','獨立答對','重練錯題','再來一輪','對局與匯入','返回首頁','完成本輪'],
 ['Start training','Session complete','Solved unaided','Retry mistakes','New session','Games & import','Home','Finish session'],
 ['Trénovat','Trénink dokončen','Bez nápovědy','Zopakovat chyby','Další kolo','Partie a import','Domů','Dokončit'],
 ['Harjoittele','Harjoitus valmis','Ilman vihjeitä','Kertaa virheet','Uusi kierros','Pelit ja tuonti','Etusivu','Lopeta'],
 ['Начать','Тренировка завершена','Без подсказок','Повторить ошибки','Ещё раз','Партии и импорт','Главная','Завершить'],
 ['Trenuj','Koniec sesji','Bez pomocy','Powtórz błędy','Nowa sesja','Partie i import','Start','Zakończ'],
 ['Training starten','Training beendet','Ohne Hilfe','Fehler üben','Neue Runde','Partien & Import','Startseite','Abschließen'],
 ['練習開始','練習終了','自力で正解','間違いを復習','もう一度','対局とインポート','ホーム','終了']
 ][language];
 const roundKey=()=>profile.id+':session';
 function checkpointRound(){
   if(!round)return;
   try{
     const index=round.index+Number(!!selected&&solved);
     const remote=snapshot(profile);
     const updated=Math.max(Date.now(),(remote?.round?.updated||0)+1);
     const state=index>=round.queue.length?{updated,done:true}:
       {updated,ids:round.queue.map(itemId),index,help:[...round.help].map(itemId),answers:round.answers};
     if(remote&&profile.id.startsWith(prefix()+':')){
       remote.round=state;
       remember()
     }
     if(state.done)localStorage.removeItem(roundKey());
     else localStorage.setItem(roundKey(),JSON.stringify(state))
   }catch{ /* The current session can still run without device storage. */ }
 }
 function markHelp(q){
   if(round){round.help.add(q);checkpointRound()}
 }
 function resumeRound(){
   let state;
   try{state=JSON.parse(localStorage.getItem(roundKey()))}catch{return false}
   const remote=snapshot(profile)?.round;
   if(remote&&(!state||remote.updated>=(state.updated||0)))state=remote;
   if(!Array.isArray(state?.ids)||state.ids.length>10||!Number.isInteger(state.index)||state.index<0||state.index>=state.ids.length||!Array.isArray(state.help))return false;
   const lookup=new Map(profile.puzzles.map(q=>[itemId(q),q]));
   const queue=state.ids.map(id=>lookup.get(id));
   if(queue.some(q=>!q))return false;
   const answers=queue.map((q,i)=>{
     const u=state.answers?.[i];
     if(typeof u!=='string'||!/^([a-h][1-8]){2}[qrbn]?$/.test(u))return null;
     try{playUci(new Chess(q.fen),u);return u}catch{return null}
   });
   round={queue,index:state.index,answers,help:new Set(queue.filter(q=>state.help.includes(itemId(q))))};
   practice(queue[round.index],false);return true
 }
 function startRound(retry){
   if(!retry&&resumeRound())return;
   let pool=retry||profile.puzzles.filter(q=>!q.done);
   if(!pool.length)pool=profile.puzzles.slice();
   if(!pool.length)return open();
   const unique=new Map();
   for(const q of pool)unique.set(q.fen.split(' ').slice(0,4).join(' '),q);
   const queue=[...unique.values()];
   for(let i=queue.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));
     [queue[i],queue[j]]=[queue[j],queue[i]]
   }
   round={queue:queue.slice(0,10),index:0,answers:[],help:new Set()};
   mode='match-review';practice(round.queue[0])
 }
 function advanceRound(){
   if(!round||!solved||!selected)return;
   if(++round.index===round.queue.length){selected=null;checkpointRound();render()}
   else practice(round.queue[round.index])
 }
 function summary(){
   app.className='match-page';
   const label=words(),box=make('section','match-wrap round-summary'),miss=round.queue.filter(q=>round.help.has(q));
   box.append(make('h1','',label[1]),make('strong','round-score',String(round.queue.length-miss.length)+' / '+round.queue.length),make('p','',label[2]));
   const dots=make('div','round-dots');
   round.queue.forEach((q,i)=>{
     const missed=round.help.has(q);
     const replay=btn((i+1)+(missed?' ↻':' ✓'),()=>reviewPosition(i));
     replay.className=missed?'again':'clean';
     replay.title=T('回看','回看','Review')+' · '+(i+1)+' · '+q.opponent;
     dots.append(replay)
   });
   box.append(dots);
   if(miss.length)box.append(btn(label[3]+' · '+miss.length,()=>startRound(miss),true));
   box.append(btn(label[4],()=>startRound(),!miss.length),btn(label[5],()=>open()),btn(label[6],showHub));
   app.append(box)
 }
 function reviewPosition(index){
   const q=round.queue[index];
   if(!q||round.index!==round.queue.length)return;
   round.viewed=index;selected=q;solved=true;notice='';
   pv=q.best.moves;cursor=0;render()
 }
 function back(){
   if(round?.viewed!=null){
     const idx=round.viewed;delete round.viewed;
     selected=null;render();
     app.querySelectorAll('.round-dots button')[idx]?.focus()
   }else if(selected)open();else showHub()
 }

 function open(train=false){round=null;mode='match-review';selected=null;if(profile&&!running)reconcile(profile,snapshot(profile));if(train===true&&!running&&!connecting&&profile?.puzzles.length)return startRound();render();if(train===true&&!profile&&report)report.dataset.train="1"}
 async function connect(network,name,files){
   if(running||connecting)return;
   const user=name.trim().toLowerCase();
   if(!/^[a-z0-9_-]{2,40}$/.test(user)){message=T('请检查用户名','請檢查使用者名稱','Check username');open();return}
   connecting=true;
   try{
     profile=await readAccount(network,user);
     bind(network,user,saved.scanPlayer?.user===user&&saved.scanPlayer.network===network?!!saved.scanPlayer.auto:!files);open();await run(files)
   }catch(e){message=fail(e);open()}finally{connecting=false}
 }
 async function restore(){
   if(new URLSearchParams(location.search).get('review')==='1'&&!sessionStorage.getItem('reviewOAuth')){history.replaceState(null,'',location.pathname);open();return}
   if(sessionStorage.getItem('reviewOAuth')){
     sessionStorage.removeItem('reviewOAuth');
     try{if(await openingAuth.finish()){const account=await get('https://lichess.org/api/account');await connect('lichess',account.username);return}}
     catch(e){message=fail(e);open();return}
   }
   await Openings.restoreAuth()
 }
 async function authorize(){
   if(!openingAuth.available){
     open();
     const box=make('div'),owner=prefix(),addr=make('input'),code=make('input'),status=make('div');
     box.className='review-link';report.after(box);
     addr.readOnly=true;addr.style.width='100%';addr.onclick=()=>addr.select();
     code.placeholder=T('一次性授权码','一次性授權碼','One-time code');code.autocomplete='off';
     const submit=btn(T('连接','連接','Connect'),async()=>{
       if(owner!==prefix()||submit.disabled)return;
       submit.disabled=true;
       try{
         await openingAuth.finish(code.value.trim());
         code.value='';
         if(owner!==prefix()){openingAuth.logout();return}
         const account=await get('https://lichess.org/api/account');
         if(owner===prefix())await connect('lichess',account.username)
       }catch(e){status.textContent=fail(e);submit.disabled=false}
     },true);
     submit.type='button';
     box.append(document.createTextNode(T('复制链接到浏览器授权，返回这里粘贴一次性授权码。','複製連結到瀏覽器授權，回來貼上一次性授權碼。','Open this link in your browser, then paste the one-time code here.')),addr,code,submit,status);
     try{addr.value=await openingAuth.login(true);addr.after(openingAuth.nativeLink(addr,T));addr.select()}catch(e){status.textContent=fail(e)}
     return
   }
   sessionStorage.setItem('reviewOAuth','1');openingAuth.login()
 }
 const btn=(s,fn,primary=false)=>button(s,fn,primary?'button':'button button-empty');
 function accountButtons(parent,close){
   const row=make('div','match-connect');
   row.append(btn(T('授权 Lichess','授權 Lichess','Authorize Lichess')+(openingAuth.available?'':' ↗'),()=>{close();authorize()}),btn('Chess.com',()=>{close();open()}));
   row.append(btn('Lichess · '+hubLabels[language][3],()=>{close();LichessTraining.open()}));
   parent.append(row)
 }
 function showList(box){
   if(box.previousElementSibling)box.previousElementSibling.hidden=!profile.puzzles.length;
   box.replaceChildren();
   box.classList.add('review-courses');
   const groups=new Map();
   for(const q of profile.puzzles){
     const n=q.best?.kind==='mate'?0:q.played?.kind==='mate'?1:q.fen.split(' ')[0].replace(/[^a-z]/gi,'').length<=10?4:q.ply<20?2:3;
     if(!groups.has(n))groups.set(n,[]);groups.get(n).push(q)
   }
   const labels=[T('错过将杀','錯過將殺','Missed mates'),T('防止被杀','防止被殺','Mate defence'),T('开局失误','開局失誤','Opening mistakes'),T('中局失误','中局失誤','Middlegame mistakes'),T('残局失误','殘局失誤','Endgame mistakes')];
   for(const [k,items] of [...groups].sort(([a],[b])=>a-b)){
     const section=make('section','review-unit'),grid=make('div','grid127');
     section.append(make('h2','',labels[k]+' · '+items.length),grid);
     for(let i=0;i<items.length;i+=10){
       const set=items.slice(i,i+10),todo=set.filter(q=>!q.done),card=btn('',()=>startRound(todo.length?todo:set));
       const bar=make('progress');bar.max=set.length;bar.value=set.length-todo.length;
       card.append(make('strong','',labels[k]+' '+(1+i/10)),make('small','',(todo.length?(todo.some(q=>q.missed)?'↻ ':''):'✓ ')+bar.value+' / '+set.length+' · '+(todo.length?words()[0]:T('复习','複習','Review'))),bar);grid.append(card)
     }
     box.append(section)
   }

 }
 function practice(q,save=true){selected=q;notice='';solved=false;if(save)checkpointRound();pv=[];cursor=0;render()}
 function view(){
   if(selected)return exercise();
   if(round)return summary();
   app.className='match-page';
   const wrap=make('section','match-wrap'),form=make('form','match-form'),network=make('select'),name=make('input');
   const accounts=signedIn()?Object.keys(saved.matchReviews||{}).filter(k=>/^(chess|lichess):[a-z0-9_-]{2,40}$/.test(k)):[];
   const [networkId,userId]=(accounts[0]||'').split(':');
   const last=profile||JSON.parse(localStorage.getItem(prefix())||'null')||(userId?{network:networkId,user:userId}:null);
   if(accounts.length){
     const chooser=make('select','match-accounts');
     chooser.add(new Option(T('已同步棋手','已同步棋手','Synced players'),''));
     for(const id of accounts)chooser.add(new Option(id.replace(/^chess:/,'Chess.com · ').replace(/^lichess:/,'Lichess · '),id));
     chooser.disabled=running;
     chooser.onchange=async()=>{
       if(!chooser.value||connecting||running)return;
       connecting=true;
       try{
         const [net,user]=chooser.value.split(':');
         profile=await readAccount(net,user);
         bind(net,user,true);Mistakes.games(profile);message='';open()
       }catch(e){report.textContent=fail(e)}finally{connecting=false}
     };
     wrap.append(chooser)
   }
   network.add(new Option('Chess.com','chess'));network.add(new Option('Lichess','lichess'));network.value=last?.network||'chess';
   name.placeholder=T('棋手用户名','棋手使用者名稱','Player username');name.value=last?.user||'';name.required=true;
   const submit=btn(T('扫描历史对局','掃描歷史對局','Scan all games'),null,true);submit.type='submit';
   function scanLabel(){
     submit.textContent=profile?.checkpoint&&profile.user===name.value.trim().toLowerCase()&&profile.network===network.value?
       T('继续扫描','繼續掃描','Resume scan'):T('扫描历史对局','掃描歷史對局','Scan all games')
   }
   name.oninput=network.onchange=scanLabel;scanLabel();
   form.onsubmit=e=>{e.preventDefault();connect(network.value,name.value)};
   form.append(network,name,submit);
   const auth=btn(T('授权 Lichess','授權 Lichess','Authorize Lichess')+(openingAuth.available?'':' ↗'),authorize);
   const file=make('input');file.type='file';file.multiple=true;file.accept='.pgn,.txt';file.hidden=true;
   const upload=btn(T('导入对局 PGN','匯入對局 PGN','Import game PGN'),()=>{if(form.reportValidity())file.click()});
   upload.disabled=running;file.onchange=()=>{if(file.files.length)connect(network.value,name.value,[...file.files])};
   wrap.append(make('h1','',title()),btn('← '+T('到期错题','到期錯題','Due mistakes'),Mistakes.open),form,auth,upload,file);
   if(profile){
     const label=make('label'),auto=make('input');auto.type='checkbox';auto.checked=saved.scanPlayer?.auto!==false;
     auto.onchange=()=>bind(profile.network,profile.user,auto.checked);
     label.append(auto,' '+T('启动时检查新对局','啟動時檢查新對局','Check new games on launch')+' · '+profile.user);wrap.append(label)
   }
   const quality=make('label'),full=make('input');full.type='checkbox';full.checked=localStorage.getItem('cb-full-scan')==='yes';full.disabled=running;
   full.onchange=()=>localStorage.setItem('cb-full-scan',full.checked?'yes':'no');
   quality.append(full,' '+T('每步深算（较慢）','每步深算（較慢）','Deep scan every move (slower)'));wrap.append(quality);
   if(running){
     name.disabled=network.disabled=submit.disabled=auth.disabled=true;
     wrap.append(btn(T('暂停分析','暫停分析','Pause scan'),()=>{stop=true;controller?.abort()}))
   }
   progress=make('strong','match-progress');report=make('p','',message);report.setAttribute('role','status');
   wrap.append(progress,report,make('small','',signedIn()?T('同步错题和进度。原始棋谱文件保留在本机。','同步錯題和進度。原始棋譜檔案保留在本機。','Exercises and progress sync. Original files stay on this device.'):T('仅分析已结束的标准对局。结果保存在此设备，保持应用打开以继续分析。','僅分析已結束的標準對局。結果儲存在此裝置，保持應用開啟以繼續分析。','Finished standard games only. Results stay on this device. Keep the app open while scanning.')));
   task=make('div','match-list');
   const start=btn(words()[0],()=>startRound(),true);start.hidden=!profile?.puzzles.length;start.classList.add('round-start');
   wrap.append(start,task);app.append(wrap);
   if(profile){update();showList(task)}
   else if(last)readAccount(last.network,last.user).then(p=>{if(p&&!profile&&wrap.isConnected){profile=p;if(report.dataset.train&&p.puzzles.length)startRound();else refresh()}}).catch(e=>{report.textContent=fail(e)})
 }
 function exercise(){
   app.className='course-screen engine-studio lab127 review127';
   const q=selected,b=new Chess(q.fen),header=make('div','course-heading'),grid=make('div','course-grid'),holder=make('div','course-board-holder'),panel=make('section','course-panel');
   const reviewing=round?.viewed!=null;
   header.append(make('h1','','vs '+q.opponent),btn('← '+(reviewing?words()[1]:round?words()[5]:title()),back));
   grid.append(holder,panel);app.append(header,grid);
   for(const u of pv.slice(0,cursor))playUci(b,u);
   const color=q.side==='w'?'white':'black';
   const answer=async move=>{
     if(!holder.isConnected||solved||busy)return;
     busy=true;
     const u=move.from+move.to+(move.promotion||'');
     let good=u===q.best.moves[0];
     // Avoid a fresh search for the exact move already flagged during the scan.
     if(!good&&u!==q.played.moves[0]){
       ground.set({movable:{color:undefined,dests:new Map()},selectable:{enabled:false},draggable:{enabled:false}});
       const status=panel.querySelector('strong');
       if(status)status.textContent=t('engineWorking');
       const result=await engineSearch(q.fen,u);
       if(!holder.isConnected||solved||selected!==q)return;
       if(!result.played){notice=T('请重试','請重試','Please retry');render();return}
       // Compare against a baseline from this search. A scan on another
       // device can have a different depth. Preserve a forced mate objective.
       const baseline=q.best.kind==='mate'?q.best:(result.best||q.best);
       good=cp(result.played)>=cp(baseline)-45
     }
     if(round&&!round.answers[round.index])round.answers[round.index]=u;
     if(good){solved=true;q.done=true;notice='✓ '+move.san;pv=u===q.best.moves[0]?q.best.moves:[u];cursor=1}
     else{markHelp(q);q.done=false;q.missed=true;notice=move.san+' · '+T('再试一次','再試一次','Try again')}
     saveAnswer(q);render();
     if(good&&round&&saved.autoAdvance){const session=round,token=playback;setTimeout(()=>{if(mode==='match-review'&&playback===token&&round===session&&selected===q&&saved.autoAdvance&&!document.querySelector('dialog[open]'))advanceRound()},900)}
   };
   ground=LocalChessground.Chessground(holder,{fen:b.fen(),orientation:color,turnColor:b.turn()==='w'?'white':'black',check:b.isCheck(),coordinates:true,autoCastle:false,premovable:{enabled:false},movable:{free:false,color:solved?undefined:color,dests:solved?new Map():legalDestinations(b),events:{after:(from,to)=>{
     const choices=b.moves({verbose:true}).filter(m=>m.from===from&&m.to===to);
     if(choices.length===1)return answer(choices[0]);
     const dlg=$('promotion');dlg.replaceChildren(...choices.map(m=>btn(m.san,()=>{dlg.close();answer(m)})));dlg.oncancel=render;dlg.showModal()
   }}}});
   panel.append(make('h2','',title()),make('p','',(q.date?new Date(q.date).toLocaleDateString():'—')+' · '+ (b.isCheckmate()?StudyCoach.t('mate'):b.isDraw()?T('和棋','和棋','Draw'):turnText(b.turn()))),make('strong','',notice));
   if(round){
     const n=(round.viewed??round.index)+1,total=round.queue.length;
     const meter=make('progress','round-meter');meter.value=reviewing?n:round.index+Number(solved);meter.max=total;
     panel.querySelector('h2').textContent=title()+' · '+n+' / '+total;panel.prepend(meter)
   }
   if(!solved){
     panel.append(make('p','',T('找出比实战更好的走法。','找出比實戰更好的走法。','Find a better move than in the game.')),btn(t('hint'),()=>{markHelp(q);ground.setAutoShapes([{orig:q.best.moves[0].slice(0,2),brush:'blue'}])}),btn(StudyCoach.t('revealMove'),()=>{markHelp(q);solved=true;q.done=false;q.missed=true;saveAnswer(q);pv=q.best.moves;cursor=1;render()}))
   }else{
     const score=v=>{const n=v.score*(q.side==='b'?-1:1);return v.kind==='mate'?(n<0?'−':'')+'#'+Math.abs(n):(n>0?'+':'')+(n/100).toFixed(2)};
     const tools=make('div','review-tools');
     const inspect=()=>{analysis={standalone:true,returnMode:'match-review',fen:q.fen,orientation:q.side,engineOn:true,
       lines:[{label:'bestLine',moves:q.best.moves.slice()},{label:'playedLine',moves:q.played.moves.slice()}],selected:pv===q.played.moves?1:0,ply:cursor};
       if(pv!==q.played.moves&&pv!==q.best.moves){analysis.lines.push({label:'exploreLine',moves:pv.slice()});analysis.selected=2}
       mode='analysis';render()};
     tools.append(make('strong','',score(q.best)),make('small','','Stockfish'),btn(t('analyze'),inspect));
     panel.prepend(tools);
     if(reviewing){
       const nav=make('div','review-nav round-browse');
       for(const delta of [-1,1]){
         const target=round.viewed+delta;
         const link=btn(delta<0?'‹ '+round.viewed:(target+1)+' ›',()=>reviewPosition(target));
         link.hidden=!round.queue[target];nav.append(link)
       }
       if(round.queue.length>1)tools.after(nav)
     }else if(round){
       const go=btn(round.index+1===round.queue.length?words()[7]:t('next'),advanceRound,true);
       go.classList.add('round-next');tools.after(go)
     }
     const answer=round?.answers?.[round.viewed??round.index];
     if(answer){
       const board=new Chess(q.fen),m=playUci(board,answer);
       const label=Studio.L('首次作答','首次作答','First attempt','První pokus','Ensimmäinen yritys','Первая попытка','Pierwsza próba','Erster Versuch','最初の回答');
       const row=make('div','match-line match-attempt');
       const moves=answer===q.best.moves[0]?q.best.moves:answer===q.played.moves[0]?q.played.moves:[answer];
       row.append(make('strong','',label),btn(q.fen.split(' ')[5]+(m.color==='b'?'... ':'. ')+m.san,()=>{pv=moves;cursor=1;render()},pv[0]===answer&&cursor===1));
       panel.append(row)
     }
     for(const [label,line] of [[T('实战','實戰','Played'),q.played],[T('推荐','推薦','Best'),q.best]]){
       const row=make('div','match-line'),board=new Chess(q.fen);row.append(make('strong','',label+' '+score(line)));
       line.moves.slice(0,12).forEach((u,i)=>{playUci(board,u);row.append(btn(((i+(q.side==='b'?1:0))%2===0?Number(q.fen.split(' ')[5])+Math.floor((i+1)/2)+'. ':i===0?q.fen.split(' ')[5]+'... ':'')+board.history().at(-1),()=>{pv=line.moves;cursor=i+1;render()},pv===line.moves&&cursor===i+1))});panel.append(row)
     }
     const nav=make('div','review-nav');
     for(const [glyph,n] of [['⏮',0],['‹',cursor-1],['›',cursor+1],['⏭',pv.length]]){
       const key=btn(glyph,()=>{cursor=n;render()});key.disabled=n<0||n>pv.length||n===cursor;nav.append(key)
     }
     panel.append(nav);if(!reviewing)panel.append(btn(StudyCoach.t('tryAgain'),()=>practice(q)));
     const next=profile.puzzles.find(a=>!a.done&&a!==q);
     if(!round&&next)panel.append(btn(t('next'),()=>practice(next),true))
   }
 }
 return {open,view,title,accountButtons,restore,loginLabel,receive,back}
})();
