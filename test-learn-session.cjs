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
await act("Endgames.open()");
assert.equal(await p.locator('.learn-card').count(),3);
assert.equal(await p.locator('.learn-card .eg-review:disabled').count(),3);
await p.click('.learn-card:first-child .eg-learn');
for(const [width,height] of [[1265,602],[390,844],[800,570],[1440,900]]){
 await p.setViewportSize({width,height});
 await p.waitForFunction(()=>document.querySelector('.learn-rail').getBoundingClientRect().width>0=== (innerWidth>1030));
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const board=await p.locator('#course-board').boundingBox(),next=await p.locator('.eg-advance').boundingBox();
 assert.ok(board.y+board.height<=height&&board.x+board.width<=width&&next.y+next.height<=height);
 if(width===390){await p.click('.learn-toggle');await p.waitForSelector('.rail-item[aria-current]');await p.click('.learn-toggle')}
}
const session=()=>act('saved.endgames.session');
const first=(await session()).id;
await p.click('.eg-advance');await p.click('.eg-advance');
const play=async()=>{const {id,ply}=await session(),[u,side]=await act("(()=>{const q=EndgameData.find(q=>q.id==="+JSON.stringify(id)+");return [q.steps["+ply+"][0],q.side]})()");
 const b=await p.locator('#course-board').boundingBox();
 for(const n of [0,2]){const x=u.charCodeAt(n)-97,y=8-Number(u[n+1]);await p.mouse.click(b.x+((side==='w'?x:7-x)+.5)*b.width/8,b.y+((side==='w'?y:7-y)+.5)*b.height/8)}
};
await play();await p.waitForFunction(()=>saved.endgames.session.round===2);
await act('Endgames.open()');await p.click('.learn-card:first-child .eg-learn');
assert.equal((await session()).id,first);assert.equal((await session()).round,2);
await play();await p.waitForFunction(()=>saved.endgames.session.round===3);await play();await p.waitForFunction(()=>saved.endgames.session.done);
assert.ok(await act('saved.endgames.records[saved.endgames.session.id].due>Date.now()'));
const candidate=await act("(()=>{const ids=[...document.querySelectorAll('.rail-item')].map(e=>e.title.split(' — ')[0]);return ids.slice(0,3)})()");
console.log('Responsive, three recall passes, resume, schedule',candidate);
await p.locator('.rail-item').nth(1).click();await p.click('.eg-advance');
assert.ok(await p.locator('.branch-move').count());{
 const before=await session(),fen=await act("ground.getFen()");await p.locator('.branch-move').first().click();assert.notEqual(await act("ground.getFen()"),fen);
 assert.deepEqual(await session(),before);await p.click('.branch-base');assert.equal(await act('ground.getFen()'),fen);
 console.log('branch preview OK')
}
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
