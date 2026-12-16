'use strict';

const $ = id => document.getElementById(id);
const app = $('course');
const first = ['rook','bishop','queen','king','knight','pawn','setup','castling','enpassant','stalemate','checkmate1'];
const second = ['capture','protection','combat','check1','outOfCheck','value','check2'];
const study = registerStudy(puzzleBank,foundationBank,expansionBank);
const supplementalBasics=(ids,page)=>ids.flatMap(id=>[id,...registerSupplement(id,expansionBank[id],page)]);
supplementalBasics(first,0);
supplementalBasics(second,1);
const originalBank = {...exerciseBank,...puzzleBank,...foundationBank};
const oldQuestions = {...originalBank,...studySets};
const oldGroups = {...studyGroups};
const oldPages = balanceStudy(originalBank,[first,second,...study.map(lesson=>lesson.topics)],expansionBank);
const chapters = arrangeChapters();
if(typeof PatternLessons!=='undefined')PatternLessons.install(chapters);
StrategyCourse.register(chapters);
const pages = chapters.map(([,ids])=>ids);
const pageTitles = chapters.map(([title])=>title);
const mateLimits = {mateOne:1,endMateOne:1,mateTwo:2,endMateTwo:2,mateDeep:4};
const offlineReplies = new WeakMap();
for(const [theme,entries] of Object.entries(puzzleReplies)){
  for(const [index,replies] of Object.entries(entries))offlineReplies.set(puzzleBank[theme][index],replies);
}
for(const [theme,entries] of Object.entries(expansionReplies)){
  for(const [index,replies] of Object.entries(entries))offlineReplies.set(expansionBank[theme][index],replies);
}
const questions = {...originalBank,...studySets,...StrategyCourse.sets};
if(typeof PatternLessons!=='undefined')PatternLessons.excludeExercises(pages.flat().map(id=>questions[id]));
const rounds = id => saved.attempts[id]&&!saved.attempts[id].revised&&legacyExerciseBank[id]
  ? legacyExerciseBank[id] : questions[id];
const pageFor = id => studyPages.get(id)??(second.includes(id)?1:0);
if(typeof GameSeminars!=='undefined')GameSeminars.connect?.(id=>pages.findIndex(group=>group.includes(id)));
const themeFor = id => studyGroups[id]?.topic??id;
const roles = {p:'pawn',r:'rook',b:'bishop',n:'knight',q:'queen',k:'king'};
const storage = 'chess-basics.course-180.v1';
const courseStorage=window.ChessCloud?.active?ChessCloud.storage:createCourseStorage(storage,failed=>{
  $('save-warning').hidden=!failed;
  $('save-warning').textContent=failed?coachText('saveWarning'):'';
});
const saved=courseStorage.read();
const queueReviewSave=(id,record)=>courseStorage.queue(id,record);
const systemLanguage=String(navigator.language??'').toLowerCase();
const systemLocale=systemLanguage.startsWith('zh')
  ? (/^zh-(tw|hk|mo|hant)/.test(systemLanguage)?1:0)
  : courseLanguages.indexOf(systemLanguage.split('-')[0]);
const defaultLanguage=window.__installLanguage??(systemLocale<0?2:systemLocale);
let language = Number.isInteger(saved.language)&&courseLanguages[saved.language]?saved.language:defaultLanguage;
let page=0, key=first[0], mode='menu', number=0, scores=[], carried=0;
let ground, board, item, collector, remaining, steps, assisted, solved, caseIndex=0, playback=0;
let puzzlePath=[], puzzlePly=0, busy=false, wrongMove=null, wrongPreview=false, analysis, standaloneAnalysis;
let previouslyDone=new Set(), pendingCheckpoints={};
let hintVisible=false, solutionPly=0, helpAvailableAt=0;
let takenLine=[], reviewFrom='menu', reviewEntry=null, reviewFilter='all';
const chessgroundMove=(from,to)=>move(from,to);
const examplePaces={slow:2400,normal:1550,fast:950};
let layoutObserver;
let renderedPanelKey;
let renderFrame;
const directoryScroll=new Map();
let themePreview;
const moveAudio = new Audio('sound/sfx/Move.mp3');
const localized = (key, values) => courseTranslations[courseLanguages[language]]?.[key]??values[language]??values[2];
const txt = (set, id,...values) => localized(set+'.'+id,courseLocales[set][id]).replace(/\{(\d+)\}/g,(_,i)=>String(values[Number(i)]??''));
const t = (id,...values) => txt('wording',id,...values);
const name = id => {
  if(StrategyCourse.sets[id])return StrategyCourse.title(id);
  const topic=themeFor(id);
  const title=localized('themes.'+topic+'.0',courseLocales.themes[topic][0]);
  const group=studyGroups[id];
  if(!group)return title;
  return t('practiceSet',title,group.part);
};
const promotionGoal = [
  "用王护送兵，升为后即可完成。",
  "用王護送兵，升為后即可完成。",
  "Escort the pawn with your king. Promote it to a queen to finish.",
  "Doveďte pěšce s pomocí krále na poslední řadu a proměňte ho v dámu.",
  "Tue sotilasta kuninkaalla ja korota se daamiksi.",
  "Проведите пешку с помощью короля и превратите её в ферзя.",
  "Wspieraj pionka królem i promuj go na hetmana.",
  "Unterstütze den Bauern mit dem König und wandle ihn in eine Dame um.",
  "キングでポーンを支え、クイーンに昇格させましょう。"
];
const law = id => {
  if(themeFor(id)==='kingPawn')return promotionGoal[language];
  const topic=themeFor(id);
  if(ruleLessons[topic]?.[language])return ruleLessons[topic][language];
  return localized('themes.'+topic+'.1',courseLocales.themes[topic][1]);
};
const caseText = (example, field) => localized('cases.'+themeFor(key)+'.'+field,example[field]);
const lessonNumber=index=>Courses.list(Courses.level(index)).indexOf(index)+1;
const lessonTitle = index => t('numberedLesson',lessonNumber(index),t(pageTitles[index]));
const percent = keys => Math.floor(100*keys.filter(completed).length/keys.length);
const completed = id => Number.isInteger(saved.best[id])||!!saved.migratedComplete?.[id];
const totalScore = () => carried+scores.reduce((sum,score)=>sum+score,0);
const maxScore = id => 10*questions[id].length;
const scoredMaximum=()=>carried?maxScore(key):
  10*(questions[key].length-[...previouslyDone].filter(index=>!Number.isInteger(scores[index])).length);

function remember(){courseStorage.save(saved);}
function upgradeScores(){
  if(saved.scoreVersion===2)return;
  saved.legacyBest={...saved.best};
  saved.best={};
  saved.scoreVersion=2;
  for(const [id,score] of Object.entries(saved.legacyBest)){
    const question=exerciseBank[id]?.[10];
    if(!question||!Number.isInteger(score)||saved.attempts[id])continue;
    saved.attempts[id]={
      number:10,scores:Array(10).fill(null),carried:score,questionFen:question.fen,fen:question.fen,
      collector:question.origin,remaining:question.targets??[],steps:0,assisted:false,solved:false,revised:true,
      previouslyDone:Array.from({length:10},(_,index)=>index),
    };
  }
  remember();
}
function migrateGroups(){
  if(saved.groupingVersion===1)return;
  const destinations=new Map();
  for(const [id,rows] of Object.entries(studySets))rows.forEach((row,index)=>destinations.set(row,{id,index}));
  const sections=new Map();
  const archive=[];
  let destination;
  for(const id of new Set([...Object.keys(saved.best),...Object.keys(saved.attempts),...Object.keys(saved.legacyBest??{})])){
    const attempt=saved.attempts[id];
    const rows=attempt&&!attempt.revised&&legacyExerciseBank[id]?legacyExerciseBank[id]:oldQuestions[id];
    if(!rows)continue;
    const topicId=oldGroups[id]?.topic??id;
    const best=saved.best[id];
    const oldBest=saved.legacyBest?.[id];
    archive.push({id,topic:topicId,part:oldGroups[id]?.part??1,total:best??oldBest,
      max:Number.isInteger(best)?10*rows.length:100,attempt});
    const currentRows=(originalBank[topicId]??[]).concat(expansionBank[topicId]??[]);
    for(const [index,row] of rows.entries()){
      const equivalent=destinations.has(row)?row:currentRows.find(candidate=>candidate.fen===row.fen&&candidate.goal===row.goal);
      const target=destinations.get(equivalent);
      const grade=attempt?.scores?.[index];
      const finished=Number.isInteger(grade)||Number.isInteger(best)&&!attempt||
        attempt?.previouslyDone?.includes(index)||index<(attempt?.number??0);
      const checkpoint=attempt?.number===index&&attempt.questionFen===row.fen;
      if(!target||(!finished&&!checkpoint))continue;
      const group=sections.get(target.id)??{scores:[],done:new Set(),checkpoints:{},carried:0};
      sections.set(target.id,group);
      if(Number.isInteger(grade))group.scores[target.index]=Math.max(grade,group.scores[target.index]??0);
      else if(finished)group.done.add(target.index);
      if(checkpoint){
        group.checkpoints[target.index]={...attempt,questionFen:equivalent.fen};
        group.carried+=attempt.carried??0;
        if(saved.location?.key===id)destination=target;
      }
    }
    delete saved.best[id];
    delete saved.attempts[id];
  }
  saved.groupArchive=archive;
  saved.migratedComplete={};
  for(const [id,group] of sections){
    const rows=questions[id];
    const pending=rows.findIndex((_,index)=>!Number.isInteger(group.scores[index])&&!group.done.has(index));
    const preferred=destination?.id===id&&!group.checkpoints[destination.index]?.solved?destination.index:pending;
    if(preferred<0){saved.migratedComplete[id]=true;continue;}
    const checkpoint=group.checkpoints[preferred];
    delete group.checkpoints[preferred];
    saved.attempts[id]={
      ...initialCheckpoint(rows[preferred]),...checkpoint,number:preferred,revised:true,
      scores:group.scores,carried:group.carried,previouslyDone:[...group.done],pendingCheckpoints:group.checkpoints,
    };
  }
  if(destination&&saved.attempts[destination.id])saved.location={key:destination.id,page:pageFor(destination.id),screen:'play'};
  else if(saved.location?.screen==='rules'){
    const old=oldQuestions[saved.location.key]?.[0];
    const target=destinations.get(old);
    if(target)saved.location={key:target.id,page:pageFor(target.id),screen:'rules'};
  }
  saved.groupingVersion=1;
  remember();
}
function initialCheckpoint(question){
  return {questionFen:question.fen,fen:question.fen,collector:question.origin,remaining:question.targets??[],
    steps:0,assisted:false,solved:false,puzzlePath:question.line??[],puzzlePly:0};
}
function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function button(text,handler,cls='button'){const b=make('button',cls,text);b.type='button';b.onclick=handler;return b;}
function playMoveSound(){
  if(saved.moveSound!==true)return;
  moveAudio.currentTime=0;
  moveAudio.play().catch(()=>{});
}
function theme(){
  const background=['light','dark',...Object.keys(pageThemes)].includes(saved.background)?saved.background:'light';
  const dark=['nova','ember'].includes(background)||background==='dark'||background==='ocean'||background==='forest'||(background==='system'&&darkDeviceTheme.matches);
  document.documentElement.dataset.pageTheme=background;
  for(const el of [document.documentElement,document.body]){
    el.classList.toggle('light',!dark);
    el.classList.toggle('dark',dark);
  }
  $('theme').value=background;
}
function toolbar(){
  if(window.ChessCloud){$('cloud-open').textContent=ChessCloud.label();$('cloud-open').onclick=ChessCloud.panel;}
  document.documentElement.lang=courseLanguages[language];
  document.title=t('title');
  $('language').value=String(language);
  $('settings-language-label').textContent=t('language');
  const soundEnabled=saved.moveSound===true;
  $('sound').textContent=t(soundEnabled?'soundOn':'soundOff');
  $('sound').setAttribute('aria-pressed',String(soundEnabled));
  $('settings-theme-label').textContent=t('theme');
  for(const option of $('theme').options)option.textContent=pageThemes[option.value]?.[language]??t(option.value);
  $('appearance').textContent=$('settings-heading').textContent=coachText('settings');
  $('settings-close').textContent=t('close');
  for(const [id,active] of [['help',mode==='help'],['opening',mode==='database'],['home',!['database','help','library'].includes(mode)&&!(mode==='analysis'&&analysis?.standalone)&&!(mode==='record'&&reviewFrom==='library')],['analysis-board',mode==='analysis'&&analysis?.standalone],
    ['review-library',mode==='library'||(mode==='record'&&reviewFrom==='library')]]){
    if(active)$(id).setAttribute('aria-current','page');
    else $(id).removeAttribute('aria-current');
  }
  Studio.nav();
  document.body.classList.toggle('reader-default',!saved.boardStyle&&saved.boardDepth!=='dimensional');
  applyBoardArtwork(appearanceChoices(saved));
  theme();
}
function refreshStudyPreferences(){
  // Retain transient page state without putting files or preview moves into sync storage.
  const snapshot=app.querySelector('.course-panel,.ac-import')?.captureView?.();
  const hinted=styledPuzzle()&&hintVisible;
  const last=styledPuzzle()&&ground?.state.lastMove;
  if(snapshot?.reviewPath)returningReviewPath=snapshot.reviewPath;
  render();
  if(snapshot&&!snapshot.reviewPath)app.querySelector('.course-panel,.ac-import')?.restoreView?.(snapshot);
  if(last&&styledPuzzle()&&!wrongMove)ground.set({lastMove:last});
  if(hinted&&styledPuzzle()&&!wrongPreview)showPuzzleHint()
}
function appearance(){
  const dialog=$('appearance-dialog');
  function setting(label,values,current,changed,display=t){
    const row=make('label','appearance-row');
    const select=make('select');
    for(const value of values){
      const option=make('option','',display(value));
      option.value=value;select.append(option);
    }
    select.value=values.includes(current)?current:values[0];
    select.onchange=()=>{changed(select.value);remember();refreshStudyPreferences();};
    row.append(make('span','',coaching[label]?coachText(label):t(label)),select);
    return row;
  }
  const choice=appearanceChoices(saved);
  const flat=choice.dimension==='flat';
  $('settings-preferences').replaceChildren(
    setting('boardDepth',['flat','dimensional'],choice.dimension,value=>{saved.boardDepth=value;appearance();},value=>value==='flat'?'2D':'3D'),
    setting('pieceStyle',Object.keys(choice.pieces),choice.piece,value=>{
      if(flat)saved.pieces=value;else saved.dimensionalPieces=value;
    },value=>choice.pieces[value]),
    setting('boardStyle',Object.keys(choice.boards),choice.board,value=>{
      if(flat)saved.boardStyle=value;else saved.dimensionalBoard=value;
    },value=>choice.boards[value][0]),
    setting('exampleSpeed',['normal','slow','fast'],saved.examplePace,value=>{saved.examplePace=value;}),
    setting('coordinates',['show','hide'],saved.coordinates,value=>{saved.coordinates=value;}),
    setting('autoAdvance',['hide','show'],saved.autoAdvance?'show':'hide',value=>{saved.autoAdvance=value==='show';},value=>value==='show'?['开启','開啟','On','Zapnuto','Päällä','Вкл.','Wł.','An','オン'][language]:['关闭','關閉','Off','Vypnuto','Pois','Выкл.','Wył.','Aus','オフ'][language]));
  if(!dialog.open)dialog.showModal();
  if(!themePreview)themePreview=LocalChessground.Chessground($('theme-preview'),{
    fen:new Chess().fen(),viewOnly:true,coordinates:false,drawable:{enabled:false}});
}

function fitBoard(){
  const layout=app.querySelector('.course-grid');
  if(!layout)return;
  const {height,width}=layout.getBoundingClientRect();
  const stacked=getComputedStyle(layout).getPropertyValue('--stacked').trim()==='1';
  const compactTactic=stacked&&(mode==='play'&&item?.strategy||mode==='model'||mode==='lineRead'||mode==='endgames'&&app.classList.contains('learn-workspace')||item?.line&&!item.drill&&['play','solution','studyStep','repeat'].includes(mode));
  const reader=layout.classList.contains('reader-grid');
  const tablet=stacked&&width>=650&&(reader||app.classList.contains('learn-workspace'));
  const reserve=tablet?Math.min(390,height*.36):compactTactic?Math.min(205,height*.37):mode==='lichess-training'&&stacked?Math.min(148,height*.32):Math.min(width>=700?320:260,Math.max(Math.min(224,height*.49),height*.35));
  const size=app.classList.contains('learn-workspace')?(stacked?Math.min(width,height-reserve-52):Math.min(height-54,width*.54)):reader?(stacked?Math.min(width,height-reserve-46):Math.min(height-54,width*.55)):stacked ? Math.min(width,height-reserve) : Math.min(height,width*.63);
  const boardSize=Math.max(0,Math.floor(size/8)*8);
  const value=boardSize+'px';
  // Use spare space on the side opposite the instructions. Measure the
  // border box so that adding padding cannot change the next measurement.
  const gap=parseFloat(getComputedStyle(layout).gap)||0;
  const spare=stacked ? height-boardSize-gap-260 : width-boardSize-gap-Math.min(340,width*.35);
  const inset=Math.floor(Math.max(0,Math.min(spare,stacked?height*.035:width*.065)))+'px';
  if(reader){
    const active=layout.querySelector('.annotated-score [aria-current]');
    const body=active?.closest('.obbody');
    if(body&&!layout.classList.contains('ac-result')&&layout.dataset.readerSize!==width+'x'+height){
      layout.dataset.readerSize=width+'x'+height;
      requestAnimationFrame(()=>{if(active.isConnected)body.scrollTop+=active.getBoundingClientRect().top-body.getBoundingClientRect().top-32})
    }
  }
  if(app.style.getPropertyValue('--board-inset')!==inset)app.style.setProperty('--board-inset',inset);
  if(app.style.getPropertyValue('--board-fit')!==value)app.style.setProperty('--board-fit',value);
}
function saveScreen(screen){
  saved.location={page,screen,key,chapter:pageTitles[page],updated:Date.now()};
  remember();
}
// Two devices can finish complementary questions without either seeing the
// last unanswered question locally. Count completed topics after merging.
function reconcileCourseScores(){
  let changed=false;
  for(const [id,a] of Object.entries(saved.attempts)){
    if(!a?.solved||!Array.isArray(a.scores)||!questions[id])continue;
    const rows=rounds(id),prior=new Set(a.previouslyDone||[]);
    if(!rows.length||a.scores.length>rows.length||rows[a.number]?.fen!==a.questionFen)continue;
    if(!rows.every((_,i)=>Number.isInteger(a.scores[i])||prior.has(i)))continue;
    const total=(a.carried||0)+a.scores.reduce((n,x)=>n+(x||0),0);
    if(Number.isInteger(saved.best[id])&&total<=saved.best[id])continue;
    saved.best[id]=total;
    (saved.bestMax||(saved.bestMax={}))[id]=a.carried?maxScore(id):10*a.scores.filter(Number.isInteger).length;
    changed=true
  }
  if(changed)remember()
}
function saveAttempt(){
  if(mode!=='play')return;
  const revised=rounds(key)===questions[key];
  saved.attempts[key]={
    updated:Date.now(),run:saved.attempts[key]?.run||0,
    number,scores:[...scores],studyMs:Math.round(PuzzleStudy.time()),carried,questionFen:item.fen,fen:board.fen({forceEnpassantSquare:true}),
    collector,remaining:[...remaining],steps,assisted,solved,puzzlePath,puzzlePly,wrongMove,revised,
    previouslyDone:[...previouslyDone],pendingCheckpoints,takenLine,
    hintPly:styledPuzzle()&&hintVisible&&!solved?puzzlePly:undefined,
  };
  if(solved&&nextUnfinished()===-1){
    const total=totalScore();
    if(!Number.isInteger(saved.best[key])||total>=saved.best[key]){
      saved.best[key]=total;
      (saved.bestMax || (saved.bestMax={}))[key]=scoredMaximum();
    }
  }
  saveScreen('play');
}
function resume(id){
  const attempt=saved.attempts[id];
  const question=rounds(id)?.[attempt?.number];
  if(!question||attempt.questionFen!==question.fen||!Array.isArray(attempt.scores))return false;
  let restored;
  try {restored=lessonPosition(question,attempt.fen);} catch {return false;}
  const restoredLine=Array.isArray(attempt.takenLine)?attempt.takenLine.map(restoreUci):[];
  if(restoredLine.length&&!question.targets){
    try{
      const replayed=getPosition(question.fen,restoredLine);
      if(replayed.fen()===restored.fen())restored=replayed;
    }catch{ /* Keep the saved FEN when an older move sequence cannot be replayed. */ }
  }
  key=id;
  page=pageFor(id);
  mode='play';
  number=attempt.number;
  PuzzleRepeat.reset();
  PuzzleStudy.reset(attempt.studyMs);
  item=question;
  board=restored;
  scores=[...attempt.scores];
  previouslyDone=new Set(attempt.previouslyDone??[]);
  pendingCheckpoints=attempt.pendingCheckpoints??{};
  carried=attempt.carried??0;
  collector=attempt.collector;
  remaining=new Set(Array.isArray(attempt.remaining)?attempt.remaining:question.targets??[]);
  steps=attempt.steps;
  assisted=attempt.assisted;
  solved=attempt.solved;
  puzzlePath=(Array.isArray(attempt.puzzlePath)?attempt.puzzlePath:question.line??[]).map(restoreUci);
  puzzlePly=attempt.puzzlePly??0;
  takenLine=restoredLine;
  wrongMove=attempt.wrongMove?restoreUci(attempt.wrongMove):null;
  if(question.targets&&wrongMove){wrongMove=null;assisted=false;saveAttempt();}
  if(attempt.wrongMove!==wrongMove&&wrongMove&&(wrongMove===puzzlePath[puzzlePly]||(!question.line&&question.moves.includes(wrongMove)))){
    wrongMove=null;
    assisted=false;
  }
  wrongPreview=false;
  helpAvailableAt=performance.now()+2000;
  busy=false;
  saveScreen('play');
  if(solved&&item.line&&!item.drill){
    mode='solution';
    solutionPly=attempt.scores[number]>0?puzzlePath.length:Math.min(puzzlePly+1,puzzlePath.length);
  }
  render();
  if(styledPuzzle()&&attempt.hintPly===puzzlePly&&assisted&&!wrongPreview)showPuzzleHint();
  return true;
}
// Native Back and Escape must dismiss only the frontmost study surface.
function studyOverlay(){
  if(app.querySelector('.course-grid')?.inert)return app.querySelector('.learn-toggle[aria-expanded=true]');
  if(mode==='endgames')return app.querySelector('.eg-book-switch[aria-pressed=true]');
  if(mode==='play'&&solved&&item?.strategy)return app.querySelector('.reader-return');
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||e.repeat||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
  const control=studyOverlay();
  if(control){e.preventDefault();control.click()}
});
window.dismissStudyLayer=(mobile=false)=>{
  const dialog=[...document.querySelectorAll('dialog[open]')].at(-1);
  if(dialog){
    if(dialog.dispatchEvent(new Event('cancel',{cancelable:true}))&&dialog.open)dialog.close();
    return true
  }
  // Run the same shortcuts as a keyboard user. The host owns the fullscreen shortcut.
  if(!document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true})))return true;
  if(!mobile)return false;
  // Follow the same route as the on-screen Back control. In particular,
  // analysis can have been opened from a specific branch or review result.
  if(mode==='studyStep'&&app.querySelector('.study-next')){
    app.querySelector('.study-next').click();return true
  }
  if(['analysis','library','record','menu','volume','end-shelf','basics','mistakes','help'].includes(mode)||
      mode==='endgames'&&!app.classList.contains('learn-workspace')){
    const back=app.querySelector(mode==='library'?'.lesson-heading > button':'.course-heading > button.button-empty');
    if(back)back.click();else showHub();
    return true
  }
  if(mode==='endgames'&&app.classList.contains('learn-workspace')){
    app.querySelector('.course-heading')?.lastElementChild?.click();return true
  }
  const control=app.querySelector('.ac-header .ac-close,.repeat-exit,.learn-workspace .course-heading .button-empty:last-child');
  if(control&&control.getClientRects().length&&!control.disabled){control.click();return true}
  if(mode==='opening'&&app.classList.contains('academy')){
    const back=app.querySelector('.ac-header button:last-child');
    if(back&&(app.querySelector('.ac-import')||app.querySelector('.ac-chapters'))){back.click();return true}
    showHub();return true
  }
  return false
};
function menu(next=page){
  page=pages[next]?next:0;
  mode='menu';
  saveScreen('menu');
  render();
}
// Only teach from separate examples. Several older tactics sets use their
// first exercise as the preview, which would reveal the answer before recall.
const quizFirst=id=>StrategyCourse.exam.has(id)||
  Courses.level(pageFor(id))===1&&(typeof PatternLessons==='undefined'||!PatternLessons.samples[themeFor(id)]);
function reopenScorebook(id){
  if(!completed(id)||saved.attempts[id])return false;
  const rows=rounds(id);
  const grades=rows.map((question,index)=>saved.reviewLog?.[reviewKey(id,index,question)]?.score);
  // Older curricula may have aggregate points only. Don't infer individual grades.
  if(!grades.length||!grades.every(Number.isInteger))return false;
  page=pageFor(id);key=id;number=0;scores=grades;carried=0;
  previouslyDone=new Set();pendingCheckpoints={};
  mode='result';render();return true;
}
function topic(id){
  if(ModelLesson.resumeLesson(id)||resume(id)||reopenScorebook(id))return;
  page=pageFor(id);
  key=id; number=0; scores=[]; caseIndex=0; mode='rules';
  if(quizFirst(id)||StrategyCourse.sets[id]?.[0]?.part>0){start();return}
  saveScreen('rules');
  prepare(); render();
}
function start(restart=false){
  archiveAttemptScores(key);
  saved.attempts[key]={run:restart===true?Date.now():0};
  number=0;scores=[];carried=0;previouslyDone=new Set();pendingCheckpoints={};
  mode='play';prepare();saveAttempt();render();
}
function requestRestart(id){
  const dialog=$('restart-topic');
  const heading=make('h2','',t('restartTitle',name(id)));
  heading.id='restart-heading';
  const description=make('p','',t('restartDescription'));
  description.id='restart-description';
  const controls=make('div','course-controls');
  const cancel=button(t('cancel'),()=>dialog.close(),'button button-empty');
  const confirm=button(t('confirmRestart'),()=>{
    dialog.close();
    key=id;
    page=pageFor(id);
    start(true);
  });
  controls.append(cancel,confirm);
  dialog.replaceChildren(heading,description,controls);
  dialog.showModal();
  cancel.focus();
}
function next(){
  if(!solved)return;
  mode='play';
  const pending=nextUnfinished();
  if(pending>=0)return selectPendingQuestion(pending);
  mode='result';
  archiveAttemptScores(key);
  delete saved.attempts[key];
  saveScreen('menu');
  render();
}
function jumpQuestion(target){
  if(busy||target===number||!['play','solution'].includes(mode))return;
  const question=rounds(key)[target];
  if(!question)return;
  if(Number.isInteger(scores[target])||previouslyDone.has(target)){
    openRecordedQuestion(recordForScore(key,target,scores[target],question),mode);
    return;
  }
  if(!solved){
    saveAttempt();
    // Store only this position, never nest a copy of the other parked lines.
    const {pendingCheckpoints:other,scores:marks,previouslyDone:done,...checkpoint}=saved.attempts[key];
    pendingCheckpoints[number]=checkpoint;
  }
  selectPendingQuestion(target);
}
function selectPendingQuestion(target){
  mode='play';
  number=target;
  const checkpoint=pendingCheckpoints[number];
  delete pendingCheckpoints[number];
  if(checkpoint){
    saved.attempts[key]={...checkpoint,run:saved.attempts[key]?.run||0,number,scores,carried,revised:rounds(key)===questions[key],
      previouslyDone:[...previouslyDone],pendingCheckpoints};
    if(resume(key))return;
  }
  prepare();saveAttempt();render();
}
function nextUnfinished(){
  const rows=rounds(key);
  const pending=(_,index)=>!previouslyDone.has(index)&&!Number.isInteger(scores[index]);
  const later=rows.findIndex((row,index)=>index>number&&pending(row,index));
  return later<0?rows.findIndex(pending):later;
}
function restoreLanding(){
  const location=saved.location;
  const chapter=pageTitles.indexOf(location?.chapter);
  page=chapter>=0?chapter:studyPages.get(oldPages[location?.page]?.[0])??0;
  if(saved.curriculumVersion!==1){
    if(location?.page===3)page=pageFor('ladderMate');
    saved.curriculumVersion=1;
    remember();
  }
  showHub();
}
function firstRole(example){return example.moves?.find(m=>m.length===5)?.[4]||'q';}
function questionText(example){
  if(example.goal==='patternMate')return Studio.L('找到强制将杀。','找到強制將殺。','Find the forced mate.');
  if(example.strategy&&StrategyCourse.independent(example))return StrategyCourse.exerciseGoal();
  if(example.strategy)return StrategyCourse.format(example,'ask');
  if(example.targets)return routeInstruction[language]+' '+example.targets.join(' · ');
  if(example.goal==='blackPawn'&&language<3)return ['找出黑方王翼象前面的兵的起始格。','找出黑方王翼象前面的兵的起始格。','Find the starting square of the pawn in front of Black’s kingside bishop.'][language];
  if(example.setup) return t('setupSequence');
  if (example.illegal) return caseText(example,'prompt');
  if(example.goal==='squareLoose')return txt('goals',example.goal,t(example.focus));
  if(example.goal==='setupMissing')return txt('goals',example.goal,t(example.role));
  if(example.count!==undefined)return txt('goals',example.goal,example.mark);
  if (mode==='rules'&&example.answer) return txt('caseTopics',example.goal);
  const role=example.role??firstRole(example);
  return txt('goals',example.goal,language===2?t(role).toLowerCase():t(role));
}
function examples(id=key){
  if(typeof PatternLessons!=='undefined'&&PatternLessons.samples[themeFor(id)])return PatternLessons.samples[themeFor(id)];
  if(StrategyCourse.demos.has(id))return StrategyCourse.availableExamples(id);
  const data=questions[id];
  const topic=themeFor(id);
  if(topic==='setup')return [{fen:exerciseBank.setup[0].fen,setup:true}];
  if(topic==='castling'){return [data.find(x=>x.goal==='castleShort')||data[0],data.find(x=>x.goal==='castleLong')||data[1],courseLocales.cases.castling];}
  if(topic==='pawn')return [data.find(x=>x.goal==='pawnAdvance')||exerciseBank.pawn.find(x=>x.goal==='pawnAdvance'),data.find(x=>x.goal==='promote')||exerciseBank.pawn[0],courseLocales.cases.pawn];
  if(data[0].targets)return [data[0],exerciseBank[topic].find(x=>x.goal==='roleCapture')||data[1],courseLocales.cases[topic]];
  if(courseLocales.cases[topic])return [data[0],data[1],courseLocales.cases[topic]];
  if(studyPages.has(id)){
    const demonstrations=data.filter(question=>question.line?.length||question.answer||question.count!==undefined||question.moves.length);
    if(!demonstrations.length&&data[0].drill&&puzzleBank[themeFor(id)])return puzzleBank[themeFor(id)].filter(question=>question.line.length).slice(0,3);
    return (demonstrations.length?demonstrations:data).slice(0,3);
  }
  return [data[0],data[2],data[4]];
}

function previewLesson(id,index=0){
  if(quizFirst(id))return topic(id);
  page=pageFor(id);key=id;number=0;caseIndex=index;mode='rules';
  if(!saved.attempts[id])saveScreen('rules');
  prepare();render()
}
function studyPath(q,pos){
  if(isDevelopment(q.goal)){
    const dev=developmentOptions(pos,q.goal);
    const best=dev.options.find(o=>o.score===dev.best);
    if(best)return [lichessPuzzle.uciFor(best.move)]
  }
  return q.line??(q.targets?shortestRoute(q):q.moves?.slice(0,1)??[])
}
const basicScores=new WeakMap();
function exampleSummary(q){
  if(q.goal==='patternMate')return q.game;
  if(q.strategy)return q.mixed?'':StrategyCourse.caption(q);
  if(q.setup)return t('setupSequence');
  if(q.count!==undefined||q.goal==='squareLoose'||q.goal==='setupMissing')return questionText(q);
  if(q.answer)return txt('caseTopics',q.goal);
  if(basicScores.has(q))return basicScores.get(q);
  const pos=lessonPosition(q);
  const notation=studyPath(q,pos).map((uci,i)=>{
    if(q.targets)return uci.slice(0,2)+'–'+uci.slice(2,4);
    const move=playUci(pos,uci);
    const n=move.before.split(' ')[5];
    return (move.color==='w'?n+'.':i===0?n+'...':'')+move.san
  }).join(' ');
  if(notation)basicScores.set(q,notation);
  return notation
}
function prepare(){
  hintVisible=false;
  PuzzleStudy.reset();
  PuzzleRepeat.reset();
  playback++;
  item=mode==='rules'?examples()[caseIndex]:rounds(key)[number];
  board=lessonPosition(item);
  if(item.setup)board.clear();
  collector=item.origin;
  remaining=new Set(item.targets||[]);
  steps=0;assisted=false;solved=false;
  puzzlePath=item.line??[];puzzlePly=0;busy=false;wrongMove=null;wrongPreview=false;
  takenLine=[];
  helpAvailableAt=performance.now()+2000;
}
function reset(){
  if(solved&&mode==='play')return;
  prepare();
  if(mode==='play'){assisted=true;saveAttempt();render();}
  else {paint();status('');}
}
function status(text,bad=false){
  const area=$('feedback');
  if(area){area.textContent=text;area.classList.toggle('bad',bad);}
}
const basicsText={
 uncovered:'让开线路后出现的攻击|讓開路線後出現的攻擊|Newly uncovered attacks|Odkryté útoky|Paljastuneet hyökkäykset|Вскрытые нападения|Odsłonięte ataki|Abzugsangriffe|開いたラインからの攻撃',
 castle:'王和车在同一步到位|王和車在同一步到位|King and rook move together|Král a věž táhnou současně|Kuningas ja torni siirtyvät yhdessä|Король и ладья ходят вместе|Król i wieża ruszają się razem|König und Turm ziehen gleichzeitig|キングとルークを同時に動かす',
 ep:'被吃掉的兵原先在|被吃掉的兵原先在|Captured pawn’s square|Pole sebraného pěšce|Lyödyn sotilaan ruutu|Поле взятой пешки|Pole zbitego piona|Feld des geschlagenen Bauern|取られたポーンの元のマス',

 threats:'这枚棋子同时攻击|這枚棋子同時攻擊|This piece attacks|Tato figura napadá|Tämä nappula uhkaa|Эта фигура атакует|Ta figura atakuje|Diese Figur greift an|この駒の攻撃先',
 replies:'合法应将|合法應將|Legal replies|Legální odpovědi|Lailliset vastaukset|Допустимые ответы|Legalne odpowiedzi|Legale Antworten|合法な応手',
 recapture:'可以回吃的走法|可以回吃的著法|Possible recaptures|Možná dobrání|Mahdolliset takaisinlyönnit|Возможные ответные взятия|Możliwe odbicia|Mögliche Rückschläge|取り返す手',

 route:'规划路线|規劃路線|Route planning|Plánování trasy|Reitin suunnittelu|Маршрут фигуры|Planowanie drogi|Wegplanung|経路を考える',
 roleCapture:'吃子路线|吃子路線|Captures|Braní|Lyönnit|Взятия|Bicia|Schlagen|駒を取る',
 roleSafe:'安全落点|安全落點|Safe squares|Bezpečná pole|Turvalliset ruudut|Безопасные поля|Bezpieczne pola|Sichere Felder|安全なマス',
 target:'剩余目标|剩餘目標|Remaining targets|Zbývající cíle|Jäljellä olevat kohteet|Оставшиеся цели|Pozostałe cele|Übrige Ziele|残りの目標',
 arrived:'所有目标都已到达。|所有目標都已到達。|All targets reached.|Všechny cíle splněny.|Kaikki kohteet saavutettu.|Все цели достигнуты.|Wszystkie cele osiągnięte.|Alle Ziele erreicht.|全目標に到達しました。',
 check:'王受到攻击。下一步必须解除将军。|王受到攻擊。下一步必須解除將軍。|The king is in check. The next move must remove the threat.|Král je v šachu. Další tah musí šach odvrátit.|Kuningas on shakissa. Seuraavan siirron on torjuttava shakki.|Король под шахом. Следующий ход должен устранить шах.|Król jest szachowany. Następny ruch musi usunąć szacha.|Der König steht im Schach. Der nächste Zug muss das Schach abwehren.|王手です。次の手で必ず王手を解消します。',
 mate:'王被将军，没有任何合法应法。将杀。|王被將軍，沒有任何合法應法。將殺。|The king is in check with no legal reply. Checkmate.|Král je v šachu a nemá obranu. Mat.|Shakkia ei voi torjua. Shakkimatti.|Шах без возможности защиты. Мат.|Król jest szachowany i nie ma obrony. Mat.|Der König steht im Schach und es gibt keine Abwehr. Schachmatt.|王手を防ぐ合法手がありません。チェックメイトです。',
 stale:'轮走方没有合法着法，王却没有被将军。逼和。|輪走方沒有合法著法，王卻沒有被將軍。逼和。|No legal move remains, but the king is not in check. Stalemate.|Žádný legální tah, král není v šachu. Pat.|Ei laillista siirtoa, eikä kuningas ole shakissa. Patti.|Нет ходов, но король не под шахом. Пат.|Brak ruchów, król nie jest szachowany. Pat.|Kein legaler Zug, aber kein Schach. Patt.|合法手がなく、王手もかかっていません。ステイルメイトです。',
 chapters:'章节|章節|Chapters|Kapitoly|Luvut|Главы|Rozdziały|Kapitel|章',
 learn:'学习|學習|Learn|Učit se|Opiskele|Изучить|Nauka|Lernen|学習',
 previous:'上一步|上一步|Previous move|Předchozí tah|Edellinen siirto|Предыдущий ход|Poprzedni ruch|Voriger Zug|前の手',
 forward:'下一步|下一步|Next move|Další tah|Seuraava siirto|Следующий ход|Następny ruch|Nächster Zug|次の手'
};
const basicLabel=k=>basicsText[k].split('|')[language];
function studyName(id){
  const goal=questions[id]?.[0]?.goal;
  if(['route','roleCapture','roleSafe'].includes(goal)){
    const topic=themeFor(id);
    return localized('themes.'+topic+'.0',courseLocales.themes[topic][0])+' · '+basicLabel(goal)
  }
  return name(id)
}
const sectionName=id=>{
 const lesson=pageFor(id),i=pages[lesson]?.indexOf(id)??-1;
 return i<0?name(id):lessonNumber(lesson)+'.'+(i+1)+' — '+studyName(id);
};
function openBasics(){mode='basics';render()}
function basicsDirectory(overview){
 app.className='eg-menu basics-directory';
 const level=Courses.level(page),within=Courses.list(level),ids=overview?within.flatMap(p=>pages[p]):pages[page];
 const head=make('div','course-heading'),book=make('div','eg-book lesson-heading');
 book.append(make('h1','',overview?Courses.name(level):lessonTitle(page)));
 if(overview)book.append(make('div','',basicLabel('chapters')));
 else{
   const nav=make('nav','eg-switch');
   const picker=make('select','eg-chapter-picker lesson-select');
   picker.setAttribute('aria-label',t('chooseLesson'));
   within.forEach(i=>picker.append(new Option(lessonTitle(i),String(i))));
   picker.value=page;picker.onchange=()=>menu(Number(picker.value));
   for(const step of [-1,1]){
     const dest=within[within.indexOf(page)+step];
     const b=button(step<0?'‹':'›',()=>menu(dest),'eg-switch-arrow');
     b.disabled=dest===undefined;b.setAttribute('aria-label',t(step<0?'previousLesson':'nextLesson'));
     nav.append(b);if(step<0)nav.append(picker)
   }
   book.append(nav)
 }
 head.append(book,button(overview?hubLabels[language][level===4?2:0]:basicLabel('chapters'),overview?(level===4?Endgames.open:openBasics):()=>Courses.enter(level),'button button-empty'));
 const layout=make('div','eg-directory'),rail=make('aside','eg-rail'),actions=make('div','eg-actions');
 const list=make('div',overview?'eg-list eg-grid':'eg-list');
 const summary=make('div','eg-overview');
 const meter=make('progress');meter.max=ids.length;meter.value=ids.filter(completed).length;
 summary.append(make('strong','',percent(ids)+'%'),meter,make('span','',meter.value+' / '+ids.length+' '+t('complete')),make('span','',overview?ids.reduce((n,id)=>n+questions[id].length,0)+[' 题',' 題',' exercises',' úloh',' tehtävää',' упр.',' ćw.',' Aufgaben',' 問'][language]:t('lessonCount',ids.reduce((n,id)=>n+questions[id].length,0))));
 
 list.append(summary);
 const active=ids.includes(saved.location?.key)&&(saved.location?.screen==='model'||saved.attempts[saved.location.key])?saved.location.key:ids.find(id=>saved.attempts[id]);
 const nextId=active||ids.find(id=>!completed(id));
 const records=reviewEntries().filter(r=>ids.includes(r.id));
 const wrong=records.filter(needsReview);
 const resumeGame=GameSeminars.continuation(ids);
 const studyButton=button(resumeGame?t('resume'):nextId?(active?t('resume'):basicLabel('learn')):t('reviewTopic'),resumeGame||(()=>Courses.chapterStart(nextId||ids[0])),'button eg-learn');
 const history=button(coachText('history')+' · '+records.length,()=>openReviewLibrary(ids),'button eg-review');
 history.disabled=!records.length;
 const source=level===4?1:0;
 const target=Mistakes.due(source).filter(c=>ids.includes(c.topic));
 const review=button(Studio.L('复习','複習','Review','Opakování','Kertaus','Повторение','Powtórka','Wiederholen','復習')+' · '+target.length,()=>Mistakes.begin(source,ids),'button eg-review');
 review.disabled=!target.length;
 actions.append(studyButton,review);
 rail.append(actions);
 const tools=make('div','basic-tools');
 if(records.length)tools.append(history);
 if(nextId)tools.append(button(sectionName(nextId),()=>topic(nextId),'basic-next'));
 if(wrong.length)tools.append(button(coachText('wrongQuestions')+' · '+wrong.length,()=>openReviewLibrary(ids,'wrong'),'basic-next'));
 tools.append(button(coachText('guide'),openCalculationGuide,'basic-next'),button(coachText('settings'),appearance,'basic-next'));
 rail.append(tools);
 layout.append(list,rail);app.append(head,layout);
 if(overview)within.forEach(i=>{
   const keys=pages[i];
   const card=button('',()=>menu(i),'eg-row eg-chapter');
   const progress=make('progress');progress.max=keys.length;progress.value=keys.filter(completed).length;
   const topics=[...new Set(keys.map(themeFor))].map(topic=>localized('themes.'+topic+'.0',courseLocales.themes[topic][0]));
   const count=make('div','eg-count');
   count.append(make('span','',progress.value+' / '+keys.length+' '+t('complete')),make('small','',percent(keys)+'%'));

   card.append(make('strong','',lessonTitle(i)),count,progress);
   const feature=GameSeminars.badge(i+1);
   if(feature)card.insertBefore(make('small','basic-feature',feature),count);
   list.append(card)
 });
 return list
}
function renderMenu(){
  const ids=pages[page];
  const contents=basicsDirectory(false);
  ids.forEach((id,index)=>{
    const row=make('div','eg-row basic-topic');
    row.dataset.topic=id;
    row.classList.toggle('is-done',completed(id));
    row.classList.toggle('is-started',!!saved.attempts[id]);
    const label=make('div','course-row-label');
    const section=make('span','course-number',lessonNumber(page)+'.'+(index+1));
    const details=make('div','course-row-details');
    const title=button(studyName(id),()=>topic(id),'course-topic');
    row.addEventListener('click',event=>{
      if(!event.target.closest('button,a,select'))title.click();
    });
    const titleHeading=make('h2','course-topic-heading');
    titleHeading.append(title);
    details.append(titleHeading);
    if(StrategyCourse.sets[id])row.classList.add('plan-row');
    if(quizFirst(id)){
      row.classList.add('plan-exam');
      details.append(make('p','course-row-progress',law(id)));
    }else{
      const sample=examples(id)[0];
      const preview=button('',()=>previewLesson(id),'basic-preview');
      preview.setAttribute('aria-label',sectionName(id)+' · '+t('part',1));
      preview.append(make('span','',t('part',1)),make('span','',exampleSummary(sample)||law(id)));
      details.append(preview)
    }
    const attempt=saved.attempts[id];
    if(attempt||completed(id)){
      const bar=make('progress','basic-progress');
      bar.max=rounds(id).length;
      bar.value=attempt?attempt.scores.filter(Number.isInteger).length:bar.max;
      bar.setAttribute('aria-label',sectionName(id));details.append(bar)
    }
    const summary=[
      attempt?t('question',attempt.number+1,questions[id].length):null,
      Number.isInteger(saved.best[id])?t('best',saved.best[id],saved.bestMax?.[id]??maxScore(id)):saved.migratedComplete?.[id]?t('previouslyCompleted'):null,
    ].filter(Boolean);
    if(summary.length)details.append(make('p','course-row-progress',summary.join(' · ')));
    label.append(section,details);
    row.append(label);
    if(attempt||completed(id)){
      const actions=make('div','course-row-actions');
      const action=button(t(attempt?'resume':'reviewTopic'),()=>topic(id),'course-link course-enter');
      action.setAttribute('aria-label',action.textContent+' · '+name(id));
      actions.append(action);
      row.append(actions);
    }
    if(!row.querySelector('.course-row-actions')){
      const count=make('span','topic-count',questions[id].length+([' 题',' 題',' exercises',' úloh',' tehtävää',' упр.',' ćw.',' Aufgaben',' 問'][language]));
      count.title=count.textContent;
      row.append(count);
    }
    contents.append(row);
  });
  StrategyCourse.groupRows(contents,ids);
  GameSeminars.insert(contents,ids);
  const past=(saved.groupArchive??[]).filter(entry=>pageFor(entry.topic)===page&&
    (Number.isInteger(entry.total)||entry.attempt?.scores?.some(Number.isInteger)));
  if(past.length){
    const history=make('details','course-history');
    history.append(make('summary','',t('historicalScores')));
    const records=make('ul');
    for(const entry of past){
      const label=t('practiceSet',name(entry.topic),entry.part);
      const total=Number.isInteger(entry.total)?entry.total+' / '+entry.max:'';
      const row=make('li','',[label,total].filter(Boolean).join(' · '));
      const grades=entry.attempt?.scores?.flatMap((score,index)=>Number.isInteger(score)?[t('historicalQuestion',index+1,score)]:[])??[];
      if(grades.length)row.append(make('p','course-row-progress',grades.join(' · ')));
      records.append(row);
    }
    history.append(records);
    contents.append(history);
  }
}
function result(){
  app.className='course-result';
  const header=make('header','set-heading'),body=make('div','set-summary'),actions=make('div','set-actions');
  header.append(make('h1','',sectionName(key)),button(t('back'),()=>menu(),'button button-empty'));
  const graded=scores.filter(Number.isInteger);
  const correct=graded.filter(s=>s===10).length;
  const accuracy=Studio.L('独立答对','獨立答對','Solved unaided','Bez nápovědy','Ilman vihjettä','Без подсказки','Bez podpowiedzi','Ohne Hilfe','ヒントなし');
  const summary=make('div','set-grade');
  summary.append(make('strong','score-total',totalScore()+' / '+scoredMaximum()),make('span','',t('best',saved.best[key],saved.bestMax?.[key]??maxScore(key))));
  if(graded.length)summary.append(make('span','',accuracy+' · '+correct+' / '+graded.length));
  body.append(summary);
  if(carried)body.append(make('p','',t('carried',carried)));
  const source=Courses.level(page)===4?1:0;
  const due=Mistakes.due(source).filter(card=>card.topic===key).length;
  if(due){
    const retry=Studio.L('重练本组错题','重練本組錯題','Retry mistakes','Opravit chyby','Kertaa virheet','Повторить ошибки','Powtórz błędy','Fehler wiederholen','間違えた問題を復習');
    actions.append(button(retry+' · '+due,()=>Mistakes.begin(source,[key],true),'button set-retry'))
  }
  const order=Courses.list(Courses.level(page)),at=order.indexOf(page);
  const sequence=[...order.slice(at+1),...order.slice(0,at)];
  const current=pages[page],i=current.indexOf(key);
  const following=[...current.slice(i+1),...current.slice(0,i)].find(id=>!completed(id));
  const later=sequence.find(p=>pages[p].some(id=>!completed(id)));
  if(following)actions.append(button(sectionName(following)+' →',()=>topic(following),'button next-set'));
  else if(later!==undefined)actions.append(button(lessonTitle(later)+' →',()=>Courses.chapterStart(pages[later].find(id=>!completed(id))),'button next-chapter'));
  else actions.append(button(basicLabel('chapters'),()=>Courses.enter(Courses.level(page)),'button next-chapter'));
  actions.append(button(Courses.reportTitle(),()=>Courses.openReport(page),'button chapter-results'));
  body.append(actions);
  const table=make('ol','score-breakdown');
  scores.forEach((score,index)=>{
    if(!Number.isInteger(score))return;
    const row=make('li');
    const record=recordForScore(key,index,score);
    const review=button('',()=>openRecordedQuestion(record,'result'),'button button-empty');
    const label=t(score===10?'efficient':score===0?'skipped':'corrected');
    const summary=make('strong','',label);
    if(score>0&&record?.question?.line&&!record.question.drill){
      const b=new Chess(record.question.fen);
      const played=record.played?.length?record.played:record.solution??record.question.line;
      const moves=[];
      for(const u of played){
        try {
          const m=playUci(b,u),n=m.before.split(' ')[5];
          moves.push((m.color==='w'?n+'.':moves.length?'':n+'...')+m.san)
        }catch{break}
      }
      if(moves.length){
        summary.textContent=moves.join(' ');summary.className='set-line';
        review.title=label+' · '+summary.textContent
      }
    }
    review.append(make('span','',String(index+1)),summary,make('span','',score+'/10'));
    review.dataset.mark=score;
    row.append(review);table.append(row)
  });
  body.append(table,button(t('review'),()=>requestRestart(key),'button button-empty restart-topic'));
  app.append(header,body)
}
const hubLabels=[
 ['新手入门','开局训练','残局训练','战术训练','复习错误','从棋子走法到战术与残局','导入棋谱，分章学习与复习','练习基本杀法和残局技巧','识别战术，计算关键走法','集中重练出错的局面','进入课程','开始训练','即将开放'],
 ['新手入門','開局訓練','殘局訓練','戰術訓練','複習錯誤','從棋子走法到戰術與殘局','匯入棋譜，分章學習與複習','練習基本殺法和殘局技巧','辨識戰術，計算關鍵走法','集中重練出錯的局面','進入課程','開始訓練','即將開放'],
 ['Beginner course','Opening training','Endgame training','Tactics training','Review mistakes','Learn the rules, tactics and endgames','Import PGN courses and practice by chapter','Practice mates and endgame technique','Spot patterns and calculate moves','Retry positions you missed','Open course','Train','Coming soon'],
 ['Pro začátečníky','Zahájení','Koncovky','Taktika','Oprava chyb','Pravidla, taktika a koncovky','Sestavte repertoár a opakujte varianty','Procvičte maty a koncovky','Poznávejte taktické motivy','Zopakujte si chybné pozice','Otevřít kurz','Trénovat','Připravujeme'],
 ['Alkeiskurssi','Avaukset','Loppupelit','Taktiikka','Virheiden kertaus','Säännöt, taktiikka ja loppupelit','Rakenna avausvalikoima ja kertaa muunnelmia','Harjoittele matteja ja loppupelejä','Tunnista taktiset kuviot','Yritä vaikeita asemia uudelleen','Avaa kurssi','Harjoittele','Tulossa'],
 ['Для новичков','Дебюты','Эндшпили','Тактика','Работа над ошибками','Правила, тактика и эндшпили','Создайте репертуар и повторяйте варианты','Тренируйте маты и окончания','Находите тактические идеи','Повторяйте сложные позиции','Открыть курс','Тренироваться','Скоро'],
 ['Dla początkujących','Debiuty','Końcówki','Taktyka','Powtórka błędów','Zasady, taktyka i końcówki','Zbuduj repertuar i powtarzaj warianty','Ćwicz matowanie i końcówki','Rozpoznawaj motywy taktyczne','Powtórz trudne pozycje','Otwórz kurs','Trenuj','Wkrótce'],
 ['Einsteigerkurs','Eröffnungen','Endspiele','Taktik','Fehler wiederholen','Regeln, Taktik und Endspiele','Repertoire aufbauen und Varianten üben','Mattsetzen und Endspiele üben','Taktische Muster erkennen','Fehler gezielt aufarbeiten','Kurs öffnen','Trainieren','Demnächst'],
 ['初心者コース','オープニング練習','終盤練習','戦術練習','ミスの復習','基本ルールから戦術と終盤まで','レパートリーを作り、手順を復習','詰みと終盤の技術を練習','戦術を見つけ、手を読む','間違えた局面に再挑戦','コースを開く','練習する','準備中']
];
const hubPaths=[
 'M25 25a10 10 0 1 1 14 0M21 26h22M26 27l-4 17h20l-4-17M22 44l-7 6v5h34v-5l-7-6',
 'M32 17Q21 9 7 13v37q13-4 25 4 12-8 25-4V13Q43 9 32 17v37M15 24l9 2m-9 8 9 2m16-10 9-2m-9 12 9-2',
 'M32 6v13m-6-7h12M32 28C20 11 1 23 23 43h18C63 23 44 11 32 28v15M23 43l-5 8v4h28v-4l-5-8',
 'M52 32a21 21 0 1 1-20-20M43 32a11 11 0 1 1-11-11m0 11L48 16m-5 5 1-9 9-7v7h7l-7 8Z',
 'M10 26a23 23 0 1 1 4 22M10 12v15h15M25 26l14 14m0-14L25 40'
];
function showHub(){
  mode='hub';
  render();
}
function renderHub(){
  app.className='training-hub';
  const labels=hubLabels[language]||hubLabels[2];
  const grid=make('div','hub-grid');
  const actions=[openBasics,Openings.open,Endgames.open,LichessTraining.open,Mistakes.open];
  hubPaths.forEach((d,i)=>{
    const card=button('',actions[i]||null,'hub-card');
    card.disabled=!actions[i];
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('aria-hidden','true');
    const icon=document.createElementNS(svg.namespaceURI,'path');icon.setAttribute('d',d);svg.append(icon);
    card.append(svg,make('strong','',i===4?GameReview.title():labels[i]),make('span','hub-summary',i===3?'Lichess · '+labels[8]:labels[5+i]),make('span','hub-action',labels[i>=2?11:10+Math.min(i,2)]));
    if(i===4){card.querySelector('.hub-summary').textContent=Studio.L('实战、战术、残局与课程','實戰、戰術、殘局與課程','Games, tactics, endgames & lessons','Partie, taktika, koncovky a lekce','Pelit, taktiikka, loppupelit ja oppitunnit','Партии, тактика, эндшпили и уроки','Partie, taktyka, końcówki i lekcje','Partien, Taktik, Endspiele und Lektionen','対局・戦術・終盤・レッスン');card.lastElementChild.id='mist-count'}
    if(i===1){
      card.lastElementChild.remove();
      const item=make('article','hub-course hub-opening'),buttons=make('div','learn-actions');
      item.append(card,buttons);grid.append(item);
      queueMicrotask(()=>{if(buttons.isConnected)Openings.hub(buttons,card.querySelector('.hub-summary'))});
      return
    }
    if(i===2||i===0){
      card.querySelector('.hub-summary').textContent=i===2?Studio.L('必备理论、实战与高阶残局','必備理論、實戰與高階殘局','Essentials, practical play and advanced theory'):Studio.L('规则、计算与局面战略','規則、計算與局面戰略','Rules, calculation and strategy');
      card.lastElementChild.remove();
      const item=make('article','hub-course'),buttons=make('div','learn-actions');
      item.append(card,buttons);grid.append(item);
      Courses.quickStart(i===2,buttons);
      return
    }
    grid.append(card);
  });
  app.append(grid);Mistakes.badge(app);
  const last=saved.location;
  if(last?.screen==='play'&&saved.attempts[last.key]&&questions[last.key]){
    app.append(button(t('resume')+' · '+name(last.key)+' →',()=>topic(last.key),'hub-resume'));
  }
}
function seminarDirectory(){
  return ['hub','basics','menu','volume','end-shelf'].includes(mode)
}
function endgameDirectory(){
  return mode==='hub'||mode==='end-shelf'||mode==='endgames'&&!Endgames.inTraining();
}
if(window.ChessCloud?.active){
  const checkProgress=()=>{if(window.__courseReady&&!document.hidden&&(endgameDirectory()||seminarDirectory()||mode==='match-review'||mode==='mistakes'))ChessCloud.sync()};
  window.addEventListener('focus',checkProgress);
  window.addEventListener('card-sync',()=>{if(window.__courseReady&&ChessCloud.takeCards(saved))Mistakes.receive()});
  window.addEventListener('match-sync',()=>{
    if(window.__courseReady&&ChessCloud.takeMatches(saved))GameReview.receive()
  });
  window.addEventListener('seminar-sync',()=>{
    if(!window.__courseReady||!seminarDirectory())return;
    if(ChessCloud.takeSeminars(saved)){
      reconcileCourseScores();
      const scroll=app.scrollTop;
      render();app.scrollTop=scroll
    }
  });
  window.addEventListener('endgame-sync',()=>{
    if(!window.__courseReady||!endgameDirectory()||app.querySelector('.eg-settings:focus-within'))return;
    if(ChessCloud.takeEndgames(saved)){
      const scroll=app.scrollTop;
      render();app.scrollTop=scroll
    }
  });
  setInterval(checkProgress,20000)
}
function render(){
  PuzzleStudy.stop();
  Endgames.stopClock();
  document.body.classList.toggle('lp-active',mode==='lichess-training');
  if(window.ChessCloud?.active&&seminarDirectory()&&ChessCloud.takeSeminars(saved))reconcileCourseScores();
  if(window.ChessCloud?.active&&endgameDirectory())ChessCloud.takeEndgames(saved);
  playback++;
  busy=false;
  wrongPreview=false;
  hintVisible=false;
  ground?.destroy();
  ground=null;
  if($('promotion').open)$('promotion').close();
  toolbar();
  if(renderedPanelKey?.startsWith('list:'))directoryScroll.set(renderedPanelKey,app.scrollTop);
  const panelKey=mode==='volume'?'list:volume:'+Courses.level(page):mode==='basics'?'list:basics':mode==='menu'?'list:lesson:'+page:
    mode==='library'?'list:history:'+reviewFilter+':'+historyPage:mode==='record'?'record:'+reviewEntry.id+':'+reviewEntry.index:[mode,key,number].join(':');
  const panelScroll=panelKey===renderedPanelKey?app.querySelector('.course-panel')?.scrollTop??0:0;
  renderedPanelKey=panelKey;
  app.replaceChildren();
  app.scrollTop=0;
  cancelAnimationFrame(renderFrame);
  renderFrame=requestAnimationFrame(()=>{
    fitBoard();Mistakes.watch();
    const panel=app.querySelector('.course-panel');
    if(panel)panel.scrollTop=app.classList.contains('learn-workspace')?0:panelScroll;
    else if(panelKey.startsWith('list:'))app.scrollTop=directoryScroll.get(panelKey)??0;
  });
  if(mode==='help')return Studio.manual();
  if(mode==='database')return Studio.explorer();
  if(mode==='mistakes')return Mistakes.view();
  if(mode==='hub'){renderHub();return;}
  if(mode==='lichess-training'){LichessTraining.view();return;}
  if(mode==='match-review'){GameReview.view();return;}
  if(mode==='opening'){Openings.view();return;}
  if(mode==='endgames'){Endgames.view();return;}
  if(mode==='seminar'){GameSeminars.view();return;}
  if(mode==='basics'||mode==='end-shelf')return Courses.shelf(mode==='end-shelf');
  if(mode==='volume'){basicsDirectory(true);return;}
  if(mode==='chapter')return Courses.chapterReader();
  if(mode==='chapterReport')return Courses.report();
  if(mode==='menu'){renderMenu();return;}
  if(mode==='result'){result();return;}
  if(mode==='library'){renderReviewLibrary();return;}
  if(mode==='record'){renderRecordedQuestion();return;}
  if(mode==='guide'){renderCalculationGuide();return;}
  if(mode==='analysis'){renderAnalysis();return;}
  app.className=item.strategy?'course-screen plan-screen':'course-screen';
  const heading=make('div','course-heading');
  heading.append(make('h1','',sectionName(key)),button(t('back'),()=>menu(),'button button-empty'));
  const layout=make('div','course-grid');
  const boardSide=make('section','course-board-side');
  const holder=make('div','course-board-holder');holder.id='course-board';holder.setAttribute('aria-label',t(mode==='rules'?'demoBoard':'board'));
  boardSide.append(holder);
  if(mode==='model')return ModelLesson.view(heading,layout,boardSide,holder);
  if(mode==='lineRead')return Courses.viewBook(heading,layout,boardSide,holder);
  Courses.openBook(heading);
  if(mode==='studyStep')return PuzzleStudy.view(heading,layout,boardSide,holder);
  if(mode==='repeat')return PuzzleRepeat.view(heading,layout,boardSide,holder);
  if(mode==='solution'){
    renderPuzzleSolution(heading,layout,boardSide,holder);
    return;
  }
  const side=make('section','course-panel');
  side.append(make('h2','',mode==='rules'?(item.strategy?name(key).split(' · ')[0]:t('rules')):t('question',number+1,questions[key].length)));
  if(mode==='rules'){
    side.append(make('p','',law(key)));
    appendCoaching(side);
    const tabs=make('div','example-picker');
    examples().forEach((_,i)=>{
      const b=button(t('part',i+1),()=>{caseIndex=i;prepare();render();},'button button-empty');
      b.setAttribute('aria-pressed',String(i===caseIndex));
      tabs.append(b);
    });
    if(examples().length>1)side.append(tabs);
    if(item.goal==='patternMate')side.append(make('strong','plan-source',item.game));
    if(item.strategy)side.append(make('p','plan-source',StrategyCourse.caption(item)));
  }
  if(mode==='play'&&!item.strategy&&!styledPuzzle()&&questions[key].length<=20){
    const stepnav=make('div','question-progress');
    questions[key].forEach((_,i)=>{
      const state=i===number?'active':previouslyDone.has(i)||Number.isInteger(scores[i])?'past':'';
      const record=Number.isInteger(scores[i])&&recordForScore(key,i,scores[i]);
      const mark=record?button(String(i+1),()=>openRecordedQuestion(record,'play'),'question-review '+state):make('span',state,String(i+1));
      if(record)mark.setAttribute('aria-label',coachText('reviewQuestion')+' · '+String(i+1));
      stepnav.append(mark);
    });
    side.append(stepnav);
    requestAnimationFrame(()=>{
      const current=stepnav.querySelector('.active');
      if(current && stepnav.isConnected)stepnav.scrollLeft=current.offsetLeft-stepnav.offsetLeft-(stepnav.clientWidth-current.offsetWidth)/2;
    });
  }
  const startingColor=item.fen.split(' ')[1];
  const promptSide=make('p','task-side '+(startingColor==='w'?'white-side':'black-side'),turnText(startingColor));
  promptSide.id='task-side';
  const showTurn=themeFor(key)!=='setup'&&!styledPuzzle()&&(mode==='play'||!item.setup);
  if(showTurn)side.append(promptSide);
  const hasPrompt=mode==='play'||item.targets||item.illegal||item.answer||item.setup||item.count!==undefined;
  if(hasPrompt&&!styledPuzzle()){
    const prompt=make('p','task',item.drill ? (themeFor(key)==='kingPawn' ? promotionGoal[language] : t('drillGoal')) : questionText(item));
    prompt.id='task-prompt';
    side.append(prompt);
  }
  holder.setAttribute('aria-describedby',[showTurn?'task-side':'',hasPrompt&&!styledPuzzle()?'task-prompt':''].filter(Boolean).join(' '));
  if(mode==='play'&&item.goal==='state'){
    const options=make('div','answer-options');
    for(const state of ['draw','win','play'])options.append(button(t('state'+state[0].toUpperCase()+state.slice(1)),()=>answer(state),'button'));
    side.append(options);
  }
  if(mode==='play'&&item.count!==undefined){
    const options=make('div','answer-options');
    for(let i=0;i<=5;i++)options.append(button(String(i),()=>answer(i),'button'));
    side.append(options);
  }
  if(mode==='play'&&item.strategy)StrategyCourse.showCandidate(side,item);
  const feedback=make(styledPuzzle()?'div':'p','feedback');
  if(mode==='rules'){
    const line=make('div','puzzle__moves example-moves');
    line.id='example-moves';
    line.hidden=true;
    side.append(line);
  }
  if(styledPuzzle()){
    const line=make('div','puzzle__moves');
    line.id='puzzle-moves';
    side.append(line);
  }
  feedback.id='feedback';feedback.setAttribute('role','status');
  side.append(feedback);
  const controls=make('div','course-controls');
  if(mode==='rules'){
    controls.classList.add('example-actions');
    if(!item.setup&&!item.answer&&!item.illegal&&item.count===undefined&&(item.line?.length>1||item.targets)){
      const nav=make('div','basic-steps');
      for(const delta of [-1,1]){
        const b=button(delta<0?'‹ '+basicLabel('previous'):basicLabel('forward')+' ›',()=>replay($('example-moves').childElementCount+delta),'button button-empty');
        b.disabled=delta<0;
        nav.append(b)
      }
      side.append(nav)
    }
    controls.append(button(t('play'),()=>replay(),'button button-empty'),button(saved.attempts[key]?t('resume'):t('start'),()=>{if(!resume(key))start()}));
    side.append(controls);
  } else {
    controls.id='practice-controls';
    if(!item.strategy)controls.append(button(t('reset'),reset,'button button-empty'));
    const hintButton=button(t('hint'),hint,'button button-empty');
    hintButton.id='hint';
    // The temporary wrong-move animation is over when a puzzle is restored.
    hintButton.disabled=!!wrongMove&&!styledPuzzle();
    if(styledPuzzle()&&!solved){
      const help=make('div','view_solution');
      help.id='puzzle-help';
      const delay=helpAvailableAt-performance.now();
      help.hidden=!wrongMove&&delay>0;
      if(help.hidden)setTimeout(()=>{if(help.isConnected)help.hidden=false;},delay);
      hintButton.setAttribute('aria-pressed','false');
      const reveal=button(t('showSolution'),showPuzzleSolution,'button button-empty');
      reveal.id='show-solution';
      help.append(reveal);
      PuzzleStudy.mount(boardSide,holder,side,hintButton);
      const hintNote=make('p','course-coaching');
      hintNote.id='coaching-hint';hintNote.hidden=true;
      hintNote.setAttribute('role','status');
      side.classList.add('puzzle__tools');
      side.querySelector('#puzzle-moves').before(hintNote);
      side.append(help);
      controls.classList.add('puzzle__more');
    }else if(!styledPuzzle())controls.append(hintButton);
    if(!item.strategy)controls.append(button(t('review'),()=>requestRestart(key),'button button-empty restart-topic'));
    const analyze=button(t('analyze'),()=>openAnalysis(),'button button-empty');
    analyze.id='analyze';analyze.hidden=!wrongMove;
    const retry=button(t('retryMove'),retryMove);
    retry.id='retry-move';retry.hidden=!wrongMove;
    controls.append(retry);
    controls.append(analyze);
    if(item.line&&!solved){
      if(!styledPuzzle())controls.append(button(t('showSolution'),()=>openAnalysis(true),'button button-empty'));
      const skip=button(t('skipQuestion'),()=>{if(!busy){finish(false,0);next();}},'button button-empty');
      skip.id='skip-question';
      controls.append(skip);
    }
    if(solved)appendCompletionControls(controls);
    if(item.strategy){
      controls.classList.add('plan-controls','study-result-tools','eg-finish-actions');
      boardSide.append(controls);
      const source=side.querySelector('.plan-source'),prompt=side.querySelector('.task');
      if(source&&prompt)side.insertBefore(source,promptSide);
      side.querySelector('h2').classList.add('plan-number')
    }else side.append(controls);
  }
  layout.append(boardSide,side);
  app.append(heading,layout);
  Courses.attachQueue(heading,layout);
  ground=LocalChessground.Chessground(holder,{
    fen:board.fen(),viewOnly:mode==='rules',orientation:startingColor==='b'?'black':'white',coordinates:saved.coordinates!=='hide',coordinatesOnSquares:false,animation:{enabled:true,duration:185},
    draggable:{enabled:mode==='play',showGhost:true,autoDistance:false,distance:3},selectable:{enabled:mode==='play'},
    premovable:{enabled:false},drawable:{enabled:false},autoCastle:false,
    movable:{free:true,events:{after:chessgroundMove}},
    events:{select:s=>{if(item.answer&&item.goal!=='state')answer(s);}},
  });
  paint(styledPuzzle()&&puzzlePly>0?puzzlePath[puzzlePly-1]:undefined);
  if(item.strategy&&mode==='rules'){
    side.querySelector('.basic-steps')?.remove();controls.firstElementChild.remove();
    $('task-side').hidden=true;GameStudy.mount(side,item,true);ModelLesson.entry(controls,item);side.append(controls);return
  }
  if(solved&&item.strategy){status(StrategyCourse.explain(item));StrategyCourse.solution(item)}
  else if(solved)status(t('right'));
  else if(styledPuzzle())puzzleFeedback(wrongMove?'fail':puzzlePly?'good':'play');
  else if(mode==='play'&&wrongMove){wrongPreview=true;paintWrong();const note=StrategyCourse.neutral(item,wrongMove);status(note||t('puzzleRetry'),!note);}
}
function paint(last,wrong,extra=[],position=board){
  const color=position.turn()==='w'?'white':'black';
  const interactive=mode==='play'&&!solved&&!busy&&!wrongPreview&&item.count===undefined;
  const canMove=interactive&&!item.answer;
  ground.set({fen:position.fen(),turnColor:color,check:!item.setup&&position.isCheck()?color:false,lastMove:last?[last.slice(0,2),last.slice(2,4)]:[],
    draggable:{enabled:canMove},movable:{free:false,color:canMove?color:undefined,dests:canMove?legalDestinations(position,item.targets?collector:null):new Map()}});
  ground.selectSquare(null);
  const shapes=[];
  if(!solved&&item.targets)shapes.push(...routeMarks(collector,remaining));
  else if(!solved&&collector)shapes.push({orig:collector,brush:'paleGreen'});
  for(const sq of extra)shapes.push({orig:sq,brush:'green'});
  if(item.mark)shapes.push({orig:item.mark,brush:'blue'});
  if(wrong)shapes.push({orig:wrong.slice(0,2),dest:wrong.slice(2,4),brush:'red'});
  ground.setAutoShapes(shapes);
}
function legalDestinations(position,only){
  const destinations=new Map();
  for(const move of position.moves({verbose:true})){
    if(only&&(move.from!==only||move.captured))continue;
    if(!destinations.has(move.from))destinations.set(move.from,[]);
    destinations.get(move.from).push(move.to);
  }
  return destinations;
}
function appendCompletionControls(controls){
  const review=button(coachText('reviewQuestion'),()=>openRecordedQuestion(recordForScore(key,number,scores[number]),'play'),'button button-empty');
  const advance=button(t(nextUnfinished()===-1?'result':'next'),next);
  review.id='review-question';
  controls.classList.add('completed-actions');
  controls.append(review,advance);
  return advance;
}
function finish(optimal=true,mark=optimal&&!assisted?10:6,last,feedback){
  solved=true;
  wrongMove=null;
  if(mode==='play'){
    scores[number]=mark;
    recordQuestion(mark);
    saveAttempt();
    if(mark>0&&styledPuzzle()){
      solutionPly=puzzlePath.length;
      mode='solution';
      render();
      advanceAfterAnswer(1800);
      return;
    }
    $('retry-move').hidden=true;
    $('analyze').hidden=true;
    $('skip-question')?.remove();
    appendCompletionControls($('practice-controls')).focus({preventScroll:true});
    if(mark>0)advanceAfterAnswer(item.strategy?8500:feedback?2200:1800);
  }
  paint(last);
  if(styledPuzzle())puzzleFeedback('win');
  else status(feedback??t('right'));
}
function advanceAfterAnswer(delay=850){
  if(!saved.autoAdvance)return;
  const token=playback;
  setTimeout(()=>{
    if(token===playback&&saved.autoAdvance&&(mode==='play'||mode==='solution')&&solved&&!document.querySelector('dialog[open]'))next();
  },delay);
}
function answer(value){
  if(mode!=='play'||solved)return;
  if(value===(item.count??item.answer)){finish();return;}
  if(mode==='play'){assisted=true;recordQuestion(undefined,{fen:board.fen(),answer:value});saveAttempt();}
  paint();status(t('incorrect'),true);
}
function showPuzzleHint(){
  const target=puzzlePath[puzzlePly]?.slice(0,2);
  if(!target)return;
  hintVisible=true;
  $('hint').textContent=PuzzleStudy.unknown();
  $('hint').setAttribute('aria-pressed',String(hintVisible));
  $('hint').classList.toggle('button-empty',!hintVisible);
  // Leave the previous move in view. The learner still chooses the piece.
  ground.selectSquare(null);
  ground.setAutoShapes([{orig:target,brush:'blue'}]);
  // Clear the old selection in the same frame as the hint text.
  ground.state.dom.redrawNow();
  const hintNote=$('coaching-hint');
  $('feedback').hidden=true;
  hintNote.hidden=false;
  hintNote.textContent=coachingNote(key,false)??coachText('forcing');
  hintNote.parentElement.scrollTop=0;
}
function hint(){
  if(solved||busy||wrongPreview)return;
  assisted=true;
  if(styledPuzzle()){
    if(hintVisible)return PuzzleStudy.explain();
    showPuzzleHint();
    saveAttempt();
    return;
  }
  saveAttempt();
  if(item.strategy){if(StrategyCourse.clue(item))return;status(t('moveHint'));paint(undefined,undefined,[item.moves[0].slice(0,2)]);return}
  if(item.targets){
    const step=shortestRoute(item,collector,[...remaining])[0];
    status(step?step.slice(0,2)+' → '+step.slice(2):t('routeHint'));
    paint(undefined,undefined,step?[step.slice(2)]:[]);
  }
  else if(isDevelopment(item.goal)){
    const {best,options}=developmentOptions(board,item.goal);
    status(t('developmentHint'));
    paint(undefined,undefined,[...new Set(options.filter(entry=>entry.score===best).map(entry=>entry.move.from))]);
  }
  else if(item.answer){status(t(item.goal==='state'?'stateHint':'squareHint'));paint(undefined,undefined,item.goal==='state'?[]:[item.answer]);}
  else if(item.count!==undefined){status(t('countHint'));paint();}
  else if(item.drill)showEngineHint();
  else {status(t('moveHint'));const moves=item.line?puzzlePath.slice(puzzlePly,puzzlePly+1):first.includes(themeFor(key))?lessonMoves(item,board):item.moves;
    paint(undefined,undefined,[...new Set(moves.map(m=>m.slice(0,2)))]);}
}
function promote(from,to,candidates){
  const dialog=$('promotion');dialog.replaceChildren(make('h2','',t('promotion')));
  const options=make('div','promotion-row');
  candidates.forEach(choice=>{
    const b=button('',()=>{dialog.close();move(from,to,choice.promotion);});
    b.setAttribute('aria-label',t(choice.promotion));
    const color=board.turn()==='w'?'white':'black';
    const picture=make('span','piece '+roles[choice.promotion]+' '+color);
    picture.style.backgroundImage='var(---'+color+'-'+roles[choice.promotion]+')';
    b.append(picture,make('span','',t(choice.promotion)));options.append(b);
  });
  dialog.oncancel=()=>paint();
  dialog.append(options,button(t('cancel'),()=>{dialog.close();paint();},'button button-empty'));
  dialog.showModal();
}
function move(from,to,promotion){
  if(mode!=='play'||solved||busy||wrongPreview||item.answer||item.count!==undefined)return;
  playback++;
  if(hintVisible){
    hintVisible=false;
    $('hint').textContent=t('hint');
    $('hint').setAttribute('aria-pressed','false');
    $('hint').classList.add('button-empty');
    $('coaching-hint').hidden=true;
    $('feedback').hidden=false;
  }
  promotion=typeof promotion==='string'&&/^[qrbn]$/.test(promotion)?promotion:undefined;
  const uci=lichessPuzzle.uciFor({from,to,promotion});
  if(item.illegal&&item.illegal.slice(0,4)===uci.slice(0,4)){
    assisted=true;recordQuestion(undefined,{fen:board.fen(),uci});saveAttempt();
    paint(undefined,item.illegal);status(caseText(item,'why'),true);return;
  }
  const choices=board.moves({square:from,verbose:true}).filter(m=>m.to===to);
  if(!choices.length){assisted=true;recordQuestion(undefined,{fen:board.fen(),uci});saveAttempt();paint(undefined,uci);status(t('illegal'),true);return;}
  if(!promotion&&choices.some(m=>m.promotion)){
    ground.set({draggable:{enabled:false},movable:{color:undefined}});
    promote(from,to,choices);return;
  }
  if(item.strategy){StrategyCourse.attempt(uci);return}
  if(item.line){playPuzzleMove(uci);return;}
  if(isDevelopment(item.goal)){
    const {best,options}=developmentOptions(board,item.goal);
    const played=options.find(entry=>entry.move.from===from&&entry.move.to===to);
    if(!played){rejectMove(uci,t('developmentGoal'));return;}
    if(played.capturedBy&&options.some(entry=>!entry.capturedBy)){
      rejectMove(uci,t('developmentHanging',played.capturedBy));return;
    }
    playUci(board,uci);
    takenLine.push(uci);
    if(played.score===best)finish(true,undefined,uci);
    else finish(false,6,uci,t('developmentPartial',options.find(entry=>entry.score===best).move.san));
    return;
  }
  if(item.targets){
    if(from!==collector||choices[0].captured){paint();status(t('routeHint'));return;}
    const piece=board.remove(from);board.put(piece,to);collector=to;steps++;
    takenLine.push(uci);
    remaining.delete(to);
    if(!remaining.size){finish(steps===shortestRoute(item).length,undefined,uci);return;}
    saveAttempt();playMoveSound();paint(uci);status(t('routeCount',remaining.size,steps));return;
  }
  const chosen=choices.find(m=>m.promotion===promotion);
  if(!chosen||!meetsLessonGoal(item,board,chosen)){
    rejectMove(uci,t('retry'));return;
  }
  board.move({from,to,promotion});
  takenLine.push(uci);
  finish(true,undefined,uci);
}
const centerSquares=new Set(['d4','e4','d5','e5']);
const squares=[...'abcdefgh'].flatMap(file=>[...'12345678'].map(rank=>file+rank));
const isDevelopment=goal=>['developKnight','developBishop','developMixed'].includes(goal);

function developmentOptions(position,goal){
  const color=position.turn();
  const back=color==='w'?'1':'8';
  const pieces=goal==='developKnight'?'n':goal==='developBishop'?'b':'nb';
  const options=[];
  for(const move of position.moves({verbose:true})){
    if(!pieces.includes(move.piece)||move.from[1]!==back||move.to[1]===back)continue;
    position.move(move);
    const capturedBy=position.moves({verbose:true}).find(reply=>reply.to===move.to&&reply.captured)?.san;
    let score=centerSquares.has(move.to)?5:0;
    for(const square of squares){
      if(!position.attackers(square,color).includes(move.to))continue;
      if(centerSquares.has(square))score+=5;
      if(position.get(square)?.color!==color)score++;
    }
    position.undo();
    options.push({move,capturedBy,score:score-(capturedBy?100:0)});
  }
  return {options,best:Math.max(...options.map(entry=>entry.score))};
}

function paintWrong(){
  const preview=new Chess(board.fen());
  try {playUci(preview,wrongMove);} catch { /* Older checkpoints can store failed attempts without a legal move. */ }
  paint(wrongMove,StrategyCourse.neutral(item,wrongMove)?undefined:wrongMove,[],preview);
}

function retryMove(){
  if(!wrongMove)return;
  if(item.strategy)for(const el of app.querySelectorAll('[data-choice]'))el.disabled=false;
  wrongMove=null;
  wrongPreview=false;
  saveAttempt();
  $('retry-move').hidden=true;
  $('analyze').hidden=true;
  $('hint').disabled=false;
  paint();
  if(styledPuzzle())puzzleFeedback(puzzlePly?'good':'play');
  else status('');
}

function rejectMove(uci,message,penalty=true) {
  if(penalty){assisted=true;recordQuestion(undefined,{fen:board.fen(),uci});}
  wrongMove=uci;
  wrongPreview=true;
  saveAttempt();
  paintWrong();
  $('analyze').hidden=false;
  $('retry-move').hidden=false;
  $('hint').disabled=true;
  if(styledPuzzle()){
    puzzleFeedback('fail');
    $('puzzle-help').hidden=false;
    const token=playback;
    setTimeout(()=>{
      if(token!==playback||mode!=='play'||wrongMove!==uci)return;
      wrongPreview=false;
      $('hint').disabled=false;
      $('retry-move').hidden=true;
      paint();
    },300);
  }else status(message,penalty);
}

function restoreUci(uci){return String(uci).replace(/\[object Object\]$/,'');}
function styledPuzzle(){return mode==='play'&&item?.line&&!item.drill;}
function puzzleFeedback(state){
  const feedback=$('feedback');
  const strings={
    play:[turnText(board.turn()),item.goal==='patternMate'?questionText(item):t(board.turn()==='w'?'findWhite':'findBlack')],
    good:[t('bestMove'),t('keepGoing')],
    fail:[t('notTheMove'),t('tryAnother')],
    win:[t('right'),''],
  };
  if(feedback)lichessPuzzle.feedback(feedback,state,...strings[state],board.turn());
  const moves=$('puzzle-moves');
  if(!moves)return;
  const position=new Chess(item.fen);
  const path=puzzlePath.slice(0,puzzlePly+(solved?1:0));
  if(state==='fail'&&wrongMove)path.push(wrongMove);
  const labels=[];
  for(const [index,uci] of path.entries()){
    const label=make('span',state==='fail'&&index===path.length-1?'fail':'');
    try{labels.push(renderNotation(label,playUci(position,uci),index));}
    catch{break;}
  }
  moves.replaceChildren(...labels);
  moves.hidden=!labels.length;
}
function renderNotation(element,move,index){
  element.classList.add('chess-notation');
  if(move.color==='w'||index===0){
    const number=move.before.split(' ')[5];
    element.append(make('span','move-number',number+(move.color==='w'?'.':'...')));
  }
  element.append(make('span','move-san',move.san));
  return element;
}

async function showEngineHint() {
  const token=++playback;
  busy=true;
  paint();
  status(t('engineWorking'));
  const evaluation=await engineSearch(board.fen());
  if(token!==playback||mode!=='play')return;
  busy=false;
  paint(undefined,undefined,evaluation.best?[evaluation.best.moves[0].slice(0,2)]:[]);
  status(t(evaluation.best?'moveHint':'engineUnavailable'),!evaluation.best);
}

function checkPuzzleLine(line,at,move,uci,draw){
  if(move.san.endsWith('#')||(themeFor(key)==='drawTactics'&&draw))return {state:'win'};
  if(mateLimits[themeFor(key)]&&draw)return {state:'fail'};
  const prefix=line.slice(0,at);
  const onBook=prefix.every((m,i)=>m===item.line[i]);
  const alternate=onBook?offlineReplies.get(item)?.[at]?.[uci]:undefined;
  return lichessPuzzle.test(line,prefix,move,alternate);
}

async function playPuzzleMove(uci) {
  const token=++playback;
  const playedMove=playUci(board,uci);
  const checkmate=board.isCheckmate(), draw=board.isDraw();
  const previewFen=board.fen({forceEnpassantSquare:true});
  board.undo();
  const played=new Chess(previewFen);
  const theme=themeFor(key);
  const promoted = item.drill && theme === 'kingPawn' && playedMove.promotion === 'q';
  if(checkmate || promoted){
    playUci(board,uci);
    takenLine.push(uci);
    if(!item.drill)puzzlePath=puzzlePath.slice(0,puzzlePly).concat(uci);
    finish(true,undefined,uci);
    return;
  }
  if(theme==='drawTactics'&&draw){
    playUci(board,uci);
    takenLine.push(uci);
    puzzlePath=puzzlePath.slice(0,puzzlePly).concat(uci);
    finish(true,undefined,uci);
    return;
  }
  let reply;
  if(item.drill){
    if(draw){
      rejectMove(uci,t('drillRetry'));
      return;
    }
    busy=true;
    paint(uci,undefined,[],played);
    status(t('engineWorking'));
    const {best}=await engineSearch(played.fen());
    if(token!==playback||mode!=='play')return;
    busy=false;
    if(!best){
      paint();
      status(t('engineUnavailable'),true);
      return;
    }
    const stillWins=best.kind==='mate'?best.score<0:best.score<=-150;
    if(!stillWins){
      rejectMove(uci,t('drillLost'));
      return;
    }
    reply=best.moves[0];
  }else{
    const result=checkPuzzleLine(puzzlePath,puzzlePly,playedMove,uci,draw);
    if(result.state==='fail'){
      rejectMove(uci,t('puzzleRetry'));
      return;
    }
    if(result.solution)puzzlePath=result.solution;
    reply=result.reply;
  }
  playUci(board,uci);
  wrongMove=null;
  wrongPreview=false;
  $('analyze').hidden=true;
  if(!reply){
    takenLine.push(uci);
    finish(true,undefined,uci);
    return;
  }
  // Save the next playable position atomically before leaving any asynchronous work.
  playUci(board,reply);
  puzzlePly+=2;
  if(theme==='drawTactics'&&board.isDraw()){
    takenLine.push(uci,reply);
    puzzlePath=puzzlePath.slice(0,puzzlePly);
    finish(true,undefined,reply);
    return;
  }
  if(board.isGameOver()){
    board.undo();
    board.undo();
    puzzlePly-=2;
    rejectMove(uci,t('drillRetry'));
    return;
  }
  takenLine.push(uci,reply);
  saveAttempt();
  playMoveSound();
  busy=true;
  const replying=played.turn()==='w'?'white':'black';
  ground.set({fen:played.fen(),turnColor:replying,lastMove:[uci.slice(0,2),uci.slice(2,4)],
    check:played.isCheck()?replying:false,draggable:{enabled:false},movable:{color:undefined,free:false}});
  setTimeout(()=>{
    if(token!==playback||mode!=='play')return;
    busy=false;
    playMoveSound();
    paint(reply);
  },230);
  if(styledPuzzle())puzzleFeedback('good');
  else status(t('correctMove'));
}

function getPosition(fen,moves) {
  const position=new Chess(fen);
  for(const move of moves)playUci(position,move);
  return position;
}

// Lichess Puzzle enters review at the next solution move, then uses its move tree for navigation.
function showPuzzleSolution(){
  if(!styledPuzzle()||solved||busy)return;
  solutionPly=Math.min(puzzlePly+1,puzzlePath.length);
  Mistakes.lesson(item,key,number,{fen:board.fen(),ply:puzzlePly},puzzlePath);
  assisted=true;
  solved=true;
  scores[number]=0;
  recordQuestion(0);
  wrongMove=null;
  saveAttempt();
  mode='solution';
  render();
}

function renderPuzzleSolution(heading,layout,boardSide,holder){
  const panel=make('section','course-panel puzzle__tools');
  panel.append(make('h2','',t('question',number+1,questions[key].length)));
  layout.append(boardSide,panel);
  app.append(heading,layout);
  Courses.attachQueue(heading,layout);
  const record={...recordForScore(key,number,scores[number],item),solution:puzzlePath};
  mountPuzzleReview(layout,holder,panel,record,solutionPly,next);
  PuzzleRepeat.controls(boardSide,panel);
  appendCoaching(panel,true);
}

function openAnalysisBoard(reset=false){
  if(reset||!standaloneAnalysis){
    standaloneAnalysis={standalone:true,fen:new Chess().fen(),lines:[],selected:0,ply:0,
      orientation:standaloneAnalysis?.orientation??'w'};
  }
  analysis=standaloneAnalysis;
  mode='analysis';
  render();
}

function openAnalysis(showSolution=false) {
  if((!wrongMove&&!showSolution)||busy)return;
  if(showSolution&&!solved){assisted=true;saveAttempt();}
  const authored=item.line&&!item.drill?puzzlePath.slice(puzzlePly):item.targets?[]:item.moves.slice(0,1);
  const lines=[];
  if(wrongMove)lines.push({label:'playedLine',moves:[wrongMove]});
  if(authored.length)lines.push({label:'sourceLine',moves:authored});
  const selected=showSolution&&authored.length?lines.length-1:0;
  analysis={fen:board.fen(), wrong:wrongMove,lines,selected,ply:wrongMove&&!showSolution?1:0,loading:false};
  mode='analysis';render();
}

function renderAnalysis() {
  const {fen,lines,loading,error,standalone}=analysis;
  let line,current;
  const san=[],positions=[];
  function prepareLine(){
    line=lines[analysis.selected];
    san.length=positions.length=0;
    const preview=new Chess(fen);
    positions.push(preview.fen());
    for(const uci of line?.moves??[]){
      try{
        san.push(playUci(preview,uci));
        positions.push(preview.fen());
      }catch{break;}
  }
  analysis.ply=Math.max(0,Math.min(analysis.ply,san.length));
  current=new Chess(positions[analysis.ply]);
  }
  prepareLine();
  let calculation=0;
  app.className='course-screen engine-studio';
  const heading=make('div','course-heading');
  heading.append(make('h1','',standalone?coachText('analysisBoard'):t('analyze')));
  if(!standalone||analysis.returnMode)heading.append(button(t('returnPuzzle'),()=>{
      returningReviewPath=analysis.reviewPath;
      mode=analysis.returnMode??'play';
      render();
    },'button button-empty'));
  const layout=make('div','course-grid');
  const holder=make('div','course-board-holder');
  const panel=make('section','course-panel');
  if(!standalone)panel.append(make('h2','',analysis.returnMode==='record'?reviewTopic(reviewEntry):name(key)));
  if(loading)panel.append(make('p','',t('engineWorking')));
  if(error)panel.append(make('p','',t('engineUnavailable')));
  const options=make('div','example-picker');
  function drawOptions(){
    options.replaceChildren();
    lines.forEach((entry,index)=>{
      const score=entry.kind==='mate'
        ? (entry.score<0?'−':'')+t('lineMate',Math.abs(entry.score))
        : entry.kind==='cp'?(entry.score>0?'+':'')+(entry.score/100).toFixed(2):'';
      const select=button([entry.caption||t(entry.label),score].filter(Boolean).join(' · '),()=>{
        analysis.selected=index;
        analysis.ply=0;
        changeLine();
      },'button button-empty');
      select.setAttribute('aria-pressed',String(index===analysis.selected));
      options.append(select);
    });
    options.hidden=!lines.length;
  }
  drawOptions();panel.append(options);
  const controls=make('div','course-controls');
  const sideLabel=make('p','task-side');
  panel.append(sideLabel);
  controls.classList.add('analysis-controls');
  const previous=button(t('previousMove'),()=>navigate(analysis.ply-1),'button button-empty');
  const advance=button(t('nextMove'),()=>navigate(analysis.ply+1));
  for(const [el,icon] of [[previous,'‹'],[advance,'›']]){el.title=el.textContent;el.setAttribute('aria-label',el.title);el.textContent=icon}
  const jump=(glyph,n)=>button(glyph,()=>navigate(n),'button button-empty');
  controls.append(jump('⏮',0),previous,advance,button('⏭',()=>navigate(san.length),'button button-empty'));
  if(standalone)controls.append(
    button(coachText('flipBoard'),()=>{
      analysis.orientation=analysis.orientation==='w'?'b':'w';
      render();
    },'button button-empty'),
    button(t('reset'),()=>{if(['endgames','match-review','lichess-training','mistakes'].includes(analysis.returnMode)){analysis.lines=[];analysis.ply=analysis.selected=0;render()}else openAnalysisBoard(true)},'button button-empty'));
  panel.append(controls);
  const moves=make('div','analysis-moves');
  function drawMoves(){
    moves.replaceChildren();
    san.forEach((notation,index)=>{
      const step=renderNotation(button('',()=>navigate(index+1),'button button-empty'),notation,index);
      moves.append(step);
    });
  }
  function changeLine(){
    prepareLine();drawOptions();drawMoves();navigate(analysis.ply)
  }
  drawMoves();panel.append(moves);
  if(!standalone)appendCoaching(panel,true,analysis.returnMode==='record'?reviewEntry.id:key);

  const note127=make('p','pgn-note');moves.after(note127);
  const engineBox=make('section','analysis-engine');
  const top=make('div','engine-header'),score=make('strong','engine-value'),pv=make('div','engine-pv');
  const toggle=button(['引擎分析','引擎分析','Engine analysis','Analýza enginem','Moottorianalyysi','Анализ движком','Analiza silnikiem','Engine-Analyse','エンジン解析'][language],()=>{
    analysis.engineOn=!analysis.engineOn;
    refreshEngine();
  },'engine-switch');
  toggle.setAttribute('role','switch');
  const bar=make('div','eval-strip');
  panel.append(controls);
  top.append(toggle,score,make('small','','Stockfish'));engineBox.append(top,pv);panel.prepend(engineBox);
  app.classList.add('lab127');
  panel.classList.add('analyse127');
  const pref=JSON.parse(localStorage.getItem('cb-analysis127')||'{}');
  const L=Studio.L;
  const gear=button('⚙',()=>openTab(settings),'plain127');
  gear.title=$('appearance').textContent;
  const imp=button('FEN / PGN',()=>{fenField.value=current.fen();openTab(importer)},'plain127');
  const settings=make('section','settings127'),importer=make('section','settings127');
  const reader=make('div','main127');
  reader.append(...panel.children);reader.prepend(engineBox);
  controls.append(imp,gear);
  panel.append(reader,settings,importer,controls);
  function openTab(which){for(const node of [settings,importer,reader])node.hidden=node!==which;gear.setAttribute('aria-pressed',String(which===settings));imp.setAttribute('aria-pressed',String(which===importer))}
  openTab(reader);
  const close=()=>button('×',()=>openTab(reader),'plain127');
  settings.append(close(),make('h3','',gear.title));
  function field(key,title,values,initial){
    const row=make('label'),el=make(values?'select':'input');row.append(title,el);
    if(values){for(const [v,label] of values)el.add(new Option(label,v));el.value=String(pref[key]??initial)}
    else{el.type='checkbox';el.checked=pref[key]??initial}
    el.onchange=()=>{pref[key]=values?el.value:el.checked;localStorage.setItem('cb-analysis127',JSON.stringify(pref));syncPrefs();refreshEngine()};
    settings.append(row)
  }
  field('engine',L('引擎','引擎','Engine'),[['18','Stockfish 18 Lite'],['17','Stockfish 17.1 Lite']],'18');
  field('pv',L('候选着','候選著','Lines'),[1,2,3,4,5].map(x=>[x,x]),3);
  field('nodes',L('搜索节点','搜尋節點','Search nodes'),[15000,75000,250000,750000].map(x=>[x,x.toLocaleString()]),75000);
  field('gauge',L('显示评估条','顯示評估條','Evaluation gauge'),null,true);
  field('arrow',L('最佳着法箭头','最佳著法箭頭','Best move arrow'),null,true);
  field('inline',L('紧凑棋谱','緊湊棋譜','Inline notation'),null,false);
  function syncPrefs(){
    top.querySelector('small').textContent='Stockfish '+(pref.engine==='17'?'17.1':'18')+' Lite';
    moves.classList.toggle('paired127',!pref.inline)
  }
  syncPrefs();
  const fenField=make('input'),pgnField=make('textarea'),file=make('input'),msg=make('p'),games=make('div');
  file.type='file';file.accept='.pgn,.txt';pgnField.placeholder='1. e4 e5 2. Nf3 …';fenField.setAttribute('aria-label','FEN');pgnField.setAttribute('aria-label','PGN');
  const load=(b,lines=[])=>{
    if(!b.get||!['w','b'].every(c=>b.board().flat().filter(p=>p?.color===c&&p.type==='k').length===1))throw Error('FEN');
    const next={standalone:true,fen:b.fen(),lines,orientation:analysis.orientation||'w',engineOn:analysis.engineOn,ply:0,selected:0,returnMode:analysis.returnMode||(!standalone?'play':undefined)};
    analysis=next;if(!next.returnMode)standaloneAnalysis=next;render()
  };
  const importProblem=e=>msg.textContent=L('无法导入','無法匯入','Import failed')+' · '+e.message;
  const pgn=()=>{
    games.replaceChildren();msg.textContent='';
    try{
      const data=OpeningCore(Chess).parse(pgnField.value,false,false,{positions:true});
      for(const [i,g] of data.entries()){
        const use=()=>{try{
          const start=new Chess(g.tags.FEN||undefined),lines=[g.main,...g.lines].filter((v,i,a)=>v.length&&a.findIndex(z=>z.join(' ')===v.join(' '))===i).map((v,n)=>{
            const b=new Chess(start.fen());return {caption:n?'↳ '+n:'PGN',notes:n?(g.variations.find(r=>r.line.join(' ')===v.join(' '))?.notes||{}):g.comments,moves:v.map(s=>{const m=b.move(s);return m.from+m.to+(m.promotion||'')})}
          });if(!lines.length)throw Error('PGN');load(start,lines)
        }catch(e){importProblem(e)}};
        if(data.length===1)return use();
        games.append(button((i+1)+'. '+(g.tags.White||'?')+' – '+(g.tags.Black||'?'),use,'db-game'))
      }
    }catch(e){importProblem(e)}
  };
  file.onchange=async()=>{if(file.files.length){try{pgnField.value=await file.files[0].text();pgn()}catch(e){importProblem(e)}}};
  importer.append(close(),make('h3','','FEN'),fenField,button(L('载入局面','載入局面','Load position'),()=>{try{load(new Chess(fenField.value.trim()))}catch(e){importProblem(e)}}),make('h3','','PGN'),pgnField,file,button(L('导入棋谱','匯入棋譜','Import PGN'),pgn),msg,games);
  async function refreshEngine(){
    ground?.setAutoShapes([]);
    const ticket=++calculation,request=analysis;
    toggle.setAttribute('aria-checked',String(!!request.engineOn));
    pv.replaceChildren();score.textContent='';bar.hidden=true;
    if(!request.engineOn||current.isGameOver())return;
    const pos=current.fen(),prefix=line?.moves.slice(0,request.ply)??[];
    score.textContent='…';
    await new Promise(resolve=>setTimeout(resolve,200));
    const valid=()=>mode==='analysis'&&request===analysis&&toggle.isConnected&&ticket===calculation&&request.engineOn;
    if(!valid())return;
    const result=await analysisCandidates(pos,valid,pref);
    if(!valid())return;
    const best=result.best;
    if(!best){score.textContent=t('engineUnavailable');return}
    const value=best.score*(current.turn()==='w'?1:-1);
    score.textContent=best.kind==='mate'?(value<0?'−':'')+'#'+Math.abs(value):(value>0?'+':'')+(value/100).toFixed(2);
    bar.hidden=pref.gauge===false;
    if(pref.arrow!==false&&best.moves[0])ground.setAutoShapes([{orig:best.moves[0].slice(0,2),dest:best.moves[0].slice(2,4),brush:'green'}]);
    const percent=50+48*Math.tanh((best.kind==='mate'?Math.sign(value)*2000:value)/450);
    bar.style.background='linear-gradient(to '+(analysis.orientation==='b'?'bottom':'top')+',#fafafa '+percent+'%,#444 '+percent+'%)';
    for(const candidate of result.lines||[best]){
    const row=make('div','candidate-line'),n=candidate.score*(current.turn()==='w'?1:-1);
    row.append(make('strong','',candidate.kind==='mate'?(n<0?'−':'')+'#'+Math.abs(n):(n>0?'+':'')+(n/100).toFixed(2)));
    pv.append(row);
    const probe=new Chess(pos);
    for(const [i,uci] of candidate.moves.slice(0,12).entries()){
      let m;try{m=playUci(probe,uci)}catch{break}
      if(!m)break;
      row.append(button(m.san,()=>{
        const path=prefix.concat(candidate.moves),target=prefix.length+i+1;
        const existing=request.lines.findIndex(x=>x.moves.length===path.length&&x.moves.every((m,j)=>m===path[j]));
        if(existing>=0&&existing===request.selected){navigate(target);return}
        if(existing<0)request.lines.push({label:'bestLine',moves:path});
        request.selected=existing<0?request.lines.length-1:existing;
        request.ply=target;changeLine()
      },'button button-empty'))
    }
    }
  }
  layout.append(holder,panel);
  app.append(heading,layout);
  function explore(from,to){
    const available=current.moves({square:from,verbose:true}).filter(move=>move.to===to);
    const applyMove=promotion=>{
      if($('promotion').open)$('promotion').close();
      const prefix=line?.moves.slice(0,analysis.ply)??[];
      const played=from+to+(promotion??'');
      if(line?.label==='exploreLine'&&analysis.ply===line.moves.length){
        line.moves.push(played);
      }else{
        analysis.lines.push({label:'exploreLine',moves:prefix.concat(played)});
        analysis.selected=analysis.lines.length-1;
      }
      analysis.ply=prefix.length+1;
      changeLine();
    };
    if(available.length>1){
      const dialog=$('promotion');
      dialog.replaceChildren(make('h2','',t('promotion')),
        ...available.map(move=>button(t(move.promotion),()=>applyMove(move.promotion))),
        button(t('cancel'),()=>render(),'button button-empty'));
      dialog.oncancel=()=>setTimeout(()=>{if(mode==='analysis')render();},0);
      dialog.showModal();
    }else if(available.length)applyMove(available[0].promotion);
  }
  ground=LocalChessground.Chessground(holder,{
    fen:current.fen(),coordinates:saved.coordinates!=='hide',orientation:(analysis.orientation??item.fen.split(' ')[1])==='w'?'white':'black',
    drawable:{enabled:false},
    premovable:{enabled:false},autoCastle:false,
    movable:{free:false,events:{after:explore}},
  });
  holder.append(bar);
  function navigate(step){
    calculation++;
    analysis.ply=step;note127.textContent=line?.notes?.[step]||'';
    current=new Chess(positions[step]);
    const previousMove=san[step-1];
    const color=current.turn()==='w'?'white':'black';
    ground.set({fen:current.fen(),turnColor:color,check:current.isCheck()?color:false,
      lastMove:previousMove?[previousMove.from,previousMove.to]:[],
      movable:{color,dests:legalDestinations(current)}});
    ground.selectSquare(null);
    sideLabel.className='task-side '+color+'-side';
    sideLabel.textContent=turnText(current.turn());
    sideLabel.hidden=current.isGameOver();
    previous.disabled=step===0;
    advance.disabled=step===san.length;
    refreshEngine();
    for(const [index,entry] of [...moves.children].entries())entry.setAttribute('aria-pressed',String(step===index+1));
  }
  navigate(analysis.ply);
}
function turnText(color){return t(color==='w'?'turnWhite':'turnBlack');}
async function playSetup(){
  const token=playback;
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,window.__offlineSmoke?25:ms));
  const place=(piece,color,squares,message)=>{
    for(const square of squares)board.put({type:piece,color},square);
    paint(undefined,undefined,squares);
    status(message);
  };
  paint();
  await delay(650);
  const side=language===2?t('white').toLowerCase():t('white').replace(/方$/,'');
  const placements=[
    ['r',['a1','h1'],t('setupRooks',side,'a1','h1'),1500],
    ['n',['b1','g1'],t('setupKnights',side,'b1','g1'),1500],
    ['b',['c1','f1'],t('setupBishops',side,'c1','f1'),1500],
    ['q',['d1'],t('setupWhiteQueen'),2400],
    ['k',['e1'],t('setupKing',side,'e1'),1900],
    ['p',[...'abcdefgh'].map(file=>file+'2'),t('setupPawns',side,'2'),1550],
  ];
  for(const [piece,squares,message,wait] of placements){
    if(token!==playback||mode!=='rules')return;
    place(piece,'w',squares,message);
    await delay(wait);
  }
  if(token!==playback||mode!=='rules')return;
  paint(undefined,undefined,['d1','e1']);
  status(t('setupComplete'));
}
async function replay(limit=Infinity){
  if(mode!=='rules')return;
  prepare();
  const line=$('example-moves');
  line.replaceChildren();
  line.hidden=true;
  status('');
  if(item.setup){await playSetup();return;}
  if(item.illegal){paint(undefined,item.illegal);status(caseText(item,'why'),true);return;}
  if(item.count!==undefined){paint();status(t('countAnswer',item.count));return;}
  if(item.goal==='squareLoose'){paint(undefined,undefined,[item.answer]);status(t('looseAnswer',item.answer));return;}
  if(item.goal==='setupMissing'){paint(undefined,undefined,[item.answer]);status(t('setupSquare',item.answer));return;}
  if(item.answer){paint(undefined,undefined,item.goal==='state'?[]:[item.answer]);status(item.goal==='state'?t('state'+item.answer[0].toUpperCase()+item.answer.slice(1)):t(item.goal==='lightCorner'?'lightSquare':'setupSquare',item.answer));return;}
  const token=playback;
  const path=studyPath(item,board);
  const pace=examplePaces[saved.examplePace]??examplePaces.normal;
  paint();
  const nav=app.querySelector('.basic-steps');
  function updateStep(i,played,before){
    if(nav){nav.firstElementChild.disabled=i===0;nav.lastElementChild.disabled=i>=path.length}
    if(item.targets){
      status(remaining.size?basicLabel('target')+' · '+[...remaining].join(' · '):basicLabel('arrived'))
    }else{
      const info=board.isCheckmate()?'mate':board.isStalemate()?'stale':board.isCheck()?'check':null;
      const guidance=info?[basicLabel(info)]:[];
      if(info==='check')guidance.push(basicLabel('replies')+' · '+board.moves().join(' / '));
      if(played&&info!=='mate'&&info!=='stale'){
        const rank=played.to[1];
        if(played.flags.includes('k')||played.flags.includes('q')){
          const short=played.to[0]==='g';
          guidance.push(basicLabel('castle')+' · '+played.from+'–'+played.to+' / '+(short?'h':'a')+rank+'–'+(short?'f':'d')+rank)
        }
        if(played.flags.includes('e'))guidance.push(basicLabel('ep')+' · '+played.to[0]+played.from[1]);
        if(before){
          const uncovered=[];
          for(const piece of board.board().flat()){
            if(!piece||piece.color===played.color)continue;
            for(const sq of board.attackers(piece.square,played.color)){
              if(sq===played.to||!['q','r','b'].includes(board.get(sq)?.type)||!before.get(sq)||before.attackers(piece.square,played.color).includes(sq))continue;
              uncovered.push(sq+' → '+piece.square)
            }
          }
          if(uncovered.length)guidance.push(basicLabel('uncovered')+' · '+uncovered.join(' / '))
        }
        const targets=board.board().flat().filter(p=>p&&p.color!==played.color&&board.attackers(p.square,played.color).includes(played.to));
        if(targets.length>1)guidance.push(basicLabel('threats')+' · '+targets.map(p=>p.square).join(' / '));
        if(played.captured){
          const replies=board.moves({verbose:true}).filter(m=>m.to===played.to&&m.captured);
          if(replies.length)guidance.push(basicLabel('recapture')+' · '+replies.map(m=>m.san).join(' / '))
        }
      }
      if(!guidance.length&&i===path.length&&i&&coachingNote(key,true))guidance.push(coachingNote(key,true));
      if(item.strategy&&i>0&&i<path.length)guidance.splice(0,guidance.length,StrategyCourse.effect(item,i));
      if(item.strategy&&i===path.length)guidance.push(StrategyCourse.explain(item));
      status(guidance.join('\n'));
      if($('task-side'))$('task-side').hidden=info==='mate'||info==='stale'
    }
    if($('task-side')&&!item.targets){
      $('task-side').textContent=turnText(board.turn());
      $('task-side').className='task-side '+(board.turn()==='w'?'white-side':'black-side')
    }
  }
  updateStep(0);
  for(const [i,uci] of path.entries()){
    if(i>=limit)break;
    if(limit===Infinity)await new Promise(resolve=>setTimeout(resolve,window.__offlineSmoke?25:i?pace:Math.min(pace,700)));
    if(token!==playback||mode!=='rules')return;
    const from=uci.slice(0,2),to=uci.slice(2,4);
    const step=make('span');
    let played,before;
    if(item.targets){
      const piece=board.get(from);
      board.remove(from);board.put(piece,to);collector=to;remaining.delete(to);
      step.className='chess-notation';
      step.textContent=from+'–'+to;
    }else{
      if(['discovery','discoveredCheck','doubleCheck','interference','xray'].includes(themeFor(key)))before=new Chess(board.fen());
      played=playUci(board,uci);renderNotation(step,played,i);
    }
    line.lastElementChild?.removeAttribute('aria-current');
    step.setAttribute('aria-current','step');
    line.append(step);
    updateStep(i+1,played,before);
    line.hidden=false;
    paint(uci);
    if(item.strategy&&i===0)StrategyCourse.annotate(item);
  }
}
$('language').onchange=()=>{
  language=Number($('language').value);
  saved.language=language;remember();refreshStudyPreferences();
  if($('appearance-dialog').open)appearance();
};
$('sound').onclick=()=>{saved.moveSound=saved.moveSound!==true;remember();toolbar();};
$('theme').onchange=()=>{saved.background=$('theme').value;remember();toolbar();};
darkDeviceTheme.addEventListener('change',theme);
$('appearance').onclick=appearance;
$('settings-close').onclick=()=>$('appearance-dialog').close();
$('opening').onclick=()=>Studio.go('database');

$('home').onclick=showHub;
$('analysis-board').onclick=()=>openAnalysisBoard();
$('review-library').onclick=()=>openReviewLibrary();
layoutObserver=new ResizeObserver(fitBoard);
layoutObserver.observe($('top'));
layoutObserver.observe(app);
window.addEventListener('resize',fitBoard);
matchMedia('(max-width: 1140px)').addEventListener('change',()=>Studio.nav());
matchMedia('(max-width:750px)').addEventListener('change',toolbar);
window.visualViewport?.addEventListener('resize',fitBoard);
if(window.ChessCloud?.active){
 for(const action of document.querySelectorAll('#top button'))action.disabled=true;
 const pending=make('div','course-loading');
 pending.setAttribute('role','status');
 pending.append(make('progress'),make('span','',[
  '正在载入学习进度…','正在載入學習進度…','Loading your progress…',
  'Načítání pokroku…','Ladataan edistymistä…','Загрузка прогресса…',
  'Wczytywanie postępów…','Lernfortschritt wird geladen…','学習の進捗を読み込んでいます…'
 ][language]));
 app.replaceChildren(pending);
}
courseStorage.initialize(saved).then(()=>{
  if(window.ChessCloud?.active)for(const action of document.querySelectorAll('#top button'))action.disabled=false;
  if(courseLanguages[saved.language])language=saved.language;
  upgradeScores();
  migrateGroups();
  if(window.ChessCloud?.active)reconcileCourseScores();
  Mistakes.seed();
  restoreLanding();
  window.__courseReady=true;
  if(!LichessTraining.restore())GameReview.restore().finally(GameReview.open.boot);else GameReview.open.boot();
});
