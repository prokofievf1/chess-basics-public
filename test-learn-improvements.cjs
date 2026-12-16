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
 const box=await p.locator('#course-board cg-board').boundingBox();
 const reverse=await act('ground.state.orientation==="black"');
 for(const sq of u.match(/../g)){
   const x=sq.charCodeAt(0)-97,y=8-Number(sq[1]);
   await p.mouse.click(box.x+box.width*((reverse?7-x:x)+.5)/8,box.y+box.height*((reverse?7-y:y)+.5)/8);
 }
 await p.waitForTimeout(100);
};

await act('previewLesson("plan_eKing~1")');
await p.click('.model-enter');
const next=async()=>p.locator('.eg-finish-actions button').first().click();
await next();await play('d4c5');await next();
assert.equal(await act('saved.modelLessons.eKing_0.stage'),'ask');
assert.match(await p.locator('.model-feedback').innerText(),/g5/);
await play('d8e6');
assert.equal(await act('saved.modelLessons.eKing_0.stage'),'alternative');
assert.match(await p.locator('.model-analysis').innerText(),/59.Nxd4/);
await p.locator('.model-analysis .reader-notation button').last().click();
await next();
assert.match(await p.locator('.model-panel .reader-notation').first().innerText(),/Nxb7/);
assert.equal(await act('saved.modelLessons.eKing_0.errors'),0);
console.log('Kasparov 57.Ne6, 59.Nxd4 and return to 57.Nxb7');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
