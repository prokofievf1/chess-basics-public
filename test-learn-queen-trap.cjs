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
 const line=EndgameData.find(q=>q.id==='fccdf080da32');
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
await play('h2h7');await play('b5b6');await play('h7a7');
assert.ok((await session()).done);
const snap=await session();
await p.locator('.eg-line button').nth(2).click();
assert.match(await p.locator('.eg-theory').innerText(),/Qxc7 is stalemate/);
await p.locator('.eg-stalemate button').click();
assert.match(await p.locator('.eg-inspect-controls').innerText(),/Stalemate/);
assert.deepEqual(await act('ground.state.lastMove'),['h7','c7']);
await p.locator('.eg-inspect-controls button').first().click();
assert.deepEqual(await act('ground.state.lastMove'),['b7','a8']);
assert.deepEqual(await session(),snap);
console.log('PASS queen capture stalemate, return and score');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
