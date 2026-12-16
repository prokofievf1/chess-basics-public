const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({});
for(const f of ['vendor/rules','endgame-data','endgames'])vm.runInContext(fs.readFileSync('ui/'+f+'.js','utf8'),ctx);
const {Chess,EndgameData:bank,Endgames:e}=vm.runInContext('({Chess,EndgameData,Endgames})',ctx);
assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
let plies=0, alternatives=0;
for(const q of bank)for(const k of [0,1,2,3]){
 const p=e.transform(q,k),b=new Chess(p.fen);
 assert.deepEqual(e.transform(p,k),q);
 assert(p.steps.at(-1)[1]);
 if(p.contrast){
   const [index,line]=p.contrast,probe=new Chess(p.fen);
   assert(!p.steps[index][1].includes(line[0]));
   for(const [uci] of p.steps.slice(0,index))assert(e.move(probe,uci));
   for(const uci of line)assert(e.move(probe,uci))
 }
 for(const [index,[m,a]] of p.steps.entries()){
 assert.equal(!!a,b.turn()===p.side);
 if(a){
 assert(a.includes(m));
 const legal=new Set(b.moves({verbose:true}).map(x=>x.from+x.to+(x.promotion||'')));
 for(const x of a)assert(legal.has(x),q.id+' '+x)
 for(const first of a){
   if(p.finish||first===m||index+1===p.steps.length||['Q','R','BB'].includes(p.group))continue;
   const line=p.alternatives?.[index]?.[first];
   assert(e.move(b,first));
   if(!line){
     assert(b.isGameOver()||(['one','pair'].includes(p.group)&&p.win&&first.endsWith('q')),q.id+' missing reply '+first);
   }else{
     const [reply,answers]=line;
     assert(e.move(b,reply));assert.equal(b.turn(),p.side);
     if(!answers.length)assert(b.isGameOver());
     else{
       const next=new Set(b.moves({verbose:true}).map(x=>x.from+x.to+(x.promotion||'')));
       for(const x of answers)assert(next.has(x),q.id+' alternative '+x)
     }
     b.undo();alternatives++;
   }
   b.undo();
 }
 }
 assert(e.move(b,m));plies++
 }
 if(p.finish==='mate')assert(b.isCheckmate());
 if(p.finish==='promote')assert(p.steps.at(-1)[0].length===5&&p.win);
}
console.log(alternatives,'mirrored alternative branches');
console.log(bank.length,'positions',plies,'plies across all reflections');


// Exercise the same session transitions as switching between study and a test.
const sessions=vm.createContext({EndgameData:bank,saved:{},remember(){},render(){}});
vm.runInContext(fs.readFileSync('ui/endgames.js','utf8').replace('return {open,view,transform,','return {start,eligible,schedule,readyMoves,reviewForecast,reviewQueue,open,view,transform,'),sessions);
const api=vm.runInContext('Endgames',sessions);
const [q,next]=bank;
api.start([q,next],'learn');
const d=sessions.saved.endgames;
d.session.round=2;
api.start([q],'test');
assert.equal(d.session.round,3);
api.start([q],'learn',true);
assert.equal(d.session.round,2);
assert.equal(d.session.queue[0],next.id);
d.records[next.id]={due:Date.now()+3600000,errors:[]};
for(const mode of ['learn','review','errors'])assert(!api.eligible(next,mode));
d.records[next.id]={due:1,errors:[0]};
assert(api.eligible(next,'review')&&api.eligible(next,'errors'));

const cycle=bank.find(x=>x.steps.filter(y=>y[1]).length>2);
d.records[cycle.id]={due:1,reviewed:10,lastK:1,errors:[]};
api.start([cycle],'review');
assert.equal(d.session.reviewCycle,10);
d.session.correction={round:2,index:0};
api.start([next],'test');
api.start([cycle],'review');
assert.equal(d.session.correction.round,2);
api.start([next],'test');
const tail=cycle.steps.findLastIndex(y=>y[1]);
d.records[cycle.id]={due:1,reviewed:20,lastK:2,errors:[],moves:Object.fromEntries(cycle.steps.map((_,i)=>[i,{due:i===tail?1:Date.now()+86400000,stage:2}]))};
api.start([cycle],'review');
assert.equal(d.session.reviewCycle,20);
assert.equal(d.session.correction,undefined);
assert.equal(d.session.k,3);
assert.equal(d.session.ply,tail);
assert.deepEqual([...d.session.pending],[tail]);
console.log('PASS resume only within current review cycle');
// Every endgame label has nine translations. Lesson rows also have nine explanations.
const source=fs.readFileSync('ui/endgames.js','utf8');
const strings=new Set([...source.matchAll(/['"]([^'"\n]*[\u4e00-\u9fff][^'"\n]*)['"]/g)].map(m=>m[1]));
let lessonCount=0;
for(const row of strings){
 const fields=row.split('|');
 assert([9,18].includes(fields.length),fields[0]);
 assert(fields.every(v=>v.trim().length>0),fields[0]);
 if(fields.length===18)lessonCount++;
}
assert.equal(lessonCount,new Set(bank.map(q=>q.group)).size);
assert(strings.size>=50);
console.log(strings.size,'localized rows including',lessonCount,'lessons in nine languages');
const exposed=vm.createContext({Chess,EndgameData:bank,language:0});
vm.runInContext(source.replace('return {open,view,transform,','return {catalog,partners,pawnPlan,caption,bnNote,rookGeometry,rookExplanation,rookExit,open,view,transform,'),exposed);
const course=vm.runInContext('Endgames',exposed),items=course.catalog();
assert.equal(items.length,806);
assert.equal(new Set(items.map(x=>x.id)).size,items.length);
assert.equal(course.partners.size,18);
for(const [id,twin] of course.partners){
 const ix=items.findIndex(x=>x.id===id);
 assert.equal(Math.abs(ix-items.indexOf(twin)),1);
 assert.equal(items[ix].fen.split(' ')[0],twin.fen.split(' ')[0]);
 assert.notEqual(items[ix].fen.split(' ')[1],twin.fen.split(' ')[1]);
}
for(const original of items.filter(x=>x.group==='one'))for(const k of [0,1,2,3]){
 const q=e.transform(original,k);
 if(q.id==='894356b510ef'){
  const pos=new Chess(q.fen);
  e.move(pos,q.contrast[1][0]);assert(pos.isStalemate());
  pos.undo();e.move(pos,q.steps[0][0]);assert.equal(pos.moves().length,1);
  assert(course.pawnPlan(q).text.endsWith(pos.moves({verbose:true})[0].to))
 }
 for(let lang=0;lang<9;lang++){
  exposed.language=lang;
  const {label,text}=course.pawnPlan(q);
  assert(label&&text&&!/undefined|NaN|[{}]/.test(label+text))
 }
}
console.log('PASS paired positions, promotion, nine-language pawn plans');

const rookItems=items.filter(q=>q.group==='rookPawn');
assert.equal(rookItems.length,136);
let diagrams=0,corners=0,exits=0;
for(const raw of rookItems)for(const k of [0,1,2,3]){
 const q=e.transform(raw,k),b=new Chess(q.fen);
 const start=course.rookGeometry(b);
 assert(start);
 if(start.corner){
   corners++;
   exposed.language=2;
   assert(!course.caption(q).includes('Lucena'));
   if(start.theme==='corner')assert(course.rookExplanation(q,b).includes(start.exit))
 }
 for(const [u] of q.steps){
   const g=course.rookGeometry(b);
   if(g){
     diagrams++;
     if(g.side||g.rear){
       assert(b.isCheck(),q.id);
       assert.equal(g.space,Math.max(Math.abs(g.v.charCodeAt(0)-g.a.charCodeAt(0)),Math.abs(g.v[1]-g.a[1]))-1)
     }
     for(let l=0;l<9;l++){
       exposed.language=l;
       const text=course.rookExplanation(q,b);
       assert(text&&!/undefined|NaN|[{}]/.test(text),q.id+' '+text);
       if(g.theme==='corner')assert(text.includes(g.exit));
       if(g.side)assert(text.includes(g.v)&&text.includes(g.a)&&text.includes(String(g.space)))
     }
   }
   e.move(b,u)
 }
 const exit=course.rookExit(b);
 if(exit){
   exits++;
   const replies=b.moves({verbose:true});
   if(exit.lines[0].length===2)assert.equal(exit.lines.length,replies.length);
   for(const moves of exit.lines){
     const trial=new Chess(b.fen());
     for(const u of moves)assert(e.move(trial,u));
     if(moves.length===1)assert(trial.isInsufficientMaterial());
     else assert(!trial.moves({verbose:true}).some(x=>x.captured==='r'))
   }
 }
}
assert.equal(exits,16);
assert(corners>=24);
console.log('PASS',diagrams,'rook diagrams in nine languages,',corners,'corner starts');
assert(!items.some(x=>x.group==='RR'));
const bn=items.filter(x=>x.group==='BN');
assert.equal(bn.length,17);
for(let l=0;l<9;l++){
 exposed.language=l;
 assert.equal(new Set(bn.map(course.caption)).size,17);
 for(const q of bn)for(const k of [0,1,2,3]){
  const p=e.transform(q,k),b=new Chess(p.fen);
  if(q.unit===0){e.move(b,e.transform(bn[0],k).steps[2][0]);assert(b.isStalemate());b.undo()}
  for(const [j,[m]] of p.steps.entries()){
    assert(course.bnNote(p,j,k));assert(e.move(b,m));
  }
  if(p.finish==='mate')assert(b.isCheckmate());
 }
}

const sched=bank.find(x=>x.unit===0),hour=3600000;
let now=1000,r=api.schedule(sched,{}, {errors:[]},now);
assert.equal(r.due,now+4*hour);
assert.equal(api.readyMoves(sched,r,r.due-1).length,0);
now=r.due;
assert.equal(api.readyMoves(sched,r,now).join(), '0,2,4');
r=api.schedule(sched,r,{errors:[2],pending:[0,2,4]},now);
assert.equal(r.moves[0].due,now+24*hour);
assert.equal(r.moves[2].due,now+4*hour);
assert.equal(api.readyMoves(sched,r,r.due).join(),'2');
r=api.schedule(sched,r,{errors:[],pending:[2]},r.due);
assert.equal(r.moves[0].due,now+24*hour);
assert.equal(r.moves[2].due,now+28*hour);
r={stage:0,due:123};
for(const interval of [24,72,168,336,720,2160,4320,4320]){
 now=r.due;r=api.schedule(sched,r,{errors:[]},now);
 assert.equal(r.due,now+interval*hour)
}
console.log('PASS per-move review intervals, partial lapses and legacy schedules');
d.suspended={[next.id]:true};
assert(!api.eligible(next,'review')&&!api.eligible(next,'errors'));
d.suspended[next.id]=false;
assert(api.eligible(next,'review')&&api.eligible(next,'errors'));

d.preferences={order:'learned',study:'all',rounds:2};
d.records[sched.id]={due:1,learned:3,moves:{0:{due:1},2:{due:2},4:{due:3600002}}};
d.records[next.id].learned=2;
assert.equal(api.reviewQueue([sched,next],2)[0],next);
assert.equal(api.reviewForecast([sched],2)[0].moves,2);
assert.equal(api.reviewForecast([sched],2)[1].moves,3);
d.suspended[sched.id]=true;
assert.equal(api.reviewForecast([sched],2)[1].moves,0);
d.suspended[sched.id]=false;
const partial=api.schedule(sched,d.records[sched.id],{pending:[2,0],branch:{index:2},errors:[]},2);
assert.equal(partial.moves[0].due,1);
assert.equal(partial.moves[2].due,2+24*hour);
assert.equal(partial.moves[4].due,3600002);
delete d.records[sched.id];
api.start([sched],'learn');
assert.equal(d.session.rounds,2);assert.equal(d.session.study,'all');
d.preferences.intervals=[1,24,48,72,96,120,144,168];
assert.equal(api.schedule(sched,{}, {errors:[]},100).due,100+hour);
d.preferences.intervals=[4,3,2,1];
assert.equal(api.schedule(sched,{}, {errors:[]},100).due,100+4*hour);
