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

await act('previewLesson("plan_central~1",1)');
await p.click('.model-enter');
await p.locator('.eg-finish-actions button').first().click();
await play('b5d6');
const checkpoint=()=>act('saved.modelLessons.central_1');
assert.equal((await checkpoint()).stage,'alternative');
assert.equal((await checkpoint()).errors,0);
assert.deepEqual((await checkpoint()).missed,[]);
assert.match(await p.locator('.model-analysis').innerText(),/Nd6/);
const fen=await act('ground.getFen()');
await p.locator('.model-analysis .reader-notation button').nth(1).click();
assert.notEqual(await act('ground.getFen()'),fen);
await p.reload();await p.waitForFunction(()=>window.__courseReady);
await act('topic("plan_central~1")');
assert.equal((await checkpoint()).stage,'alternative');
await p.locator('.eg-finish-actions button').first().click();
assert.equal((await checkpoint()).stage,'right');
assert.match(await p.locator('.model-panel').innerText(),/Nd4/);
assert.equal(await act('Mistakes.due().length'),0);
console.log('Anand–Bareev 43.Nd6 alternative accepted, replayed and compared with 43.Nd4 after reload');
const next=()=>p.locator('.eg-finish-actions button').first().click();
for(let j=0;j<14&&(await checkpoint()).stage!=='done';j++){
 if((await checkpoint()).stage==='ask')await play(await act('(()=>{const d=ModelLesson.build(item);return d.history[d.points[saved.modelLessons.central_1.index]].lan})()'));
 else await next()
}
assert.equal((await checkpoint()).stage,'done');
assert.equal((await checkpoint()).played[0],'b5d6');
const score=(await checkpoint()).first;
await p.locator('.rail-model[aria-current]').click();
assert.equal((await checkpoint()).stage,'done');
await p.locator('.model-replay .reader-branches button').click();
await p.locator('.model-replay .model-analysis .reader-notation button').first().click();
assert.equal(await act('ground.getFen()'),fen);
await p.locator('.model-replay>.button').click();
assert.equal((await checkpoint()).stage,'ask');
await play('b5d6');await next();await next();
assert.equal((await checkpoint()).stage,'done');
assert.equal((await checkpoint()).first,score);
assert.equal(await act('Mistakes.due().length'),0);
console.log('Reopen summary → revisit accepted move → replay one decision without changing score');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
