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
await p.setViewportSize({width:390,height:820});
const enter=async()=>{await act('Courses.chapterStart(pages[12][0])');await p.locator('.course-panel .seminar-example').first().click();await p.waitForSelector('.recall-help')};
const play=async u=>{
 const box=await p.locator('cg-board').first().boundingBox();
 for(const off of [0,2])await p.mouse.click(box.x+(u.charCodeAt(off)-96.5)*box.width/8,box.y+(8.5-Number(u[off+1]))*box.height/8)
};
const hide=async()=>assert.equal(await p.locator('.study-choices,.study-score:not(.previous-decision),.ply-info,.study-summary').count(),0);
await enter();await hide();
const start=await act("ground.getFen()");
console.log(await p.locator('.study-panel').innerText());
await play('d3d8');await p.waitForFunction(()=>app.querySelector('.study-round')?.textContent.includes('2 / 2'),null,{timeout:4200});
await hide();const middle=await act("ground.getFen()");
assert.notEqual(middle,start);
assert.match(await p.locator('.study-question').innerText(),/Kxd8/);
assert.equal(await p.locator('.previous-decision .move-san').count(),2);
assert.match(await p.locator('.study-lead').innerText(),/d1/);
const practice=await act('JSON.stringify(saved.seminarPractice)');
await p.click('.seminar-head .eg-book-switch');
await p.locator('.lesson-alt summary').first().click();
await p.locator('.lesson-alt[open] [data-step]').first().click();
assert.notEqual(await act("ground.getFen()"),middle);
await p.click('.seminar-head .eg-book-switch');
await hide();
assert.equal(await act('ground.getFen()'),middle);
assert.equal(await act('JSON.stringify(saved.seminarPractice)'),practice);
assert.match(await p.locator('.study-round').innerText(),/2 \/ 2/);
await p.reload();await p.waitForFunction(()=>window.__courseReady);await p.locator('.hub-course .eg-learn').first().click();await p.waitForSelector('.recall-help');await hide();
assert.equal(await act('ground.getFen()'),middle);
await play('d2g5');await p.waitForSelector('.first-score');
assert.match(await p.locator('.first-score').innerText(),/2 \/ 2 · 100%/);
await p.locator('.lesson-switch button').first().click();await p.waitForSelector('.study-score:visible',{timeout:2400});
console.log('PASS model game, automatic reply, restore at decision two, final reading')
await p.locator('.lesson-alt summary').first().click();
await p.locator('.lesson-alt[open] [data-step]').first().click();
await p.locator('.branch-return').click();assert.equal(await act('ground.getFen()'),start);
await enter();await p.click('.recall-help');await p.click('.recall-help');await p.click('.recall-again');await hide();await p.click('.recall-help');
await play('d3d8');await p.waitForFunction(()=>app.querySelector('.study-round')?.textContent.includes('2 / 2'));
await play('d2g5');await p.click('.retry-moves',{timeout:3500});await hide();
await p.reload();await p.waitForFunction(()=>window.__courseReady);await enter();
assert.equal(await act('ground.getFen()'),start);await play('d3d8');await p.waitForSelector('.study-clean',{timeout:3400});
assert.match(await p.locator('.first-score').innerText(),/1 \/ 2 · 50%/);
assert.ok(await act('Object.values(saved.seminarPractice)[0].done'));
console.log('PASS branch return, hint, missed move only, reload, correction');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
