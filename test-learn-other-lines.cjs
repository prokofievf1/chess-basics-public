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

for(const [idx,first,last,san] of [[5,'c1g5','h5g5','Qxg5#'],[6,'f4d5','h5f7','Qf7#']]){
 await p.setViewportSize({width:idx===5?375:1250,height:800});
 const enter=async()=>{await act('Courses.chapterStart(pages[16][0])');await p.locator('.course-panel .seminar-example').nth(idx).click()};
 await enter();await play(first);
 assert.match(await p.locator('.study-round').innerText(),/2 \/ 2/);
 const second=await act('ground.getFen()');
 await p.click('.eg-book-switch');
 await p.click('.eg-book-switch');
 assert.equal(await act('ground.getFen()'),second);
 if(idx===6)await p.click('.recall-help');
 await p.reload();await p.waitForFunction(()=>window.__courseReady);await enter();
 assert.equal(await act('ground.getFen()'),second);
 await play(last);
 if(idx===6){
  await p.click('.retry-moves',{timeout:3500});
  assert.equal(await act('ground.getFen()'),second);
  await play(last)
 }
 assert.match(await p.locator('.first-score').innerText(),idx===5?/100%/:/50%/);
 assert.ok((await p.locator('.study-position').innerText()).includes(san));
 assert.equal(await p.locator('.mate-note').count(),1);
 console.log('PASS',first,last,san)
};
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
