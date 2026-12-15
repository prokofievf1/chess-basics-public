'use strict';
const GameReview=(()=>{
 const T=(a,b,c)=>[a,b][language]||c;
 const loginLabel=()=>['登录','登入','Sign in','Přihlásit','Kirjaudu','Войти','Zaloguj','Anmelden','ログイン'][language];
 const title=()=>['实战复盘','實戰復盤','Game review','Rozbor partií','Pelianalyysi','Разбор партий','Analiza partii','Partieanalyse','対局分析'][language];
 const site='https://prokofievf1.github.io/chess-basics-public/';
 const prefix=()=> 'game-review-v1:'+(window.ChessCloud?.userId||'guest');
 let connecting=false,db,profile,running=false,stop=false,controller,message='',task,report,progress,selected,notice='',solved=false,pv=[],cursor=0;
 const requestDB=()=>db??=new Promise((resolve,reject)=>{
   const q=indexedDB.open('chess-basics-match-review',1);
   q.onupgradeneeded=()=>q.result.createObjectStore('accounts');
   q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
 });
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
     const r=await fetch(url,{headers,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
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
   if(lich)moves=g.moves.trim().split(/\s+/);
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
     const result=await engineSearch(fen,move.from+move.to+(move.promotion||''));
     if(result.terminal)return false;
     if(result.error||!result.best||!result.played)throw Error(T('引擎分析中断','引擎分析中斷','Engine interrupted'));
     if(loss(result))p.puzzles.push({id:g.id,opponent:g.opponent,date:g.date,side:g.side,ply:i,fen,actual:move.san,best:result.best,played:result.played});
     p.resume[g.id]=i+1;
     if(i%20<2||loss(result))await persist(p)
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
       const date=Date.parse((tag('UTCDate')||tag('Date')).replaceAll('.','-'))||0;
       const legacy=file.name+'-'+date+'-'+Array.from(pgn).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
       const url=id||(/^https?:\/\/(www\.)?chess\.com\/game\//i.test(site)?canonical(site):'pgn-'+date+'-'+legacy.split('-').pop()+'-'+pgn.length);
       records.push({url,legacy,rules:'chess',white:{username:tag('White')},black:{username:tag('Black')},end_time:date/1000,pgn})
     }
   }
   if(!records.length)throw Error(T('没有找到含双方姓名的棋局','找不到含雙方姓名的棋局','No games with player names'));
   return records
 }
 async function run(files){
   if(running||!profile)return;
   const p=profile;
   running=true;stop=false;message=T('读取历史对局…','讀取歷史對局…','Loading games…');refresh();
   try{
     const known=new Set(p.seen.map(canonical)),base='https://api.chess.com/pub/player/'+p.user+'/games/';
     const lich=!files&&p.network==='lichess';
     if(!files&&!p.checkpoint){
       const months=lich?[]:(await get(base+'archives')).archives.map(url=>url.slice(-7)).reverse();
       p.checkpoint={months,until:Date.now()};
       await persist(p)
     }
     const checkpoint=files?{months:[]}:p.checkpoint;
     const months=checkpoint.months;
     let until=checkpoint.until;
     while(!stop){
       let batch;
       if(files)batch=await localGames(files);
       else if(lich){
         batch=await get('https://lichess.org/api/games/user/'+p.user+'?max=50&moves=true&clocks=false&sort=dateDesc&until='+until,true);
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
         try{game=normalize(item,files?{network:"chess",user:p.user}:p)}catch(e){
           if(!files)throw Error('PGN · '+id+' · '+e.message)
         }
         if(game)game.id=id;
         const done=game&&await scan(game,p);
         if(done===undefined&&stop)break;
         if(done)p.count++;else p.skipped++;
         delete p.resume[id];known.add(id);p.seen.push(id);
         await persist(p);update();
         if(mode==='match-review'&&!selected&&task?.isConnected)showList(task)
       }
       if(files||stop)break;
       // Commit a page boundary only after the games and their puzzles are durable.
       if(lich)checkpoint.until=until;else months.shift();
       if(lich&&batch.length<50)break;
       await persist(p);
       if(!stop&&(lich||months.length))await new Promise(r=>setTimeout(r,1100))
     }
     if(!stop&&!files)delete p.checkpoint;
     message=stop?T('已暂停','已暫停','Paused'):T('已检查可获取的历史对局','已檢查可取得的歷史對局','Available history checked')
   }catch(e){message=stop?T('已暂停','已暫停','Paused'):fail(e)}
   finally{running=false;try{await persist(p)}catch(e){message=fail(e)}refresh()}
 }
 function refresh(){if(mode==='match-review'&&!selected)render()}
 function open(){mode='match-review';selected=null;render()}
 async function connect(network,name,files){
   if(running||connecting)return;
   const user=name.trim().toLowerCase();
   if(!/^[a-z0-9_-]{2,40}$/.test(user)){message=T('请检查用户名','請檢查使用者名稱','Check username');open();return}
   connecting=true;
   const id=prefix()+':'+network+':'+user;
   try{
     profile=(await persist({id},false))||{user,network,id,count:0,skipped:0,puzzles:[],resume:{},seen:[]};
     localStorage.setItem(prefix(),JSON.stringify({network,user}));open();await run(files)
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
 function authorize(){
   if(!openingAuth.available){open();const addr=make('input');addr.value=site+'?review=1';addr.readOnly=true;addr.style.width='100%';report.replaceChildren(document.createTextNode(T('请在浏览器打开以下地址，在网页版授权和复盘。安装版可直接输入公开用户名。','請在瀏覽器開啟以下網址，在網頁版授權和復盤。安裝版可直接輸入公開使用者名稱。','Open this address in a browser to authorize and review online. Enter a public username for local review.')),addr);addr.select();return}
   sessionStorage.setItem('reviewOAuth','1');openingAuth.login()
 }
 const btn=(s,fn,primary=false)=>button(s,fn,primary?'button':'button button-empty');
 function accountButtons(parent,close){
   const row=make('div','match-connect');
   row.append(btn(T('授权 Lichess','授權 Lichess','Authorize Lichess')+(openingAuth.available?'':' ↗'),()=>{close();authorize()}),btn('Chess.com',()=>{close();open()}));
   parent.append(row)
 }
 function showList(box){
   box.replaceChildren();
   const list=profile.puzzles.slice().sort((a,b)=>Number(!!a.done)-Number(!!b.done)||b.date-a.date);let offset=0;function more(){for(const q of list.slice(offset,offset+100)){
     const name=(q.done?'✓ ':q.missed?'↻ ':'')+'vs '+q.opponent+' · '+(q.date?new Date(q.date).toLocaleDateString():'—')+' · '+(1+(q.ply>>1))+(q.side==='b'?'...':'.');
     box.append(btn(name,()=>practice(q)))
   }
 offset+=100;if(offset<list.length){const next=btn(t('next'),()=>{next.remove();more()});box.append(next)}}more()
 }
 function practice(q){selected=q;notice='';solved=false;pv=[];cursor=0;render()}
 function view(){
   if(selected)return exercise();
   app.className='match-page';
   const wrap=make('section','match-wrap'),form=make('form','match-form'),network=make('select'),name=make('input');
   const last=profile||JSON.parse(localStorage.getItem(prefix())||'null');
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
   wrap.append(make('h1','',title()),form,auth,upload,file);
   if(running){
     name.disabled=network.disabled=submit.disabled=auth.disabled=true;
     wrap.append(btn(T('暂停分析','暫停分析','Pause scan'),()=>{stop=true;controller?.abort()}))
   }
   progress=make('strong','match-progress');report=make('p','',message);report.setAttribute('role','status');
   wrap.append(progress,report,make('small','',T('仅分析已结束的标准对局。结果保存在此设备，保持应用打开以继续分析。','僅分析已結束的標準對局。結果儲存在此裝置，保持應用開啟以繼續分析。','Finished standard games only. Results stay on this device. Keep the app open while scanning.')));
   task=make('div','match-list');wrap.append(task);app.append(wrap);
   if(profile){update();showList(task)}
   else if(last)persist({id:prefix()+':'+last.network+':'+last.user},false).then(p=>{if(p&&!profile&&wrap.isConnected){profile=p;refresh()}}).catch(e=>{report.textContent=fail(e)})
 }
 function exercise(){
   app.className='course-screen';
   const q=selected,b=new Chess(q.fen),header=make('div','course-heading'),grid=make('div','course-grid'),holder=make('div','course-board-holder'),panel=make('section','course-panel');
   header.append(make('h1','','vs '+q.opponent),btn('← '+title(),open));
   grid.append(holder,panel);app.append(header,grid);
   for(const u of pv.slice(0,cursor))playUci(b,u);
   const color=q.side==='w'?'white':'black';
   const answer=async move=>{
     if(!holder.isConnected||solved||busy)return;
     busy=true;
     const u=move.from+move.to+(move.promotion||'');
     let good=u===q.best.moves[0];
     if(!good){
       const result=await engineSearch(q.fen,u);
       if(!holder.isConnected)return;
       if(!result.played){notice=T('请重试','請重試','Please retry');render();return}
       good=cp(result.played)>=cp(q.best)-45
     }
     if(good){solved=true;q.done=true;notice='✓ '+move.san;pv=[u];cursor=1}
     else{q.missed=true;notice=move.san+' · '+T('再试一次','再試一次','Try again')}
     persist(profile).catch(e=>{message=fail(e)});render()
   };
   ground=LocalChessground.Chessground(holder,{fen:b.fen(),orientation:color,turnColor:b.turn()==='w'?'white':'black',check:b.isCheck(),coordinates:true,autoCastle:false,premovable:{enabled:false},movable:{free:false,color:solved?undefined:color,dests:solved?new Map():legalDestinations(b),events:{after:(from,to)=>{
     const choices=b.moves({verbose:true}).filter(m=>m.from===from&&m.to===to);
     if(choices.length===1)return answer(choices[0]);
     const dlg=$('promotion');dlg.replaceChildren(...choices.map(m=>btn(m.san,()=>{dlg.close();answer(m)})));dlg.oncancel=render;dlg.showModal()
   }}}});
   panel.append(make('h2','',title()),make('p','',(q.date?new Date(q.date).toLocaleDateString():'—')+' · '+turnText(q.side)),make('strong','',notice));
   if(!solved){
     panel.append(make('p','',T('找出比实战更好的走法。','找出比實戰更好的走法。','Find a better move than in the game.')),btn(t('hint'),()=>ground.setAutoShapes([{orig:q.best.moves[0].slice(0,2),brush:'blue'}])),btn(StudyCoach.t('revealMove'),()=>{solved=true;q.missed=true;persist(profile).catch(e=>message=fail(e));pv=q.best.moves;cursor=1;render()}))
   }else{
     const score=v=>v.kind==='mate'?'#'+v.score:(v.score/100).toFixed(2);
     for(const [label,line] of [[T('实战','實戰','Played'),q.played],[T('推荐','推薦','Best'),q.best]]){
       const row=make('div','match-line'),board=new Chess(q.fen);row.append(make('strong','',label+' '+score(line)));
       line.moves.slice(0,12).forEach((u,i)=>{playUci(board,u);row.append(btn(board.history().at(-1),()=>{pv=line.moves;cursor=i+1;render()},pv===line.moves&&cursor===i+1))});panel.append(row)
     }
     panel.append(btn(t('startPosition'),()=>{cursor=0;render()}),btn(StudyCoach.t('tryAgain'),()=>practice(q)));
     const next=profile.puzzles.find(a=>!a.done&&a!==q);
     if(next)panel.append(btn(t('next'),()=>practice(next),true))
   }
 }
 return {open,view,title,accountButtons,restore,loginLabel}
})();
