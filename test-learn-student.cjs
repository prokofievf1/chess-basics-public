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
await p.click('#home');await p.locator('.hub-course .eg-learn').first().click();await p.waitForSelector('.rail-item[aria-current]');
const current=()=>act("JSON.stringify([key,mode,saved.best,saved.attempts])");
const data=await current();await p.click('.learn-rail .eg-review');await p.waitForSelector('.rail-empty');await p.click('.learn-rail .eg-learn');assert.equal(await current(),data);
await p.locator('.rail-item:not(.rail-intro)').nth(1).click();await p.waitForFunction(()=>mode==='rules');assert.notEqual(await current(),data);assert.equal(await act('Object.keys(saved.best).length'),0);
assert.equal(await p.locator('#course-board piece.anim, #course-board piece.fading').count(),0);

await p.click('.example-actions button:last-child');await p.waitForFunction(()=>mode==='play');
const playing=await current();await p.setViewportSize({width:390,height:844});await p.waitForSelector('.rail-hidden');
await p.click('.learn-toggle');await p.waitForSelector('.rail-item[aria-current]');await p.click('.rail-shade',{position:{x:350,y:60}});
assert.equal(await current(),playing);
await p.click('#home');await p.locator('.hub-course .eg-learn').first().click();assert.equal(await current(),playing);console.log('PASS new student rail');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
