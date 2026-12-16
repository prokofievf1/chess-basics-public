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
const id=await act(`(()=>{
 Endgames.open();
 const line=EndgameData.find(q=>q.id==='c69d97468d05');
 saved.endgames.records[line.id]={stage:1,due:Date.now()-400,lastK:3,errors:[]};
 showHub();return line.id
})()`);
const review=()=>p.locator('.hub-course .eg-review').last().click();
await review();
const session=()=>act('saved.endgames.session');
const s=await session();assert.equal(s.id,id);
const line=await act('Endgames.transform(EndgameData.find(x=>x.id===saved.endgames.session.id),saved.endgames.session.k^1)');
const play=async u=>{
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const old=await p.locator('#course-board').elementHandle();
 const b=await p.locator('#course-board').boundingBox();
 for(const n of [0,2]){const x=u.charCodeAt(n)-97,y=8-Number(u[n+1]);await p.mouse.click(b.x+((line.side==='w'?x:7-x)+.5)*b.width/8,b.y+((line.side==='w'?y:7-y)+.5)*b.height/8)}
 if(u.length===5)await p.locator('dialog[open] button').filter({hasText:'='+u[4].toUpperCase()}).first().click();
 await old.waitForElementState('hidden',{timeout:3500});
};
await play('h8a8');await play('a8a7');
const rows=p.locator('.eg-resolution .eg-bar'),state=await session();
assert.equal(await rows.count(),6);
assert.match(await p.locator('.eg-theory').innerText(),/rook on h7/);
for(let i=0;i<6;i++){
 await rows.nth(i).locator('button').first().click();
 assert(await p.locator('.eg-branch-prev').isDisabled());
 await p.keyboard.press('ArrowLeft');
 assert(await rows.nth(i).locator('button').first().getAttribute('aria-current'));
 if(i%2)await p.locator('.eg-branch-next').click();else await p.keyboard.press('End');
 assert(await p.locator('.eg-branch-next').isDisabled());
 assert.deepEqual(await act('ground.state.lastMove'),['a7','h7']);
 assert.match(await p.locator('.eg-inspect-controls').innerText(),/Rook against king/);
 if(i%2)await p.locator('.eg-inspect-controls button').first().click();else await p.keyboard.press('Escape');
 assert.deepEqual(await act('ground.state.lastMove'),['a8','a7']);
 assert.deepEqual(await session(),state)
}
console.log('PASS all six replies, rook capture and return to check');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
