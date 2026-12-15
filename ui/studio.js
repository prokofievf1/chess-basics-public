'use strict';
const Studio=(()=>{
 const L=(a,b,c,...more)=>[a,b,c,...more][language]||c;
 const home=()=>L('训练主页','訓練首頁','Training home','Trénink','Harjoittelu','Тренировки','Trening','Training','トレーニング');
 const opening=()=>L('开局数据库','開局資料庫','Opening database','Databáze zahájení','Avaustietokanta','База дебютов','Baza debiutów','Eröffnungsdatenbank','定跡データベース');
 const help=()=>L('帮助','說明','Help','Nápověda','Ohje','Помощь','Pomoc','Hilfe','ヘルプ');
 const go=m=>{mode=m;render()};
 function nav(){
   for(const [id,name,short] of [['home',home(),coachText('home')],['opening',opening(),L('棋库','棋庫','Database')],['help',help(),help()]]){
     const n=$(id);n.title=name;n.setAttribute('aria-label',name);
     n.textContent=innerWidth<=750?short:name
   }
   $('help').onclick=()=>go('help');
 }
 function diagram(fen){
   const el=make('span','study-map');el.setAttribute('aria-hidden','true');
   const [ranks,turn]=fen.split(' ');let i=0;
   for(const ch of ranks.replaceAll('/','')){
     if(+ch){i+=+ch;continue}
     const j=turn==='b'?63-i:i,icon=make('i');
     icon.style.cssText='grid-area:'+(1+(j>>3))+'/'+(1+j%8)+';background-image:var(---'+(ch===ch.toUpperCase()?'white':'black')+'-'+themeRoles[ch.toUpperCase()].toLowerCase()+')';
     el.append(icon);i++
   }
   return el
 }
 function screen(title,back){
   app.className='course-screen engine-studio';
   const header=make('div','course-heading'),grid=make('div','course-grid'),holder=make('div','course-board-holder'),panel=make('section','course-panel study-panel');
   header.append(make('h1','',title),button('← '+L('返回','返回','Back'),back,'button button-empty'));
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
 let path=[],ply=0,flip=false;
 function explorer(){
   const {holder,panel}=screen(opening(),showHub),b=new Chess(),san=path.slice(0,ply);
   let last;for(const m of san)last=b.move(m);
   const enter=m=>{path=san.concat(m);ply++;render()};
   mount(holder,b,flip?'black':'white',m=>enter(m.san),last&&[last.from,last.to]);
   const rows=openingLines.filter(r=>san.every((s,i)=>r[2][i]===s)),exact=rows.find(r=>r[2].length===ply);
   panel.append(make('strong','',exact?exact[0]+' · '+exact[1]:turnText(b.turn())));
   const line=make('div','study-buttons');
   path.forEach((s,i)=>line.append(button((i%2?'':(1+i/2)+'. ')+s,()=>{ply=i+1;render()},ply===i+1?'button':'button button-empty')));
   const nav=make('div','study-buttons');
   for(const [txt,n] of [['⏮',0],['‹',ply-1],['›',ply+1],['⏭',path.length]]){
     const btn=button(txt,()=>{ply=n;render()});btn.disabled=n<0||n>path.length||n===ply;nav.append(btn)
   }
   nav.append(button('⇅',()=>{flip=!flip;render()}),button(t('analyze'),()=>{analysis={standalone:true,returnMode:'database',fen:b.fen(),orientation:flip?'b':'w',engineOn:true,lines:[],selected:0,ply:0};go('analysis')}));
   panel.append(line,nav);
   const out=make('div','db-list');
   const local=()=>{
     out.replaceChildren(make('p','',L('按收录变化数排序','按收錄變化數排序','Sorted by catalogued lines')));
     const counts=new Map();
     for(const [,name,moves] of rows){
       const m=moves[ply];if(!m)continue;
       if(!counts.has(m))counts.set(m,{name,n:0,len:Infinity});
       const row=counts.get(m);row.n++;if(moves.length<row.len){row.name=name;row.len=moves.length}
     }
     for(const [m,v] of [...counts].sort((a,b)=>b[1].n-a[1].n))out.append(button(m+'   '+v.name+'   ·   '+v.n,()=>enter(m),'button button-empty'));
     if(!counts.size)out.replaceChildren(make('p','',L('已到本地棋库末尾，可继续走棋或查看大师对局。','已到本機棋庫末尾，可繼續走棋或查看大師對局。','End of the local tree. Play on or check master games.')))
   };
   const online=button(L('大师对局频率','大師對局頻率','Master games'),async()=>{
     online.disabled=true;out.textContent='…';
     try{
       const res=await fetch('https://explorer.lichess.ovh/masters?moves=16&play='+b.history({verbose:true}).map(uci).join(','),{signal:AbortSignal.timeout(10000)});
       if(!res.ok)throw Error();
       const data=await res.json();out.textContent=L('白胜 / 和 / 黑胜','白勝 / 和 / 黑勝','White wins / draws / black wins');
       for(const m of data.moves)out.append(button(m.san+'    '+m.white+' / '+m.draws+' / '+m.black,()=>enter(m.san),'button button-empty'))
     }catch{out.textContent=L('暂时无法读取大师库','暫時無法讀取大師庫','Master database unavailable')}
     finally{online.disabled=false}
   });
   panel.append(button('ECO',local,'button button-empty'),online,out);local()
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
 return {help,nav,manual,diagram,explorer,go,directory,screen,mount,L,uci}
})();
