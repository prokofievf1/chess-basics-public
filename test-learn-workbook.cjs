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
await play('c7d7');await p.waitForFunction(()=>saved.endgames.session.ply===5,null,{timeout:3500});
await assertBlind();
await play('d7d8');await p.waitForSelector('.eg-stats',{timeout:3500});
assert.ok((await session()).done);assert.ok(await p.locator('.eg-theory').isVisible());
assert.match(await p.locator('.course-heading h1').innerText(),/—/);
console.log('PASS workbook, initial opponent move, three decisions, resume, debrief')
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
