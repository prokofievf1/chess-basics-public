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
 const box=await p.locator('cg-board').first().boundingBox();
 const reverse=await act('ground.state.orientation==="black"');
 for(const sq of u.match(/../g)){
   const x=sq.charCodeAt(0)-97,y=8-Number(sq[1]);
   await p.mouse.click(box.x+box.width*((reverse?7-x:x)+.5)/8,box.y+box.height*((reverse?7-y:y)+.5)/8);
 }
 await p.waitForTimeout(300)
};

await act('menu(pageFor("plan_eMinor~1"))');
const unit=p.locator('.plan-unit').filter({has:p.locator('.seminar-decision')});
if(!(await unit.evaluate(e=>e.open)))await unit.locator('summary').first().click();
await unit.locator('.seminar-decision').filter({hasText:'1919 · 19…'}).click();
await play('a8b8');
assert.equal(await p.locator('.study-pick').count(),1);
const base=await act('ground.getFen()');
await p.reload();await p.waitForFunction(()=>window.__courseReady);
await p.locator('.hub-course .eg-learn').last().click();
assert.equal(await act('mode'),'seminar');
assert.equal(await act('ground.getFen()'),base);
await play('f8b8');
await p.click('.retry-moves');await play('f8b8');
const card='Object.values(saved.mistakeCards).find(c=>c.seminar)';
const data=await act(card);
assert.equal(data.source,1);assert.equal(data.streak,1);
assert.deepEqual(data.choices,['a8b8']);
assert.equal(data.due-data.updated,14400000);
await act('language=0;'+card+'.due=1; showHub()');
await p.locator('.hub-course .eg-review').last().click();
assert.equal(await act('mode'),'mistakes');
assert.match(await p.locator('#course').innerText(),/白方推 h4/);
assert.equal(await act('ground.getFen()'),base);
await play('f8b8');
assert.match(await p.locator('.mist-explanation').innerText(),/h4 和 f4/);
assert.equal(await p.locator('.mist-trace .fail').count(),1);
assert.equal(await act(card+'.streak'),2);
console.log('PASS practical game → missed rook → resume from hub → four-hour recall → Chinese explanation and played move');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
