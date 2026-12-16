'use strict';
const LichessTraining=(()=>{
 const key='cb-puzzle-login',api='https://lichess.org/api/';
 const L=(a,b,c)=>[a,b][language]||c;
 const btn=(label,fn,primary=false)=>button(label,fn,primary?'button':'button button-empty');
 let player='',rating,session,status='',link='',waiting=false,angle='mix',level='normal',rated=false;
 const active=()=>mode==='lichess-training';
 const redraw=()=>{if(active())render()};
 const login=()=>L('使用 Lichess 登录','使用 Lichess 登入','Sign in with Lichess');
 const label=()=>hubLabels[language][3];
 const connected=()=>!!player&&openingAuth.puzzles;
 const error=e=>e.status===429?L('请求过多，请稍后再试','請求過多，請稍後再試','Rate limited. Try later.'):L('连接失败','連線失敗','Connection failed')+(e.status?' · HTTP '+e.status:'');
 async function request(path,auth,body){
   const headers={Accept:'application/json'},ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),24000);
   try{
     if(auth){
       if(!openingAuth.puzzles)throw Object.assign(Error(),{status:401});
       headers.Authorization='Bearer '+openingAuth.token
     }
     if(body)headers['Content-Type']='application/json';
     const r=await fetch(api+path,{headers,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal,method:body?'POST':'GET',body:body?JSON.stringify(body):undefined});
     if(!r.ok)throw Object.assign(Error(),{status:r.status});
     return await r.json()
   }finally{clearTimeout(timeout)}
 }
 function open(){choosing='';mode='lichess-training';render()}
 async function authorize(){
   if(waiting)return;
   try{
     status='';
     if(openingAuth.available){sessionStorage.removeItem('reviewOAuth');sessionStorage.setItem(key,'1')}
     link=await openingAuth.login(!openingAuth.available,true);redraw()
   }catch(e){sessionStorage.removeItem(key);status=error(e);redraw()}
 }
 async function finish(code){
   waiting=true;status='';redraw();
   try{
     if(!await openingAuth.finish(code)||!openingAuth.puzzles)throw Error();
     const identity=openingAuth.token;
     const account=await request('account',true);
     if(!account.username||identity!==openingAuth.token)throw Error();
     player=account.username;rating=account.perfs?.puzzle?.rating;link='';session=null;rated=true
   }catch(e){player='';status=L('授权失败，请重新登录','授權失敗，請重新登入','Authorization failed. Sign in again.')}
   finally{waiting=false;redraw()}
 }
 function restore(){
   if(!sessionStorage.getItem(key))return false;
   sessionStorage.removeItem(key);
   const p=new URLSearchParams(location.search);
   if(!p.has('state')||!(p.has('code')||p.has('error')))return false;
   mode='lichess-training';finish();return true
 }
 function prepare({game,puzzle}){
   const b=new Chess();
   let last;
   for(const san of game.pgn.trim().split(/\s+/))last=b.move(san);
   const fen=b.fen(),side=b.turn(),moves=puzzle.solution;
   if(!last||!moves.length||!puzzle.id)throw Error();
   for(const u of moves)playUci(b,u);
   return {fen,side,last:[last.from,last.to],moves,id:puzzle.id,rating:puzzle.rating}
 }
 async function start(auth){
   if(waiting)return;
   waiting=true;status='';redraw();
   try{
     const path='puzzle/batch/'+angle;
     const owner=auth?player:'',identity=auth?openingAuth.token:null;
     const data=await request(path+'?nb=10&difficulty='+level,auth);
     if(auth&&(!connected()||identity!==openingAuth.token||owner!==player))throw Error();
     const queue=[];
     for(const entry of data.puzzles){
       try{const q=prepare(entry);if(!queue.some(x=>x.id===q.id))queue.push(q)}catch{}
     }
     if(!queue.length)throw Object.assign(Error(),{status:404});
     if(auth)rating=data.glicko?.rating??rating;
     session={path,auth,rated:auth&&rated,owner:auth?player:'',queue,i:0,results:[],cursor:0,phase:'play'}
   }catch(e){status=e.status===404?L('该分类暂无题目，请换一个主题。','此分類暫無題目，請換一個主題。','No puzzles for this selection. Choose another theme.'):error(e);if(auth&&[401,403].includes(e.status)){player='';openingAuth.logout()}}
   finally{waiting=false;redraw()}
 }
 function record(s,win){
   if(!win&&typeof Mistakes!=='undefined')Mistakes.tactic(s);
   if(s.results[s.i])return;
   const q=s.queue[s.i],item={win,id:q.id,pending:s.auth};
   s.results.push(item);
   if(!s.auth)return;
   if(!connected()||s.owner!==player){item.pending=false;item.failed=true;return}
   request(s.path+'?nb=0',true,{solutions:[{id:q.id,win,rated:s.rated&&!q.hinted}]}).then(data=>{
     const result=data.rounds?.find(r=>r.id===q.id);
     if(!result||result.win!==win)throw Error();
     item.diff=result.ratingDiff;
     if(s.owner===player)rating=data.glicko?.rating??rating
   }).catch(()=>{item.failed=true}).finally(()=>{
     item.pending=false;
     if(s===session&&s.phase==='review'){redraw();auto(s)}
   })
 }
 function next(s){
   if(s!==session||s.phase!=='review'||s.results[s.i].pending)return;
   s.i++;s.line=null;s.wrong='';s.cursor=0;s.phase=s.i===s.queue.length?'end':'play';redraw()
 }
 function auto(s){
   if(!saved.autoAdvance||s.results[s.i]?.failed||!s.results[s.i]?.win||s.results[s.i].pending)return;
   const token=playback;
   setTimeout(()=>{if(active()&&playback===token&&saved.autoAdvance&&!document.querySelector('dialog[open]'))next(s)},1000)
 }
 let dailyCache;
 function daily(wrap){
   const today=new Date().toISOString().slice(0,10);
   if(dailyCache?.day!==today)dailyCache={day:today,promise:request('puzzle/daily',false).then(prepare)};
   dailyCache.promise.then(q=>{
     if(!wrap.isConnected||waiting||link)return;
     const tile=btn('',()=>{session={queue:[{...q}],i:0,results:[],cursor:0,phase:'play',auth:false,rated:false};render()});
     tile.className='lp-daily';
     const thumb=make('div','lp-thumb'),caption=make('div');
     caption.append(make('strong','',L('每日一题','每日一題','Puzzle of the day')),make('p','',turnText(q.side)));
     tile.append(thumb,caption);wrap.append(tile);
     ground=LocalChessground.Chessground(thumb,{fen:q.fen,viewOnly:true,coordinates:false,orientation:q.side==='w'?'white':'black',lastMove:q.last,drawable:{enabled:false}})
   }).catch(()=>{dailyCache=null})
 }
 let choosing='';
 const catalogue=[
 [['阶段','階段','Phases'],'mix opening middlegame endgame rookEndgame bishopEndgame pawnEndgame knightEndgame queenEndgame queenRookEndgame','综合 开局 中局 残局 车残局 象残局 兵残局 马残局 后残局 后车残局'],
 [['战术手段','戰術手段','Motifs'],'advancedPawn attackingF2F7 capturingDefender discoveredAttack doubleCheck exposedKing fork hangingPiece kingsideAttack pin queensideAttack sacrifice skewer trappedPiece','深入的兵 攻击f2/f7 消除防守 闪击 双将 暴露的王 捉双 无保护子 王翼进攻 牵制 后翼进攻 弃子 串击 困子'],
 [['进阶战术','進階戰術','Advanced'],'attraction clearance collinearMove discoveredCheck defensiveMove deflection interference intermezzo quietMove xRayAttack zugzwang','引入 腾空 同线移动 闪将 防守 引离 干扰 中间着 静着 X光攻击 迫移'],
 [['将杀','將殺','Mates'],'mate mateIn1 mateIn2 mateIn3 mateIn4 mateIn5','将杀 一步杀 两步杀 三步杀 四步杀 五步及以上'],
 [['杀王模式','殺王模式','Mate patterns'],'anastasiaMate arabianMate backRankMate balestraMate blindSwineMate bodenMate cornerMate doubleBishopMate dovetailMate epauletteMate hookMate killBoxMate pillsburysMate morphysMate operaMate swallowstailMate triangleMate vukovicMate smotheredMate',''],
 [['特殊走法','特殊走法','Special moves'],'castling enPassant promotion underPromotion','王车易位 吃过路兵 升变 低升变'],
 [['局面目标','局面目標','Objectives'],'equality advantage crushing','均势 优势 胜势'],
 [['路线长度','路線長度','Length'],'oneMove short long veryLong','一步 短路线 长路线 超长路线'],
 [['棋手','棋手','Players'],'master masterVsMaster superGM','大师 大师对局 超级特级大师']
 ];
 const themeNames=()=>new Map(catalogue.flatMap(([,keys,zh])=>keys.split(' ').map((k,i)=>[k,language===0&&zh?zh.split(' ')[i]:PatternLessons.names[k]?.[0]||({mix:'Mixed',xRayAttack:'X-ray attack',superGM:'Super GM',attackingF2F7:'Attacking f2 / f7',mateIn5:'Mate in 5+'})[k]||k.replace(/([a-z])([A-Z0-9])/g,'$1 $2').replace(/^./,s=>s.toUpperCase())])));
 const family=s=>s.normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/[^\w-]+/g,'_').replace(/_+$/,'');
 let openingMap;
 function chooseAngle(){
   app.className='match-page study-index';
   const shell=make('section','match-wrap pick127'),body=make('div'),input=make('input'),titles=themeNames();
   const select=k=>{angle=k;choosing='';status='';redraw()};
   shell.append(btn('← '+label(),()=>{choosing='';redraw()}),make('h1','',choosing==='themes'?L('战术主题','戰術主題','Puzzle themes'):L('按开局训练','按開局訓練','By openings')));
   input.type='search';input.placeholder=L('搜索','搜尋','Search');shell.append(input,body);
   function refresh(){
     const q=input.value.trim().toLowerCase();body.replaceChildren();
     const add=(name,rows)=>{
       const found=rows.filter(([k,v])=>!q||(k+' '+v).toLowerCase().includes(q));
       if(!found.length)return;
       const grid=make('div','grid127');body.append(make('h2','',name),grid);
       for(const [k,v] of found){const el=btn(v,()=>select(k));el.setAttribute('aria-pressed',String(k===angle));grid.append(el)}
     };
     if(choosing==='themes')for(const [head,keys] of catalogue)add(L(...head),keys.split(' ').map(k=>[k,titles.get(k)]));
     else{
       if(!openingMap){
         openingMap=new Map();
         for(const [,title] of openingLines){const root=title.split(':')[0];if(!openingMap.has(root))openingMap.set(root,new Map());const group=openingMap.get(root);group.set(family(root),root);if(title.includes(':')){const sub=title.split(':')[1].split(',')[0].trim();group.set(family(root+' '+sub),sub)}}
       }
       for(const [name,rows] of [...openingMap].sort((a,b)=>b[1].size-a[1].size)){
         const visible=[...rows].filter(([id,v])=>!q||(id+' '+name+' '+v).toLowerCase().includes(q));
         if(!visible.length)continue;
         const details=make('details'),head=make('summary','',name+' · '+visible.length);
         details.append(head);body.append(details);details.ontoggle=()=>{if(details.open&&details.childElementCount===1){const group=make('div','grid127');for(const [id,v] of visible)group.append(btn(v,()=>select(id)));details.append(group)}};
       }
     }
   }
   input.oninput=refresh;refresh();app.append(shell)
 }
 function lobby(){
   if(choosing)return chooseAngle();
   app.className='match-page lp-space';
   const shell=make('div','lp-shell'),hero=make('header','lp-hero'),wrap=make('section','match-wrap lp-lobby');
   hero.append(make('span','lp-brand','Lichess'),make('h1','',label()));
   shell.append(hero,wrap);
   if(connected()){
     const account=make('div','lp-account');
     account.append(make('strong','',player),make('b','',String(rating??'')),btn(L('断开连接','中斷連線','Disconnect'),()=>{openingAuth.logout();player='';rating=null;rated=false;redraw()}));wrap.append(account)
   }else{
     wrap.append(btn(login(),authorize,true));
     if(link){
       const address=make('input'),input=make('input');
       address.value=link;address.readOnly=true;address.onclick=()=>address.select();
       input.placeholder=L('一次性授权码','一次性授權碼','One-time code');input.autocomplete='off';
       wrap.append(make('p','',L('在浏览器打开链接，授权后将一次性授权码粘贴到这里。','在瀏覽器開啟連結，授權後將一次性授權碼貼到這裡。','Open the link in your browser and paste the one-time code here.')),address);
       wrap.append(openingAuth.nativeLink(address,L));
       wrap.append(input,btn(L('连接','連接','Connect'),()=>finish(input.value.trim())))
     }
   }
   const fields=make('div','lp-fields');wrap.append(fields);
   function picker(name,names,values,current,change){
     const el=make('select');
     values.forEach((v,i)=>el.add(new Option(names[i],v)));el.value=current;el.onchange=()=>change(el.value);const group=make('div');el.setAttribute('aria-label',name);group.append(make('small','',name),el);fields.append(group)
   }
   const picks=make('div','lp-picks');fields.before(picks);
   picks.append(btn(L('战术主题','戰術主題','Puzzle themes')+' ›',()=>{choosing='themes';redraw()}),btn(L('按开局训练','按開局訓練','By openings')+' ›',()=>{choosing='openings';redraw()}));
   fields.append(make('strong','',themeNames().get(angle)||angle.split('_').join(' ')));
   picker(L('难度','難度','Difficulty'),L('最简单 较简单 标准 较难 最难','最簡單 較簡單 標準 較難 最難','Easiest Easier Normal Harder Hardest').split(' '),['easiest','easier','normal','harder','hardest'],level,v=>level=v);
   if(connected()){
     const row=make('label','lp-rated'),check=make('input');check.type='checkbox';check.checked=rated;check.onchange=()=>rated=check.checked;
     row.append(make('strong','',L('积分模式','積分模式','Rated')),check);
     const note=make('small','lp-note');
     function updateNote(){
       note.textContent=rated?L('影响 Lichess 积分。首次答错或查看答案记负，先用提示则不计分。','影響 Lichess 積分。首次答錯或查看答案記負，先用提示則不計分。','Affects your Lichess rating. A mistake or reveal counts as a loss. Using a hint first makes it unrated.'):L('提交结果，不影响 Lichess 积分。','提交結果，不影響 Lichess 積分。','Results are sent without changing your Lichess rating.');
     }
     check.addEventListener('change',updateNote);updateNote();
     wrap.append(row,note,btn(hubLabels[language][11],()=>start(true),true))
   }else wrap.append(btn(L('游客练习','訪客練習','Practice as guest'),()=>start(false)));
   if(status&&!waiting){
     const rows=Object.values(patternBank).flat().filter(q=>{
       const meta=practiceIndex[q.game.split(' · ')[1]];
       if(!meta)return false;
       const [opening,tags]=meta;
       const [group,sub]=opening.split(':');
       return angle==='mix'||tags.includes(angle)||angle==='mate'||angle===family(group)||(sub&&angle===family(group+' '+sub.split(',')[0].trim()))
     });
     if(rows.length)wrap.append(btn(L('离线练习 · 不计分','離線練習 · 不計分','Offline · Unrated')+' ('+rows.length+')',()=>{
       const queue=rows.map(q=>({fen:q.fen,side:q.fen.split(' ')[1],moves:q.line,id:q.game.split(' · ')[1]}));
       for(let i=queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]}
       session={queue:queue.slice(0,10),i:0,results:[],cursor:0,phase:'play',auth:false,rated:false};status='';render()
     }))
   }
   wrap.append(make('p','',waiting?'…':status));wrap.inert=waiting;app.append(shell);if(!link&&!waiting)daily(shell)
 }
 function view(){
   const s=session;
   if(!s)return lobby();
   const close=()=>{session=null;open()};
   if(s.phase==='end'){
     app.className='match-page lp-space';
     const box=make('section','match-wrap round-summary'),dots=make('div','round-dots');
     s.results.forEach((v,i)=>dots.append(make('span',v.win?'clean':'again',(i+1)+(v.win?' ✓':' ×'))));
     box.append(make('h1','',L('本轮结束','本輪結束','Session complete')),make('strong','round-score',s.results.filter(v=>v.win).length+' / '+s.results.length),dots);
     if(s.results.some(v=>v.failed))box.append(make('p','',L('部分结果未确认','部分結果未確認','Some submissions were not confirmed.')));
     box.append(btn(t('back'),close,true));app.append(box);return
   }
   const q=s.queue[s.i],b=new Chess(q.fen),line=s.line||q.moves,review=s.phase==='review',result=s.results[s.i];
   let last=q.last;
   for(const u of line.slice(0,s.cursor)){const m=playUci(b,u);last=[m.from,m.to]}
   app.className='course-screen engine-studio lp-play lp-space';
   const header=make('div','course-heading'),grid=make('div','course-grid'),holder=make('div','course-board-holder'),panel=make('section','course-panel lp-panel');
   header.append(make('h1','',label()+' · '+(s.i+1)+' / '+s.queue.length),btn('← Lichess',close));
   const turn=make('div','lp-turn'),symbol=make('span','',q.side==='w'?'♔':'♚');
   const message=review?(result.win?L('正确','正確','Correct'):L('解答','解答','Solution')):s.wrong?s.wrong+' · '+L('再试一次','再試一次','Try again'):s.phase==='reply'?'✓':turnText(q.side);
   turn.append(symbol,make('strong',s.wrong&&!review?'lp-wrong':'',message));
   if(!review&&s.phase==='play')turn.append(make('span','',L('找到最佳走法','找到最佳走法','Find the best move')));
   header.append(turn);
   grid.append(holder,panel);app.append(header,grid);
   const color=q.side==='w'?'white':'black';
   function choose(move){
     if(!holder.isConnected||s.phase!=='play')return;
     const u=move.from+move.to+(move.promotion||'');
     const expected=q.moves[s.cursor];
     const test=new Chess(b.fen());playUci(test,u);
     const mate=test.isCheckmate();
     if(!mate&&u!==expected){
       record(s,false);s.wrong=move.san;redraw();return
     }
     s.wrong='';s.cursor++;
     if(mate||s.cursor===q.moves.length){
       if(u!==expected)s.line=q.moves.slice(0,s.cursor-1).concat(u);
       record(s,true);s.phase='review';redraw();auto(s);return
     }
     s.phase='reply';redraw();
     setTimeout(()=>{if(s!==session||s.phase!=='reply')return;
       s.cursor++;s.phase=s.cursor===q.moves.length?'review':'play';
       if(s.phase==='review'){record(s,true);auto(s)}
       redraw()
     },440)
   }
   const playing=s.phase==='play';
   ground=LocalChessground.Chessground(holder,{fen:b.fen(),orientation:color,turnColor:b.turn()==='w'?'white':'black',lastMove:last,check:b.isCheck(),coordinates:saved.coordinates!=='hide',autoCastle:false,premovable:{enabled:false},movable:{free:false,color:playing?color:undefined,dests:playing?legalDestinations(b):new Map(),events:{after:(from,to)=>{
     const choices=b.moves({verbose:true}).filter(m=>m.from===from&&m.to===to);
     if(choices.length===1)return choose(choices[0]);
     const dlg=$('promotion');dlg.replaceChildren(...choices.map(m=>btn(t(m.promotion),()=>{dlg.close();choose(m)})));dlg.oncancel=render;dlg.showModal()
   }}}});
   const info=make('div','lp-info');
   info.append(make('span','',s.owner||'Lichess'),make('strong','',s.auth?String(rating??''):'♟'),make('span','','#'+q.id));
   if(s.rated&&q.hinted)info.lastChild.textContent=L('本题不计分','本題不計分','Unrated');
   const trail=make('div','lp-trail');
   s.queue.forEach((v,i)=>trail.append(make('span',s.results[i]?(s.results[i].win?'win':'loss'):i===s.i?'now':'')));
   if(s.auth)info.classList.add(s.rated&&!q.hinted?'lp-scored':'lp-casual');
   panel.append(trail,info);
   if(!review){


     if(playing)panel.append(
       btn(t('hint'),()=>{
         if(!result)q.hinted=true;
         ground.setAutoShapes([{orig:q.moves[s.cursor].slice(0,2),brush:'blue'}]);
         if(s.rated&&!result)info.lastChild.textContent=L('本题不计分','本題不計分','Unrated')
       }),btn(StudyCoach.t('revealMove'),()=>{record(s,false);s.phase='review';s.cursor=1;redraw()}))
   }else{

     info.firstChild.textContent+=' · '+q.rating+(s.rated&&!q.hinted&&Number.isFinite(result.diff)?' ('+(result.diff>0?'+':'')+result.diff+')':'');
     if(result.failed)panel.append(make('p','lp-wrong',L('提交未确认','提交未確認','Submission unconfirmed')));
     const go=btn(result.pending?'…':s.i+1===s.queue.length?L('完成','完成','Finish'):t('next'),()=>{s.line=null;s.wrong='';next(s)},true);
     go.disabled=!!result.pending;panel.append(go);
     const moves=make('div','match-line'),probe=new Chess(q.fen);
     line.forEach((u,i)=>{const m=playUci(probe,u);moves.append(btn(m.san,()=>{s.cursor=i+1;render()},s.cursor===i+1))});
     const nav=make('div','review-nav');
     for(const [icon,index] of [['⏮',0],['‹',s.cursor-1],['›',s.cursor+1],['⏭',line.length]]){
       const el=btn(icon,()=>{s.cursor=index;render()});el.disabled=index<0||index>line.length||index===s.cursor;nav.append(el)
     }
     panel.append(moves,btn(t('analyze'),()=>{analysis={standalone:true,returnMode:'lichess-training',fen:q.fen,orientation:q.side,engineOn:true,lines:[{label:'bestLine',moves:line.slice()}],selected:0,ply:s.cursor};mode='analysis';render()}),nav)
   }
 }
 return {open,view,restore}
})();

