'use strict';

let libraryFrom='menu';
let returningReviewPath;
let historyPage=0,historySelection=[],historyCursor=-1;
const historyPageSize=60;
const historyPageLabels=[
  ['上一页','上一頁','Previous page','Předchozí stránka','Edellinen sivu','Предыдущая страница','Poprzednia strona','Vorherige Seite','前のページ'],
  ['下一页','下一頁','Next page','Další stránka','Seuraava sivu','Следующая страница','Następna strona','Nächste Seite','次のページ'],
];

function reviewKey(id,index,question){
  return JSON.stringify([id,index,question.fen,question.goal,question.line??question.moves,question.answer??question.count]);
}

function recordForScore(id,index,score,question=rounds(id)?.[index]){
  if(!question)return null;
  const recordId=reviewKey(id,index,question);
  const record=saved.reviewLog?.[recordId];
  if(record?.question)return record;
  return {id,index,question,score,mistakes:[],total:rounds(id)?.length};
}

function recordQuestion(score,mistake){
  const record=recordForScore(key,number,undefined,item);
  if(!Array.isArray(record.mistakes))record.mistakes=[];
  if(mistake?.uci){
    mistake.ply=takenLine.length;
    mistake.prefix=[...takenLine];
  }
  if(mistake)Mistakes.lesson(item,key,number,mistake,puzzlePath);
  if(mistake&&!record.mistakes.some(previous=>previous?.fen===mistake.fen&&previous.uci===mistake.uci&&previous.answer===mistake.answer
    &&String(previous.prefix??'')===String(mistake.prefix??''))){
    record.mistakes=record.mistakes.slice(-5).concat(mistake);
  }
  if(Number.isInteger(score)){
    // Earlier installations retained only the last grade, without the original attempt.
    if(!Number.isInteger(record.score))record.firstScore=score;
    record.gradedCount=(record.gradedCount??Number(Number.isInteger(record.score)))+1;
    record.bestScore=Math.max(record.bestScore??record.score??0,score);
    record.score=score;
    record.played=[...takenLine];
    record.finalFen=board.fen();
    if(item.line&&!item.drill)record.solution=[...puzzlePath];
  }
  record.updated=Date.now();
  const recordId=reviewKey(key,number,item);
  ((saved.reviewLog || (saved.reviewLog={})))[recordId]=record;
  queueReviewSave(recordId,record);
}

let historyTopics=null;
function openReviewLibrary(scope,filter='all'){
  historyTopics=Array.isArray(scope)?new Set(scope):null;
  reviewFilter=filter;
  historyPage=0;
  if(mode!=='library'&&(mode!=='record'||reviewFrom!=='library'))libraryFrom=mode==='record'?reviewFrom:mode;
  mode='library';
  render();
}

function openRecordedQuestion(record,from){
  if(!record)return;
  try {new Chess(record.question.fen);} catch {return;}
  reviewEntry={...record,
    played:Array.isArray(record.played)?record.played:[],
    solution:Array.isArray(record.solution)?record.solution:undefined,
    mistakes:Array.isArray(record.mistakes)?record.mistakes.filter(mistake=>typeof mistake?.fen==='string'):[],
  };
  if(from==='library'||from==='chapterReport')historyCursor=historySelection.indexOf(record);
  else{
    historySelection=rounds(key).flatMap((q,index)=>Number.isInteger(scores[index])?[recordForScore(key,index,scores[index],q)]:[]);
    historyCursor=historySelection.findIndex(r=>r.id===record.id&&r.index===record.index)
  }
  reviewFrom=from;
  mode='record';
  render();
}

function reviewEntries(){
  for(const id of Object.keys(saved.attempts))archiveAttemptScores(id);
  return Object.values(saved.reviewLog??{}).filter(record=>typeof record?.id==='string'&&
    Number.isInteger(record.index)&&record.index>=0&&typeof record.question?.fen==='string')
    .sort((a,b)=>(b.updated??0)-(a.updated??0));
}

function archiveAttemptScores(id){
  const grades=saved.attempts[id]?.scores;
  const rows=rounds(id);
  if(!Array.isArray(rows)||!Array.isArray(grades))return;
  grades.forEach((score,index)=>{
    const question=rows[index];
    if(!Number.isInteger(score)||!question)return;
    const recordId=reviewKey(id,index,question);
    const records=(saved.reviewLog || (saved.reviewLog={}));
    if(!records[recordId]?.question){
      records[recordId]=recordForScore(id,index,score,question);
      queueReviewSave(recordId,records[recordId]);
    }
  });
}

function reviewTopic(record){
  if(courseLocales.themes[themeFor(record.id)])return sectionName(record.id);
  const topic=record.id.split('~')[0];
  return courseLocales.themes[topic]?name(topic):coachText('history');
}

function reviewQuestionLabel(record){
  const total=Number.isInteger(record.total)?record.total:questions[record.id]?.length??0;
  return t('question',record.index+1,Math.max(record.index+1,total));
}

function needsReview(record){
  return !!record.mistakes?.length||record.score===0;
}

function renderReviewLibrary(){
  app.className='course-menu history-page';
  const heading=make('div','lesson-heading');
  heading.append(make('h1','',coachText('history')),button(coachText('returnReview'),()=>{
    mode=libraryFrom;
    render();
  },'button button-empty'));
  const records=reviewEntries().filter(r=>!historyTopics||historyTopics.has(r.id));
  const filters=make('div','example-picker');
  for(const [value,label] of [['all','allQuestions'],['solved','solvedQuestions'],['wrong','wrongQuestions']]){
    const count=value==='all'?records.length:records.filter(r=>value==='wrong'?needsReview(r):r.score>0).length;
    const filter=button(coachText(label)+'  '+count,()=>{reviewFilter=value;historyPage=0;render();},'button button-empty');
    filter.setAttribute('aria-pressed',String(reviewFilter===value));
    filters.append(filter);
  }
  const list=make('ul','course-contents review-entries');
  const entries=records.filter(record=>
    reviewFilter==='all'||(reviewFilter==='wrong'?needsReview(record):record.score>0));
  historySelection=entries;
  const pageCount=Math.max(1,Math.ceil(entries.length/historyPageSize));
  historyPage=Math.min(historyPage,pageCount-1);
  for(const record of entries.slice(historyPage*historyPageSize,(historyPage+1)*historyPageSize)){
    const row=make('li','course-row');
    const grade=Number.isInteger(record.score)?record.score+' '+t('points'):coachText('notFinished');
    const label=reviewTopic(record)+' · '+reviewQuestionLabel(record);
    row.append(button(label,()=>openRecordedQuestion(record,'library'),'course-topic'),
      make('span','course-row-progress',(needsReview(record)?coachText('needsReview')+' · ':'')+grade));
    list.append(row);
  }
  const emptyLabel={all:'emptyHistory',solved:'emptySolved',wrong:'emptyWrong'};
  app.append(heading,filters,list.childElementCount?list:make('p','history-empty',coachText(emptyLabel[reviewFilter])));
  if(pageCount>1){
    const navigation=make('div','course-controls');
    const previous=button(historyPageLabels[0][language],()=>{historyPage--;render();},'button button-empty');
    const next=button(historyPageLabels[1][language],()=>{historyPage++;render();},'button button-empty');
    previous.disabled=historyPage===0;
    next.disabled=historyPage===pageCount-1;
    navigation.append(previous,make('span','course-row-progress',(historyPage+1)+' / '+pageCount),next);
    app.append(navigation);
  }
}

function addReviewSummary(panel){
  const r=reviewEntry;
  if(historySelection.length>1&&historyCursor>=0){
    const navigation=make('nav','review-siblings');
    for(const delta of [-1,1]){
      const target=historyCursor+delta;
      const b=button(delta<0?'‹':'›',()=>{
        if(reviewFrom==='library')historyPage=Math.floor(target/historyPageSize);
        openRecordedQuestion(historySelection[target],reviewFrom)
      },'button button-empty');
      b.disabled=!historySelection[target];
      b.setAttribute('aria-label',delta<0?basicLabel('previous'):basicLabel('forward'));
      if(delta===1)navigation.append(make('span','',(historyCursor+1)+' / '+historySelection.length));
      navigation.append(b)
    }
    panel.append(navigation)
  }
  if(!(r.gradedCount>1))return;
  const L=Studio.L;
  const grades=make('dl','review-grades');
  const first=L('首次','首次','First','Poprvé','Ensimmäinen','Впервые','Pierwszy','Erster Versuch','初回');
  const last=L('最近','最近','Latest','Poslední','Viimeisin','Последний','Ostatni','Zuletzt','直近');
  const best=L('最高','最高','Best','Nejlepší','Paras','Лучший','Najlepszy','Bestwert','最高');
  for(const [label,grade] of [[first,r.firstScore],[last,r.score],[best,r.bestScore]]){
    if(!Number.isInteger(grade))continue;
    const entry=make('div');
    entry.append(make('dt','',label),make('dd','',grade+'/10'));grades.append(entry)
  }
  panel.append(grades)
}
function renderRecordedQuestion(){
  const {id,question,played,finalFen,mistakes}=reviewEntry;
  const heading=make('div','course-heading');
  heading.append(make('h1','',reviewTopic(reviewEntry)),button(coachText('returnReview'),()=>{mode=reviewFrom;render();},'button button-empty'));
  const layout=make('div','course-grid');
  const holder=make('div','course-board-holder');
  const panel=make('section','course-panel');
  panel.append(make('h2','',reviewQuestionLabel(reviewEntry)));
  addReviewSummary(panel);
  if(Array.isArray(question.line)&&!question.drill){
    app.className='course-screen';
    layout.append(holder,panel);
    app.append(heading,layout);
    mountPuzzleReview(layout,holder,panel,reviewEntry,recordedReviewPly(reviewEntry));
    appendCoaching(panel,true,id);
    return;
  }
  const boardOrientation=question.fen.split(' ')[1]==='w'?'white':'black';
  app.className='course-screen';
  layout.append(holder,panel);
  app.append(heading,layout);
  ground=LocalChessground.Chessground(holder,{fen:question.fen,orientation:boardOrientation,viewOnly:true,
    coordinates:saved.coordinates!=='hide',animation:{enabled:true,duration:185},drawable:{enabled:false}});
  const showPosition=(position,uci,marks=[])=>{
    const color=position.turn()==='w'?'white':'black';
    ground.set({fen:position.fen(),turnColor:color,check:position.isCheck()?color:false,
      lastMove:uci?[uci.slice(0,2),uci.slice(2,4)]:[]});
    ground.setAutoShapes(marks);
  };
  const options=make('div','example-picker lesson-options');
  const moves=make('div','puzzle__moves solution-moves');
  const feedback=make('p');
  const nav=make('div','puzzle__solution-nav lesson-replay');
  const controls=make('div','course-controls');
  const playLabel=['播放','播放','Play','Přehrát','Toista','Играть','Odtwórz','Abspielen','再生'][language];
  const pauseLabel=['暂停','暫停','Pause','Pozastavit','Keskeytä','Пауза','Pauza','Pause','一時停止'][language];
  let timer;
  const stop=()=>{clearTimeout(timer);timer=null};
  const markOption=which=>Array.from(options.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===which)));
  const refNote=question.strategy?make('p','reference-explanation',StrategyCourse.explain(question)):null;
  const showLine=(path,personal=false)=>{
    if(refNote)refNote.hidden=personal&&path?.[0]!==question.moves[0];
    stop();markOption(personal?1:0);nav.replaceChildren();
    feedback.textContent='';
    moves.replaceChildren();
    const position=lessonPosition(question);
    const steps=[];
    let current=0;
    const unvisited=new Set(question.targets||[]);
    const first=button('⏮',()=>select(0),'button button-empty');
    const prev=button('‹',()=>select(current-1),'button button-empty');
    const toggle=button(playLabel,()=>{if(timer)select(current);else select(current===steps.length-1?0:current,true)},'button button-empty');
    const forward=button('›',()=>select(current+1),'button button-empty');
    const end=button('⏭',()=>select(steps.length-1),'button button-empty');
    for(const [el,label] of [[first,'startPosition'],[prev,'previousMove'],[forward,'nextMove'],[end,'finalPosition']])el.setAttribute('aria-label',t(label));
    nav.append(first,prev,toggle,forward,end);
    function select(ply,auto=false){
      stop();
      if(!holder.isConnected||mode!=='record')return;
      current=ply=Math.max(0,Math.min(ply,steps.length-1));
      first.disabled=prev.disabled=!ply;
      end.disabled=forward.disabled=ply===steps.length-1;
      const running=auto&&!end.disabled;
      toggle.textContent=running?pauseLabel:playLabel;
      if(running)timer=setTimeout(()=>select(ply+1,true),ply?(examplePaces[saved.examplePace]??examplePaces.normal):700);
      for(const [i,step] of Array.from(moves.children).entries())step.setAttribute('aria-pressed',String(i===ply));
      const state=steps[ply];
      showPosition(lessonPosition(question,state.fen),state.uci,state.marks);
      if(refNote?.hidden&&personal&&state.uci){
        const b=lessonPosition(question);let moved;
        for(const u of path.slice(0,ply))moved=playUci(b,u);
        feedback.textContent=StudyCoach.details(moved).text
      }else if(refNote&&personal)feedback.textContent='';
      if(question.targets)feedback.textContent=t('routeCount',state.left,ply);
    }
    // Include a way back to the original board even for questions without a move sequence.
    steps.push({fen:position.fen(),left:unvisited.size,marks:question.targets?routeMarks(question.origin,unvisited):question.mark?[{orig:question.mark,brush:'blue'}]:[]});
    moves.append(button(t('startPosition'),()=>select(0),'button button-empty'));
    for(const [i,raw] of path.entries()){
      const uci=restoreUci(raw);
      const control=button('',()=>select(i+1),'button button-empty');
      try{
        if(question.targets){
          const piece=position.remove(uci.slice(0,2));
          if(!piece)break;
          position.put(piece,uci.slice(2,4));
          control.textContent=uci.slice(0,2)+'–'+uci.slice(2,4);
          control.classList.add('chess-notation');
        }else renderNotation(control,playUci(position,uci),i);
      }catch{break;}
      unvisited.delete(uci.slice(2,4));
      steps.push({fen:position.fen(),uci,left:unvisited.size,marks:question.targets?routeMarks(uci.slice(2,4),unvisited):[]});
      moves.append(control);
    }
    nav.hidden=steps.length<2;
    select(0,steps.length>1);
  };
  const bestDevelopment=isDevelopment(question.goal)?developmentOptions(new Chess(question.fen),question.goal):null;
  const bestMove=bestDevelopment?.options.find(entry=>entry.score===bestDevelopment.best)?.move;
  const solution=bestMove?[lichessPuzzle.uciFor(bestMove)]:Array.isArray(question.line)?question.line
    :Array.isArray(question.moves)?(question.targets?shortestRoute(question):question.moves.slice(0,1)):[];
  function showSolution(){
    showLine(question.strategy?StrategyCourse.details(question).line:solution);
    if(question.count!==undefined)feedback.textContent=t('countAnswer',question.count);
    if(question.answer){
      if(question.goal==='state')feedback.textContent=t('state'+question.answer[0].toUpperCase()+question.answer.slice(1));
      else if(question.goal==='squareLoose')feedback.textContent=t('looseAnswer',question.answer);
      else feedback.textContent=t(question.goal==='lightCorner'?'lightSquare':'setupSquare',question.answer);
      if(/^[a-h][1-8]$/.test(question.answer))showPosition(new Chess(question.fen),null,[{orig:question.answer,brush:'green'}]);
    }
  }
  options.append(button(t('showSolution'),showSolution,'button button-empty'));
  if(played?.length||finalFen)options.append(button(t('playedLine'),()=>{
    showLine(played??[],true);
    if(!played?.length){
      try {showPosition(lessonPosition(question,finalFen));} catch {showSolution();}
    }
  },'button button-empty'));
  mistakes.forEach((mistake,i)=>options.append(button(coachText('mistake')+' '+(i+1),()=>{
    stop();nav.hidden=true;
    markOption(options.children.length-mistakes.length+i);
    moves.replaceChildren();
    let position;
    try {position=new Chess(mistake.fen);} catch {showSolution();return;}
    let notation='';
    if(typeof mistake.uci==='string'){
      try{notation=playUci(position,mistake.uci).san;}
      catch{notation=mistake.uci.slice(0,2)+'–'+mistake.uci.slice(2,4);}
      showPosition(position,mistake.uci,[{orig:mistake.uci.slice(0,2),dest:mistake.uci.slice(2,4),brush:'red'}]);
    }else{
      notation=['draw','win','play'].includes(mistake.answer)?t('state'+mistake.answer[0].toUpperCase()+mistake.answer.slice(1)):String(mistake.answer);
      showPosition(position,null,/^[a-h][1-8]$/.test(notation)?[{orig:notation,brush:'red'}]:[]);
    }
    feedback.textContent=notation;
  },'button button-empty')));
  if(reviewFrom==='play'){
    const resume=solved?button(t(nextUnfinished()===-1?'result':'next'),next):button(coachText('returnReview'),()=>{mode='play';render()});
    controls.append(resume);
  }else controls.append(button(coachText('returnReview'),()=>{mode=reviewFrom;render()}));
  panel.append(options,nav,feedback,controls,moves);
  if(question.strategy)panel.append(make('p','plan-source',StrategyCourse.caption(question)),make('p','task',questionText(question)),refNote);
  if(question.targets)panel.append(make('p','task',questionText(question)));
  appendCoaching(panel,true,id);
  if(question.strategy&&played?.length&&reviewEntry.score>0&&played[0]!==question.moves[0])showLine(played,true);
  else showSolution();
}

function recordedReviewPly(record){
  if(record.score>0)return (record.solution??record.question.line).length;
  const ply=record.mistakes.slice(-1)[0]?.ply;
  return Number.isInteger(ply)?ply+1:1;
}

function mountPuzzleReview(layout,holder,panel,record,initialPly,onContinue){
  const {root,main}=lichessPuzzle.reviewTree(record.question.fen,record.solution??record.question.line,
    record.played,record.mistakes);
  const tree=make('div','puzzle__moves solution-moves puzzle-review-tree');
  const buttons=new Map();
  function renderBranch(start,container){
    for(let node=start;node;node=node.children[0]){
      const current=node;
      const step=renderNotation(button('',()=>inspect(current),'button button-empty '+(node.kind==='fail'?'fail':'')),node.move,
        node.parent===root||node.parent.children[0]!==node?0:1);
      if(node.kind==='fail'){
        step.title=coachText('mistake');
        step.append(make('span','review-mistake','✗'));
      }
      buttons.set(node,step);
      container.append(step);
      if(node.parent.children[0]===node){
        for(const variation of node.parent.children.slice(1)){
          const branch=make('div','puzzle-review-variation');
          renderBranch(variation,branch);
          container.append(branch);
        }
      }
    }
  }
  if(root.children.length)renderBranch(root.children[0],tree);
  const navigation=make('div','puzzle__solution-nav');
  let active=root;
  const first=button('⏮',()=>inspect(root),'button button-empty');
  const back=button('‹',()=>inspect(active.parent??root),'button button-empty');
  const forward=button('›',()=>inspect(active.children[0]??active),'button button-empty');
  const end=button('⏭',()=>inspect(main.slice(-1)[0]),'button button-empty');
  for(const [control,label] of [[first,'startPosition'],[back,'previousMove'],[forward,'nextMove'],[end,'finalPosition']]){
    control.title=t(label);
    control.setAttribute('aria-label',control.title);
    navigation.append(control);
  }
  panel.append(tree,navigation);
  const reviewPath=()=>{
    const path=[];
    for(let node=active;node.parent;node=node.parent)path.unshift(node.uci);
    return path
  };
  panel.captureView=()=>({reviewPath:reviewPath()});
  panel.append(button(t('analyze'),()=>{
    const color=root.fen.split(' ')[1];
    analysis={fen:active.fen,lines:[],selected:0,ply:0,orientation:color,returnMode:mode,reviewPath:reviewPath()};
    mode='analysis';
    render();
  },'button button-empty'));
  if(onContinue){
    const after=make('div','puzzle__feedback after');
    after.append(make('strong','complete',t(record.score>0?'right':'solutionComplete')),
      button(t(nextUnfinished()===-1?'result':'continueTraining'),onContinue,'button continue'));
    panel.append(after);
  }
  ground=LocalChessground.Chessground(holder,{fen:root.fen,viewOnly:true,
    coordinates:saved.coordinates!=='hide',orientation:root.fen.split(' ')[1]==='w'?'white':'black',
    animation:{enabled:true,duration:185},drawable:{enabled:false}});
  function jump(node){
    active=node;
    const position=new Chess(node.fen);
    const color=position.turn()==='w'?'white':'black';
    ground.set({fen:node.fen,turnColor:color,check:position.isCheck()?color:false,
      lastMove:node.uci?[node.move.from,node.move.to]:[]});
    for(const [entry,step] of buttons)step.setAttribute('aria-pressed',String(entry===node));
    first.disabled=back.disabled=!node.parent;
    forward.disabled=!node.children.length;
    end.disabled=node===main.slice(-1)[0];
    if(onContinue){
      let anchor=node;
      while(!main.includes(anchor))anchor=anchor.parent;
      solutionPly=main.indexOf(anchor);
    }
  }
  function inspect(node){
    if(onContinue)playback++;
    jump(node);
  }
  const returning=returningReviewPath?.reduce((node,uci)=>node?.children.find(child=>child.uci===uci),root);
  returningReviewPath=undefined;
  jump(returning??main[Math.max(0,Math.min(initialPly,main.length-1))]);
  layout.classList.add('puzzle-inspect');
  layout.tabIndex=0;
  layout.onkeydown=event=>{
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.target.closest('input,textarea,select,[contenteditable]'))return;
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();
    inspect(event.key==='ArrowLeft'?active.parent??active:active.children[0]??active);
  };
  layout.focus({preventScroll:true});
}

/* Replay a single exercise independently of the graded attempt and its review schedule. */
const PuzzleRepeat=(()=>{
  let run=null,completed=0,clean=0;
  function reset(){run=null;completed=clean=0}
  const label=()=>Studio.L('再练一次','再練一次','Repeat','Zopakovat','Toista','Повторить','Powtórz','Wiederholen','もう一度');
  function controls(side,panel){
    const tools=make('div','study-result-tools');
    const onward=panel.querySelector('.continue');
    onward.textContent=t(nextUnfinished()===-1?'result':'next');
    tools.append(button(label(),()=>{
      run={line:item.line,at:0,hint:false,miss:false,error:'',studyMs:PuzzleStudy.time()};
      PuzzleStudy.reset();
      mode='repeat';render()
    },'button button-empty repeat-now'),onward);
    side.append(tools);
    const after=panel.querySelector('.puzzle__feedback');
    const graded=scores[number];
    const current=graded===0?t('solutionComplete'):t('right');
    const total=rounds(key).length;
    const count=rounds(key).filter((_,i)=>Number.isInteger(scores[i])||previouslyDone.has(i)).length;
    const seconds=Math.floor(PuzzleStudy.time()/1000);
    const status=after.querySelector('.complete');
    status.textContent=current+' · '+graded+'/10';
    const heading=panel.querySelector('h2'),summary=make('header','puzzle-heading');
    heading.before(summary);summary.append(heading,status);
    const progress=make('progress','study-count');
    progress.max=total;progress.value=count;
    progress.setAttribute('aria-label',sectionName(key));
    after.append(progress,make('span','study-total',count+' / '+total+'   ·   '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')));
    if(!completed)return;
    const accuracy=Studio.L('独立答对率','獨立答對率','Unaided accuracy','Bez nápovědy','Ilman vihjettä','Без подсказки','Bez podpowiedzi','Ohne Hilfe','ヒントなしの正解率');
    const correct=clean+Number(scores[number]===10);
    const stats=make('p','repeat-stats',accuracy+' · '+Math.round(100*correct/(completed+1))+'%  ('+correct+'/'+(completed+1)+')');
    stats.setAttribute('role','status');
    panel.querySelector('.puzzle__feedback').before(stats)
  }
  function view(heading,layout,side,holder){
    const r=run;
    const b=getPosition(item.fen,r.line.slice(0,r.at)),prev=r.line[r.at-1];
    const panel=make('section','course-panel puzzle__tools');
    const leave=()=>{PuzzleStudy.reset(r.studyMs);run=null;mode='solution';render()};
    if(r.explain)return PuzzleStudy.view(heading,layout,side,holder,b,r.line[r.at],()=>{
      r.explain=false;r.hint=false;r.error='';render()
    });
    const feedback=make('div','');
    feedback.setAttribute('role','status');
    lichessPuzzle.feedback(feedback,r.error?'fail':r.at?'good':'play',
      r.error?r.error+' · '+t('retryMove'):turnText(b.turn()),'',b.turn());
    panel.append(make('h2','',t('question',number+1,questions[key].length)),feedback);
    const u=r.line[r.at];
    const help=button(r.hint?PuzzleStudy.unknown():t('hint'),()=>{
      if(r.hint)r.explain=true;
      r.hint=r.miss=true;render()
    },'button button-empty repeat-hint');
    PuzzleStudy.mount(side,holder,panel,help);
    panel.append(button(coachText('returnReview'),leave,'button button-empty repeat-exit'));
    layout.append(side,panel);app.append(heading,layout);Courses.attachQueue(heading,layout);
    function choose(m){
      if(!holder.isConnected||run!==r)return;
      const move=Studio.uci(m);
      const played=playUci(b,move);
      const theme=themeFor(key);
      const result=checkPuzzleLine(r.line,r.at,played,move,b.isDraw());
      if(result.state==='fail'){
        r.error=m.san;r.miss=true;render();return
      }
      playMoveSound();
      if(result.solution)r.line=result.solution;
      if(result.reply)playUci(b,result.reply);
      if(!result.reply||(theme==='drawTactics'&&b.isDraw())){
        completed++;if(!r.miss)clean++;
        leave();return
      }
      r.at+=2;r.error='';r.hint=false;render()
    }
    Studio.mount(holder,b,b.turn()==='w'?'white':'black',choose,prev?[prev.slice(0,2),prev.slice(2,4)]:undefined);
    if(r.hint)ground.setAutoShapes([{orig:u.slice(0,2),brush:'blue'}])
  }
  return {reset,controls,view}
})();

function createStudyClock(){
  let started=null,elapsed=0,interval,paused=false;
  const time=()=>elapsed+(started===null?0:performance.now()-started);
  function stop(){
    elapsed=time();started=null;
    clearInterval(interval)
  }
  function reset(ms=0){
    stop();elapsed=Number.isFinite(ms)&&ms>0?ms:0;paused=false
  }
  const unknown=()=>Studio.L('我不知道','我不知道',"I don’t know",'Nevím','En tiedä','Не знаю','Nie wiem','Ich weiß nicht','わかりません');
  function mount(side,holder,panel,hintButton,onPause){
    const pauseText=Studio.L('暂停','暫停','Pause','Pozastavit','Tauko','Пауза','Pauza','Pause','一時停止');
    const resumeText=Studio.L('继续计时','繼續計時','Resume timer','Spustit čas','Jatka ajanottoa','Продолжить отсчёт','Wznów pomiar','Timer fortsetzen','計測再開');
    const strip=make('div','study-tools');
    const clock=make('time','study-elapsed');
    const track=make('progress','study-route');
    track.max=questions[key].length;
    track.value=scores.filter(v=>v>0).length;
    track.setAttribute('aria-label',t('question',number+1,questions[key].length));
    const mask=button('▶',()=>change(false),'study-resume');
    mask.setAttribute('aria-label',resumeText);
    const pause=button('Ⅱ '+pauseText,()=>change(true),'study-pause');
    function tick(){
      const seconds=Math.floor(time()/1000);
      clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
    }
    function change(next){
      if(busy||wrongPreview)return;
      paused=next;
      if(paused){stop();onPause?.();mask.hidden=false;mask.focus({preventScroll:true})}
      else {mask.hidden=true;started=performance.now();interval=setInterval(tick,500)}
      holder.inert=strip.inert=panel.inert=paused;
      side.classList.toggle('is-paused',paused);
      tick()
    }
    strip.append(hintButton,track,clock,pause);side.append(strip,mask);
    change(paused)
  }
  return {mount,stop,reset,time,unknown,isPaused:()=>paused}
}
const PuzzleStudy=(()=>{
  const timer=createStudyClock();
  const {stop,reset,time,unknown}=timer;
  const mount=(...args)=>timer.mount(...args,()=>{if(mode==='play')saveAttempt()});
  function explain(){
    if(!styledPuzzle()||solved||busy||timer.isPaused()||wrongPreview)return;
    assisted=true;wrongMove=null;hintVisible=false;saveAttempt();
    Mistakes.lesson(item,key,number,{fen:board.fen(),ply:puzzlePly},puzzlePath);
    mode='studyStep';render()
  }
  function view(heading,layout,side,holder,from=board,uci=puzzlePath[puzzlePly],again=()=>{mode='play';render()}){
    const b=new Chess(from.fen()),m=playUci(b,uci);
    const panel=make('section','course-panel puzzle__tools');
    const line=make('div','puzzle__moves study-answer');
    line.append(renderNotation(make('strong',''),m,0));
    panel.append(make('h2','',t('question',number+1,questions[key].length)),line);
    const instruction=Studio.L('回到走前的局面，独立走出这一步。','回到走前的局面，獨立走出這一步。','Return to the position and play this move unaided.','Vraťte se do pozice a zahrajte tah bez nápovědy.','Palaa asemaan ja tee siirto ilman vihjettä.','Вернитесь к позиции и сделайте ход без подсказки.','Wróć do pozycji i wykonaj ruch bez podpowiedzi.','Gehe zur Stellung zurück und spiele den Zug ohne Hilfe.','元の局面に戻り、ヒントなしでこの手を指しましょう。');
    panel.append(make('p','task',instruction));
    const retry=button(t('next'),again,'button eg-advance study-next');
    side.append(retry);layout.append(side,panel);app.append(heading,layout);
    Courses.attachQueue(heading,layout);
    ground=LocalChessground.Chessground(holder,{fen:b.fen(),orientation:m.color==='w'?'white':'black',
      turnColor:m.color==='w'?'black':'white',check:b.isCheck(),lastMove:[m.from,m.to],
      coordinates:saved.coordinates!=='hide',viewOnly:true,drawable:{enabled:false}});
    ground.setAutoShapes([{orig:m.from,dest:m.to,brush:'blue'}])
  }
  return {mount,stop,reset,time,explain,view,unknown}
})();
