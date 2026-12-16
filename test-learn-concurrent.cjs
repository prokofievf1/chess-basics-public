const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const remote={},errors=[];
const url=require('node:url').pathToFileURL(__dirname+'/ui/index.html').href;
async function openPage(width){
 const p=await browser.newPage({locale:'zh-CN',viewport:{width,height:820}});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(20000);
 const origin=require('node:fs').readFileSync(__dirname+'/ui/cloud.js','utf8').match(/const origin='([^']+)'/)[1];
 await p.addInitScript(origin=>localStorage.setItem('chess-auth:'+origin,JSON.stringify({access_token:'test',expires_at:9e10,user:{id:'local-mock'}})),origin);
 await p.route('https://*.supabase.co/**',async route=>{
  const req=route.request(),q=new URL(req.url()).searchParams;
  const body=req.postDataJSON(),k=q.get('section')?.slice(3)||body?.section;
  let result;
  if(req.method()==='GET')result=k?[remote[k]]:Object.values(remote);
  else if(req.method()==='PATCH'&&remote[k].revision!==Number(q.get('revision').slice(3)))result=[];
  else result=[remote[k]={section:k,revision:1,...body}];
  await route.fulfill({json:result})
 });
 await p.goto(url);await p.waitForFunction(()=>window.__courseReady&&ChessCloud.active);
 return p
}
const a=await openPage(1280),b=await openPage(390);
const sync=async p=>assert(await p.evaluate(()=>ChessCloud.sync()));

const id=await a.evaluate(()=>pages[pageFor('fork')].find(k=>themeFor(k)==='fork'&&questions[k].slice(0,4).every(q=>q.line?.length===3)&&questions[k].length>=4));
assert(id);
const play=async(p)=>{
 await p.waitForFunction(()=>mode==='play'&&!busy&&!solved);
 const [u,white]=await p.evaluate(()=>[puzzlePath[puzzlePly],board.turn()==='w']);
 const r=await p.locator('#course-board cg-board').boundingBox();
 for(const off of [0,2]){
   const file=u.charCodeAt(off)-97,rank=8-Number(u[off+1]);
   await p.mouse.click(r.x+((white?file:7-file)+.5)*r.width/8,r.y+((white?rank:7-rank)+.5)*r.height/8)
 }
};
for(const p of [a,b])await p.evaluate(k=>{saved.autoAdvance=false;topic(k)},id);
await b.evaluate(()=>jumpQuestion(1));
await play(a);await play(b);
for(const p of [a,b])await p.waitForFunction(()=>puzzlePly===2&&!busy);
await b.locator('#hint').click();
await play(a);await play(b);
for(const p of [a,b])await p.waitForFunction(()=>mode==='solution');
await sync(a);await sync(b);
// Adopt remote scores in the library without interrupting an active puzzle.
await sync(a);
assert.equal(await a.evaluate(()=>number),0);
await a.evaluate(()=>showHub());
assert.deepEqual(await a.evaluate(k=>saved.attempts[k].scores.slice(0,2),id),[10,6]);
assert.equal(await a.evaluate(k=>saved.reviewLog[reviewKey(k,1,questions[k][1])].score,id),6);
const c=await openPage(780);
const load=p=>p.evaluate(k=>{topic(k);return {marks:scores.slice(0,2),n:number,pos:board.fen(),pending:Object.keys(pendingCheckpoints)}},id);
const merged=await load(c);
assert.deepEqual(merged.marks,[10,6]);assert.deepEqual(merged.pending,[]);
const d=await openPage(360);await load(d);
const park=async(p,n)=>{
 await p.evaluate(i=>jumpQuestion(i),n);
 await play(p);await p.waitForFunction(()=>puzzlePly===2&&!busy);
 return p.evaluate(()=>board.fen())
};
const third=await park(c,2),fourth=await park(d,3);
await sync(d);await sync(c);
const e=await openPage(1280);
const checkpoint=await load(e);
assert.equal(checkpoint.n,3);assert.equal(checkpoint.pos,fourth);
await e.evaluate(()=>jumpQuestion(2));
assert.equal(await e.evaluate(()=>board.fen()),third);
assert.equal(await e.evaluate(()=>puzzlePly),2);
await e.evaluate(()=>requestRestart(key));
await e.locator('#restart-topic button').last().click();
await sync(e);await play(d);await d.waitForFunction(()=>mode==='solution');await sync(d);
const last=await openPage(390);
const reset=await load(last);
assert.deepEqual(reset.marks,[]);assert.equal(reset.n,0);assert.deepEqual(reset.pending,[]);
// Complete complementary halves. Neither browser has a local final score.
const other=await openPage(1280);await load(other);
for(const [p,n] of [[last,0],[other,1]])await p.evaluate(index=>{
 const grades=questions[key].map((q,i)=>i%2===index?10:null);
 saved.attempts[key]={...saved.attempts[key],number:index,updated:Date.now(),solved:true,scores:grades,
   questionFen:questions[key][index].fen,fen:questions[key][index].fen};
 remember()
},n);
await sync(last);await sync(other);await sync(last);
await last.evaluate(()=>showHub());
assert(await last.evaluate(k=>saved.best[k]===questions[k].length*10&&saved.bestMax[k]===saved.best[k],id));
await sync(last);
const fresh=await openPage(390);
assert(await fresh.evaluate(k=>saved.best[k]===questions[k].length*10,id));
console.log('PASS complementary scores combine to complete the topic');
assert.deepEqual(errors,[]);
console.log('PASS concurrent played forks: 10+6, two parked lines, resume board and restart over stale completion');
}finally{await browser.close()}})()
