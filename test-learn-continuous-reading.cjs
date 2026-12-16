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
await act("Endgames.open()");
await p.locator('.course-volume').first().click();
await p.locator('.eg-chapter').first().click();
const target=p.locator('[data-line="1de175f33219"]');
assert.equal(await target.count(),1);
await p.locator('select[name="rounds"]').selectOption('1');
await p.locator('select[name="study"]').selectOption('solve');
await p.waitForFunction(()=>saved.endgames.preferences.study==='solve');
assert.equal(await target.locator('.eg-score').innerText(),'Illustrated guide');
await target.locator('.eg-enroll').click();
const session=()=>act('saved.endgames.session');
const assertBlind=async()=>{
 assert.equal(await act('ground.state.orientation'),'black');
 assert.equal(await p.locator('.eg-theory,.eg-san,.eg-demonstration,.branch-move,.eg-advance').count(),0);
 assert.doesNotMatch(await p.locator('.course-heading h1').innerText(),/—/);
 assert.doesNotMatch(await p.locator('.eg-panel').innerText(),/Hold the draw|Play to win/);
 assert.equal(await act('ground.state.drawable.autoShapes.length'),0);
};
const play=async u=>{
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const b=await p.locator('#course-board').boundingBox();
 for(const off of [0,2])await p.mouse.click(b.x+(104.5-u.charCodeAt(off))*b.width/8,b.y+(Number(u[off+1])-.5)*b.height/8)
};
await assertBlind();
assert.equal((await session()).ply,1);
assert.deepEqual(await act("ground.state.lastMove"),['d5','c5']);
await play('d7c7');await p.waitForFunction(()=>saved.endgames.session.ply===3,null,{timeout:3500});
await assertBlind();
await p.reload();await p.waitForFunction(()=>window.__courseReady);await p.setViewportSize({width:390,height:844});
await p.locator('.hub-course .eg-learn').last().click();await assertBlind();
assert.equal((await session()).ply,3);
const before=await session(),fen=await act('ground.getFen()');
const book=p.locator('.eg-book-switch');
await book.click();assert.equal(await book.getAttribute('aria-pressed'),'true');
assert.equal(await act('ground.getFen()'),fen);
assert.equal(await act('ground.state.orientation'),'black');
assert.ok(await p.locator('.eg-theory').isVisible());
await p.keyboard.press('End');
assert.notEqual(await act('ground.getFen()'),fen);
await book.click();assert.deepEqual(await session(),before);await assertBlind();
assert.equal(await act('ground.getFen()'),fen);
await book.click();const title=await p.locator('.course-heading h1').innerText();
await p.keyboard.press('Space');await p.waitForFunction(t=>document.querySelector('.course-heading h1').innerText!==t,title,{timeout:2500});
assert.equal(await book.getAttribute('aria-pressed'),'true');
assert.deepEqual(await session(),before);
await book.click();
assert.notEqual((await session()).id,before.id);
assert.equal(await book.getAttribute('aria-pressed'),'false');
assert.deepEqual(await act('saved.endgames.paused["1de175f33219-learn"]'),before);
assert.equal(await act('Object.keys(saved.endgames.records).length'),0);
console.log('PASS workbook, chapter reading, next position and resuming retained black turn');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
