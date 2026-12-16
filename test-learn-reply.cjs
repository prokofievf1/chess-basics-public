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
const play=async u=>{
 const box=await p.locator('cg-board').first().boundingBox();
 const reverse=await act('ground.state.orientation==="black"');
 for(const sq of u.match(/../g)){
   const x=sq.charCodeAt(0)-97,y=8-Number(sq[1]);
   await p.mouse.click(box.x+box.width*((reverse?7-x:x)+.5)/8,box.y+box.height*((reverse?7-y:y)+.5)/8);
 }
 await p.waitForTimeout(300)
};

await p.setViewportSize({width:390,height:780});
await act('Courses.chapterStart(pages[2][0])');
await p.locator('.course-panel .seminar-example').filter({hasText:'1858 · 7…'}).click();
const fen=await act('ground.getFen()');
await play('b7b6');
await p.click('.reply-line summary');
await p.waitForSelector('.reply-line [aria-current=step]');
assert.match(await p.locator('.reply-line [aria-current=step]').innerText(),/Bxf7/);
assert.equal(await act('ground.state.movable.dests.size'),0);
assert.ok(await p.locator('.recall-help').isDisabled());
await p.locator('.reader-nav .reader-control').nth(3).click();
assert.match(await p.locator('.reply-line [aria-current=step]').innerText(),/Qe6#/);
assert.doesNotMatch(await p.locator('.study-panel').innerText(),/Qe7/);
await p.click('.reply-line>.button');
assert.equal(await act('ground.getFen()'),fen);
assert.ok(await p.locator('.recall-help').isEnabled());
await play('d8e7');await p.click('.retry-moves');await play('d8e7');
assert.equal(await p.locator('.study-clean').count(),1);
assert.match(await p.locator('.first-score').innerText(),/0 \/ 1/);
console.log('PASS 7…b6 8.Bxf7+ Kd7 9.Qe6#, replay without spoilers, retry and first score');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
