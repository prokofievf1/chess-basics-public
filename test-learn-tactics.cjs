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
const audit=await act(`(()=>{
 const ids=Courses.list(1).flatMap(i=>pages[i]);
 const sig=q=>q.fen.split(' ').slice(0,4).join(' ');
 const bank=new Set(pages.flat().flatMap(i=>questions[i].map(sig)));
 const previews=ids.filter(i=>!quizFirst(i));
 return [ids.length,previews.length,previews.filter(i=>examples(i).some(q=>bank.has(sig(q)))).length]
})()`);
console.log('Sets, standalone previews, leaks',audit);assert.equal(audit[2],0);
await act("Courses.shelf(false)");await p.locator('.learn-card').nth(1).locator('.eg-learn').click();
await p.waitForSelector('.chapter-reader');await p.click('.eg-advance');
assert.equal(await act('mode'),'play');assert.equal(await p.locator('.example-actions').count(),0);
await act('menu(pageFor("fork"))');assert.equal(await p.locator('.basic-preview').count(),0);
await p.locator('.course-topic').first().click();assert.equal(await act('mode'),'play');
assert.equal(await act('puzzlePly'),0);assert.equal(await act('solved'),false);
await act("showPuzzleSolution()");await p.waitForSelector('.rail-item[aria-current]');assert.equal(await act('mode'),'solution');
assert.equal(await act('scores[0]'),0);
await act("topic('pattern_arabianMate~1')");assert.equal(await act('mode'),'rules');
await act("topic('setup')");assert.equal(await act('mode'),'rules');
console.log('PASS quiz first, separate demos and read-only setup');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
