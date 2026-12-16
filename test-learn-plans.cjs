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
const report=await act(`(()=>{
const ids=Object.keys(StrategyCourse.sets).filter(id=>!StrategyCourse.exam.has(id));
const seen=new Set(ids.flatMap(i=>questions[i].map(q=>q.fen)));
const leaks=ids.filter(id=>examples(id).some(e=>seen.has(e.fen)));
return [ids.length,leaks.length]})()`);
console.log(report);assert.deepEqual(report,[536,0]);
const id='plan_hole~1';
const before=await act("examples('plan_hole~1').length");assert.equal(before,2);
await act("topic('plan_hole~2')");assert.equal(await act('mode'),'play');
await act(`(()=>{
 const model=StrategyCourse.demos.get('plan_hole~1')[2];
 const set=Object.keys(questions).find(id=>questions[id].some(q=>q.strategy===model.strategy&&q.idx===model.idx&&!q.mirror));
 topic(set);if(mode!=='play')start();
 number=questions[set].findIndex(q=>q.idx===model.idx);prepare();saveAttempt();render()
})()`);
const answer=await act('item.moves[0]');
await p.locator('[data-choice="'+answer+'"]').click();
assert.ok(await act('solved'));
assert.equal(await act("examples('plan_hole~1').length"),3);
await act("previewLesson('plan_hole~1',2)");
assert.equal(await act('item.idx'),await act('modelPositions.hole'));
assert.equal(await p.locator('.game-reader').count(),1);
console.log('Annotated model available after solving its decision');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
