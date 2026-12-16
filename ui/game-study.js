'use strict';
const GameStudy=(()=>{
 const w=studyLexicon.t;
 const id=q=>q.strategy+'_'+q.idx;
 const san=(b,m)=>(m.color==='w'?m.before.split(' ')[5]+'. ':'')+m.san;
 const label=(title,value)=>{const el=make('p','study-fact');el.append(make('strong','',title+'  '),document.createTextNode(value));return el};
 const files='abcdefgh';
 function assess(b){
   const ps=b.board().flat().filter(Boolean);
   const report=make('div','position-report');
   const open=[...files].filter(f=>!ps.some(p=>p.type==='p'&&p.square[0]===f));
   const byColor=['w','b'].map(c=>{
     const side=ps.filter(p=>p.color===c),pawns=side.filter(p=>p.type==='p'),cols=new Set(pawns.map(p=>p.square[0]));
     const islands=[...cols].filter(f=>!cols.has(files[files.indexOf(f)-1])).length;
     const passers=pawns.filter(p=>!ps.some(a=>a.type==='p'&&a.color!==c&&Math.abs(files.indexOf(p.square[0])-files.indexOf(a.square[0]))<=1&&(a.square[1]-p.square[1])*(c==='w'?1:-1)>0));
     const loose=side.filter(p=>p.type!=='k'&&b.isAttacked(p.square,c==='w'?'b':'w')&&!b.isAttacked(p.square,c));
     const symbols=c==='w'?'♕♖♗♘♙':'♛♜♝♞♟';
     const material=[...'qrbnp'].map((type,i)=>{const n=side.filter(p=>p.type===type).length;return n?symbols[i]+(n>1?n:''):''}).join('');
     return {king:c==='w'?'♔':'♚',material,islands,passers:passers.map(p=>p.square).join(' '),loose:loose.map(p=>p.square).join(' ')}
   });
   for(const k of ['material','islands','passers','loose']){
     if(byColor.some(s=>s[k]!==''))report.append(label(w(k),byColor.map(s=>s.king+' '+(s[k]!==''?s[k]:'–')).join('    ')))
   }
   if(open.length)report.append(label(w('opening'),open.join(' · ')));
   return report
 }
 function threats(b){
   const box=make('div','position-report'),moves=b.moves({verbose:true});
   const checks=moves.filter(m=>/[+#]/.test(m.san)),captures=moves.filter(m=>m.captured);
   for(const [k,rows] of [['checks',checks],['takes',captures]])box.append(label(w(k),rows.map(m=>m.san).join(' · ')||'—'));
   return box
 }
 function facts(b,m){
   const old=new Chess(m.before),covered=(p,sq)=>squares.filter(s=>s!==m.from&&s!==m.to&&p.attackers(s,m.color).includes(sq));
   const now=covered(b,m.to),before=covered(old,m.from);
   const rows={threat:now.filter(s=>b.get(s)?.color===b.turn()),defense:now.filter(s=>b.get(s)?.color===m.color),gain:now.filter(s=>!before.includes(s)&&!old.isAttacked(s,m.color)),lost:before.filter(s=>!b.isAttacked(s,m.color))};
   const box=make('div','position-report');
   box.append(label(m.san,m.from+' → '+m.to));
   for(const [k,v] of Object.entries(rows))if(v.length)box.append(label(w(k),v.join(' · ')));
   return box
 }
 function trace(ms){
   const el=make('div','position-report');
   const fmt=(...t)=>t[language];
   const moves=ms.slice(0,12);
   el.append(make('strong','',fmt('双方如何执行计划','雙方如何執行計畫','How the plans unfold','Průběh obou plánů','Suunnitelmien toteutus','Как развивалась игра','Realizacja planów','Umsetzung der Pläne','双方の構想と実戦')));
   for(const c of ['w','b']){
     const tracks=[],force=[];
     for(const m of moves){
       if(m.color!==c){const hit=tracks.find(t=>t.at===m.to);if(hit)hit.at=null;continue}
       const t=tracks.find(t=>t.at===m.from)||{path:[m.from],at:m.from};
       if(t.path.length===1)tracks.push(t);
       t.at=m.to;t.path.push(m.to);
       if(m.captured||/[+#]/.test(m.san))force.push(m.san)
     }
     const route=tracks.filter(t=>t.path.length>=3).map(t=>t.path.join(' → '));
     el.append(label(c==='w'?'♔':'♚',moves.filter(m=>m.color===c).map(m=>m.san).join(' · ')));
     if(route.length)el.append(label(fmt('调动路线','調動路線','Manoeuvres','Manévry','Reitit','Маршруты','Manewry','Manöver','駒の経路'),route.join(' / ')));
     if(force.length)el.append(label(w('checks')+' / '+w('takes'),force.join(' · ')))
   }
   el.append(make('p','',fmt('比较两边调动所用的步数。哪一步将军或吃子迫使对手停下来应对？如果能抢到这一步，原计划还来得及吗？','比較兩邊調動所用的步數。哪一步將軍或吃子迫使對手停下來應對？如果能搶到這一步，原計畫還來得及嗎？','Count how many turns each manoeuvre takes. Which check or capture interrupts the other side’s plan? Recalculate the race allowing for that reply.','Spočítejte tempa obou manévrů. Který šach nebo braní přeruší soupeřův plán? Přepočítejte závod po této odpovědi.','Laske kummankin reitin siirrot. Mikä shakki tai lyönti keskeyttää vastustajan suunnitelman? Laske sitten ajankäyttö uudelleen.','Сосчитайте темпы на манёвры. Какой шах или взятие прерывает план соперника? Хватит ли теперь времени?','Policz tempa obu manewrów. Który szach lub bicie przerywa plan rywala? Czy po tej odpowiedzi zdążysz?','Zähle die Tempi beider Manöver. Welches Schach oder welcher Schlagzug unterbricht den gegnerischen Plan? Reicht die Zeit dann noch?','双方の移動に必要な手数を数えよう。どのチェックや取りが相手の計画を中断させるか。その応手を入れても間に合うだろうか。')));
   return el
 }
 function compare(history,at,engine){
   const el=make('div','position-report');
   const b=new Chess(history[at+1].before);
   const options=[history.slice(at+1,at+5),engine.slice(0,4).map(u=>playUci(b,u))];
   const moves=ms=>ms.map((m,i)=>m.color==='b'&&!i?m.before.split(' ')[5]+'…'+m.san:san(null,m)).join(' ');
   for(const [i,ms] of options.entries()){
     el.append(label(w(i?'alternative':'line'),moves(ms)));
     const reply=ms[0];
     const after=new Chess(reply.after);
     const targets=after.board().flat().filter(p=>p&&p.color!==reply.color&&after.attackers(p.square,reply.color).includes(reply.to));
     if(targets.length)el.append(label(reply.san+' · '+w('threat'),targets.map(p=>p.square).join(', ')));

   }
   return el
 }
 function sequence(q){
   const raw=gameContexts[id(q)];
   if(!raw||!q.mirror)return raw;
   // A reflection is valid from the question position onwards. Earlier
   // positions may still have castling rights even when this one has none.
   const [,base,main,vars,alternative]=raw;
   const flip=u=>StrategyCourse.reflect(u,q.mirror),branches={};
   for(const [index,choices] of Object.entries(vars)){
     if(+index>=base)branches[index-base]=choices.map(moves=>moves.map(flip))
   }
   return [q.fen,0,main.slice(base).map(flip),branches,alternative.map(flip)]
 }
 function previewSequence(raw){
   const [start,at,line,vars,engine]=raw;
   const b=new Chess(start),main=[],alternatives={};
   let reply=[];
   const limit=us=>{
     const x=new Chess(b.fen()),safe=[];
     for(const u of us){
       if(ModelLesson.protectedFen(x.fen()))break;
       safe.push(u);playUci(x,u)
     }
     return safe
   };
   for(let j=0;j<=line.length;j++){
     if(j>=at&&ModelLesson.protectedFen(b.fen()))break;
     if(vars[j])alternatives[j]=vars[j].map(limit).filter(v=>v.length);
     if(j===at+1)reply=limit(engine);
     if(j===line.length)break;
     main.push(line[j]);playUci(b,line[j])
   }
   return [start,at,main,alternatives,reply]
 }
 function mount(panel,q,teaching=false){
   const code=id(q),g=StrategyCourse.details(q),raw=sequence(q);
   if(!raw)return;
   const mirrored=!!q.mirror;
   const [start,at,main,vars,engine]=teaching&&q.idx<2?previewSequence(raw):raw;
   const [notes,annotations]=!mirrored&&window.localGameNotes?.[code]||[{},{}];
   const box=make('section','game-reader'),line=make('div','reader-notation'),controls=make('div','reader-tools'),article=make('article','reader-text');
   const player=new Chess(start),history=[];
   for(const u of main)history.push(playUci(player,u));
   const action=(txt,fn,active=false)=>button(txt,fn,active?'button':'button button-empty');
   let current=at,branch=null,auto=false,handle,shown=!teaching,replied=!teaching;
   const base=()=>branch?.base??0;
   const end=()=>branch?base()+branch.moves.length:main.length;
   function stop(){auto=false;clearTimeout(handle)}
   function show(n,sub=null,manual=true){
     if(!box.isConnected)return;
     if(manual)stop();
     branch=sub;current=Math.min(end(),Math.max(base(),n));
     if(current>at)shown=true;
     if(!branch&&current>=at+2)replied=true;
     const pos=new Chess(history[base()]?.before||history.at(-1)?.after||start),steps=branch?branch.moves:main;
     let last;
     for(const u of steps.slice(0,current-base()))last=playUci(pos,u);
     const color=pos.turn()==='w'?'white':'black';
     ground.set({fen:pos.fen(),turnColor:color,lastMove:last?[last.from,last.to]:[],check:pos.isCheck()?color:false,movable:{free:false,color:undefined,dests:new Map()},draggable:{enabled:false}});
     ground.setAutoShapes([]);
     if(!branch&&current===at+1)StrategyCourse.annotate(q);
     controls.replaceChildren();line.replaceChildren();article.replaceChildren();
     const nav=(txt,fn,disabled=false)=>{
       const a=action(txt,fn),icons=['‹','›',auto?'Ⅱ':'▶','◎',branch?'↩':'↤'];
       a.disabled=disabled;a.title=txt;a.setAttribute('aria-label',txt);
       a.dataset.readerIcon=icons[controls.childElementCount];controls.append(a)
     };
     nav('‹ '+basicLabel('previous'),()=>show(current-1,branch),current===base());
     nav(basicLabel('forward')+' ›',()=>show(current+1,branch),current===end());
     nav(auto?w('pause'):t('play'),()=>{
       if(auto){show(current,branch);return}
       auto=true;if(current===end())current=branch?base():at;
       show(current,branch,false);tick()
     });
     nav(w('critical'),()=>show(at));
     if(branch)nav('↩ '+w('back'),()=>show(branch.base));
     else if(at)nav(w('before'),()=>show(0));
     const intro=action('↤',()=>show(base(),branch));intro.title=w('before');line.append(intro);
     const b=new Chess(history[base()]?.before||history.at(-1)?.after||start);
     for(const [i,u] of steps.entries()){
       if(!branch&&(!shown&&i>=at||!replied&&i>at))break;
       const m=playUci(b,u),j=base()+i+1,mark=branch?annotations[branch.id+'_'+(i+1)]:notes[j];
       const sn=m.color==='b'&&!i?m.before.split(' ')[5]+'…'+m.san:san(b,m);
       const a=action(sn+(mark?' •':'')+(!branch&&vars[j]?.length?' ⑂':''),()=>show(j,branch),j===current);
       if(j===at+1&&!branch)a.classList.add('reader-key');if(j===current)a.setAttribute('aria-current','step');
       line.append(a)
     }
     const active=line.querySelector('[aria-current]');
     if(active)line.scrollTop+=active.getBoundingClientRect().top-line.getBoundingClientRect().top-10;
     article.append(make('strong','',turnText(pos.turn())+' · '+(branch?branch.label:w('line'))));
     if(!branch&&current===at){
       if(!mirrored&&panel.querySelector('.plan-source')?.textContent.trim()!==g.game.trim())article.append(make('h3','',g.game));
       article.append(make('p','',questionText(q)),make('h3','',w('judge')),assess(pos),make('p','',w('decision')));
       if(!shown)article.append(action(w('see'),()=>show(at+1),true))
     }else if(last){
       const detail=make('details','reader-facts');
       detail.append(make('summary','',last.san+' · '+last.from+' → '+last.to),facts(pos,last));
       if(!branch&&current===at+1){
         article.append(make('h3','',w('plan')),make('p','',StrategyCourse.explain(q)),make('h3','',w('reply')),make('p','',w('test')),threats(pos));
         if(current<end()){
           const actual=main[at+1],choices=new Map();
           choices.set(actual,null);
           for(const [index,moves] of (vars[at+1]||[]).entries()){
             if(moves.length&&!choices.has(moves[0]))choices.set(moves[0],{base:at+1,moves,id:(at+1)+'_'+index,label:w('var')+' '+(index+1)})
           }
           if(engine.length&&!choices.has(engine[0]))choices.set(engine[0],{base:at+1,moves:engine,id:'engine',label:w('alternative')});
           if(choices.size>1){
             const compare=make('div','reader-branches reader-candidates');
             // A predicted reply is a line to investigate, never a graded mistake.
             for(const [u,path] of [...choices].sort(([a],[b])=>a.localeCompare(b))){
               const move=playUci(new Chess(pos.fen()),u);
               const choice=action(move.san,()=>show(at+2,path));
               choice.classList.add('reader-candidate');compare.append(choice)
             }
             article.append(compare)
           }
           article.append(action(w('show'),()=>show(at+2),true))
         }
       }
       if(!branch&&current===at+2)article.append(label(w('reply'),StrategyCourse.effect(q,2)),threats(pos));
       if(branch&&branch.base===at+1&&current===at+2&&StrategyCourse.insight(q,1)){
         article.append(label(w('line'),StrategyCourse.insight(q,1)))
       }
       if(branch||current<at||current>at+2){
         const note=StudyCoach.details(last);
         if(note.text)article.append(make('p','reader-purpose',note.text))
       }
       if(current===end()||!branch&&current===at+5)article.append(make('h3','',w('conclusion')),make('p','',w('delta')),assess(pos));
       article.append(detail)
     }
     const original=branch?annotations[branch.id+'_'+(current-base())]:notes[current];
     if(original){
       const note=make('details','source-note');note.open=original.length<750;
       note.append(make('summary','',w('original')),make('p','',original));article.insertBefore(note,article.querySelector('.reader-facts'))
     }
     if(!branch&&current===at+2){if(engine.length)article.append(compare(history,at,engine));article.append(trace(history.slice(at)))}
     if(!branch&&(replied||current<at)){
       const choice=make('div','reader-branches');
       const forks=current===at+2?[at+1,current]:[current];
       for(const j of forks){
         const from=new Chess(history[j]?.before||pos.fen());
         const add=(moves,txt,k)=>{
           const sample=new Chess(from.fen());const s=moves.slice(0,3).map(u=>playUci(sample,u).san).join(' ');
           choice.append(action(txt+' · '+s,()=>show(j+1,{base:j,moves,label:txt,id:k})))
         };
         for(const [i,v] of (vars[j]||[]).entries())add(v,w('var')+' '+(i+1),j+'_'+i);
         if(j===at+1&&engine.length)add(engine,w('alternative'),'engine')
       }
       if(choice.childElementCount)article.insertBefore(choice,article.querySelector('.source-note,.reader-facts'));
       const jumps=[...new Set([...Object.keys(notes),...Object.keys(vars)])].map(Number).filter(j=>j<=main.length&&(shown||j<=at)).sort((a,b)=>a-b);
       if(jumps.length){
         const more=make('details'),head=make('summary','',w('more')+' / '+w('var')+' · '+jumps.length);more.append(head);
         jumps.forEach(j=>more.append(action(j?history[j-1].before.split(' ')[5]+(history[j-1].color==='b'?'…':'.')+history[j-1].san+(vars[j]?.length?' ⑂':''):'↤',()=>show(j))));
         article.append(more)
       }
     }
     if(current!==at||shown||branch||panel.classList.contains('line-reader')){
       const focus=()=>{
         if(!box.isConnected||active&&!active.isConnected)return;
         if(current!==at||shown||branch)panel.scrollTop+=box.getBoundingClientRect().top-panel.getBoundingClientRect().top-6;
         if(active){
           line.scrollTop+=active.getBoundingClientRect().top-line.getBoundingClientRect().top-10;
           line.scrollLeft+=active.getBoundingClientRect().left-line.getBoundingClientRect().left-(line.clientWidth-active.offsetWidth)/2
         }
       };
       focus();requestAnimationFrame(focus)
     }
   }
   function restore(state){
       shown=state.shown;replied=state.replied;
       const path=state.branch;
       if(path)path.label=path.id==='engine'?w('alternative'):w('var')+' '+(1+Number(path.id.split('_')[1]));
       show(state.current,path)
   }
   const capture=()=>({current,branch,shown,replied});
   if(teaching){
     panel.captureView=capture;
     panel.restoreView=restore
   }
   function tick(){
     if(!auto||!box.isConnected)return;
     if(current>=end()){show(current,branch);return}
     handle=setTimeout(()=>{if(!auto||!box.isConnected)return;const pause=!branch&&[at,at+1,at+2].includes(current+1);show(current+1,branch,pause);if(!pause)tick()},examplePaces[saved.examplePace]??examplePaces.normal)
   }
   box.openView=(state)=>{
     ++playback;
     const prior=state?.prior||panel.captureView?.();
     for(const el of panel.querySelectorAll('.plan-line,.plan-compare,.plan-instruction,#task-side,#feedback'))el.hidden=true;
     const back=action('‹ '+StudyCoach.t('back'),()=>{
       ++playback;
       render();
       if(prior)app.querySelector('.plan-solved')?.restoreView?.(prior)
     });
     back.classList.add('reader-return');
     box.replaceChildren(back,controls,line,article);
     panel.captureView=()=>({reader:capture(),prior});
     if(state?.reader)restore(state.reader);else show(at+1);
     panel.scrollTop=0
   };
   panel.append(box);
   if(teaching){box.replaceChildren(controls,line,article);current=at;show(at)}
   else box.append(action(w('context'),()=>box.openView(),true));

 }
 return {mount,sequence,previewSequence}
})();

// Guided decisions use the two unscored games, never a future exercise.
const ModelLesson=(()=>{
 const words={
  reply:'看对手如何应对|看對手如何應對|See the reply|Zobrazit odpověď|Katso vastaus|Посмотреть ответ|Zobacz odpowiedź|Antwort ansehen|応手を見る',
  replyTitle:'对手的应对|對手的應對|Opponent’s reply|Soupeřova odpověď|Vastustajan vastaus|Ответ соперника|Odpowiedź przeciwnika|Antwort des Gegners|相手の応手',
  replay:'回看决策|回看決策|Review decisions|Projít rozhodnutí|Katso ratkaisut|Разбор решений|Przegląd decyzji|Entscheidungen ansehen|判断を振り返る',
  played:'你的走法|你的走法|Your move|Váš tah|Oma siirto|Ваш ход|Twój ruch|Dein Zug|あなたの手',
  also:'这步也可以。再比较实战。|這步也可以。再比較實戰。|This works too. Compare the game move.|I tento tah funguje. Porovnejte jej s partií.|Tämäkin käy. Vertaa pelisiirtoon.|Так тоже можно. Сравните с партией.|Ten ruch też działa. Porównaj z partią.|Das geht auch. Vergleiche den Partiezug.|この手も可能です。実戦と比べましょう。',
  compare:'另一条计算路线|另一條計算路線|Alternative line|Jiná varianta|Vaihtoehtoinen jatko|Другой вариант|Inny wariant|Alternative Variante|別の変化',
  actual:'看实战|看實戰|See game move|Tah v partii|Katso pelisiirto|Ход в партии|Ruch z partii|Partiezug ansehen|実戦の手',
  title:'实战决策|實戰決策|Game decisions|Rozhodnutí v partii|Pelin valinnat|Решения в партии|Decyzje w partii|Entscheidungen in der Partie|実戦の判断',
  play:'重走这一步|重走這一步|Play it back|Zopakovat tah|Toista siirto|Повторить ход|Powtórz ruch|Zug nachspielen|指してみる',
  try:'试着找出实战着法。|試著找出實戰著法。|Find the move played in the game.|Najděte tah z partie.|Etsi pelissä tehty siirto.|Найдите ход из партии.|Znajdź ruch z partii.|Finde den Partiezug.|実戦で指された手を探しましょう。',
  other:'这步合法。再试试实战的选择。|這步合法。再試試實戰的選擇。|Legal move. Try to find the game move.|Platný tah. Zkuste najít tah z partie.|Laillinen siirto. Etsi pelisiirto.|Допустимый ход. Найдите ход из партии.|Legalny ruch. Spróbuj znaleźć ruch z partii.|Legal. Suche den Partiezug.|合法手です。実戦の手を探してみましょう。',
  retry:'再练一次|再練一次|Retry|Znovu|Uudelleen|Повторить|Jeszcze raz|Wiederholen|もう一度',
  done:'已完成|已完成|Complete|Hotovo|Valmis|Готово|Ukończono|Abgeschlossen|完了',
  solo:'独立完成|獨立完成|Unaided|Bez pomoci|Ilman apua|Без подсказки|Bez pomocy|Ohne Hilfe|自力で正解'
 };
 const word=k=>words[k].split('|')[language];
 const tag=q=>q.study?.id||q.strategy+'_'+q.idx;
 function cardAccepts(card,u){
   const rows=typeof modelAnalysis!=='undefined'&&modelAnalysis[card.modelId+'-'+card.modelPly];
   return !!rows&&rows[0]===card.moves[0]&&rows.slice(2).some(([,ok,line])=>ok&&line.split(' ')[0]===u)
 }
 const pos=f=>f.split(' ').slice(0,2).join(' ');
 let scored,session;
 function protectedFen(f){
   scored??=new Set(Object.values(StrategyCourse.sets).flat().map(x=>pos(x.fen)));
   return scored.has(pos(f))
 }
 function build(q){
   if(q.study)return ConversionStudies.build(q);
   const raw=GameStudy.sequence(q);
   if(!raw||q.idx>1)return;
   const [,base,line,branches]=raw,b=new Chess(q.fen),history=[];
   for(const u of line.slice(base)){
     if(protectedFen(b.fen()))break;
     history.push(playUci(b,u))
   }
   if(!history.length)return;
   const points=[0],seen=new Set([pos(q.fen)]);
   // Leave time for the plan to change. Prefer annotated choices and
   // irreversible moves to routine recaptures or forced replies.
   for(let i=2;i<history.length;i+=2){
     const m=history[i],distance=i-points.at(-1);
     if(seen.has(pos(m.before))||distance<4&&history.length>4)continue;
     if(!branches[base+i]?.length&&!m.captured&&!m.san.match(/[+#]/)&&m.piece!=='p'&&distance<8&&i+2<history.length)continue;
     if(new Chess(m.before).moves().length<2)continue;
     points.push(i);seen.add(pos(m.before));if(points.length===4)break
   }
   return {history,points,base,branches}
 }
 const coaching={
   'guard_0-0':{"u":"a1d1","ask":["先比较两种吃法。将军之后能否用马换掉黑后？如果先吃 d1 的象，黑王还有时间躲到后翼吗？","先比較兩種吃法。將軍之後能否用馬換掉黑后？如果先吃 d1 的象，黑王還有時間躲到后翼嗎？","Compare the captures. Can a check set up a knight capture of the queen? If White removes the bishop on d1 first, can Black still castle long?","Porovnejte braní. Může po šachu jezdec vzít dámu? Stihne černý velkou rošádu, když bílý nejprve vezme střelce na d1?","Vertaa lyöntejä. Pääseekö ratsu lyömään daamin shakin jälkeen? Voiko musta linnoittua pitkästi, jos valkea lyö ensin lähetin d1:stä?","Сравните взятия. Можно ли после шаха забрать ферзя конём? Успеет ли чёрный король сделать длинную рокировку, если сначала взять слона d1?","Porównaj bicia. Czy po szachu skoczek zbije hetmana? Czy czarne zdążą zrobić długą roszadę, jeśli najpierw zbijesz gońca d1?","Vergleiche die Schlagzüge. Kann der Springer nach einem Schach die Dame nehmen? Bleibt Schwarz die lange Rochade, wenn Weiß zuerst den Läufer d1 nimmt?","二つの取り方を比べます。チェックの後にナイトでクイーンを取れますか。先に d1 のビショップを取ると、黒はクイーンサイドにキャスリングできますか。"],"why":["实战先将军，换后后白方多一兵。14.Rxd1 先收回象，留下 d7 的牵制。若 14…O-O-O，15.Nxd7 Rxd7 16.Bxd7+，白方又吃到一辆车。走法顺序改变了最后被吃的棋子。","實戰先將軍，換后後白方多一兵。14.Rxd1 先收回象，留下 d7 的牽制。若 14…O-O-O，15.Nxd7 Rxd7 16.Bxd7+，白方又吃到一輛車。走法順序改變了最後被吃的棋子。","In the game White checked first and reached a queenless ending a pawn up. 14.Rxd1 takes the bishop and keeps the pin on d7. After 14…O-O-O 15.Nxd7 Rxd7 16.Bxd7+ the bishop takes a rook. The order changes what falls on d7.","V partii bílý začal šachem a po výměně dam měl pěšce navíc. 14.Rxd1 získá střelce a drží vazbu na d7. Po 14…O-O-O 15.Nxd7 Rxd7 16.Bxd7+ střelec bere věž. Pořadí mění poslední kořist na d7.","Pelissä valkea aloitti shakilla ja jäi daamien vaihdon jälkeen sotilaan voitolle. 14.Rxd1 lyö lähetin ja säilyttää kiinnityksen d7:ssä. Jatkossa 14…O-O-O 15.Nxd7 Rxd7 16.Bxd7+ lähetti lyö tornin. Siirtojärjestys ratkaisee, mikä d7:ssä putoaa.","В партии белые начали с шаха и после размена ферзей остались с лишней пешкой. 14.Rxd1 забирает слона и сохраняет связку на d7. После 14…O-O-O 15.Nxd7 Rxd7 16.Bxd7+ слон забирает ладью. От порядка ходов зависит, что упадёт на d7.","W partii białe zaczęły od szacha i po wymianie hetmanów miały pionka więcej. 14.Rxd1 zabiera gońca i zachowuje związanie na d7. Po 14…O-O-O 15.Nxd7 Rxd7 16.Bxd7+ goniec zbija wieżę. Kolejność zmienia ostatnią zdobycz na d7.","In der Partie begann Weiß mit Schach und erreichte ein Endspiel ohne Damen mit Mehrbauern. 14.Rxd1 nimmt den Läufer und hält die Fesselung auf d7. Nach 14…O-O-O 15.Nxd7 Rxd7 16.Bxd7+ fällt ein Turm. Die Reihenfolge entscheidet, was auf d7 verloren geht.","実戦では先にチェックし、クイーン交換後に白が一歩得。14.Rxd1 ならビショップを取りつつ d7 のピンを維持します。14…O-O-O 15.Nxd7 Rxd7 16.Bxd7+ で今度はルークが取れます。順番次第で最後に d7 で取れる駒が変わります。"]},

   'eKing_0-0':{lead:["55.Kc5 白王奔向后翼。黑方有 …Ne4+，将军后马能吃 c3。白王继续到 b6 时，想一想谁该吃 b7，谁该防 d 兵。","55.Kc5 白王奔向后翼。黑方有 …Ne4+，將軍後馬能吃 c3。白王繼續到 b6 時，想一想誰該吃 b7，誰該防 d 兵。","55.Kc5 sends the king to the queenside. After …Ne4+ the knight can take c3. Once the king reaches b6, decide which piece should take b7 and which should stop the d-pawn.","Po 55.Kc5 míří král na dámské křídlo. Po …Ne4+ může jezdec vzít na c3. Až král dorazí na b6, kdo vezme b7 a kdo zastaví pěšce d?","55.Kc5 vie kuninkaan daamisivustalle. Shakin …Ne4+ jälkeen ratsu voi lyödä c3:een. Kun kuningas pääsee b6:een, kuka lyö b7:ään ja kuka pysäyttää d-sotilaan?","После 55.Kc5 король идёт на ферзевый фланг. После …Ne4+ конь может взять на c3. Когда король дойдёт до b6, решите, кто возьмёт на b7 и кто остановит пешку d.","Po 55.Kc5 król rusza na skrzydło hetmańskie. Po …Ne4+ skoczek może zbić na c3. Gdy król dojdzie na b6, kto ma bić na b7, a kto powstrzymać pionka d?","Mit 55.Kc5 zieht der König zum Damenflügel. Nach …Ne4+ kann der Springer auf c3 nehmen. Wer soll auf b7 schlagen und wer den d-Bauern stoppen, wenn der König b6 erreicht?","55.Kc5 でキングはクイーンサイドへ。…Ne4+ の後、黒ナイトは c3 を取れます。キングが b6 に来たら、b7 を取る役と d ポーンを止める役を誰に任せますか。"]},
   "eKing_0-4":{"u":"d8e6","ask":["吃 b7 前，先算黑方的 d 兵。马在哪能同时控制 d4 和 g5？","吃 b7 前，先算黑方的 d 兵。馬在哪能同時控制 d4 和 g5？","Before taking b7, count the d-pawn’s steps. Where can the knight cover d4 and g5 at once?","Než vezmete b7, spočítejte kroky pěšce d. Odkud jezdec hlídá d4 i g5?","Laske d-sotilaan askeleet ennen b7:n lyöntiä. Mistä ratsu valvoo sekä d4:ää että g5:tä?","До взятия на b7 посчитайте ходы пешки d. Откуда конь контролирует d4 и g5?","Przed biciem na b7 policz kroki pionka d. Skąd skoczek kontroluje d4 i g5?","Zähle vor dem Schlag auf b7 die Schritte des d-Bauern. Wo deckt der Springer d4 und g5 zugleich?","b7 を取る前に黒の d ポーンの手数を数えます。ナイトが d4 と g5 を同時に押さえるマスは？"],"why":["57.Ne6 让白王去吃 b7，马留在 f5 兵的保护下。57…Ke5 58.Kxb7 d4 时有 59.Nxd4，消灭黑方最快的通路兵。实战 57.Nxb7 Ne4 后，白马在另一翼，黑兵就能抢跑。","57.Ne6 讓白王去吃 b7，馬留在 f5 兵的保護下。57…Ke5 58.Kxb7 d4 時有 59.Nxd4，消滅黑方最快的通路兵。實戰 57.Nxb7 Ne4 後，白馬在另一翼，黑兵就能搶跑。","57.Ne6 leaves b7 to the king. The pawn on f5 protects the knight. After 57…Ke5 58.Kxb7 d4, 59.Nxd4 stops the fastest passer. In the game 57.Nxb7 Ne4 left the knight on the wrong wing for that job.","Po 57.Ne6 vezme b7 král a jezdce kryje f5. Po 57…Ke5 58.Kxb7 d4 zastaví 59.Nxd4 nejrychlejšího pěšce. V partii po 57.Nxb7 Ne4 byl jezdec na opačném křídle.","57.Ne6 jättää b7:n kuninkaalle ja f5 suojaa ratsua. Jatkossa 57…Ke5 58.Kxb7 d4 59.Nxd4 pysäyttää nopeimman sotilaan. Pelissä 57.Nxb7 Ne4 jätti ratsun väärälle sivustalle.","После 57.Ne6 пешку b7 возьмёт король, а коня защищает f5. На 57…Ke5 58.Kxb7 d4 есть 59.Nxd4. В партии после 57.Nxb7 Ne4 конь оказался на другом фланге.","Po 57.Ne6 na b7 bije król, a skoczka broni f5. Po 57…Ke5 58.Kxb7 d4 ruch 59.Nxd4 zatrzymuje najszybszego pionka. W partii po 57.Nxb7 Ne4 skoczek był na drugim skrzydle.","Nach 57.Ne6 übernimmt der König b7, der Bauer f5 deckt den Springer. Auf 57…Ke5 58.Kxb7 d4 folgt 59.Nxd4. In der Partie stand der Springer nach 57.Nxb7 Ne4 dafür am falschen Flügel.","57.Ne6 なら b7 はキングに任せ、ナイトは f5 の兵に守られます。57…Ke5 58.Kxb7 d4 には 59.Nxd4。実戦の 57.Nxb7 Ne4 ではナイトが反対側にいて止められません。"]},
   "rCenter_1-6":{"u":"b1d3","ask":["黑车已到 g6。若另一辆车经 e5 来到 h5，白王会很危险。白后能否先盯住 e4 的马？","黑車已到 g6。若另一輛車經 e5 來到 h5，白王會很危險。白后能否先盯住 e4 的馬？","One rook is on g6. If the second reaches h5 via e5, White’s king is in danger. Can the queen put pressure on e4 first?","Jedna věž je na g6. Druhá může přes e5 na h5 s útokem na krále. Jak může dáma předem napadnout e4?","Toinen torni on g6:ssa. Jos toinen pääsee e5:n kautta h5:een, kuningas on vaarassa. Voiko daami painostaa e4:ää ensin?","Ладья уже на g6. Если вторая попадёт через e5 на h5, белому королю грозит опасность. Как ферзю сначала напасть на коня e4?","Jedna wieża stoi na g6. Druga może przejść przez e5 na h5 z atakiem na króla. Jak hetman może wcześniej zaatakować e4?","Ein Turm steht auf g6. Kommt der zweite über e5 nach h5, ist der weiße König in Gefahr. Kann die Dame vorher e4 angreifen?","黒ルークはすでに g6。もう一枚が e5 経由で h5 に来ると危険です。先に白クイーンで e4 のナイトを狙えますか。"],"why":["23.Qd3 直接攻马，黑马若走 c5，白后退 c2，车可上 c1。实战 23.Nd4 留给黑方 …Re5，另一辆车已经在 g6，白方没有时间慢慢调子。","23.Qd3 直接攻馬，黑馬若走 c5，白后退 c2，車可上 c1。實戰 23.Nd4 留給黑方 …Re5，另一輛車已經在 g6，白方沒有時間慢慢調子。","23.Qd3 attacks the knight. After …Nc5, Qc2 makes room for a rook on c1. The game move 23.Nd4 allows …Re5. With a rook already on g6, White has no time for a slow manoeuvre.","23.Qd3 útočí na jezdce. Po …Nc5 a Qc2 může věž na c1. Tah 23.Nd4 dovolí …Re5. S věží už na g6 není čas na pomalý manévr.","23.Qd3 uhkaa ratsua. Siirtojen …Nc5 ja Qc2 jälkeen torni pääsee c1:een. Pelin 23.Nd4 sallii …Re5. Toinen torni on jo g6:ssa eikä valkealla ole aikaa.","23.Qd3 нападает на коня. После …Nc5 и Qc2 можно поставить ладью на c1. Ход 23.Nd4 допускает …Re5. Вторая ладья уже на g6, медлить нельзя.","23.Qd3 atakuje skoczka. Po …Nc5 i Qc2 wieża może wejść na c1. Zagrane 23.Nd4 pozwala na …Re5. Druga wieża już stoi na g6, nie ma czasu na manewry.","23.Qd3 greift den Springer an. Nach …Nc5 und Qc2 kann der Turm nach c1. Der Partiezug 23.Nd4 erlaubt …Re5. Mit einem Turm auf g6 fehlt die Zeit für langsame Manöver.","23.Qd3 でナイト取り。…Nc5 に Qc2 と引くとルークが c1 に出られます。実戦の 23.Nd4 には …Re5。もう一枚はすでに g6 にいて、ゆっくり駒を動かす余裕はありません。"]},
   "guard_1-8":{"u":"d2f1","ask":["黑兵离升变只差一步。先封住升变格，还是先动王？算到 …e3。","黑兵離升變只差一步。先封住升變格，還是先動王？算到 …e3。","The pawn is one step from promotion. Should you blockade it or move the king first? Include …e3.","Pěšci zbývá krok do proměny. Máte ho zablokovat, nebo nejprve táhnout králem? Počítejte s …e3.","Sotilas on askeleen päässä korotuksesta. Saarra ensin vai siirrä kuningasta? Laske mukaan …e3.","До превращения один ход. Сначала блокировать пешку или пойти королём? Учтите …e3.","Pionek jest o krok od przemiany. Najpierw blokada czy ruch królem? Uwzględnij …e3.","Noch ein Schritt zur Umwandlung. Zuerst blockieren oder den König ziehen? Rechne mit …e3.","あと一歩で昇格です。先に封鎖しますか、それともキングを動かしますか。…e3 も読みましょう。"],"why":["37.Nf1 直接堵住 f 兵。若 37.Kd1 e3，黑方第二个兵就守住了 f2，还攻击 d2 的马。白方少了一个整顿防线的回合。","37.Nf1 直接堵住 f 兵。若 37.Kd1 e3，黑方第二個兵就守住了 f2，還攻擊 d2 的馬。白方少了一個整頓防線的回合。","37.Nf1 blocks the f-pawn immediately. After 37.Kd1 e3 the second pawn both protects f2 and attacks the knight on d2. White has lost a tempo for defence.","37.Nf1 hned blokuje pěšce f. Po 37.Kd1 e3 druhý pěšec kryje f2 a napadá jezdce d2. Bílému chybí tempo na obranu.","37.Nf1 pysäyttää f-sotilaan heti. Jatkossa 37.Kd1 e3 toinen sotilas suojaa f2:ta ja uhkaa ratsua d2:ssa. Valkea menettää puolustustempon.","37.Nf1 сразу блокирует пешку f. После 37.Kd1 e3 вторая пешка защищает f2 и нападает на коня d2. Белым не хватает темпа для обороны.","37.Nf1 od razu blokuje pionka f. Po 37.Kd1 e3 drugi pionek broni f2 i atakuje skoczka d2. Białe straciły tempo na obronę.","37.Nf1 blockiert sofort den f-Bauern. Nach 37.Kd1 e3 deckt der zweite Bauer f2 und greift den Springer d2 an. Weiß hat ein Verteidigungstempo verloren.","37.Nf1 ですぐに f ポーンを止めます。37.Kd1 e3 だともう一つの兵が f2 を守りながら d2 のナイトを攻撃。白は守備の一手を失います。"]},
   "lift_0-6":{"u":"f3g4","ask":["黑王在 c8，在 f1 的黑马逃走之前，白象能否将军？注意 …f5 挡将。","黑王在 c8，在 f1 的黑馬逃走之前，白象能否將軍？注意 …f5 擋將。","The king is on c8. Can the bishop give check before Black’s knight escapes from f1? Look for …f5 blocking the diagonal.","Král je na c8. Může střelec šachovat, než jezdec unikne z f1? Počítejte s překrytím …f5.","Kuningas on c8:ssa. Voiko lähetti shakata ennen ratsun pakoa f1:stä? Huomaa tukinta …f5.","Король на c8. Можно ли дать шах слоном, пока конь не ушёл с f1? Учтите перекрытие …f5.","Król stoi na c8. Czy goniec może szachować, zanim skoczek ucieknie z f1? Uwzględnij zasłonę …f5.","Der König steht auf c8. Kann der Läufer Schach geben, bevor der Springer f1 entkommt? Beachte die Sperre …f5.","黒キングは c8。f1 のナイトが逃げる前にビショップでチェックできますか。…f5 の合駒も考えます。"],"why":["38.Bg4+ 让黑方先应将。38…f5 39.exf5 Ne3 之后，40.fxg6+ 打开 g4–c8 斜线，白方抢在黑马吃象前又将了一次军。","38.Bg4+ 讓黑方先應將。38…f5 39.exf5 Ne3 之後，40.fxg6+ 打開 g4–c8 斜線，白方搶在黑馬吃象前又將了一次軍。","38.Bg4+ demands a reply. After 38…f5 39.exf5 Ne3, 40.fxg6+ reopens g4–c8. White gets another check before the knight takes the bishop.","38.Bg4+ vynutí odpověď. Po 38…f5 39.exf5 Ne3 otevře 40.fxg6+ znovu diagonálu g4–c8. Bílý stihne ještě šach, než jezdec vezme střelce.","38.Bg4+ pakottaa vastaamaan. 38…f5 39.exf5 Ne3 40.fxg6+ avaa uudelleen viiston g4–c8. Valkea ehtii shakata taas ennen lähetin menetystä.","38.Bg4+ требует ответа. После 38…f5 39.exf5 Ne3 ход 40.fxg6+ вновь открывает диагональ g4–c8. До взятия слона белые успевают дать ещё один шах.","38.Bg4+ wymusza odpowiedź. Po 38…f5 39.exf5 Ne3 ruch 40.fxg6+ ponownie otwiera przekątną g4–c8. Białe zdążą jeszcze raz zaszachować, zanim skoczek zbije gońca.","38.Bg4+ erzwingt eine Antwort. Nach 38…f5 39.exf5 Ne3 öffnet 40.fxg6+ wieder g4–c8. Weiß gibt noch ein Schach, bevor der Springer den Läufer schlägt.","38.Bg4+ で応手を迫ります。38…f5 39.exf5 Ne3 の後、40.fxg6+ で g4–c8 の斜線が再び開きます。ビショップを取られる前にもう一度チェックです。"]}
 };
 function analysed(q,i,m){
   const data=typeof modelAnalysis!=='undefined'&&modelAnalysis[tag(q)+'-'+i];
   if(!data||data[0]!==m.lan)return [];
   return data.slice(2).map(([score,ok,path])=>({score,ok,path:path.split(' '),original:data[1]}))
 }
 function comparison(panel,holder,m,entry,done,active,ply=session.points[session.index]){
   const box=make('section','model-analysis'),tabs=make('div','reader-branches'),bar=make('div','reader-notation');
   const b=new Chess(m.before),line=[];
   for(const u of entry.path){
     if(protectedFen(b.fen()))break;
     line.push(playUci(b,u))
   }
   if(!line.length)return;
   const note=make('p','reader-purpose');
   const insight=coaching[tag(item)+'-'+ply];
   const choose=j=>{
     if(!holder.isConnected)return;
     const a=line[j],d=StudyCoach.details(a);
     const after=new Chess(a.after);
     ground.set({fen:a.after,turnColor:a.color==='w'?'black':'white',lastMove:[a.from,a.to],check:after.isCheck()});
     ground.setAutoShapes(d.arrows||[]);
     note.textContent=!j&&insight?.u===a.lan?insight.why[language]:d.text;
     for(const btn of bar.children)btn.removeAttribute('aria-current');
     bar.children[j].setAttribute('aria-current','step')
   };
   const head=make('strong','',word(!entry.ok?'replyTitle':active?'also':'compare'));
   for(const [j,a] of line.entries())bar.append(button(notation(a),()=>choose(j),'button button-empty'));
   const show=()=>{
     box.hidden=false;choose(0);
     if(!active)box.scrollIntoView({block:'nearest'})
   };
   if(done){
     const hide=button('↩ '+notation(m),()=>{box.hidden=true;done()},'button button-empty');
     tabs.append(button((entry.ok?studyLexicon.t('alternative'):word('reply'))+' · '+line[0].san,show,'button button-empty'));
     box.append(hide);panel.append(tabs)
   }
   box.append(head,bar,note);panel.append(box);box.hidden=!active;
   if(active)requestAnimationFrame(()=>{if(box.isConnected)choose(entry.ok?0:Math.min(1,line.length-1))})
 }
 function persist(){
   const {stage,index,missed,help,errors,redo,dirty,first,choices,complete,alternative,played}=session;
   saved.modelLessons??={};
   saved.modelLessons[tag(item)]={stage,index,missed:[...missed],help,errors,redo:[...redo],dirty,first,choices,complete,alternative,relearn:!!session.relearn,played:{...played},last:Date.now()};
   saveScreen('model')
 }
 function open(q,reset=false){
   const data=build(q);if(!data)return false;
   const old=!reset&&saved.modelLessons?.[tag(q)];
   const valid=old&&data.points[old.index]!=null&&['show','ask','right','done','alternative'].includes(old.stage);
   session={...data,index:valid?old.index:0,stage:valid?old.stage:q.study?.quiz.includes(0)||coaching[tag(q)+'-0']?.ask?'ask':'show',help:valid?old.help:0,
     redo:valid?(old.redo||[]).filter(i=>data.points[i]!=null):[],missed:valid?(old.missed||[]).filter(i=>data.points[i]!=null):[],errors:valid?old.errors:0,
     relearn:valid&&!!old.relearn,played:valid?{...old.played}:{},alternative:valid?old.alternative:null,dirty:valid&&!!old.dirty,first:valid?old.first:null,choices:valid?{...old.choices}:{},complete:!!saved.modelLessons?.[tag(q)]?.complete};
   mode='model';item=q;persist();render();return true
 }
 function resumeLesson(id){
   if(saved.location?.screen!=='model'||saved.location.key!==id||!StrategyCourse.demos.has(id))return false;
   const rows=examples(id).slice(0,2);
   const extra=ConversionStudies.study(id);if(extra)rows.push(extra);
   const active=rows.map((q,i)=>[q,i,saved.modelLessons?.[tag(q)]]).filter(x=>x[2]).sort((a,b)=>b[2].last-a[2].last)[0];
   if(!active)return false;
   page=pageFor(id);key=id;number=0;caseIndex=active[0].study?0:active[1];scores=[];
   return open(active[0])
 }
 function links(id){
   if(StrategyCourse.sets[id]?.[0]?.part!==0)return [];
   const items=examples(id).slice(0,2),extra=ConversionStudies.study(id);
   if(extra)items.unshift(extra);
   return items.map(q=>{const i=q.study?0:q.idx;
     const active=mode==='model'&&key===id&&item.idx===q.idx;
     const prior=saved.modelLessons?.[tag(q)];
     const row=button('',()=>{
       if(busy)return;
       page=pageFor(id);key=id;number=0;caseIndex=i;scores=[];
       if(!open(q))previewLesson(id,i)
     },'rail-item rail-model');
     row.title=q.study?q.study.game:t('part',i+1)+' · '+StrategyCourse.caption(q);
     row.append(make('span','',row.title),make('i','',prior?.stage==='done'?'✓':prior?'◐':'○'));
     if(active)row.setAttribute('aria-current','step');
     return row
   })
 }
 function bridge(panel,history,start,end,holder,mark){
   if(end-start<2)return;
   const box=make('details','model-bridge'),moves=make('div','reader-notation'),note=make('p','reader-purpose');
   const title=make('summary','',notation(history[start])+' – '+notation(history[end-1]));
   function preview(j){
     if(!holder.isConnected||!box.isConnected)return;
     const a=history[j],b=new Chess(a.after),color=b.turn()==='w'?'white':'black',live=j===end-1;
     ground.set({fen:a.after,turnColor:color,lastMove:[a.from,a.to],check:b.isCheck(),
       draggable:{enabled:live},selectable:{enabled:live},movable:{free:false,color:live?color:undefined,dests:live?legalDestinations(b):new Map()}});
     ground.selectSquare(null);
     if(live)mark();else ground.setAutoShapes([]);
     for(const btn of moves.children)btn.removeAttribute('aria-current');
     moves.children[j-start].setAttribute('aria-current','step');
     note.textContent=StudyCoach.details(a).text;
     box.classList.toggle('rewound',!live)
   }
   for(let j=start;j<end;j++)moves.append(button(notation(history[j]),()=>preview(j),'button button-empty'));
   const back=button('↪ '+turnText(history[end].color),()=>{box.open=false;preview(end-1)},'button');
   box.append(title,moves,back,note);panel.append(box);
   box.ontoggle=()=>preview(end-1);
   return ()=>{if(box.open&&box.classList.contains('rewound')){box.open=false;preview(end-1)}}
 }
 function entry(controls,q){
   if(q.idx>1||!GameStudy.sequence(q)||protectedFen(q.fen))return;
   const state=saved.modelLessons?.[tag(q)];
   const label=word('title')+(state?.stage==='done'?' ✓':state?' · '+t('resume'):'');
   controls.prepend(button(label,()=>open(q),'button model-enter'))
 }
 const notation=m=>m.before.split(' ')[5]+(m.color==='b'?'…':'. ')+m.san;
 function view(heading,grid,left,holder){
   const s=session,{points,history,index,stage}=s,i=points[index],m=history[i];
   const done=stage==='done';
   const options=analysed(item,i,m);
   const insight=coaching[tag(item)+'-'+i];
   const improvement=insight&&options.find(x=>x.ok&&x.path[0]===insight.u);
   const alternate=stage==='alternative'&&options.find(x=>x.ok&&x.path[0]===s.alternative);
   const quiz=stage==='ask'||stage==='alternative'&&!alternate;
   const panel=make('section','course-panel model-panel game-reader line-reader'),nav=make('div','study-result-tools eg-finish-actions');
   const go=(txt,fn,primary=true)=>nav.append(button(txt,()=>{if(holder.isConnected)fn()},primary?'button':'button button-empty'));
   const show=()=>{persist();render()};
   const ask=()=>{s.help=0;s.stage='ask';show()};
   const miss=move=>{
     if(!s.missed.includes(index))s.missed.push(index);
     if(move){
       const list=s.choices[index]??=[];
       const prev=list.indexOf(move.lan);if(prev>=0)list.splice(prev,1);
       list.push(move.lan);if(list.length>5)list.shift()
     }
     s.dirty=true;s.errors++;if(s.complete)s.relearn=true;persist()
   };
   if(!item.study)heading.insertBefore(Courses.bookControl(false,()=>previewLesson(key,caseIndex)),heading.lastElementChild);
   const retry=s.redo.length>0;
   panel.append(make('h2','',word(done?'done':retry?'retry':'title')+' · '+(index+1)+' / '+points.length),
      make('p','plan-source',item.study?.game||StrategyCourse.caption(item)));
   const feedback=make('p','model-feedback');
   const color=m.color==='w'?'white':'black';
   const boardAt=new Chess(quiz||alternate?m.before:m.after);
   const reason=(a,j,detail)=>coaching[tag(item)+'-'+j]?.lead?.[language]||ConversionStudies.text(item.study?.why[j])||(j===0?StrategyCourse.explain(item):detail.text||a.san+' · '+a.from+' → '+a.to);
   const cue=improvement?.path[0]||m.lan;
   const mark=()=>ground.setAutoShapes(s.help?[{orig:cue.slice(0,2),...(s.help>1?{dest:cue.slice(2,4)}:{}),brush:'green'}]:[]);
   function offerReply(uci){
     const result=options.find(x=>!x.ok&&x.path[0]===uci&&x.path.length>1);
     if(!result||protectedFen(playUci(new Chess(m.before),uci).after))return;
     const reply=button(word('reply'),()=>{
       if(!holder.isConnected)return;
       const prior=Array.from(panel.children);
       ground.set({draggable:{enabled:false},selectable:{enabled:false},movable:{color:undefined,dests:new Map()}});
       ground.selectSquare(null);ground.setAutoShapes([]);
       panel.replaceChildren(...prior.slice(0,2));nav.replaceChildren();
       comparison(panel,holder,m,result,null,true);
       go(t('retryMove'),show)
     },'button button-empty model-refutation');
     feedback.append(' ',reply)
   }
   function attempt(from,to,promotion){
     if(!holder.isConnected||!quiz)return;
     const choices=boardAt.moves({square:from,verbose:true}).filter(x=>x.to===to);
     if(choices.length>1&&!promotion){
       const d=$('promotion');
       d.replaceChildren(make('h2','',t('promotion')),...choices.map(c=>button(t(c.promotion),()=>{d.close();attempt(from,to,c.promotion)})));
       d.addEventListener('cancel',()=>{if(holder.isConnected)render()},{once:true});d.showModal();return
     }
     if(from===m.from&&to===m.to&&promotion===m.promotion){s.played[index]??=m.lan;s.stage='right';playMoveSound();show();return}
     const chosen=choices.find(c=>c.promotion===promotion);
     const evaluated=options.find(x=>x.path[0]===chosen?.lan);
     if(evaluated?.ok){s.played[index]??=chosen.lan;s.alternative=chosen.lan;s.stage='alternative';playMoveSound();show();return}
     miss(chosen);feedback.textContent=(chosen?chosen.san+' · ':'')+word('other')+' '+(ConversionStudies.text(item.study?.ask[i])||'');
     ground.set({fen:m.before,turnColor:color,movable:{color,dests:legalDestinations(boardAt)}});
     ground.selectSquare(null);mark();offerReply(chosen?.lan)
   }
   if(quiz){
     panel.append(make('strong','',turnText(m.color)),feedback);
     feedback.textContent=improvement?insight.ask[language]:ConversionStudies.text(item.study?.ask[i])||word('try');
     if(s.dirty&&s.choices[index]?.length)offerReply(s.choices[index].at(-1));
     const restore=index?bridge(panel,history,points[index-1],i,holder,mark):null;
     go(t('hint'),()=>{restore?.();s.help=Math.min(2,s.help+1);miss();mark()},false);
     go(studyLexicon.t('see'),()=>{miss();s.stage='show';show()},false)
   }else if(alternate){
     comparison(panel,holder,m,alternate,null,true);
     go(word('actual'),()=>{s.stage='right';s.alternative=null;show()})
   }else if(done){
     panel.append(make('strong','',word('solo')+' · '+(s.first??(points.length-s.missed.length))+' / '+points.length));
     const tabs=make('div','reader-notation model-recap'),body=make('div','model-replay');
     panel.append(make('h3','',word('replay')),tabs,body);
     function revisit(j,k){
       if(!holder.isConnected)return;
       const a=history[k],detail=StudyCoach.details(a);
       const showMove=x=>{
         ground.set({fen:x.after,turnColor:x.color==='w'?'black':'white',lastMove:[x.from,x.to],check:new Chess(x.after).isCheck()});
         ground.setAutoShapes(StudyCoach.details(x).arrows||[])
       };
       showMove(a);
       for(const el of tabs.children)el.removeAttribute('aria-current');
       tabs.children[j].setAttribute('aria-current','step');
       body.replaceChildren(make('p','reader-purpose',reason(a,k,detail)));
       const responses=analysed(item,k,a);
       for(const uci of s.choices[j]||[]){
         const missed=responses.find(x=>!x.ok&&x.path[0]===uci);
         if(missed)comparison(body,holder,a,missed,()=>showMove(a),false,k)
       }
       const picked=responses.find(x=>x.ok&&x.path[0]===s.played[j]);
       const better=responses.find(x=>x.ok&&x.path[0]===coaching[tag(item)+'-'+k]?.u);
       if(picked||better){
         const option=picked||better;
         if(picked)body.append(make('strong','',word('played')+' · '+playUci(new Chess(a.before),picked.path[0]).san));
         comparison(body,holder,a,option,()=>showMove(a),false,k)
       }
       body.append(button(word('play'),()=>{s.redo=[j];s.index=j;s.dirty=false;ask()},'button button-empty'))
     }
     for(const [j,k] of points.entries()){
       tabs.append(button((s.missed.includes(j)?'↻ ':'✓ ')+notation(history[k]),()=>revisit(j,k),'button button-empty'))
     }
     requestAnimationFrame(()=>{if(holder.isConnected)revisit(0,points[0])});
     go(word('retry'),()=>open(item,true),false);
     if(item.study?.compare)ConversionStudies.compare(panel,item,holder,true);
     if(caseIndex===0&&!item.study)go(t('part',2),()=>previewLesson(key,1),false);
     go(saved.attempts[key]?t('resume'):t('start'),()=>{if(!resume(key))start()})
   }else{
     const steps=make('div','reader-notation'),note=make('p','reader-purpose');
     const describe=j=>{
       const a=history[j],detail=StudyCoach.details(a);
       note.textContent=reason(a,j,detail);
       const b=new Chess(a.after);
       ground.set({fen:a.after,turnColor:b.turn()==='w'?'white':'black',lastMove:[a.from,a.to],check:b.isCheck()});
       ground.setAutoShapes(detail.arrows||[]);
       for(const el of steps.children)el.removeAttribute('aria-current');
       steps.lastElementChild && steps.children[j-first]?.setAttribute('aria-current','step')
     };
     const first=index?points[index-1]+1:0;
     for(let j=first;j<=i;j++)steps.append(button(notation(history[j]),()=>describe(j),'button button-empty'));
     steps.lastElementChild.setAttribute('aria-current','step');
     if(stage==='right')steps.lastElementChild.prepend('✓ ');
     panel.append(steps,note);
     if(item.study?.compare&&(item.study.compareAt!=null?i===item.study.compareAt:index===points.length-1))ConversionStudies.compare(panel,item,holder,false);
     const strongest=improvement||options.find(x=>x.ok&&x.score-x.original>=90&&x.original<140);
     if(strongest&&stage==='right'&&!item.study){
       if(improvement)panel.append(make('p','challenge-note',insight.ask[language]));
       comparison(panel,holder,m,strongest,()=>describe(i),false)
     }
     const original=window.localGameNotes?.[tag(item)]?.[0]?.[s.base+i+1];
     if(original)panel.append(make('p','source-note',original));
     if(stage==='show')go(word('play'),ask);
     else go(basicLabel('forward')+' ›',()=>{
       if(s.redo.length){
         const step=s.redo.shift();
         if(s.dirty)s.redo.push(step);
         else if(s.missed.includes(step)&&(!s.complete||s.relearn))Mistakes.studyCard(key,tag(item),i,m,item.study?.game||StrategyCourse.caption(item),s.choices[step]||[])
       }
       else if(index+1<points.length){
         s.index++;s.dirty=false;s.stage=s.index===points.length-1||item.study?.quiz.includes(points[s.index])||coaching[tag(item)+'-'+points[s.index]]?.ask?'ask':'show';s.help=0;show();return
       }else{
         s.first=points.length-s.missed.length;s.redo=[...s.missed]
       }
       if(s.redo.length){s.index=s.redo[0];s.dirty=false;ask();return}
       s.relearn=false;s.stage='done';s.complete=true;s.index=points.length-1;show()
     });
     requestAnimationFrame(()=>{if(holder.isConnected){describe(i);steps.scrollLeft=steps.scrollWidth;steps.scrollTop=steps.scrollHeight}})
   }
   left.append(nav);grid.append(left,panel);app.append(heading,grid);
   Courses.attachQueue(heading,grid);
   const last=quiz?history[i-1]:m;
   ground=LocalChessground.Chessground(holder,{fen:boardAt.fen(),viewOnly:!quiz,orientation:color,turnColor:boardAt.turn()==='w'?'white':'black',
     coordinates:saved.coordinates!=='hide',check:boardAt.isCheck(),lastMove:last?[last.from,last.to]:[],premovable:{enabled:false},autoCastle:false,
     drawable:{enabled:false},movable:{free:false,color:quiz?color:undefined,dests:quiz?legalDestinations(boardAt):new Map(),events:{after:(a,b)=>attempt(a,b)}}});
   if(quiz)mark()
 }
 function explanation(card){
   const q=ConversionStudies.study(card.topic);
   if(q&&tag(q)===card.modelId)return ConversionStudies.text(q.study.why[card.modelPly]);
   const game=StrategyCourse.demos.get(card.topic)?.find(x=>tag(x)===card.modelId);
   if(game&&card.modelPly===0)return StrategyCourse.explain(game);
   return StudyCoach.details(playUci(new Chess(card.fen),card.moves[0])).text
 }
 return {entry,links,view,resumeLesson,build,protectedFen,explanation,analysed,cardAccepts,coaching}
})();
// A named study can revisit the same game at widely separated decisions.
// Positions are keyed independently of the student's scored exercise IDs.
const ConversionStudies=(()=>{
 const entries={
   'plan_trade~1':{
     id:'conversion1936',game:'José Raúl Capablanca – Viacheslav Ragozin · 1936',
     fen:'r3r1k1/Bbp2ppn/3b3p/7q/Q3P3/P1N2N1P/1P3PP1/R3R1K1 w - - 1 23',
     moves:'a4b5 h5b5 c3b5 e8e4 e1e4 b7e4 f3d2 e4d3 b5d6 a8a7 d6e4 h7f8 e4c5 d3f5 d2f3 f8e6 a1c1 g8f8 c5e6 f5e6 f3d4 a7b7 b2b4 e6d7 f2f4 f8e7 g1f2 b7a7 c1c3 e7d6 c3d3 d6e7 f2e3 a7a4 d3c3 e7d6 c3d3 d6e7 d3b3 e7d6 d4e2 g7g6 b3d3 d6e6 e3d4 a4a6 d3e3 e6d6 e2c3 f7f5 b4b5 a6a8 d4c4 d7e6 c4b4 c7c5 b5c6 e6g8 c3b5 d6c6 e3d3 g6g5 d3d6 c6b7 f4g5 h6g5 d6g6 a8f8 g6g5 f5f4 b5d4 f8c8 g5g7 b7b6 g7g6 b6b7 d4b5 c8f8 b5d6 b7b8 h3h4',
     points:[0,20,28,48,50,56,66,80],quiz:[20,50,56,66,80],
     ask:{
       20:'多出的兵在后翼。若黑方推进 c 兵，白方的 b 兵就会被牵住。哪枚轻子可以赶到中心，同时看住 c6 和 b5？|多出的兵在后翼。若黑方推進 c 兵，白方的 b 兵就會被牽住。哪枚輕子可以趕到中心，同時看住 c6 和 b5？|White’s extra pawn is on the queenside. A push of the c-pawn could tie down the b-pawn. Which piece can cover both c6 and b5 from the centre?|Bílý má pěšce navíc na dámském křídle. Postup c-pěšce může vázat b-pěšce. Která figura pokryje z centra c6 i b5?|Valkealla on ylimääräinen sotilas daamisivustalla. c-sotilaan eteneminen voisi sitoa b-sotilaan. Mikä nappula hallitsee keskustasta sekä c6:ta että b5:tä?|Лишняя пешка у белых на ферзевом фланге. Продвижение пешки «c» может связать пешку «b». Какая фигура из центра контролирует c6 и b5?|Białe mają pionka więcej na skrzydle hetmańskim. Marsz pionka c może związać pionka b. Która figura z centrum kontroluje c6 i b5?|Weiß hat am Damenflügel einen Mehrbauern. Der Vorstoß des c-Bauern könnte den b-Bauern binden. Welche Figur deckt vom Zentrum aus c6 und b5?|白はクイーンサイドで一歩多いものの、黒の c ポーンに進まれると b ポーンが動きにくくなります。中央から c6 と b5 を同時に押さえる駒は？',
       50:'黑车盯着 a3。白方可以不管它吗？算到黑车吃兵后白方的第一次将军。|黑車盯著 a3。白方可以不管它嗎？算到黑車吃兵後白方的第一次將軍。|The rook eyes a3. Can White ignore it? Calculate the first check after the rook takes.|Věž míří na a3. Smí ji bílý ignorovat? Spočítejte první šach po braní.|Torni tähtää a3:een. Voiko valkea jättää sen huomiotta? Laske ensimmäinen shakki lyönnin jälkeen.|Ладья нацелена на a3. Можно ли это игнорировать? Найдите первый шах после взятия.|Wieża celuje w a3. Czy można to zignorować? Oblicz pierwszy szach po biciu.|Der Turm droht auf a3 zu nehmen. Darf Weiß das ignorieren? Berechne das erste Schach nach dem Schlag.|黒ルークは a3 を狙っています。無視できるでしょうか。取られた直後のチェックを読みましょう。',
       56:'黑兵刚从 c7 走到 c5 将军。白方怎样立刻消除这枚兵？|黑兵剛從 c7 走到 c5 將軍。白方怎樣立刻消除這枚兵？|The last move was …c7–c5+. Can White remove that pawn immediately?|Po …c7–c5+ může bílý ihned odstranit tohoto pěšce?|Viimeksi tuli …c7–c5+. Voiko valkea lyödä sotilaan heti?|Чёрные только что сыграли …c7–c5+. Как сразу убрать эту пешку?|Po …c7–c5+ jak od razu zbić tego pionka?|Zuletzt kam …c7–c5+. Wie lässt sich dieser Bauer sofort beseitigen?|直前の手は …c7–c5+。このポーンを今すぐ取るには？'
     },
     why:{
       0:'白方多两兵，但象在 a7 受攻，黑后还在白王附近。Qb5 让两后相遇。黑车虽能吃回 e4，白方却能同时换掉一对车，留下后翼多数兵。|白方多兩兵，但象在 a7 受攻，黑后還在白王附近。Qb5 讓兩后相遇。黑車雖能吃回 e4，白方卻能同時換掉一對車，留下后翼多數兵。|White has two extra pawns, but the bishop on a7 is attacked and the black queen is near the king. Qb5 offers a queen trade. The rook can recover e4, but another pair of rooks comes off and White keeps the queenside majority.|Bílý má dva pěšce navíc, ale střelec a7 visí a černá dáma je u krále. Qb5 nabízí výměnu dam. Černý získá e4, zmizí však i pár věží a bílému zbude převaha na dámském křídle.|Valkealla on kaksi lisäsotilasta, mutta a7-lähettiä uhataan ja mustan daami on kuninkaan lähellä. Qb5 tarjoaa daamien vaihtoa. Musta saa e4:n, mutta myös tornipari vaihtuu ja valkealle jää daamisivustan enemmistö.|У белых две лишние пешки, но слон a7 под ударом, а чёрный ферзь рядом с королём. Qb5 предлагает размен ферзей. Чёрные отыграют e4, зато уйдёт и пара ладей, а пешечное большинство на ферзевом фланге останется.|Białe mają dwa pionki więcej, lecz goniec a7 jest atakowany, a czarny hetman blisko króla. Qb5 proponuje wymianę hetmanów. Czarne odzyskają e4, ale zniknie też para wież i zostanie przewaga na skrzydle hetmańskim.|Weiß hat zwei Mehrbauern, doch der Läufer a7 hängt und die schwarze Dame steht beim König. Qb5 bietet den Damentausch an. Schwarz bekommt e4 zurück, aber auch ein Turmpaar verschwindet und die Mehrheit am Damenflügel bleibt.|白は二歩得ですが a7 のビショップが狙われ、黒クイーンも白キングに近い。Qb5 でクイーン交換を提案します。e4 を取り返されてもルークも一組消え、クイーンサイドの多数は残ります。',
       20:'马到 d4，盯着 c6 和 b5，也攻象。接着 b4 控制 c5，f4 控制 e5。黑兵难以前进，白王才有时间走 f2、e3。|馬到 d4，盯著 c6 和 b5，也攻象。接著 b4 控制 c5，f4 控制 e5。黑兵難以前進，白王才有時間走 f2、e3。|Nd4 attacks the bishop and covers c6 and b5. Then b4 controls c5 and f4 controls e5. With fewer pawn breaks to worry about the king can take the route f2–e3.|Nd4 napadá střelce a kryje c6 i b5. Pak b4 hlídá c5 a f4 pole e5. Král má čas na cestu f2–e3.|Nd4 uhkaa lähettiä ja hallitsee c6:ta ja b5:tä. b4 valvoo c5:tä ja f4 e5:tä. Nyt kuninkaalla on aikaa reitille f2–e3.|Nd4 нападает на слона и контролирует c6 и b5. Затем b4 держит c5, а f4 — e5. У короля есть время на путь f2–e3.|Nd4 atakuje gońca i kontroluje c6 oraz b5. Następnie b4 pilnuje c5, a f4 pola e5. Król ma czas na drogę f2–e3.|Nd4 greift den Läufer an und deckt c6 und b5. Dann kontrolliert b4 das Feld c5 und f4 das Feld e5. Der König hat Zeit für f2–e3.|Nd4 はビショップを攻撃しつつ c6 と b5 を押さえます。次に b4 で c5、f4 で e5 を支配。キングは f2–e3 と進む時間を得ます。',
       28:'车上第三横线，一面守 a3，一面准备横移 d3 将军。|車上第三橫線，一面守 a3，一面準備橫移 d3 將軍。|On the third rank the rook guards a3 and is ready to slide to d3 with check if the king comes to d6.|Na třetí řadě věž kryje a3 a po …Kd6 může šachovat z d3.|Kolmannella rivillä torni suojaa a3:a ja voi vastata …Kd6:een shakilla d3:sta.|По третьей горизонтали ладья защищает a3 и готовит шах с d3 на …Kd6.|Wieża na trzeciej linii broni a3 i po …Kd6 da szacha z d3.|Auf der dritten Reihe deckt der Turm a3 und kann nach …Kd6 von d3 aus Schach geben.|3 段目のルークは a3 を守り、…Kd6 には d3 からチェックできます。',
       48:'马从 d4 经 e2 到 c3，给王让路，又能护住 b5。黑车在 a6，先算它吃 a3 时马能从哪里将军。|馬從 d4 經 e2 到 c3，給王讓路，又能護住 b5。黑車在 a6，先算它吃 a3 時馬能從哪裡將軍。|The knight left d4 for the king. Via e2 it reaches c3, covering b5. If the rook on a6 takes a3, where could the knight check?|Jezdec uvolnil d4 králi a přes e2 míří na c3, odkud kryje b5. Odkud dá šach po …Rxa3?|Ratsu vapautti d4:n kuninkaalle ja tulee e2:n kautta c3:een suojaamaan b5:tä. Mistä se shakkaa siirron …Rxa3 jälkeen?|Конь уступил d4 королю и через e2 вышел на c3, защищая b5. Откуда он даст шах после …Rxa3?|Skoczek oddał d4 królowi i przez e2 dotarł na c3, skąd broni b5. Skąd da szacha po …Rxa3?|Der Springer räumte d4 für den König und deckt über e2 von c3 aus b5. Wo gibt er nach …Rxa3 Schach?|ナイトはキングに d4 を譲り、e2 経由で c3 に来て b5 を守ります。…Rxa3 ならどこからチェックできるでしょうか。',
       50:'b5 赶车。若 48…Rxa3，49.Ne4+ 腾出第三横线。49…fxe4 后 50.Rxa3，白车吃回黑车。|b5 趕車。若 48…Rxa3，49.Ne4+ 騰出第三橫線。49…fxe4 後 50.Rxa3，白車吃回黑車。|b5 attacks the rook. After 48…Rxa3, 49.Ne4+ clears the third rank. On 49…fxe4 the rook on e3 takes its counterpart with 50.Rxa3.|b5 napadá věž. Po 48…Rxa3 uvolní 49.Ne4+ třetí řadu. Na 49…fxe4 přijde 50.Rxa3.|b5 uhkaa tornia. 48…Rxa3 49.Ne4+ avaa kolmannen rivin. Siirtoon 49…fxe4 tulee 50.Rxa3.|b5 нападает на ладью. После 48…Rxa3 ход 49.Ne4+ открывает третью горизонталь. На 49…fxe4 следует 50.Rxa3.|b5 atakuje wieżę. Po 48…Rxa3 ruch 49.Ne4+ otwiera trzecią linię. Na 49…fxe4 nastąpi 50.Rxa3.|b5 greift den Turm an. Nach 48…Rxa3 räumt 49.Ne4+ die dritte Reihe. Auf 49…fxe4 folgt 50.Rxa3.|b5 でルーク取り。48…Rxa3 なら 49.Ne4+ で 3 段目が開き、49…fxe4 に 50.Rxa3 とルークを取れます。',
       56:'bxc6 是吃过路兵。c 兵消失，黑王回吃 c6 后，a 兵就成了远方通路兵。|bxc6 是吃過路兵。c 兵消失，黑王回吃 c6 後，a 兵就成了遠方通路兵。|bxc6 is en passant. The c-pawn disappears. Once the king takes on c6, the outside a-pawn is White’s remaining passer.|bxc6 je braní mimochodem. Po dobrání králem na c6 zbude bílému vzdálený volný a-pěšec.|bxc6 on ohestalyönti. Kun kuningas lyö c6:een, valkealle jää kaukainen a-vapaasotilas.|bxc6 — взятие на проходе. После взятия королём на c6 у белых остаётся отдалённая проходная «a».|bxc6 to bicie w przelocie. Po odbiciu królem na c6 białym pozostaje oddalony wolny pionek a.|bxc6 schlägt en passant. Nach dem Rückschlag des Königs auf c6 bleibt Weiß der entfernte a-Freibauer.|bxc6 はアンパッサン。黒キングが c6 で取り返すと白には遠い a 筋のパスポーンが残ります。',
       66:'黑王远在 b7。车沿第六横线切到 g6，同时攻击 g5 和 g8 的象。|黑王遠在 b7。車沿第六橫線切到 g6，同時攻擊 g5 和 g8 的象。|The king is far away on b7. Rg6 attacks both the g5-pawn and the bishop on g8.|Král je daleko na b7. Rg6 napadá pěšce g5 i střelce g8.|Kuningas on kaukana b7:ssä. Rg6 uhkaa sekä g5-sotilasta että g8-lähettiä.|Король далеко на b7. Rg6 атакует пешку g5 и слона g8.|Król jest daleko na b7. Rg6 atakuje pionka g5 i gońca g8.|Der König ist weit weg auf b7. Rg6 greift den Bauern g5 und den Läufer g8 an.|黒キングは遠く b7 にいます。Rg6 で g5 のポーンと g8 のビショップを両取りします。',
       80:'白王支援 a 兵，h4 在另一翼制造威胁。马控制 f5，车可以横移 f6。黑方在这里认输。|白王支援 a 兵，h4 在另一翼製造威脅。馬控制 f5，車可以橫移 f6。黑方在這裡認輸。|While the king supports the a-pawn, h4 creates a second front. The knight covers f5 and the rook can swing across to f6. Ragozin resigned here.|Král podporuje a-pěšce a h4 otevírá druhou frontu. Jezdec hlídá f5, věž může na f6. Černý se vzdal.|Kuningas tukee a-sotilasta ja h4 avaa toisen rintaman. Ratsu hallitsee f5:tä ja torni voi tulla f6:een. Musta luovutti.|Король поддерживает пешку «a», а h4 открывает второй фронт. Конь держит f5, ладья может перейти на f6. Чёрные сдались.|Król wspiera pionka a, a h4 otwiera drugi front. Skoczek kontroluje f5, wieża może wejść na f6. Czarne się poddały.|Der König stützt den a-Bauern, h4 eröffnet eine zweite Front. Der Springer deckt f5, der Turm kann nach f6. Schwarz gab auf.|キングは a ポーンを支え、h4 で反対側にも脅威を作ります。ナイトは f5 を押さえ、ルークは f6 へ回れます。黒はここで投了しました。'
     },
     compareAt:50,compare:[
       ['48…Rxa3','a6a3 c3e4 f5e4 e3a3 d7b5 a3g3'],
       ['48…Ra8','a6a8 d4c4 d7e6 c4b4']
     ]
   },
   'plan_eTrade~1':{
     id:'conversion2001',game:'Artur Yusupov – Uwe Bönsch · 2001',
     fen:'8/2R2pk1/6p1/8/2B1K1P1/8/5r2/8 w - - 0 1',
     moves:'g4g5 f2f5 c7f7 f5f7 c4f7 g7f7 e4d5 f7f8 d5e6 f8g8 e6f6 g8f8 f6g6',
     points:[0,2,4,6],quiz:[0,2,4,6],
     ask:{
       0:'白方多一只象，却只剩一个兵。假如 f7 上全部兑光，黑王能否挡住最后这个兵？|白方多一隻象，卻只剩一個兵。假如 f7 上全部兌光，黑王能否擋住最後這個兵？|White has an extra bishop but just one pawn. If everything comes off on f7, can the black king stop that last pawn?|Bílý má střelce navíc, ale jediného pěšce. Zadrží ho černý král po všech výměnách na f7?|Valkealla on ylimääräinen lähetti mutta vain yksi sotilas. Pysäyttääkö mustan kuningas sen f7:n vaihtojen jälkeen?|У белых лишний слон, но осталась одна пешка. Остановит ли её чёрный король после разменов на f7?|Białe mają gońca więcej, ale tylko jednego pionka. Czy po wymianach na f7 czarny król go zatrzyma?|Weiß hat einen Läufer mehr, aber nur einen Bauern. Kann der schwarze König ihn nach dem Abtausch auf f7 stoppen?|白はビショップが一枚多いものの、ポーンは一つだけ。f7 で全部交換したら、黒キングはそのポーンを止められるでしょうか。',
       2:'黑车盯上了最后一个白兵。怎样让黑方来不及吃？|黑車盯上了最後一個白兵。怎樣讓黑方來不及吃？|The rook attacks White’s last pawn. How can White deny it a tempo to capture?|Věž napadá posledního pěšce. Jak černému nedat čas ho vzít?|Torni uhkaa viimeistä sotilasta. Miten estät lyönnin voittamalla tempon?|Ладья напала на последнюю пешку. Как не дать времени на взятие?|Wieża atakuje ostatniego pionka. Jak odebrać czas na bicie?|Der Turm greift den letzten weißen Bauern an. Wie verwehrst du ihm die Zeit zum Schlagen?|ルークが白の最後のポーンを狙っています。取る暇を与えない手は？',
       6:'现在只剩王和兵。能让白王从侧面接近 g6，又不给黑王正面对王的机会吗？|現在只剩王和兵。能讓白王從側面接近 g6，又不給黑王正面對王的機會嗎？|Only kings and pawns remain. Approach g6 from the side without letting Black take the opposition.|Zbyli jen králové a pěšci. Jak se přiblížit ke g6 zboku a nedat černému opozici?|Jäljellä ovat vain kuninkaat ja sotilaat. Lähesty g6:ta sivulta antamatta mustalle oppositiota.|Остались короли и пешки. Как подойти к g6 сбоку, не отдавая чёрным оппозицию?|Zostały króle i pionki. Jak podejść do g6 z boku, nie oddając opozycji?|Nur Könige und Bauern sind übrig. Nähere dich g6 von der Seite, ohne Schwarz die Opposition zu geben.|キングとポーンだけです。黒にオポジションを取らせず、横から g6 に近づくには？'
     },
     why:{
       0:'g5 把黑兵固定在 g6。若马上 Bxf7 Rxf7 Rxf7+ Kxf7，白兵还在 g4，黑方可以用 …g5 争取对王。试着比较两个残局。|g5 把黑兵固定在 g6。若馬上 Bxf7 Rxf7 Rxf7+ Kxf7，白兵還在 g4，黑方可以用 …g5 爭取對王。試著比較兩個殘局。|g5 fixes the pawn on g6. After the immediate Bxf7 Rxf7 Rxf7+ Kxf7 the white pawn is still on g4. Black has …g5 in reserve to help gain the opposition. Compare the two endings.|g5 zafixuje pěšce g6. Po okamžitém Bxf7 Rxf7 Rxf7+ Kxf7 stojí bílý pěšec na g4 a černý má rezervní tah …g5 k získání opozice. Porovnejte obě koncovky.|g5 lukitsee g6-sotilaan. Heti Bxf7 Rxf7 Rxf7+ Kxf7 jättää valkean sotilaan g4:ään. Mustalla on varasiirto …g5 opposition saamiseksi. Vertaa loppupelejä.|g5 фиксирует пешку g6. После немедленного Bxf7 Rxf7 Rxf7+ Kxf7 белая пешка ещё на g4. Запасной ход …g5 помогает чёрным занять оппозицию. Сравните окончания.|g5 blokuje pionka g6. Po natychmiastowym Bxf7 Rxf7 Rxf7+ Kxf7 biały pionek nadal stoi na g4. Zapasowe …g5 pomaga czarnym zdobyć opozycję. Porównaj końcówki.|g5 legt den Bauern g6 fest. Nach sofortigem Bxf7 Rxf7 Rxf7+ Kxf7 steht der weiße Bauer auf g4. Schwarz hat …g5 als Reservetempo für die Opposition. Vergleiche beide Endspiele.|g5 で g6 のポーンを固定します。すぐに Bxf7 Rxf7 Rxf7+ Kxf7 だと白兵はまだ g4。黒は …g5 の一手を残し、オポジションを取れます。二つの終盤を比べましょう。',
       2:'车先吃带将，黑车若回吃，就离开了攻击 g5 的横线。|車先吃帶將，黑車若回吃，就離開了攻擊 g5 的橫線。|Taking with the rook gives check. Recapturing pulls Black’s rook off the rank where it attacked g5.|Věž bere se šachem. Po dobrání černá věž opustí řadu, odkud napadala g5.|Torni lyö shakaten. Lyödessään takaisin mustan torni jättää g5:tä uhkaavan rivin.|Взятие ладьёй с шахом отвлекает чёрную ладью с пятой горизонтали, где она атаковала g5.|Wieża bije z szachem. Odbijając, czarna wieża opuszcza linię ataku na g5.|Der Turm nimmt mit Schach. Beim Wiedernehmen verlässt der schwarze Turm die Reihe, auf der er g5 angriff.|ルークで取るとチェック。取り返す黒ルークは g5 を狙っていた段を離れます。',
       4:'白方主动还象，换来 g5 对 g6 的封锁和白王先行。|白方主動還象，換來 g5 對 g6 的封鎖和白王先行。|White returns the bishop. The g-pawns are locked and White’s king moves first.|Bílý vrací střelce. Pěšci na sloupci g jsou zablokovaní a bílý král táhne první.|Valkea antaa lähetin takaisin. g-sotilaat ovat lukossa ja valkean kuningas siirtyy ensin.|Белые возвращают слона. Пешки «g» блокируют друг друга, и белый король идёт первым.|Białe oddają gońca. Pionki g są zablokowane i biały król rusza pierwszy.|Weiß gibt den Läufer zurück. Die g-Bauern sind blockiert und der weiße König zieht zuerst.|白はビショップを返します。g 筋のポーンは動けず、白キングが先に動けます。',
       6:'Kd5 取得斜线对王。Ke5 看似更近，却让黑王走 Ke7 挡在正面。试算 4…Kf8 5.Ke6 Kg8 6.Kf6，黑王不得不放弃 g6。|Kd5 取得斜線對王。Ke5 看似更近，卻讓黑王走 Ke7 擋在正面。試算 4…Kf8 5.Ke6 Kg8 6.Kf6，黑王不得不放棄 g6。|Kd5 takes diagonal opposition. Ke5 looks closer but allows …Ke7 straight in front. Try 4…Kf8 5.Ke6 Kg8 6.Kf6. Black must let go of g6.|Kd5 získá diagonální opozici. Po Ke5 se černý postaví před krále tahem …Ke7. Po 4…Kf8 5.Ke6 Kg8 6.Kf6 musí opustit g6.|Kd5 ottaa viisto-opposition. Ke5 päästää mustan eteen siirrolla …Ke7. Jatkossa 4…Kf8 5.Ke6 Kg8 6.Kf6 musta luopuu g6:sta.|Kd5 берёт диагональную оппозицию. На Ke5 последует …Ke7 прямо напротив. После 4…Kf8 5.Ke6 Kg8 6.Kf6 придётся отдать g6.|Kd5 zdobywa opozycję po przekątnej. Ke5 pozwala na …Ke7 naprzeciwko. Po 4…Kf8 5.Ke6 Kg8 6.Kf6 czarne muszą oddać g6.|Kd5 nimmt die diagonale Opposition. Nach Ke5 stellt sich der König mit …Ke7 direkt davor. Nach 4…Kf8 5.Ke6 Kg8 6.Kf6 fällt g6.|Kd5 で斜めのオポジション。近そうな Ke5 には …Ke7 で正面をふさがれます。4…Kf8 5.Ke6 Kg8 6.Kf6 なら黒は g6 を守れません。'
     },
     compare:[
       ['g4 · ½–½','c4f7 f2f7 c7f7 g7f7 e4e5 g6g5 e5f5 f7g8 f5g5 g8g7'],
       ['g5 · 1–0','g4g5 f2f5 c7f7 f5f7 c4f7 g7f7 e4d5 f7f8 d5e6 f8g8 e6f6 g8f8 f6g6']
     ]
   }
 };
 const text=value=>value?.split('|')[language];
 function study(id){
   const data=entries[id];if(!data)return;
   return {strategy:id.split('~')[0].slice(5),idx:-1,study:data,fen:data.fen}
 }
 function build(q){
   const b=new Chess(q.fen),history=q.study.moves.split(' ').map(u=>playUci(b,u));
   return {history,points:q.study.points,base:0}
 }
 function compare(panel,q,holder,initial){
   const section=make('section','model-compare'),tabs=make('div','reader-branches'),moves=make('div','reader-notation');
   function choose(n){
     const rows=q.study.compare[n];
     const b=new Chess(q.study.compareAt!=null?build(q).history[q.study.compareAt].after:q.fen),line=rows[1].split(' ').map(u=>playUci(b,u));
     moves.replaceChildren();
     for(const [j,btn] of [...tabs.children].entries())btn.setAttribute('aria-pressed',String(n===j));
     function display(j){
       if(!holder.isConnected)return;
       const m=line[j];
       ground.set({fen:m.after,turnColor:m.color==='w'?'black':'white',lastMove:[m.from,m.to],check:new Chess(m.after).isCheck()});
       ground.setAutoShapes([]);
       for(const el of moves.children)el.removeAttribute('aria-current');
       moves.children[j].setAttribute('aria-current','step')
     }
     line.forEach((m,j)=>moves.append(button(m.before.split(' ')[5]+(m.color==='w'?'. ':'…')+m.san,()=>display(j),'button button-empty')));
     display(q.study.compareAt!=null?0:n?5:3)
   }
   q.study.compare.forEach(([title],n)=>tabs.append(button(title,()=>choose(n),'button button-empty')));
   section.append(tabs,moves);panel.append(section);
   if(initial)requestAnimationFrame(()=>{if(holder.isConnected)choose(1)})
 }
 return {study,text,build,compare}
})();
