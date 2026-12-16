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
await act(`(()=>{
 Endgames.open();saved.endgames.preferences={order:'moves',study:'solve'};
 for(const q of EndgameData.filter(q=>q.group==='one').slice(0,30).concat(EndgameData.filter(q=>q.group===\'BN\').slice(0,7)))saved.endgames.records[q.id]={due:1,lastK:1,errors:[]};
 showHub()
})()`);
const review=()=>p.locator('.hub-course .eg-review').last().click();
const order=()=>p.locator('.eg-due-list .rail-item').evaluateAll(rows=>rows.map(r=>r.title));
const snap=()=>act('JSON.stringify([saved.endgames.session.id,saved.endgames.session.queue,saved.endgames.session.pending])');
await review();
const original=await order(),stored=await snap();
assert.ok(original.length>2&&original.length<37);
await p.click('.eg-hint');assert.deepEqual(await order(),original);
await p.click('.learn-toggle');await p.click('.learn-toggle');
assert.deepEqual(await order(),original);
await p.reload();await p.waitForFunction(()=>window.__courseReady);await act('language=2;render()');
await review();assert.equal(await snap(),stored);
assert.deepEqual(await order(),original);
await p.locator('.eg-due-list .rail-item').nth(2).click();
assert.equal((await order())[0],original[2]);
assert.equal(await act('saved.endgames.session.queue.length'),36);
console.log('PASS stable random order, mixed tiers after sidebar switching',original.length);
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
