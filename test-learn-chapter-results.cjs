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
await act('topic("plan_hole~1");start()');
await p.click('[data-choice="'+await act('item.moves[0]')+'"]');
await act('next()');
await p.click('#hint');await p.click('[data-choice="'+await act('item.moves[0]')+'"]');
const before=await act('JSON.stringify([saved.attempts,saved.best,saved.reviewLog])');
await p.locator('.rail-report:visible').first().click();
assert.equal(await act('mode'),'chapterReport');
assert.equal(await p.locator('.score-total').innerText(),'16 / 20');
await p.locator('.report-row summary').first().click();
await p.locator('.chapter-mark').first().click();
assert.equal(await act('reviewEntry.index'),0);
await p.locator('.review-siblings button').last().click();
assert.equal(await act('reviewEntry.index'),1);
await p.locator('.course-heading button').last().click();
assert.equal(await act('mode'),'chapterReport');
await p.setViewportSize({width:360,height:720});
for(let l=0;l<9;l++){
 await act('language='+l+';render()');
 await p.waitForTimeout(100);
 const report=await p.locator('.chapter-report').innerText();
 assert.doesNotMatch(report,/undefined|NaN/);
 assert.equal(await act('document.querySelector(".chapter-report").scrollWidth<=document.querySelector(".chapter-report").clientWidth'),true)
}
assert.equal(await act('JSON.stringify([saved.attempts,saved.best,saved.reviewLog])'),before);
await p.locator('.eg-advance').click();
assert.equal(await act('number'),1);
console.log('Chapter summary, review and return, nine locales, progress unchanged');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
