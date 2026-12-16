const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
const server=require('http').createServer((req,res)=>{const file='ui'+new URL(req.url,'http://localhost').pathname;if(file.includes('..')||!fs.existsSync(file)){res.writeHead(404);res.end();return}if(file.endsWith('.svg'))res.setHeader('content-type','image/svg+xml');if(file.endsWith('.wasm'))res.setHeader('content-type','application/wasm');fs.createReadStream(file).pipe(res)});await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const p=await browser.newPage({viewport:{width:1250,height:800}});
 p.setDefaultTimeout(20000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,200))});
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 await p.waitForFunction(()=>window.__courseReady);
 const act=async s=>p.evaluate(s);
 await act("language=2;render()");
for (const fromLibrary of [false,true]) {
await act('Endgames.open()');
await p.click('.learn-card:first-child .eg-learn');
const session=()=>act('saved.endgames.session');
const first=(await session()).id;
const play=async()=>{
 const [u,side]=await act("(()=>{const s=saved.endgames.session,q=Endgames.transform(EndgameData.find(q=>q.id===s.id),s.k^1);return [q.steps[s.ply][0],q.side]})()");
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const b=await p.locator('#course-board').boundingBox();
 for(const n of [0,2]){const x=u.charCodeAt(n)-97,y=8-Number(u[n+1]);await p.mouse.click(b.x+((side==='w'?x:7-x)+.5)*b.width/8,b.y+((side==='w'?y:7-y)+.5)*b.height/8)}
};
await p.click('.eg-advance');await p.click('.eg-advance');
const original=await act("ground.getFen()");
await p.click('.eg-hint');
assert.equal(await act('ground.state.drawable.autoShapes[0].dest'),undefined);
await p.click('.study-pause');
assert.ok((await session()).elapsed>0);
assert.equal(await act("getComputedStyle(app.querySelector('cg-board piece')).visibility"),'hidden');
await p.click('.study-resume');await p.click('.eg-hint');
assert.equal(await act("ground.state.movable.dests.size"),0);
assert.notEqual(await act("ground.getFen()"),original);
await p.click('.eg-recall');
assert.deepEqual(await act("ground.state.drawable.autoShapes"),[]);
assert.equal(await act("ground.getFen()"),original);
for(let round=1;round<=3;round++){
 await play();await p.waitForFunction(i=>saved.endgames.session.done||saved.endgames.session.round!==i,round,{timeout:3500})
}
const record=()=>act("saved.endgames.records[saved.endgames.session.id]");
assert.doesNotMatch(await p.locator('.eg-theory').innerText(),/a1 → a1/);
const before=await record();assert.equal(before.errors.length,1);
if(fromLibrary){await act('Mistakes.begin(1)');

await p.waitForSelector('.mist-hint');
const [u,side]=await act("(()=>{const card=Mistakes.due(1)[0];return [card.moves[0],card.fen.split(' ')[1]]})()");
const box=await p.locator('.course-board-holder').boundingBox();
for(const n of [0,2]){const x=u.charCodeAt(n)-97,y=8-Number(u[n+1]);await p.mouse.click(box.x+((side==='w'?x:7-x)+.5)*box.width/8,box.y+((side==='w'?y:7-y)+.5)*box.height/8)}
await p.waitForSelector('.mist-next',{timeout:3500});
assert.equal((await record()).errors.length,0);
assert.equal((await record()).due,before.due);
assert.equal(await act('Mistakes.due(1).length'),0);
console.log('PASS independent recall clears the corresponding endgame step');
}else{
await p.getByRole('button',{name:'Retry mistakes',exact:true}).click();
await p.click('.eg-hint');await play();await p.waitForSelector('.eg-feedback',{timeout:3500});
assert.equal((await session()).done,false);assert.equal((await record()).errors.length,1);
await play();await p.waitForFunction(()=>saved.endgames.session.done,null,{timeout:3500});
assert.equal((await record()).errors.length,0);assert.equal((await record()).due,before.due);
console.log('PASS pause / hint / reveal / recall / retry requires unassisted move / interval unchanged')
assert.equal(await act('Mistakes.due(1).length'),0);
const snap=()=>act('JSON.stringify([saved.mistakeCards,saved.endgames])');
const stored=await snap();
await p.getByRole('button',{name:'Repeat',exact:true}).click();
await p.click('.eg-hint');assert.equal(await snap(),stored);
await p.click('.eg-return-result');
assert.equal(await snap(),stored);
for(const [width,height] of [[320,568],[390,844],[1265,658]]){
 await p.setViewportSize({width,height});
 for(let i=0;i<9;i++){
   await act("language="+i+";render()");
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const status=await act("[...app.querySelectorAll('.eg-finish-actions button')].map(e=>[e.getBoundingClientRect().bottom,e.scrollHeight-e.clientHeight])");
   assert.equal(status.length,2);
   for(const [bottom,overflow] of status)assert.ok(bottom<=height+1&&overflow<=2,JSON.stringify([i,width,bottom,overflow]))
 }
}
await p.click('.eg-next-line');
assert.notEqual((await session()).id,first);
console.log('PASS repeat return, no duplicate, next line, 9 locales');
await act("saved.endgames={records:{}};saved.mistakeCards={};language=2;showHub()");
}
}
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
