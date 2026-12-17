'use strict';
const Mistakes=(()=>{
 const {L,uci,go}=Studio;
 const source=i=>[L('新手与中局','新手與中局','Beginner & strategy','Základy a strategie','Perusteet ja strategia','Основы и стратегия','Podstawy i strategia','Grundlagen und Strategie','基礎と戦略'),L('残局','殘局','Endgames','Koncovky','Loppupelit','Эндшпили','Końcówki','Endspiele','終盤'),L('战术','戰術','Tactics','Taktika','Taktiikka','Тактика','Taktyka','Taktik','戦術'),L('实战','實戰','Games','Partie','Pelit','Партии','Partie','Partien','対局')][i];
 const all=()=>Object.values(saved.mistakeCards||{});
 const due=(i=-1)=>all().filter(c=>(i<0||c.source===i)&&c.streak<5&&c.due<=Date.now()).sort((a,b)=>a.due-b.due);
 const wait=[0,4,24,72,168];
 let toHub=false,toResults=false,queue=[],index=0,passed=null,notice='',hint=0,mistakes=[];
 function put(source,fen,moves,extra={},seed=false){
   if(!fen||!moves?.length&&extra.value===undefined&&!extra.drill)return;
   const base=[source,extra.topic||'',extra.question??'',fen.split(' ').slice(0,4).join('_'),moves?.[0]||extra.value||''].join(':').split('.').join('_');
   const cards=saved.mistakeCards??={};
   // A drawing loop can ask the same move twice. Its two review clocks
   // belong to different decisions, even when the board is identical.
   const old=cards[base];
   const specific=source===1&&extra.endgameId&&Number.isInteger(extra.endgamePly);
   const id=specific&&!(old?.endgameId===extra.endgameId&&old.endgamePly===extra.endgamePly)
     ?base+':'+extra.endgameId+':'+extra.endgamePly:base;
   if(seed&&cards[id])return;
   const updated=Date.now();
   cards[id]={id,source,fen,moves,...extra,updated,due:updated,streak:0};
   if(!seed)remember();
   return true
 }
 function lesson(q,id,n,err,path,seed=false){
   const fen=err.fen||q.fen,b=lessonPosition(q,fen);
   let moves=q.moves;
   if(isDevelopment(q.goal)){
     const d=developmentOptions(b,q.goal);moves=d.options.filter(v=>v.score===d.best).map(v=>uci(v.move))
   }else if(q.line&&!q.drill){
     const at=err.ply||0;
     moves=[(path||q.line)[at],...Object.keys(offlineReplies.get(q)?.[at]||{})].filter(Boolean)
   }else if(!q.drill&&!q.answer&&q.count===undefined&&!q.targets)moves=lessonMoves(q,b);
   return put(q.strategy&&Courses.level(pageFor(id))===4?1:0,fen,moves,{topic:id,question:n,value:q.count??q.answer,drill:q.drill,mark:q.mark},seed)
 }
 function seminarCard(topic,seminar,fen,moves,label,choices,route){
   const updated=Date.now(),id='seminar:'+seminar+(route?':'+route:'');
   const cards=saved.mistakeCards??={};
   cards[id]={id,source:Courses.level(pageFor(topic))===4?1:0,topic,seminar,route,label,fen,moves,
     choices:choices.filter(u=>!moves.includes(u)),updated,due:updated+wait[1]*3600000,streak:1}
 }
 function studyCard(topic,modelId,modelPly,m,label,choices){
   const updated=Date.now(),id='game:'+modelId+':'+modelPly;
   const cards=saved.mistakeCards??={};
   cards[id]={id,source:Courses.level(pageFor(topic))===4?1:0,topic,modelId,modelPly,label,fen:m.before,moves:[m.lan],choices:[...choices],updated,due:updated+wait[1]*3600000,streak:1};
   remember()
 }
 function tactic(s){
   const q=s.queue[s.i],b=new Chess(q.fen);
   for(const u of q.moves.slice(0,s.cursor))playUci(b,u);
   put(2,b.fen(),[q.moves[s.cursor]],{label:'#'+q.id})
 }
 function games(p){
   let changed=false;
   for(const q of p.puzzles)if(!q.done&&q.best?.moves?.length)changed=put(3,q.fen,[q.best.moves[0]],{label:p.user+' · '+q.opponent},true)||changed;
   if(changed)remember()
 }
 function seed(){
   if(saved.reviewSeeded)return;
   for(const r of Object.values(saved.reviewLog||{})){
     for(const e of r.mistakes||[])try{lesson(r.question,r.id,r.index,e,r.solution,true)}catch{}
   }
   for(const [id,r] of Object.entries(saved.endgames?.records||{})){
     if(!r.errors?.length)continue;
     const raw=EndgameData.find(x=>x.id===id);if(!raw)continue;
     const q=Endgames.transform(raw,(r.lastK??1)^1),b=new Chess(q.fen);
     for(const [i,[u,answers]] of q.steps.entries()){
       if(answers&&r.errors.includes(i)&&!all().some(c=>c.endgameId===id&&c.endgamePly===i&&!c.streak))put(1,b.fen(),[u,...answers.filter(a=>a!==u)],{label:id,endgameId:id,endgamePly:i},true);
       if(i>=Math.max(...r.errors)||!u)break;
       try{playUci(b,u)}catch{break}
     }
   }
   saved.reviewSeeded=true;remember()
 }
 function schedule(c,ok){
   const streak=ok?Math.min(5,c.streak+1):0,updated=Date.now();
   saved.mistakeCards[c.id]={...c,streak,updated,due:streak===5?0:updated+wait[streak]*3600000};
   if(ok&&c.source===1&&c.endgameId&&Number.isInteger(c.endgamePly)){
     const record=saved.endgames?.records?.[c.endgameId];
     if(record?.errors?.includes(c.endgamePly)&&!all().some(card=>!card.streak&&card.endgameId===c.endgameId&&card.endgamePly===c.endgamePly))record.errors=record.errors.filter(i=>i!==c.endgamePly)
   }
   remember()
 }
 function reset(){notice='';passed=null;hint=0;mistakes=[]}
 function open(){toHub=false;toResults=false;queue=[];reset();go('mistakes')}
 function leave(){if(toHub){toHub=false;queue=[];reset();return showHub()}if(!toResults)return open();toResults=false;queue=[];reset();go('result')}
 function begin(i=-1,ids,fromResults=false,fromHub=false){
   toHub=fromHub;toResults=fromResults;
   const topics=ids&&new Set(ids);
   const ready=due(i).filter(c=>!topics||topics.has(c.topic));
   queue=(topics?ready:ready.slice(0,10)).map(c=>c.id);
   index=0;reset();go('mistakes')
 }
 function view(){
   while(!passed&&index<queue.length){
     const card=saved.mistakeCards[queue[index]];
     if(card&&card.streak<5&&card.due<=Date.now())break;
     index++
   }
   if((toResults||toHub)&&index>=queue.length)return leave();
   if(queue.length&&index<queue.length)return train(saved.mistakeCards[queue[index]]);
   const box=Studio.directory(GameReview.title()),ready=due().length;
   if(queue.length)box.append(make('p','','✓ '+index+' / '+queue.length));
   const first=button(L('重做到期错题','重做到期錯題','Retry due mistakes','Zopakovat chyby','Kertaa virheet','Повторить ошибки','Powtórz błędy','Fehler wiederholen','間違えた問題を復習')+' · '+ready,()=>begin());first.disabled=!ready;box.append(first);
   const list=make('div','mist-sources');
   for(let i=0;i<4;i++){
     const n=due(i).length,items=all().filter(c=>c.source===i),upcoming=items.filter(c=>c.streak<5&&c.due>Date.now()).sort((a,b)=>a.due-b.due)[0];
     const row=button('',()=>begin(i),'mist-source');row.disabled=!n;
     row.append(make('strong','',source(i)),make('span','',L('到期 ','到期 ','Due ','K opakování ','Kerrattavana ','К повторению ','Do powtórki ','Fällig ','復習待ち ')+n+'  ·  '+L('掌握 ','掌握 ','Mastered ','Zvládnuto ','Hallittu ','Освоено ','Opanowano ','Gemeistert ','習得済み ')+items.filter(c=>c.streak>=5).length+' / '+items.length));
     if(upcoming)row.append(make('small','','◷ '+new Date(upcoming.due).toLocaleString(courseLanguages[language],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})));
     list.append(row)
   }
   box.append(list,button(L('实战对局与扫描','實戰對局與掃描','Games & scanning','Partie a analýza','Pelit ja analyysi','Партии и анализ','Partie i analiza','Partien und Analyse','対局と解析'),()=>GameReview.open()),button(Studio.help(),()=>go('help'),'button button-empty'));
   const gameRound=button(L('实战专项重练','實戰專項重練','Game drills','Trénink z partií','Harjoittele pelitilanteita','Задачи из партий','Zadania z partii','Aufgaben aus Partien','実戦問題'),()=>GameReview.open(true),'button button-empty');gameRound.id='game-drills';box.append(gameRound);
   badge(box)
 }
 let nextDue;
 const directory=()=>['hub','basics','end-shelf','volume','menu','result'].includes(mode)||(mode==='mistakes'&&$('scan-status'));
 function watch(){
   clearTimeout(nextDue);
   if(!directory())return;
   const now=Date.now();
   let earliest=Infinity;
   for(const c of all())if(c.streak<5&&c.due>now)earliest=Math.min(earliest,c.due);
   if(Number.isFinite(earliest))nextDue=setTimeout(()=>{
     if(directory())render()
   },Math.min(2147483647,earliest-now+40))
 }
 function receive(){
   if(directory())render();
   else refresh()
 }
 function badge(box){
   const msg=make('p','scan-status');msg.id='scan-status';msg.setAttribute('role','status');box.append(msg);app.dataset.due=String(due().length);refresh()
 }
 function refresh(){
   if(mode==='mistakes'&&!queue.length&&$('scan-status')&&app.dataset.due!==String(due().length)){app.dataset.due=String(due().length);render();return}
   const msg=$('scan-status');if(msg)msg.textContent=GameReview.open.info?.()||'';
   const n=$('mist-count');if(n)n.textContent=L('到期 ','到期 ','Due ','K opakování ','Kerrattavana ','К повторению ','Do powtórki ','Fällig ','復習待ち ')+due().length
 }
 function reviewResult(c,q,panel,holder){
   const b=new Chess(c.fen),orientation=b.turn()==='w'?'white':'black';
   const header=make('div','mist-outcome');
   const grade=make('strong','','✓  '+c.streak+' / 5');
   const advance=button(index+1===queue.length?L('完成','完成','Finish','Hotovo','Valmis','Готово','Gotowe','Fertig','完了'):t('next'),()=>{index++;reset();render()},'button mist-next');
   header.append(grade,advance);panel.append(header);
   const dueLabel=c.streak===5?L('已掌握','已掌握','Mastered','Zvládnuto','Hallittu','Освоено','Opanowano','Gemeistert','習得済み'):
     L('下次复习','下次複習','Next review','Další opakování','Seuraava kertaus','Следующий повтор','Następna powtórka','Nächste Wiederholung','次の復習')+' · '+
     new Date(c.due).toLocaleString(['zh-CN','zh-TW','en','cs','fi','ru','pl','de','ja'][language],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
   panel.append(make('p','mist-due',dueLabel));
   const options=make('div','mist-trace');
   const line=passed.move;
   const renderMove=(entry,cls)=>{
     const btn=button(entry?entry.san:t('startPosition'),()=>{passed.focus=entry;render()},'button button-empty '+cls);
     btn.setAttribute('aria-pressed',String(passed.focus===entry));
     options.append(btn)
   };
   if(line){
     renderMove(null,'start');
     for(const m of mistakes)renderMove(m,'fail');
     renderMove(line,'correct');
     panel.append(options)
   }else{
     const answer=q?.goal==='state'?t('state'+c.value[0].toUpperCase()+c.value.slice(1)):passed.san;
     panel.append(make('strong','eg-san',answer))
   }
   const focus=passed.focus;
   if(focus)playUci(b,focus.uci);
   ground=LocalChessground.Chessground(holder,{fen:b.fen(),orientation,turnColor:b.turn()==='w'?'white':'black',viewOnly:true,check:b.isCheck(),coordinates:saved.coordinates!=='hide',lastMove:focus?[focus.uci.slice(0,2),focus.uci.slice(2,4)]:[],drawable:{enabled:false}});
   if(focus)ground.setAutoShapes([{orig:focus.uci.slice(0,2),dest:focus.uci.slice(2,4),brush:focus===line?'green':'red'}]);
   else if(c.mark||/^[a-h][1-8]$/.test(c.value))ground.setAutoShapes([{orig:c.mark||c.value,brush:'blue'}]);
   if(c.seminar&&focus===line&&line)panel.append(make('p','mist-explanation',GameSeminars.recallText(c,line.san)));
   else if((c.modelId||q?.strategy)&&focus===line&&line&&line.uci!==c.moves[0]){
     const local=new Chess(c.fen),move=playUci(local,line.uci),reference=playUci(new Chess(c.fen),c.moves[0]);
     panel.append(make('p','mist-explanation',StudyCoach.details(move).text),make('strong','mist-reference',t('showSolution')+' · '+reference.san))
   }else if(c.modelId&&focus===line)panel.append(make('p','mist-explanation',ModelLesson.explanation(c)));
   else if(q?.strategy)panel.append(make('p','',StrategyCourse.explain(q)));
   else if(c.topic&&q)appendCoaching(panel,true,c.topic);
   if(line)panel.append(button(t('analyze'),()=>{
     const paths=[line,...mistakes];
     analysis={fen:c.fen,standalone:true,returnMode:'mistakes',orientation:c.fen.split(' ')[1],engineOn:false,
       lines:paths.map(m=>({caption:m.san,moves:[m.uci]})),selected:Math.max(0,paths.indexOf(focus)),ply:focus?1:0};
     go('analysis')
   },'button button-empty mist-analysis'))
 }
 function train(c){
   if(!c||(!passed&&(c.due>Date.now()||c.streak===5)))return leave();
   const q=questions[c.topic]?.[c.question],b=new Chess(c.fen),{panel,holder}=Studio.screen(source(c.source)+' · '+(index+1)+' / '+queue.length,leave);
   if(passed)return reviewResult(c,q,panel,holder);
   panel.append(make('strong','',turnText(b.turn())+'  ·  '+c.streak+' / 5'),make('p','',c.seminar?GameSeminars.recallText(c):c.modelId?c.label+' · '+StrategyCourse.exerciseGoal():q&&!q.line&&!c.drill?questionText(q):c.label||(c.drill?t('drillGoal'):L('找到最佳走法','找到最佳走法','Find the best move','Najděte nejlepší tah','Etsi paras siirto','Найдите лучший ход','Znajdź najlepszy ruch','Finde den besten Zug','最善手を見つけましょう'))));
   const retryText=()=>L('请独立重试','請獨立重試','Try again unaided','Zkuste to bez nápovědy','Yritä uudestaan ilman vihjettä','Попробуйте без подсказки','Spróbuj bez podpowiedzi','Noch einmal ohne Hilfe','ヒントなしでもう一度');
   const status=make('p','',notice==='engine'?t('engineUnavailable'):notice?notice.prefix+retryText():'');status.setAttribute('role','status');
   let checking=false;
   function result(ok,san,move=null){
     if(passed||!holder.isConnected)return;
     schedule(c,ok&&!hint);
     if(!ok||hint){
       if(!ok&&move&&!mistakes.some(entry=>entry.uci===move.uci))mistakes.push(move);
       notice={prefix:ok?'':san+' · '};hint=0;render();return
     }
     if(move&&(c.modelId||c.seminar)){
       for(const u of c.choices||[])if(!mistakes.some(entry=>entry.uci===u))mistakes.push({uci:u,san:playUci(new Chess(c.fen),u).san})
     }
     if(move&&q){
       const prior=saved.reviewLog?.[reviewKey(c.topic,c.question,q)];
       const legal=new Chess(c.fen).moves({verbose:true});
       for(const entry of prior?.mistakes||[]){
         if(entry.fen!==c.fen||!entry.uci||entry.uci===move.uci||mistakes.some(m=>m.uci===entry.uci))continue;
         const previous=legal.find(m=>uci(m)===entry.uci);
         if(previous)mistakes.push({uci:entry.uci,san:previous.san})
       }
     }
     passed={san,move,focus:move};notice='';render()
   }
   const answer=v=>result(v===c.value,String(v));
   if(q?.goal==='state'||q?.count!==undefined){
     for(const v of q.count!==undefined?[0,1,2,3,4,5]:['draw','win','play'])panel.append(button(typeof v==='number'?String(v):t('state'+v[0].toUpperCase()+v.slice(1)),()=>answer(v),'button button-empty'))
   }
   async function choose(m){
     if(checking||passed||!holder.isConnected)return;
     checking=true;b.move(m);
     let ok=c.moves?.includes(uci(m))||(!c.modelId&&!q?.strategy&&(c.source!==0||q?.line)&&b.isCheckmate());
     if(!ok&&c.modelId)ok=ModelLesson.cardAccepts(c,uci(m));
     if(!ok&&q?.strategy&&q.fen===c.fen)ok=StrategyCourse.accepts(q,uci(m));
     if(!ok&&q?.strategy&&q.fen===c.fen){
       const neutral=StrategyCourse.neutral(q,uci(m));
       if(neutral){
         ground.set({fen:b.fen(),turnColor:b.turn()==='w'?'white':'black',lastMove:[m.from,m.to],check:b.isCheck(),
           selectable:{enabled:false},draggable:{enabled:false},movable:{color:undefined,dests:new Map()}});
         ground.setAutoShapes([]);
         for(const btn of panel.querySelectorAll('button'))btn.disabled=true;
         status.textContent=m.san+' · '+neutral;
         panel.append(button(t('retryMove'),()=>render(),'button mist-neutral'));
         return
       }
     }
     if(!ok&&(c.drill||c.source===3)){
       status.textContent=t('engineWorking');
       try{
         const r=await engineSearch(c.fen,uci(m)),cp=v=>v.kind==='mate'?Math.sign(v.score)*10000:v.score;
         ok=c.drill?cp(r.played)>=150:cp(r.played)>=cp(r.best)-45
       }catch{if(holder.isConnected){notice='engine';render()}return}
     }
     result(ok,m.san,{san:m.san,uci:uci(m)})
   }
   Studio.mount(holder,b,b.turn()==='w'?'white':'black',c.value===undefined?choose:null,undefined,s=>{if(typeof c.value==='string'&&q?.goal!=='state')answer(s)});
   if(c.mark)ground.setAutoShapes([{orig:c.mark,brush:'blue'}]);
   if(q?.strategy&&!StrategyCourse.independent(q))for(const [u] of StrategyCourse.details(q).options){
     const m=b.moves({verbose:true}).find(m=>uci(m)===u);if(m)panel.append(button(m.san,()=>choose(m),'button button-empty'))
   }
   panel.append(status);
   if(c.moves?.length&&c.value===undefined){
     const u=c.moves[0];
     const control=button('',()=>{
       if(checking||passed||!holder.isConnected)return;
       if(hint===2){schedule(c,false);hint=0;notice={prefix:''};render();return}
       hint++;draw()
     },'button button-empty mist-hint');
     const san=make('strong','eg-san mist-san');
     function draw(){
       control.textContent=hint===0?t('hint'):hint===1?t('showSolution'):t('retryMove');
       san.hidden=hint!==2;
       if(!hint)return;
       const shape={orig:u.slice(0,2),brush:'blue'};
       if(hint===2){
         shape.dest=u.slice(2,4);
         san.textContent=b.moves({verbose:true}).find(m=>uci(m)===u)?.san??u
       }
       ground.setAutoShapes([...(c.mark?[{orig:c.mark,brush:'blue'}]:[]),shape])
     }
     panel.append(control,san);draw()
   }
 }
 setInterval(()=>{if(window.__courseReady&&['hub','mistakes'].includes(mode))refresh()},30000);
 return {seed,begin,lesson,studyCard,seminarCard,tactic,games,put,open,view,refresh,badge,due,schedule,watch,receive}
})();
