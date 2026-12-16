const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const {IDBFactory}=require('fake-indexeddb');
const src=fs.readFileSync('ui/cloud.js','utf8');
const remote=new Map();
async function mock(url,opts){
 const {searchParams:q}=new URL(url);
 const uid=opts.headers.Authorization.slice(7);
 if(!remote.has(uid))remote.set(uid,{});
 const db=remote.get(uid),body=opts.body&&JSON.parse(opts.body);
 const k=q.get('section')?.slice(3)||body?.section;
 let result;
 if(opts.method==='GET')result=k?[db[k]]:Object.values(db);
 else if(opts.method==='POST'&&db[k])return new Response('{}',{status:409});
 else if(opts.method==='PATCH'&&db[k].revision!==Number(q.get('revision').slice(3)))result=[];
 else result=[db[k]={section:k,revision:1,...body}];
 return Response.json(result);
}
async function device(id,indexedDB=new IDBFactory(),fetch=mock){
 const session={user:{id},access_token:id,expires_at:9e10};
 const window={};
 vm.runInNewContext(src,{window,crypto,location:{hash:''},indexedDB,navigator:{},language:2,localStorage:{getItem:()=>JSON.stringify(session)},fetch,AbortController,setTimeout:(fn,delay)=>delay<1000?setTimeout(fn,delay):0,clearTimeout,addEventListener(){},document:{getElementById:()=>({}),addEventListener(){}}});
 const cloud=window.ChessCloud,state=cloud.storage.read();
 await cloud.storage.initialize(state);
 return {cloud,state,save:()=>cloud.storage.save(state)};
}
(async()=>{
 {
   const a=await device('samecourse'),b=await device('samecourse');
   const attempt=(number,scores,updated)=>({number,questionFen:'start'+number,fen:'position'+number,puzzlePath:['step'+number],updated,scores,solved:Number.isInteger(scores[number]),pendingCheckpoints:{},revised:true});
   const write=(d,r)=>{d.state.attempts={fork:r};d.save()};
   write(a,attempt(0,[10],10));write(b,attempt(1,[null,6],20));
   assert(await a.cloud.sync());assert(await b.cloud.sync());
   const c=await device('samecourse'),d=await device('samecourse');
   const check=c.state.attempts.fork;
   assert.equal(check.scores.join(','),'10,6');assert.equal(check.number,1);assert.equal(check.fen,'position1');
   write(c,attempt(2,[10,6],30));write(d,attempt(3,[10,6],40));
   assert(await d.cloud.sync());assert(await c.cloud.sync());
   const e=await device('samecourse'),f=await device('samecourse');
   const merged=e.state.attempts.fork;
   assert.equal(merged.number,3);assert.equal(merged.fen,'position3');
   assert.equal(merged.pendingCheckpoints[2].puzzlePath[0],'step2');
   assert(!merged.pendingCheckpoints[2].pendingCheckpoints);
   write(e,{...attempt(0,[],50),run:50});write(f,attempt(2,[10,6,10],60));
   assert(await e.cloud.sync());assert(await f.cloud.sync());
   const reset=(await device('samecourse')).state.attempts.fork;
   assert.equal(reset.run,50);assert.equal(reset.scores.length,0);
   console.log('PASS simultaneous scores, intact parked lines, explicit restart over stale offline progress')
 }
 {
   const a=await device('reviewuser');
   const name='chess:abc';
   a.state.matchReviews={[name]:{items:{'g1:2':{updated:10,missed:true}},finished:{g1:1}}};
   a.save();assert(await a.cloud.sync());
   const b=await device('reviewuser');
   b.state.matchReviews[name].items['g1:2']={updated:20,missed:true,done:false};
   b.state.matchReviews[name].items['g2:3']={updated:22,missed:true};
   b.state.matchReviews[name].finished.g2=1;
   b.save();
   a.state.matchReviews[name].items['g1:2']={updated:30,done:true};
   a.save();assert(await a.cloud.sync());assert(await b.cloud.sync());
   const result=(await device('reviewuser')).state.matchReviews[name];
   assert(result.items['g1:2'].done&&result.items['g1:2'].missed);
   assert(result.items['g2:3'].missed&&result.finished.g1&&result.finished.g2);
   assert(!(await device('other-user')).state.matchReviews);
   console.log('PASS game reviews, stale device, isolated profile and independent positions')
 }
 {
 const first=await device('seminars');
 const key='6-16-16';
 first.state.seminarMoves={[key]:{pending:true,last:10,misses:1,solved:0}};
 first.save();assert(await first.cloud.sync());
 const late=await device('seminars'),early=await device('seminars');
 early.state.seminarMoves[key]={pending:false,last:20,misses:1,solved:1};
 late.state.seminarMoves[key]={pending:true,last:30,misses:2,solved:0};
 late.state.seminarMoves['6-16-18']={pending:false,last:29,solved:1,misses:0};
 early.save();late.save();assert(await late.cloud.sync());assert(await early.cloud.sync());
 const result=(await device('seminars')).state.seminarMoves;
 assert.equal(result[key].last,30,'later decision must win despite delayed upload');
 assert.equal(result[key].pending,true);
 assert.equal(result['6-16-18'].solved,1);
 assert(first.state.seminarMoves[key].pending);
 assert(await first.cloud.sync());assert(first.cloud.takeSeminars(first.state));
 assert.equal(first.state.seminarMoves[key].last,30);
 assert(!first.cloud.takeSeminars(first.state));
 first.state.seminarMoves[key]={pending:false,last:40,solved:1,misses:2};
 first.save();assert(await first.cloud.sync());assert(await late.cloud.sync());
 assert(late.cloud.takeSeminars(late.state));assert(!late.state.seminarMoves[key].pending);
 assert(!(await device('other-reader')).state.seminarMoves);
 console.log('PASS model game delayed write, separate decisions, live refresh and isolation');
 }
 {
  const author=await device('line-sync');
  author.cloud.saveBooks({active:0,books:[{name:'Opening',openingSession:{updated:1,snapshot:{key:'0.0',p:0}}}]});
  assert(await author.cloud.sync());
  const early=await device('line-sync'),late=await device('line-sync');
  const write=(d,s)=>{const books=d.cloud.books();books.books[0].openingSession=s;d.cloud.saveBooks(books)};
  write(early,{updated:10,snapshot:{key:'0.0',p:4,errors:[2]}});
  write(late,{updated:20,snapshot:{key:'1.0',p:2}});
  assert(await late.cloud.sync());assert(await early.cloud.sync());
  const saved=(await device('line-sync')).cloud.books().books[0].openingSession;
  assert.equal(saved.snapshot.key,'1.0');assert(!saved.snapshot.errors);
  const old=await device('line-sync'),done=await device('line-sync');
  write(old,{updated:30,snapshot:{key:'1.0',p:4}});
  write(done,{updated:40});assert(await done.cloud.sync());assert(await old.cloud.sync());
  assert(!(await device('line-sync')).cloud.books().books[0].openingSession.snapshot);
  console.log('PASS opening cursor and completion survive out-of-order saves');
 }
 {
  const author=await device('opening-delta');
  const book={name:'Openings',chapters:[{notes:{0:'book note '.repeat(12000)}}],progress:{'1.0':{paused:true}}};
  author.cloud.saveBooks({active:0,books:[book]});
  assert(await author.cloud.sync());
  const first=await device('opening-delta'),second=await device('opening-delta');
  const edit=(client,key,stamp,done=false)=>{
   const b=client.cloud.books().books[0];
   b.openingSession=done?{updated:stamp}:{updated:stamp,snapshot:{key,p:2}};
   b.progress[key]={last:stamp,due:stamp+1000,errors:done?[]:[2]};
   assert(client.cloud.saveOpeningProgress(client.state,b,key));
  };
  edit(first,'0.0',20);edit(second,'1.0',25);
  assert(await second.cloud.sync());assert(await first.cloud.sync());
  const third=await device('opening-delta');
  const b=third.cloud.books().books[0];
  assert.equal(b.progress['0.0'].due,1020);
  assert.equal(b.progress['1.0'].due,1025);assert(b.progress['1.0'].paused);
  assert.equal(b.openingSession.snapshot.key,'1.0');
  edit(third,'0.0',50,true);assert(await third.cloud.sync());
  edit(first,'0.0',40);assert(await first.cloud.sync());
  const latest=(await device('opening-delta')).cloud.books().books[0];
  assert(!latest.openingSession.snapshot);assert.equal(latest.progress['0.0'].last,50);
  assert.equal(remote.get('opening-delta').books.revision,1);
  assert(remote.get('opening-delta').course.payload.length<2000);
  assert(!(await device('other-reader')).state.openingPractice);
  console.log('PASS compact opening deltas without resending PGN, stale retry ignored, untouched pauses');
 }
 const disk=new IDBFactory(),a=await device('a',disk),b=await device('a');
 a.state.best.rook=90;a.state.reviewLog.r={updated:5};a.save();
 a.cloud.saveBooks({active:0,books:[{name:'d4'}]});
 assert(await a.cloud.sync());
 b.state.best.bishop=80;b.save();assert(await b.cloud.sync());
 const c=await device('a');
 assert.equal(c.state.best.rook,90);assert.equal(c.state.best.bishop,80);
 assert.equal(c.cloud.books().books[0].name,'d4');assert.equal(c.state.reviewLog.r.updated,5);
 const stranger=await device('b',disk);assert.equal(stranger.cloud.books(),null);assert(!stranger.state.best.rook);
 const offline=await device('a',disk,async()=>{throw Error()});
 offline.state.best.knight=75;offline.save();assert(!await offline.cloud.sync());
 const back=await device('a',disk);assert.equal(back.state.best.knight,75);
 assert.equal((await device('a')).state.best.knight,75);
 const left=await device('eg',disk),right=await device('eg');
 const first={id:'q1',kind:'learn',round:2,ply:8,k:1,updated:100,errors:[4]};
 const second={id:'q2',kind:'test',round:3,ply:0,k:2,updated:200,errors:[]};
 left.state.endgames={preferences:{rounds:2,study:"all",intervals:[1,24,48,72,168,336,720,1440]},session:first,records:{q1:{errors:[4]}}};
 right.state.endgames={suspended:{q1:true},session:second,records:{q2:{errors:[]}}};
 left.save();right.save();assert(await left.cloud.sync());assert(await right.cloud.sync());
 const read=await device('eg'),eg=read.state.endgames;
 assert.equal(eg.session.id,'q2');assert.equal(eg.paused['q1-learn'].ply,8);
 assert.equal(eg.records.q1.errors[0],4);
 assert(!(await device('other',disk)).state.endgames);
 assert.equal(eg.preferences.rounds,2);assert.equal(eg.suspended.q1,true);
 const parallel=await device('eg');
 read.state.endgames.preferences.intervals=[2,24,48,72,168,336,720,1440];
 parallel.state.endgames.preferences.order='moves';
 parallel.state.endgames.suspended.q1=false;
 read.state.endgames.session={...second,ply:6,updated:300};
 parallel.state.endgames.session={...second,ply:2,updated:250};
 read.state.endgames.records.q2={errors:[2],stage:2,due:500,reviewed:300};
 parallel.state.endgames.records.q2={errors:[0],stage:3,due:900,reviewed:250};
 read.save();parallel.save();assert(await read.cloud.sync());assert(await parallel.cloud.sync());
 assert(await read.cloud.sync());
 assert.equal(read.state.endgames.suspended.q1,true);
 assert(read.cloud.takeEndgames(read.state));
 assert(!read.cloud.takeEndgames(read.state));
 assert.equal(read.state.endgames.suspended.q1,false);
 assert.equal(read.state.endgames.preferences.order,'moves');
 assert.equal(read.state.endgames.session.ply,6);
 const final=(await device('eg')).state.endgames;
 assert.equal(final.preferences.intervals[0],2);assert.equal(final.preferences.order,'moves');
 assert.equal(final.suspended.q1,false);
 assert.equal(final.session.ply,6);assert.equal(final.records.q2.stage,2);
 assert.equal(final.records.q2.due,500);assert.equal(final.records.q2.errors.join(','),'0,2');
 console.log('PASS independent endgame sessions, concurrent reviews, account isolation');
 // Independent per-move changes should survive either upload order.
 for(const reverse of [true,false]){
   const account='retry-'+reverse,initial=await device(account);
   initial.state.endgames={records:{study:{errors:[0,2],reviewed:10,due:20,stage:0,moves:{0:{due:20,stage:0},2:{due:30,stage:0}}}}};
   initial.save();assert(await initial.cloud.sync());
   const a=await device(account),b=await device(account);
   const one=a.state.endgames.records.study,two=b.state.endgames.records.study;
   one.errors=[2];one.reviewed=100;one.moves[0]={stage:1,due:500};one.due=30;
   two.errors=[0,4];two.reviewed=110;two.moves[2]={stage:1,due:600};two.due=20;
   a.state.endgames.session={id:'study',kind:'review',updated:100,ply:2,correction:{round:2,index:0},corrections:[{ply:2}]};
   b.state.endgames.session={id:'study',kind:'review',updated:110,ply:4,correction:{round:3,index:0},corrections:[{ply:4,branch:{first:'b2b3',index:2}}]};
   a.save();b.save();
   for(const item of reverse?[a,b]:[b,a])assert(await item.cloud.sync());
   const result=(await device(account)).state.endgames,record=result.records.study;
   assert.equal(record.errors.join(','),'4');
   assert.equal(record.due,500);assert.equal(record.stage,1);
   assert.equal(record.moves[2].due,600);
   assert.equal(result.session.correction.round,3);
   assert.equal(result.session.corrections[0].branch.first,'b2b3')
 }
 console.log('PASS concurrent corrections, per-move due times and resumed sideline in both orders');
 // Simulate one unreadable WebView record without touching other module data.
 const damaged=new IDBFactory(),prototype=require('fake-indexeddb').IDBObjectStore.prototype;
 const get=prototype.get;
 try{
   prototype.get=function(id){
     const result=get.call(this,id);
     if(id==='books')result.addEventListener('success',()=>this.transaction.abort());
     return result;
   };
   const first=await device('damaged',damaged);
   first.state.endgames={records:{},session:{id:'e6',ply:2,kind:'learn'}};
   first.save();
   assert(await first.cloud.sync());
   const restart=await device('damaged',damaged,async()=>{throw Error('offline')});
   assert.equal(restart.state.endgames.session.ply,2);
   assert(!(await device('unrelated',damaged)).state.endgames);
 }finally{prototype.get=get}
 console.log('PASS isolated WebView record failure and offline restart');
 // Hold the first network response indefinitely. A returning player must still
 // be able to resume and move without discarding changes from another device.
 const slowDisk=new IDBFactory(),seed=await device('slow',slowDisk);
 seed.state.endgames={records:{},session:{id:'pawn',ply:2,kind:'learn',updated:1}};
 seed.save();assert(await seed.cloud.sync());
 const away=await device('slow');
 away.state.endgames.session={id:'rook',ply:6,kind:'test',updated:2};
 away.save();assert(await away.cloud.sync());
 let release;
 const held=new Promise(resolve=>{release=resolve});
 const startup=device('slow',slowDisk,async(...args)=>{await held;return mock(...args)});
 let deadline;
 const local=await Promise.race([startup,new Promise(resolve=>{deadline=setTimeout(()=>resolve(null),1800)})]);
 clearTimeout(deadline);
 if(!local)release();
 assert(local,'Network held the cached course hostage');
 assert.equal(local.state.endgames.session.ply,2);
 local.state.endgames.session={id:'pawn',ply:4,kind:'learn',updated:3};
 local.save();release();assert(await local.cloud.sync());
 const merged=(await device('slow')).state.endgames;
 assert.equal(merged.session.ply,4);assert.equal(merged.paused['rook-test'].ply,6);
 console.log('PASS delayed cloud response, cached resume and concurrent progress');
 console.log('PASS course, books, review history, account isolation, two writers, offline recovery');
})().catch(e=>{console.error(e);process.exitCode=1});
