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
await p.click('#home');for(const width of [1250,375]){
 await p.setViewportSize({width,height:800});
 assert.ok(await act("app.scrollWidth<=app.clientWidth"));
}
await p.locator('.hub-course .eg-learn').first().click();
assert.equal(await act('mode'),'chapter');await p.click('.chapter-reader .eg-advance');assert.equal(await act('mode'),'rules');await p.click('#home');
await p.locator('.hub-course .eg-learn').last().click();await p.waitForSelector('.eg-advance');
const snap=()=>act('JSON.stringify(saved.endgames.session)');
const before=await snap();
await p.click('.learn-toggle');await p.click('.learn-rail .eg-review');
assert.equal(await p.locator('.rail-empty').count(),1);assert.equal(before,await snap());
await p.click('.rail-shade',{position:{x:350,y:60}});await p.waitForSelector('.rail-hidden');
await p.setViewportSize({width:1250,height:800});await p.waitForSelector('.rail-item');
await p.click('.eg-advance');const key=await snap();await p.click('#home');await p.locator('.hub-course .eg-learn').last().click();assert.equal(await snap(),key);
console.log('Home, Learn, Review tab, unchanged study, resumed key');await act("(()=>{const q=EndgameData.find(q=>q.id!==saved.endgames.session.id&&q.group==='one'&&q.steps.length<=3);saved.endgames.records[q.id]={due:Date.now()-1,lastK:1,errors:[]};render()})()");
await p.click('.learn-rail .eg-review');await p.waitForSelector('.learn-rail .rail-item');
assert.equal((await p.locator('.learn-rail .rail-item').count()),1);
const started=(await act('saved.endgames.session.id'));await p.click('.learn-rail .rail-item');
assert.equal(await act('saved.endgames.session.kind'),'review');
await p.click('#home');await p.locator('.hub-course .eg-learn').last().click();
assert.equal(await act('saved.endgames.session.id'),started);
assert.equal(await act('saved.endgames.session.preview'),'key');
await act('Courses.shelf(true)');await p.locator('.learn-card').nth(1).locator('.eg-learn').click();
await p.click('.chapter-reader .eg-advance');const target=await act('key');assert.equal(await act('mode'),'model');const game=await act('ground.getFen()');await p.click('#home');await p.locator('.hub-course .eg-learn').last().click();
assert.equal(await act('mode'),'model');assert.equal(await act('ground.getFen()'),game);assert.equal(await act('key'),target);
console.log('Scheduled review and practical endgame resume OK');assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
