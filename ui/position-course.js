'use strict';
const StrategyCourse=(()=>{
 const text=v=>typeof studyLexicon==='undefined'?v[language]??v[2]:studyLexicon.label(...v);
 const parts=[
  ['观察局面','觀察局面','Read the position'],['比较候选着','比較候選著','Compare candidates'],
  ['换个角度','換個角度','A fresh perspective'],['选择计划','選擇計畫','Choose a plan'],
  ['重温关键格','重溫關鍵格','Revisit key squares'],['实战决策','實戰決策','Game decisions'],
  ['复盘计划','複盤計畫','Review the plan'],['独立判断','獨立判斷','Independent decisions']
 ];
 const testTitle=['章末测验','章末測驗','Chapter test'];
 const testLaw=['先找对方的威胁，再比较候选着。','先找對方的威脅，再比較候選著。','Identify the threat, then compare the candidates.'];
 const demos=new Map(),sets={},exam=new Set();
 function reflect(s,kind){
   return s.replace(/[a-h][1-8]/g,([file,rank])=>
     (kind&1?'hgfedcba'[file.charCodeAt(0)-97]:file)+(kind&2?9-Number(rank):rank))
 }
 function transform(q,kind){
   const [pieces,turn,rights,ep,h,n]=q.fen.split(' ');
   const swap=!!(kind&2),flip=!!(kind&1);
   if(flip&&rights!=='-')throw Error('Castling rights cannot be reflected sideways');
   const reverse=c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase();
   const map=s=>reflect(s,kind);
   const rows=pieces.split('/');
   if(swap)rows.reverse();
   const board=rows.map(row=>{
     if(swap)row=row.replace(/[a-z]/ig,reverse);
     return flip?[...row].reverse().join(''):row
   }).join('/');
   const flags=swap?[...'KQkq'].filter(c=>rights.includes(reverse(c))).join('')||'-':rights;
   const fen=[board,swap?(turn==='w'?'b':'w'):turn,flags,map(ep),h,n].join(' ');
   return {...q,fen,x:map(q.x),y:map(q.y),line:q.line.map(map),options:q.options.map(([u])=>[map(u)]).reverse(),mirror:kind}
 }
 function row(k,i,mixed=false,kind=0){
   const g=positionBook.topics[k].games[i],q=kind?transform(g,kind):g;
   return {fen:q.fen,goal:'strategy',moves:[q.line[0]],strategy:k,idx:i,mixed,mirror:kind};
 }
 function register(chapters){
   positionBook.books.forEach(({title,keys},ch)=>{
     const slug='posChapter'+ch,ids=[],page=chapters.length;
     courseLocales.wording[slug]=title;
     for(const k of keys){
       const topic='plan_'+k,d=positionBook.topics[k];
       courseLocales.themes[topic]=[d.title,d.lesson];
       const examples=[0,1,...(typeof modelPositions==='undefined'?[]:[modelPositions[k]])].map(i=>({...row(k,i),line:d.games[i].line}));
       const sequence=[0,1,0,2,1,3,2,3],visited=new Set();
       sequence.forEach((batch,index)=>{
         const id=topic+'~'+(index+1),review=visited.has(batch);
         visited.add(batch);
         sets[id]=Array.from({length:8},(_,j)=>{
           const i=2+batch*8+(review?(j*3+5)%8:j);
           const canFlip=d.games[i].fen.split(' ')[2]==='-';
           return {...row(k,i,false,review?(canFlip?1+i%3:2):0),part:index}
         });
         demos.set(id,examples);
         studyGroups[id]={topic,part:index+1};studyPages.set(id,page);ids.push(id)
       });
     }
     const id=slug+'Test';
     courseLocales.themes[id]=[testTitle,testLaw];
     sets[id]=[...keys.map(k=>row(k,34,true)),...keys.slice().reverse().map(k=>row(k,35,true))];
     studyPages.set(id,page);exam.add(id);ids.push(id);
     chapters.push([slug,ids])
   })
 }
 // Positions 0 and 1 belong to the lesson. A third annotated game can also
 // be a scored decision. Reveal it for study only after solving that decision.
 function availableExamples(id){
   const models=demos.get(id);
   if(!models||models.length<=2)return models;
   const model=models[2];
   for(let part=1;part<=8;part++){
     const setId='plan_'+model.strategy+'~'+part,rows=sets[setId];
     const index=rows.findIndex(q=>q.idx===model.idx&&!q.mirror);
     if(index<0)continue;
     const score=saved.reviewLog?.[reviewKey(setId,index,rows[index])]?.score??saved.attempts[setId]?.scores?.[index];
     if(score>0)return models
   }
   return models.slice(0,2)
 }
 function details(q){
   const d=positionBook.topics[q.strategy],g=d.games[q.idx];
   return q.mirror?transform(g,q.mirror):g
 }
 function format(q,key){
   const g=details(q);
   const fields={x:g.x,y:g.y,a:g.line[0].slice(0,2),z:g.line[0].slice(2,4)};
   return text(positionBook.topics[q.strategy][key]).replace(/\{([axyz])\}/g,(_,name)=>fields[name])
 }
 function explain(q){
   const g=details(q),insight=!q.mirror&&typeof studyLexicon!=='undefined'&&studyLexicon.insight(q.strategy+'_'+q.idx);
   if(insight)return insight;
   if(g.comment?.[language]&&!q.mirror)return text(g.comment);
   return format(q,'why')+(q.idx===0||language>=3?' '+format(q,'model'):'')
 }
 function title(id){
   const q=sets[id][0];
   return exam.has(id)?text(testTitle):text(positionBook.topics[q.strategy].title)+' · '+text(parts[q.part])
 }
 function caption(q){
   const g=details(q);
   return (q.mirror?text(['改编自','改編自','Adapted from'])+' ':'')+g.game
 }
 function showCandidate(panel,q){
   const g=details(q),pos=new Chess(q.fen);
   panel.classList.add('plan-play');
   const candidates=make('div','plan-options');
   const opts=g.options.slice();
   if(q.part===0||q.part===2)opts.splice(opts.findIndex(o=>o[0]!==g.line[0]),1);
   for(const [u] of opts){
     const m=playUci(pos,u);pos.undo();
     const choice=button(m.san,()=>{if(item===q&&!wrongMove&&!solved)move(m.from,m.to,m.promotion)},'button button-empty');
     choice.dataset.choice=u;choice.disabled=!!wrongMove||solved;candidates.append(choice)
   }
   panel.append(make('p','plan-source',caption(q)),make('small','plan-instruction',text(['比较候选着，找出符合计划的实战着法。','比較候選著，找出符合計畫的實戰著法。','Compare the candidates. Find the game move that fits the plan.'])),candidates)
 }
 function attempt(u){
   const btn=app.querySelector('[data-choice="'+u+'"]');
   if(!btn){
     paint();status(text(['这是合法着法。请在列出的候选着中比较，未扣分。','這是合法著法。請在列出的候選著中比較，未扣分。','Legal move. Compare the listed candidates. No penalty.']));return
   }
   if(item.moves[0]!==u){
     rejectMove(u,text(['实战另有选择。','實戰另有選擇。','A different move was played. '])+format(item,'ask'));
     for(const el of app.querySelectorAll('[data-choice]'))el.disabled=true;
     return
   }
   playUci(board,u);takenLine.push(u);finish(true,undefined,u,explain(item));solution(item)
 }
 function solution(q){
   const options=app.querySelector('.plan-options');
   if(!options)return;
   const g=details(q),pos=new Chess(g.fen);
   const panel=options.parentElement;
   panel.classList.add('plan-solved');
   const line=make('div','plan-line');
   function step(index){
     ++playback;
     $('feedback').textContent=effect(q,index);
     const b=new Chess(g.fen);
     for(const m of g.line.slice(0,index))playUci(b,m);
     paint(g.line[index-1],undefined,[],b);if(index===1)annotate(q);
     for(const [i,el] of [...line.children].entries())el.setAttribute('aria-pressed',String(i===index));
     const side=$('task-side');
     side.textContent=turnText(b.turn());side.className='task-side '+(b.turn()==='w'?'white-side':'black-side')
   }
   const back=button('↤',()=>step(0),'button button-empty');
   back.setAttribute('aria-label',text(['初始局面','初始局面','Starting position']));line.append(back);
   g.line.forEach((u,i)=>{
     const num=pos.fen().split(' ')[5],white=pos.turn()==='w';
     const m=playUci(pos,u);
     const el=button((white?num+'.':i===0?num+'…':'')+m.san,()=>step(i+1),'button button-empty');
     el.setAttribute('aria-pressed',String(i===0));line.append(el)
   });
   options.previousElementSibling.textContent=text(['实战续着','實戰續著','Game continuation']);
   options.replaceWith(line);
   panel.insertBefore($('feedback'),line.previousElementSibling);
   panel.append(panel.querySelector('.plan-source'));
   panel.scrollTop=0;
   annotate(q);
   $('task-side').hidden=true;
   line.addEventListener('click',()=>{$('task-side').hidden=false});
   GameStudy.mount(panel,q);
   if(q.mixed)$('feedback').textContent=text(positionBook.topics[q.strategy].title)+' · '+explain(q);
 }
 function groupRows(contents,ids){
   if(!sets[ids[0]])return;
   const active=ids.find(id=>saved.attempts[id])||ids.find(id=>!completed(id))||ids[0];
   let section;
   for(const id of ids){
     const q=sets[id][0];
     if(q.mixed)break;
     const row=contents.querySelector('[data-topic="'+id+'"]');
     if(!q.part){
       section=make('details','plan-unit');
       const group=ids.filter(k=>sets[k][0].strategy===q.strategy&&!sets[k][0].mixed);
       section.open=group.includes(active);
       const summary=make('summary'),count=group.reduce((n,k)=>n+sets[k].length,0);
       summary.append(make('strong','',text(positionBook.topics[q.strategy].title)),make('small','',group.filter(completed).length+' / '+group.length+' · '+count+text([' 题',' 題',' exercises'])));
       section.append(summary,make('p','study-theory',text(positionBook.topics[q.strategy].lesson)));
       const models=make('div','study-models');
       availableExamples(id).forEach((eg,i)=>{
         const card=button('',()=>previewLesson(id,i),'study-example');
         card.append(make('span','',Studio.L('查看例局','查看例局','View game')+' '+(i+1)+' · '+caption(eg)));
         models.append(card)
       });
       section.append(models);contents.insertBefore(section,row)
     }
     row.querySelector('.course-topic').textContent=text(parts[q.part]);
     row.querySelector('.basic-preview')?.remove();
     if(!saved.attempts[id]&&!completed(id)){
       const solve=button(Studio.L('练习','練習','Solve')+' · '+sets[id].length,()=>{page=pageFor(id);key=id;start()},'button button-empty');
       row.querySelector('.topic-count')?.remove();row.append(solve)
     }
     section.append(row)
   }
 }
 function effect(q,index){
   const g=details(q),b=new Chess(q.fen);
   if(index===0)return format(q,'ask');
   if(index===1)return explain(q);
   let m;
   for(const u of g.line.slice(0,index))m=playUci(b,u);
   const answer=m.san+' · ';
   if(b.isCheckmate())return answer+basicLabel('mate');
   if(b.isCheck())return answer+basicLabel('replies')+' · '+b.moves().join(' / ');
   const targets=b.board().flat().filter(p=>p&&p.color!==m.color&&b.attackers(p.square,m.color).includes(m.to)).map(p=>p.square);
   if(targets.length)return answer+text(['现在从 ','現在從 ','From '])+m.to+text([' 攻击 ',' 攻擊 ',', the piece attacks '])+targets.join(' / ');
   if(m.captured)return answer+text(['交换后，谁还控制 ','交換後，誰還控制 ','After the capture, who still guards '])+m.to+text(['？','？','?']);
   const friends=b.board().flat().filter(p=>p&&p.color===m.color&&b.attackers(p.square,m.color).includes(m.to)).map(p=>p.square);
   if(friends.length)return answer+text(['从 ','從 ','From '])+m.to+text([' 支援 ',' 支援 ',', the piece supports '])+friends.join(' / ');
   return answer+text(['离开 ','離開 ','What changed when the piece left '])+m.from+text([' 后腾出了哪条线？',' 後騰出了哪條線？','?']);
 }
 function annotate(q){
   const {x,y,line}=details(q),z=line[0].slice(2,4),shapes=[];
   const arrow=(orig,dest,brush='green')=>shapes.push({orig,dest,brush});
   const ring=(orig,brush='blue')=>shapes.push({orig,brush});
   switch(q.strategy){
     case 'outpost':arrow(x,z);break;
     case 'chain':arrow(x,z);arrow(z,y,'red');break;
     case 'block':case 'doublepawn':case 'battery':case 'duo':case 'guard':case 'semi':case 'fianchetto':case 'luft':ring(x);break;
     case 'route':case 'lift':arrow(z,x,'blue');break;
     case 'pin':arrow(z,x,'red');arrow(x,y,'blue');break;
     case 'target':case 'tempo':case 'seventh':case 'space':case 'switch':case 'break':arrow(z,x,'red');break;
     case 'prevent':case 'develop':case 'defend':case 'behind':arrow(z,x);break;
     case 'central':{
       const p=new Chess(q.fen);playUci(p,line[0]);
       for(const sq of squares)if(p.attackers(sq,p.get(z).color).includes(z))ring(sq);
       break
     }
     case 'rPawn':case 'rMinor':case 'rCheck':case 'eCheck':case 'eKing':case 'eRaid':case 'eMinor':case 'eLever':case 'pPush':case 'pGain':arrow(z,x,'red');break;
     case 'rLink':case 'rCover':case 'pCenter':case 'pLink':case 'pAnchor':case 'eEscort':arrow(z,x);break;
     case 'eNear':case 'pStorm':case 'rSemi':ring(x);ring(z,'green');break;
     default:ring(z,'green')
   }
   ground.setAutoShapes(shapes)
 }
 return {reflect,availableExamples,groupRows,effect,annotate,register,sets,demos,exam,title,format,details,explain,caption,attempt,solution,showCandidate}
})();
