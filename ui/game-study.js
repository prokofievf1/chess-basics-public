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
       if(!mirrored)article.append(make('h3','',g.game));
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
     if(current!==at||shown||branch){
       const focus=()=>{
         if(!box.isConnected||active&&!active.isConnected)return;
         panel.scrollTop+=box.getBoundingClientRect().top-panel.getBoundingClientRect().top-6;
         if(active){
           line.scrollTop+=active.getBoundingClientRect().top-line.getBoundingClientRect().top-10;
           line.scrollLeft+=active.getBoundingClientRect().left-line.getBoundingClientRect().left-(line.clientWidth-active.offsetWidth)/2
         }
       };
       focus();requestAnimationFrame(focus)
     }
   }
   function tick(){
     if(!auto||!box.isConnected)return;
     if(current>=end()){show(current,branch);return}
     handle=setTimeout(()=>{if(!auto||!box.isConnected)return;const pause=!branch&&[at,at+1,at+2].includes(current+1);show(current+1,branch,pause);if(!pause)tick()},examplePaces[saved.examplePace]??examplePaces.normal)
   }
   const open=()=>{for(const el of panel.querySelectorAll('.plan-line,.plan-instruction,#feedback'))el.hidden=true;box.replaceChildren(controls,line,article);show(teaching?at:at+1)};
   panel.append(box);
   if(teaching){box.replaceChildren(controls,line,article);current=at;show(at)}
   else box.append(action(w('context'),()=>{++playback;open()},true));

 }
 return {mount,sequence,previewSequence}
})();

// Guided decisions use the two unscored games, never a future exercise.
const ModelLesson=(()=>{
 const words={
  title:'实战决策|實戰決策|Game decisions|Rozhodnutí v partii|Pelin valinnat|Решения в партии|Decyzje w partii|Entscheidungen in der Partie|実戦の判断',
  play:'重走这一步|重走這一步|Play it back|Zopakovat tah|Toista siirto|Повторить ход|Powtórz ruch|Zug nachspielen|指してみる',
  try:'试着找出实战着法。|試著找出實戰著法。|Find the move played in the game.|Najděte tah z partie.|Etsi pelissä tehty siirto.|Найдите ход из партии.|Znajdź ruch z partii.|Finde den Partiezug.|実戦で指された手を探しましょう。',
  other:'这步合法。再试试实战的选择。|這步合法。再試試實戰的選擇。|Legal move. Try to find the game move.|Platný tah. Zkuste najít tah z partie.|Laillinen siirto. Etsi pelisiirto.|Допустимый ход. Найдите ход из партии.|Legalny ruch. Spróbuj znaleźć ruch z partii.|Legal. Suche den Partiezug.|合法手です。実戦の手を探してみましょう。',
  retry:'再练一次|再練一次|Retry|Znovu|Uudelleen|Повторить|Jeszcze raz|Wiederholen|もう一度',
  done:'已完成|已完成|Complete|Hotovo|Valmis|Готово|Ukończono|Abgeschlossen|完了',
  solo:'独立完成|獨立完成|Unaided|Bez pomoci|Ilman apua|Без подсказки|Bez pomocy|Ohne Hilfe|自力で正解'
 };
 const word=k=>words[k].split('|')[language];
 const tag=q=>q.strategy+'_'+q.idx;
 const pos=f=>f.split(' ').slice(0,2).join(' ');
 let scored,session;
 function protectedFen(f){
   scored??=new Set(Object.values(StrategyCourse.sets).flat().map(x=>pos(x.fen)));
   return scored.has(pos(f))
 }
 function build(q){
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
 function persist(){
   const {stage,index,missed,help,errors,redo}=session;
   saved.modelLessons??={};
   saved.modelLessons[tag(item)]={stage,index,missed:[...missed],help,errors,redo:[...redo],last:Date.now()};
   saveScreen('model')
 }
 function open(q,reset=false){
   const data=build(q);if(!data)return false;
   const old=!reset&&saved.modelLessons?.[tag(q)];
   const valid=old&&data.points[old.index]!=null&&['show','ask','right','done'].includes(old.stage);
   session={...data,index:valid?old.index:0,stage:valid?old.stage:'show',help:valid?old.help:0,
     redo:valid?old.redo.filter(i=>data.points[i]!=null):[],missed:valid?old.missed.filter(i=>data.points[i]!=null):[],errors:valid?old.errors:0};
   mode='model';item=q;persist();render();return true
 }
 function resumeLesson(id){
   if(saved.location?.screen!=='model'||saved.location.key!==id||!StrategyCourse.demos.has(id))return false;
   const rows=examples(id).slice(0,2);
   const active=rows.map((q,i)=>[q,i,saved.modelLessons?.[tag(q)]]).filter(x=>x[2]).sort((a,b)=>b[2].last-a[2].last)[0];
   if(!active)return false;
   page=pageFor(id);key=id;number=0;caseIndex=active[1];scores=[];
   return open(active[0])
 }
 function links(id){
   if(StrategyCourse.sets[id]?.[0]?.part!==0)return [];
   return examples(id).slice(0,2).map((q,i)=>{
     const active=mode==='model'&&key===id&&item.idx===i;
     const prior=saved.modelLessons?.[tag(q)];
     const row=button('',()=>{
       if(busy)return;
       page=pageFor(id);key=id;number=0;caseIndex=i;scores=[];
       if(!open(q,prior?.stage==='done'))previewLesson(id,i)
     },'rail-item rail-model');
     row.title=t('part',i+1)+' · '+StrategyCourse.caption(q);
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
     if(!holder.isConnected)return;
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
   controls.prepend(button(label,()=>open(q,state?.stage==='done'),'button model-enter'))
 }
 const notation=m=>m.before.split(' ')[5]+(m.color==='b'?'…':'. ')+m.san;
 function view(heading,grid,left,holder){
   const s=session,{points,history,index,stage}=s,i=points[index],m=history[i];
   const quiz=stage==='ask',done=stage==='done';
   const panel=make('section','course-panel model-panel game-reader line-reader'),nav=make('div','study-result-tools eg-finish-actions');
   const go=(txt,fn,primary=true)=>nav.append(button(txt,()=>{if(holder.isConnected)fn()},primary?'button':'button button-empty'));
   const show=()=>{persist();render()};
   const ask=()=>{s.help=0;s.stage='ask';show()};
   const miss=()=>{if(!s.missed.includes(index))s.missed.push(index);s.errors++;persist()};
   const back=()=>previewLesson(key,caseIndex);
   heading.lastElementChild.onclick=back;
   const retry=s.redo.length>0;
   panel.append(make('h2','',word(done?'done':retry?'retry':'title')+' · '+(index+1)+' / '+points.length),
      make('p','plan-source',StrategyCourse.caption(item)));
   const feedback=make('p','model-feedback');
   const color=m.color==='w'?'white':'black';
   const boardAt=new Chess(quiz?m.before:m.after);
   const mark=()=>ground.setAutoShapes(s.help?[{orig:m.from,...(s.help>1?{dest:m.to}:{}),brush:'green'}]:[]);
   function attempt(from,to,promotion){
     if(!holder.isConnected||!quiz)return;
     const choices=boardAt.moves({square:from,verbose:true}).filter(x=>x.to===to);
     if(choices.length>1&&!promotion){
       const d=$('promotion');
       d.replaceChildren(make('h2','',t('promotion')),...choices.map(c=>button(t(c.promotion),()=>{d.close();attempt(from,to,c.promotion)})));
       d.addEventListener('cancel',()=>{if(holder.isConnected)render()},{once:true});d.showModal();return
     }
     if(from===m.from&&to===m.to&&promotion===m.promotion){s.stage='right';playMoveSound();show();return}
     const chosen=choices.find(c=>c.promotion===promotion);
     miss();feedback.textContent=(chosen?chosen.san+' · ':'')+word('other');
     ground.set({fen:m.before,turnColor:color,movable:{color,dests:legalDestinations(boardAt)}});
     ground.selectSquare(null);mark()
   }
   if(quiz){
     panel.append(make('strong','',turnText(m.color)),feedback);
     feedback.textContent=word('try');
     const restore=index?bridge(panel,history,points[index-1],i,holder,mark):null;
     go(t('hint'),()=>{restore?.();s.help=Math.min(2,s.help+1);miss();mark()},false);
     go(studyLexicon.t('see'),()=>{miss();s.stage='show';show()},false)
   }else if(done){
     panel.append(make('strong','',word('solo')+' · '+(points.length-s.missed.length)+' / '+points.length));
     for(const [j,k] of points.entries()){
       const step=button((s.missed.includes(j)?'↻ ':'✓ ')+notation(history[k]),()=>{s.redo=[j];s.index=j;ask()},'button button-empty');
       panel.append(step)
     }
     go(word('retry'),()=>open(item,true),false);
     if(caseIndex===0)go(t('part',2),()=>previewLesson(key,1),false);
     go(saved.attempts[key]?t('resume'):t('start'),()=>{if(!resume(key))start()})
   }else{
     const steps=make('div','reader-notation'),note=make('p','reader-purpose');
     const describe=j=>{
       const a=history[j],detail=StudyCoach.details(a);
       note.textContent=j===0?StrategyCourse.explain(item):detail.text||a.san+' · '+a.from+' → '+a.to;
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
     const original=window.localGameNotes?.[tag(item)]?.[0]?.[s.base+i+1];
     if(original)panel.append(make('p','source-note',original));
     if(stage==='show')go(word('play'),ask);
     else go(basicLabel('forward')+' ›',()=>{
       if(s.redo.length)s.redo.shift();
       else if(index+1<points.length){
         s.index++;s.stage=s.index===points.length-1?'ask':'show';s.help=0;show();return
       }else s.redo=[...s.missed];
       if(s.redo.length){s.index=s.redo[0];ask();return}
       s.stage='done';s.index=points.length-1;show()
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
 return {entry,links,view,resumeLesson,build,protectedFen}
})();
