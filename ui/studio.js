'use strict';
const Studio=(()=>{
 const L=studyLexicon.label;
 const home=()=>L('训练主页','訓練首頁','Training home','Trénink','Harjoittelu','Тренировки','Trening','Training','トレーニング');
 const opening=()=>L('开局数据库','開局資料庫','Opening database','Databáze zahájení','Avaustietokanta','База дебютов','Baza debiutów','Eröffnungsdatenbank','定跡データベース');
 const help=()=>L('帮助','說明','Help','Nápověda','Ohje','Помощь','Pomoc','Hilfe','ヘルプ');
 const go=m=>{mode=m;render()};
 function nav(){
   const compact=innerWidth<=1140;
   const buttons=[
     ['home',home(),L('主页','首頁','Home','Domů','Koti','Домой','Start','Start','ホーム')],
     ['opening',opening(),L('棋库','棋庫','Database','Partie','Pelit','База','Baza','Partien','棋譜')],
     ['analysis-board',coachText('analysisBoard'),L('分析','分析','Analysis','Analýza','Analyysi','Анализ','Analiza','Analyse','解析')],
     ['review-library',coachText('history'),L('记录','紀錄','History','Historie','Historia','История','Historia','Verlauf','履歴')],
     ['help',help(),language===3?'Pomoc':help()],
     ['appearance',coachText('settings'),L('设置','設定','Settings','Volby','Asetus','Опции','Opcje','Menü','設定')]
   ];
   for(const [id,name,short] of buttons){
     const n=$(id);n.title=name;n.setAttribute('aria-label',name);
     n.textContent=compact?short:name
   }
   $('help').onclick=()=>go('help');
 }
 function screen(title,back){
   app.className='course-screen engine-studio';
   const header=make('div','course-heading'),grid=make('div','course-grid'),holder=make('div','course-board-holder'),panel=make('section','course-panel study-panel');
   header.append(make('h1','',title),button('← '+L('返回','返回','Back','Zpět','Takaisin','Назад','Wróć','Zurück','戻る'),back,'button button-empty'));
   grid.append(holder,panel);app.append(header,grid);
   return {holder,panel}
 }
 function mount(holder,b,color,choose,lastMove,select){
   const side=b.turn()==='w'?'white':'black';
   ground=LocalChessground.Chessground(holder,{fen:b.fen(),orientation:color,turnColor:side,lastMove,check:b.isCheck(),coordinates:saved.coordinates!=='hide',autoCastle:false,premovable:{enabled:false},events:{select},movable:{free:false,color:choose?side:undefined,dests:choose?legalDestinations(b):new Map(),events:{after:(from,to)=>{
     const choices=b.moves({verbose:true}).filter(m=>m.from===from&&m.to===to);
     if(choices.length===1)return choose(choices[0]);
     const dlg=$('promotion');dlg.replaceChildren(...choices.map(m=>button(t(m.promotion),()=>{dlg.close();choose(m)})));dlg.oncancel=render;dlg.showModal()
   }}}})
 }
 let path=[],ply=0,flip=false,source='masters',net='lichess',username='',colour='w',limit=Infinity,tree,owner='',loading=false,problem='',count=0;
 const memo=new Map(),num=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1});
 let from='',through='',cancel,checkpoint,notice='';
 const userKey=()=>[window.ChessCloud?.userId||'guest',net,username.trim().toLowerCase(),colour,from,through,String(limit)].join('|');
 function positionRows(games,san){
   const prefix=san.length?san.join(' ')+' ':'',rows=new Map(),d={white:0,draws:0,black:0,games:[]};
   for(const g of games){
     if(!g.line.startsWith(prefix))continue;
     const end=g.line.indexOf(' ',prefix.length),m=g.line.slice(prefix.length,end<0?undefined:end);
     if(!m)continue;
     if(!rows.has(m))rows.set(m,{san:m,white:0,draws:0,black:0});
     const key=g.result==='1-0'?'white':g.result==='0-1'?'black':'draws';
     d[key]++;rows.get(m)[key]++;d.games.push(g)
   }
   d.moves=[...rows.values()].sort((a,b)=>(b.white+b.draws+b.black)-(a.white+a.draws+a.black));return d
 }
 let cacheDB;
 const historyDB=()=>cacheDB??=new Promise((resolve,reject)=>{
   const req=indexedDB.open('cb-opening-history-v1',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('history');
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 });
 async function cacheOp(key,data){
   const db=await historyDB();
   return new Promise((resolve,reject)=>{
     const tx=db.transaction('history',data?'readwrite':'readonly'),store=tx.objectStore('history');
     const op=data?store.put(data,key):store.get(key);
     tx.oncomplete=()=>resolve(op.result);tx.onabort=()=>reject(tx.error)
   })
 }
 async function buildTree(fresh=false){
   const user=username.trim().toLowerCase(),cache=userKey();
   if(!/^[a-z0-9_-]{2,40}$/.test(user)||from&&through&&from>through){problem=L('请检查用户名和日期','請檢查使用者名稱和日期','Check username and dates');render();return}
   const since=from?Date.parse(from):0,until=Math.min(Date.now(),through?Date.parse(through)+86399999:Infinity);
   const who=colour==='w'?'white':'black',platform=net,max=limit,seen=new Set();
   const ctl=cancel=new AbortController();
   loading=true;problem=notice='';count=0;owner=user;flip=colour==='b';path=[];ply=0;tree=[];render();
   const refresh=()=>{if(mode==='database'&&source==='player')render()};
   const warn=()=>notice=L('缓存不可用，本次仅在内存中保存','快取無法使用，本次僅存於記憶體','Cache unavailable. This session only.');
   let state=!fresh&&await cacheOp(cache).catch(warn);
   if(!state||typeof state!=='object')state={pages:0,until,stamp:Date.now(),month:0,complete:false};
   checkpoint=state;
   const remember=async rows=>{
     try{
       if(rows.length){await cacheOp(cache+'|'+state.pages,rows);state.pages++}
       await cacheOp(cache,state)
     }catch{warn()}
     refresh()
   };
   const get=async(url,nd=false)=>{
     const headers={Accept:nd?'application/x-ndjson':'application/json'};
     if(nd&&openingAuth.token)headers.Authorization='Bearer '+openingAuth.token;
     const endpoint=location.origin==='http://127.0.0.1:39735'&&url.startsWith('https://api.chess.com/')?new URL(url).pathname:url;
     const timer=setTimeout(()=>ctl.abort(),90000);
     try{
       const r=await fetch(endpoint,{headers,credentials:'omit',redirect:'error',signal:ctl.signal});
       if(!r.ok)throw Error('HTTP '+r.status);
       return nd?(await r.text()).split('\n').filter(Boolean).map(s=>JSON.parse(s)):await r.json()
     }finally{clearTimeout(timer)}
   };
   const add=(uid,line,result,white,black,time)=>{
     if(!uid||seen.has(uid)||!['1-0','0-1','1/2-1/2'].includes(result)||!line||!Number.isFinite(time)||time<since||time>until)return;
     tree.push({uid,white,black,date:new Date(time).toISOString().slice(0,10),result,line:line.trim().replace(/\s+/g,' ')});
     seen.add(uid);count=tree.length
   };
   try{
     if(fresh)await cacheOp(cache,state).catch(warn);
     for(let i=0;i<state.pages;i++){
       const rows=await cacheOp(cache+'|'+i);for(const g of rows){tree.push(g);seen.add(g.uid)}count=tree.length
     }
     if(state.complete||since>until)return;
     if(platform==='lichess'){
       while(count<max&&state.until>=since){
         const before=count;
         const batch=await get('https://lichess.org/api/games/user/'+user+'?color='+who+'&moves=true&clocks=false&sort=dateDesc&max=300&until='+state.until+(since?'&since='+since:''),true);
         for(const g of batch){
           if(count>=max)break;
           if(g.initialFen&&g.initialFen!=='startpos'&&!g.initialFen.startsWith(new Chess().fen().split(' ')[0]+' w KQkq - '))continue;
           if(!g.moves||g.variant!=='standard'||!['mate','resign','draw','outoftime','timeout','stalemate','cheat','variantEnd'].includes(g.status))continue;
           add(g.id,g.moves,!g.winner?'1/2-1/2':g.winner==='white'?'1-0':'0-1',g.players.white.user?.name||'?',g.players.black.user?.name||'?',g.createdAt)
         }
         if(!batch.length)break;
         const next=batch.at(-1).createdAt-1;
         if(!(next<state.until))throw Error('Invalid timestamp');
         state.until=next;await remember(tree.slice(before));if(batch.length<300)break
       }
     }else{
       const base='https://api.chess.com/pub/player/'+user+'/games/';
       const ym=n=>new Date(n).toISOString().slice(0,7).replace('-','/');
       state.months??=(await get(base+'archives')).archives.map(url=>url.slice(-7)).filter(m=>/^\d{4}\/\d\d$/.test(m)&&m>=ym(since)&&m<=ym(until)).sort().reverse();
       while(count<max&&state.month<state.months.length){
         const month=state.months[state.month],before=count;
         const data=await get(base+month);
         for(const g of data.games.sort((a,b)=>b.end_time-a.end_time)){
           if(count>=max)break;
           if(g.rules!=='chess'||g[who]?.username.toLowerCase()!==user||!g.pgn||(/\[FEN "/.test(g.pgn)&&!g.pgn.includes('[FEN "'+new Chess().fen().split(' ')[0]+' w KQkq - ')))continue;
           const result=g.pgn.match(/\[Result "([^"]+)"\]/)?.[1];
           const moves=g.pgn.replace(/\[.*?\]|\{[^}]*\}|\d+\.+|[!?]/g,' ').replace(/(?:1-0|0-1|1\/2-1\/2|\*)\s*$/,'').trim();
           add(g.url,moves,result,g.white.username,g.black.username,g.end_time*1000)
         }
         state.month++;await remember(tree.slice(before))
       }
     }
     state.complete=true;await remember([])
   }catch(e){problem=ctl.signal.aborted?L('已暂停','已暫停','Paused'):String(e.message)}
   finally{loading=false;refresh()}
 }
 let runningRequest;
 const periods={masters:['',''],lichess:['','']};
 function playerHistory(provider,user,side){
   if(!loading){
     net=provider;username=user;colour=side;flip=side==='b';limit=Infinity;
     path=[];ply=count=0;from=through=notice=problem='';tree=checkpoint=null
   }
   source='player';go('database')
 }
 function explorer(){
   const {holder,panel}=screen(opening(),showHub),b=new Chess(),san=path.slice(0,ply);
   runningRequest?.abort();runningRequest=new AbortController();const signal=runningRequest.signal;
   app.classList.add('lab127');panel.className='course-panel db127';
   let last;for(const m of san)last=b.move(m);
   const enter=m=>{if(!b.moves().includes(m))return;path=san.concat(m);ply++;render()};
   mount(holder,b,flip?'black':'white',m=>enter(m.san),last&&[last.from,last.to]);
   const rows=openingLines.filter(r=>san.every((s,i)=>r[2][i]===s)),exact=rows.find(r=>r[2].length===ply);
   const tabs=make('div','tabs127'),nav=make('div','nav127'),line=make('div','score127'),out=make('div','db-results');
   for(const [key,name] of [['masters',L('大师库','大師庫','Masters')],['lichess','Lichess'],['player',L('棋手','棋手','Player')],['eco','ECO']]){
     const el=button(name,()=>{source=key;render()},'plain127');el.setAttribute('aria-pressed',String(source===key));tabs.append(el)
   }
   panel.append(tabs);
   if(source==='player'){
     const form=make('form','player127');
     const picker=(pairs,val,fn)=>{const s=make('select');for(const [v,k] of pairs)s.add(new Option(k,v));s.value=val;s.onchange=()=>{tree=null;checkpoint=null;count=0;fn(s.value);render()};form.append(s)};
     picker([['lichess','Lichess'],['chess','Chess.com']],net,v=>net=v);
     const field=make('input');field.placeholder=L('用户名','使用者名稱','Username');field.value=username;field.required=true;field.oninput=()=>{username=field.value;checkpoint=null;tree=null;count=0;out.replaceChildren();if(!loading)submit.textContent=L('生成棋库','建立棋庫','Build tree')};form.append(field);
     picker([['w',L('执白','執白','White')],['b',L('执黑','執黑','Black')]],colour,v=>colour=v);
     const dates=make('div','range127');
     for(const [label,v,fn] of [[L('开始','開始','From'),from,s=>from=s],[L('结束','結束','Through'),through,s=>through=s]]){
       const f=make('input'),l=make('label','',label);f.type='date';f.value=v;f.onchange=()=>{fn(f.value);tree=null;checkpoint=null;count=0;render()};l.append(f);dates.append(l)
     }
     form.append(dates);
     picker([['Infinity',L('全部历史','全部歷史','All games')],['50','50'],['200','200'],['1000','1000']],String(limit),v=>limit=Number(v));
     const submit=button(loading?L('暂停','暫停','Pause')+' · '+count:checkpoint?.complete?L('重新抓取','重新擷取','Refresh'):checkpoint?L('继续读取','繼續讀取','Resume'):L('生成棋库','建立棋庫','Build tree'),null,'plain127');
     submit.type='submit';for(const el of form.elements)el.disabled=loading;
     form.onsubmit=e=>{e.preventDefault();if(loading)cancel.abort();else buildTree(!!checkpoint?.complete)};
     form.append(submit);
     const filter=make('details','player-filters');filter.open=!count||loading||!checkpoint?.complete;
     filter.append(make('summary','',((owner&&tree)?owner+' · '+count:L('棋手对局','棋手對局','Player games'))+' · '+(from||'…')+' – '+(through||'…')+' UTC'),form);
     panel.append(filter);
     if(problem||notice)panel.append(make('small','',problem||notice));

   }
   path.forEach((s,i)=>line.append(button((i%2?'':(1+i/2)+'. ')+s,()=>{ply=i+1;render()},i===ply-1?'active127':'plain127')));
   if(exact)panel.append(make('strong','db-title',exact[0]+' · '+exact[1]));
   if(path.length)panel.append(line);
   for(const [txt,n] of [['⏮',0],['‹',ply-1],['›',ply+1],['⏭',path.length]]){
     const btn=button(txt,()=>{ply=n;render()},'plain127');btn.disabled=n<0||n>path.length||n===ply;nav.append(btn)
   }
   nav.append(button('⇅',()=>{flip=!flip;render()},'plain127'),button(t('analyze'),()=>{analysis={standalone:true,returnMode:'database',fen:new Chess().fen(),orientation:flip?'b':'w',engineOn:true,lines:[{caption:'PGN',moves:b.history({verbose:true}).map(uci)}],selected:0,ply};go('analysis')},'plain127'));
   panel.append(out,nav);line.scrollTop=line.scrollHeight;
   const empty=()=>out.replaceChildren(make('p','',L('当前局面没有对局','目前局面沒有對局','No games in this position')));
   const total=r=>r.white+r.draws+r.black;
   function table(d){
     if(!d||!total(d))return empty();
     out.replaceChildren();
     const header=make('div','db-row labels127');for(const h of [L('走法','走法','Move'), '%',L('对局','對局','Games'),L('白胜 / 和 / 黑胜','白勝 / 和 / 黑勝','White / Draw / Black')])header.append(make('span','',h));out.append(header);
     for(const r of [...d.moves,d]){
       const row=r===d?make('div','db-row total127'):button('',()=>enter(r.san),'db-row');
       const bar=make('div','wdl127');
       for(const k of ['white','draws','black']){
         const n=r[k]/total(r)*100,cell=make('span','',n>12?Math.round(n)+(n>20?'%':''):'');cell.style.width=n+'%';bar.append(cell)
       }
       bar.title=[r.white,r.draws,r.black].join(' / ');
       row.append(make('strong','',r.san||'Σ'),make('span','',Math.round(total(r)*100/total(d))+'%'),make('span','',num.format(total(r))),bar);out.append(row)
     }
     const games=d.games||d.topGames||d.recentGames||[];let offset=0;const more=()=>{for(const g of games.slice(offset,offset+30)){
       const label=[g.white.name||g.white,g.black.name||g.black,g.result||(g.winner==='white'?'1–0':g.winner==='black'?'0–1':'½–½'),g.year||g.date||g.month].join('  ·  ');
       if(g.line)out.append(button(label,()=>{path=g.line.split(' ');ply=san.length;render()},'db-game'));
       else{const a=make('a','db-game',label);a.href='https://lichess.org/'+(source==='masters'?'import/master/':'game/')+encodeURIComponent(g.id)+'/'+(flip?'black':'white')+(ply?'?fen='+encodeURIComponent(b.fen()):'');a.target='_blank';a.rel='noopener';out.append(a)}
     }offset+=30;if(offset<games.length){const next=button(t('next'),()=>{next.remove();more()},'db-game');out.append(next)}};more()
   }
   if(source==='player'){if(tree)table(positionRows(tree,san));return}
   if(source==='eco'){
     const counts=new Map();
     for(const [,name,moves] of rows){const m=moves[ply];if(!m)continue;const r=counts.get(m)||{name,n:0,len:Infinity};if(moves.length<r.len){r.len=moves.length;r.name=name}r.n++;counts.set(m,r)}
     for(const [m,v] of [...counts].sort((a,b)=>b[1].n-a[1].n))out.append(button(m+'   '+v.name+' · '+v.n,()=>enter(m),'db-game'));
     if(!counts.size)empty();return
   }
   const bounds=periods[source],annual=source==='masters';
   const filters=make('details','player-filters'),period=make('form','range127');
   filters.append(make('summary','',bounds.some(Boolean)?(bounds[0]||'…')+' – '+(bounds[1]||'…'):L('全部历史','全部歷史','All years')),period);
   const fields=[L('开始','開始','From'),L('结束','結束','Through')].map((label,i)=>{
     const l=make('label','',label),f=make('input');f.type=annual?'number':'month';
     if(annual){f.min='1000';f.max=new Date().getFullYear();f.placeholder='YYYY'}
     f.value=bounds[i];l.append(f);period.append(l);return f
   });
   const apply=button(L('筛选','篩選','Apply'),null,'plain127');apply.type='submit';
   period.append(apply,button(L('全部历史','全部歷史','All years'),e=>{e.preventDefault();periods[source]=['',''];render()},'plain127'));
   period.onsubmit=e=>{e.preventDefault();const [a,z]=fields.map(f=>f.value);
     if(a&&z&&a>z){fields[1].setCustomValidity(L('结束日期早于开始日期','結束日期早於開始日期','End precedes start'));fields[1].reportValidity();return}
     periods[source]=[a,z];render()
   };
   period.oninput=()=>fields[1].setCustomValidity('');
   panel.insertBefore(filters,tabs.nextSibling);
   const url='https://explorer.lichess.ovh/'+source+'?moves=16&play='+b.history({verbose:true}).map(uci).join(',')+(bounds[0]?'&since='+bounds[0]:'')+(bounds[1]?'&until='+bounds[1]:'');
   if(memo.has(url))return table(memo.get(url));
   out.textContent='…';
   const timeout=setTimeout(()=>runningRequest?.signal===signal&&runningRequest.abort(),16000);
   const headers=!annual&&openingAuth.token?{Authorization:'Bearer '+openingAuth.token}:{};
   fetch(url,{headers,signal,credentials:'omit',redirect:'error'}).then(async r=>{
     if(r.status===401&&!annual){
       if(out.isConnected)out.replaceChildren(button(L('授权 Lichess','授權 Lichess','Authorize Lichess'),()=>openingAuth.available?openingAuth.login():window.open('https://lichess.org/analysis','_blank','noopener')));
       return
     }
     if(!r.ok)throw Error('HTTP '+r.status);const data=await r.json();if(memo.size>=128)memo.delete(memo.keys().next().value);memo.set(url,data);if(out.isConnected)table(data)}).catch(e=>{if(out.isConnected)out.replaceChildren(make('p','',L('数据库暂时不可用','資料庫暫時不可用','Database unavailable')+' · '+e.message),button('↻',render))}).finally(()=>clearTimeout(timeout))
 }
 const uci=m=>m.from+m.to+(m.promotion||'');
 function directory(title){
   app.className='match-page study-index';const box=make('section','match-wrap');
   box.append(make('h1','',title));app.append(box);return box
 }
 function manual(){
   const box=directory(help());
   const copy=[
    ['新手与中局','先看章节导读，打开示范局，逐步查看棋谱和评注。练习时先判断轮到哪方，再点起点和终点或拖动。中局题要比较候选着，想清对手的回应。章末测验不提示主题。','Beginner and strategy','Start with the chapter notes. Open a model game and step through the moves and comments. Check whose turn it is, then drag or tap two squares. Compare the candidate plans and predict the reply. Try the mixed test without topic clues.'],
    ['开局训练与数据库','从主页进入开局训练，导入 PGN 并选择执棋方。按章节学习新路线，到期后复习。顶部数据库可直接走棋，数字表示本地收录的变化数。大师库按实战胜和负统计，需要联网。','Openings','Use the home card to import a PGN and choose your side. Learn a chapter and return when reviews are due. In the top database play either side. ECO counts named lines. Master games requires a connection and shows actual results.'],
    ['残局','点章节看初始局面，点路线标题逐步阅读。学习时先看示范，再独立走出关键步。复习按钮在到期时启用。暂停的路线需恢复后才会重新排入。','Endgames','Open a chapter, then a line title to read the position. Learn shows a model before asking for key moves. Review unlocks when due. Resume paused lines to include them again.'],
    ['战术与实战','战术训练可连接 Lichess，计分前检查开关。错题复习中选择实战对局，输入棋手名并扫描。保持应用运行，扫描可暂停。下一次启动自动检查该棋手的新对局。','Tactics and games','Connect Lichess for tactics and check Rated before starting. In Mistake review open Games, enter a player and scan. Leave the app running or pause. The next launch checks this player again.'],
    ['错题复习','从出错前一步重做。答错或看提示后需独立重做。连续答对后，间隔依次为 4 小时、1 天、3 天、7 天，第 5 次通过后掌握。再次出错重新开始。重练不会提交战术评分。','Mistake review','Replay the missed decision. Retry independently after a miss or hint. Clean solves schedule the next repetition in 4 hours, 1 day, 3 days and 7 days. Five clean solves retire a card. Another miss resets it. Retries do not submit ratings.'],
    ['分析、记录与同步','分析棋盘可以自由试走。做题记录可找回已做的新手题。右上角登录同一训练账号同步，游客记录保存在本机。在设置中更换主题、棋子和语言。','Analysis and progress','Try alternatives on the analysis board. Solve history reopens beginner attempts. Sign in with the same training account to sync devices. Guest data stays local. Change theme, pieces and language in Settings.']
   ];
   if(language===1)[
     ['新手與中局','先看章節導讀，打開示範對局逐步閱讀棋譜與評註。確認輪到哪一方，點起點和終點或拖曳棋子。中局題要比較候選著，預測對手的回應。章末測驗不提示主題。'],
     ['開局訓練與資料庫','從首頁進入開局訓練，匯入 PGN 並選擇執棋方。按章節學習新路線，到期後複習。頂部資料庫可直接走棋，數字表示本機收錄的變化數。大師庫按實戰勝和負統計，需要連線。'],
     ['殘局','點章節看初始局面，點路線標題逐步閱讀。學習時先看示範，再獨立走出關鍵步。複習按鈕在到期時啟用。暫停的路線需恢復後才會重新排入。'],
     ['戰術與實戰','戰術訓練可連結 Lichess，計分前檢查開關。在錯題複習選擇實戰對局，輸入棋手名並掃描。保持程式開啟，掃描可暫停。下一次啟動會自動檢查新對局。'],
     ['錯題複習','從出錯前一步重做。答錯或看提示後需獨立重做。連續答對後，間隔依次為 4 小時、1 天、3 天、7 天，第 5 次通過後掌握。再次出錯重新開始。重練不會提交戰術評分。'],
     ['分析、記錄與同步','分析棋盤可以自由試走。解題記錄可找回已做的新手題。右上角登入同一訓練帳號同步，訪客記錄儲存在本機。在設定中更換主題、棋子和語言。']
   ].forEach((pair,i)=>copy[i].splice(0,2,...pair));
   copy.forEach((row,i)=>{const d=make('details'),j=language<2?0:2;d.open=i===0;d.append(make('summary','',row[j]),make('p','',row[j+1]));box.append(d)})
 }
 return {playerHistory,home,help,nav,manual,explorer,go,directory,screen,mount,L,uci}
})();
