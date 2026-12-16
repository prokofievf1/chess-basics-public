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
const go=()=>p.locator('.eg-finish-actions button').first().click();
const state=()=>act('saved.modelLessons.pCenter_0');
const formal=()=>act('JSON.stringify([saved.attempts,saved.reviewLog,saved.mistakeCards])');
const before=await formal();
await act('previewLesson("plan_pCenter~1")');
await p.click('.model-enter');
assert.equal((await state()).stage,'show');
await go();
const play=async u=>{
 const box=await p.locator('#course-board cg-board').boundingBox();
 const reverse=await act('ground.state.orientation==="black"');
 for(const sq of u.match(/../g)){
   const x=sq.charCodeAt(0)-97,y=8-Number(sq[1]);
   await p.mouse.click(box.x+box.width*((reverse?7-x:x)+.5)/8,box.y+box.height*((reverse?7-y:y)+.5)/8);
 }
 await p.waitForTimeout(100);
};
const right=()=>act('(()=>{const {points,history}=ModelLesson.build(item);return history[points[saved.modelLessons[item.strategy+"_"+item.idx].index]].lan})()');
assert.equal(await right(),'h1d1');
await play('h1g1');
assert.deepEqual((await state()).missed,[0]);
assert.match(await p.locator('.model-feedback').innerText(),/Legal/);
await go();
assert.equal(await act('ground.state.drawable.autoShapes.length'),1);
await p.reload();await p.waitForFunction(()=>window.__courseReady);
await act('topic("plan_pCenter~1")');
assert.equal(await act('mode'),'model');
assert.equal((await state()).help,1);
await play(await right());
assert.equal((await state()).stage,'right');
await go();
assert.equal((await state()).stage,'ask');
assert.equal((await state()).index,1);
assert.equal(await p.locator('.reader-notation:visible').count(),0);
assert.equal(await p.locator('.rail-model[aria-current]').count(),1);
const target=await act("ground.getFen()");
await p.click('.model-bridge summary');await p.waitForTimeout(100);
await p.locator('.model-bridge .reader-notation button').first().click();
assert.notEqual(await act('ground.getFen()'),target);
assert.equal(await act('ground.state.movable.dests.size'),0);
await p.click('.model-bridge>.button');
assert.equal(await act('ground.getFen()'),target);
await play(await right());
await go();
assert.deepEqual((await state()).redo,[0]);
await play(await right());await go();
assert.equal((await state()).stage,'done');
assert.equal(await formal(),before);
await p.locator('.eg-finish-actions button').last().click();
assert.equal(await act('mode'),'play');
console.log('Tal – Botvinnik: legal alternative, hint, reload, hidden test, targeted retry, separate scores OK');
await p.locator('.rail-model').nth(1).click();
assert.equal(await act('mode+item.idx'),'model1');
await p.locator('.rail-model[aria-current]+.rail-item').first().click();
assert.equal(await act('mode'),'play');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
