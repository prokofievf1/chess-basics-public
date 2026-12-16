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
 Endgames.open();saved.endgames.preferences={order:'learned'};
 let i=0;
 for(const q of EndgameData)saved.endgames.records[q.id]={due:1,lastK:1,learned:++i,errors:[]};
 showHub()
})()`);
const learn=p.locator('.hub-course .eg-review').last();
console.log(await learn.innerText());await learn.click();
const rows=p.locator('.eg-due-list .rail-item'),list=p.locator('.eg-due-list');
const n=Number((await p.locator('.learn-rail .eg-review').innerText()).match(/\d+/)[0]);
assert(n>300);
const grow=async forward=>{
 const count=await rows.count();
 await list.evaluate((el,forward)=>el.scrollTop=forward?el.scrollHeight:0,forward);
 await p.waitForFunction(count=>app.querySelectorAll('.eg-due-list .rail-item').length>count,count,{timeout:3500})
};
assert.equal(await rows.count(),40);
while(await rows.count()<n)await grow(true);
const titles=await rows.evaluateAll(rr=>rr.map(x=>x.title));
assert.equal(new Set(titles).size,n);
await rows.nth(210).click();await p.waitForFunction(()=>app.querySelectorAll('.eg-due-list .rail-item').length===40);
assert.equal(await p.locator('.eg-due-list .rail-item[aria-current]').getAttribute('title'),titles[210]);
assert.equal(await act('saved.endgames.session.queue.length'),805);
for(let i=0;i<5;i++)await grow(false);
while(await rows.count()<n)await grow(true);
assert.deepEqual(await rows.evaluateAll(rr=>rr.map(x=>x.title)),titles);
console.log('PASS',n,'visible chapter lines without gaps and full course retained');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
