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
await act("Endgames.open(); saved.endgames.preferences={study:'solve',rounds:1};saved.endgames.session={id:'8aa0621067c3',queue:[],kind:'learn',study:'solve',round:1,rounds:1,k:1,ply:0,errors:[]};showHub()");
const enter=()=>p.locator('.hub-course .eg-learn').last().click();
await enter();
const session=()=>act('saved.endgames.session');
const play=async u=>{
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const b=await p.locator('#course-board').boundingBox();
 for(const off of [0,2])await p.mouse.click(b.x+(104.5-u.charCodeAt(off))*b.width/8,b.y+(Number(u[off+1])-.5)*b.height/8)
};

assert.equal((await session()).id,'8aa0621067c3');
await play('f6e5');
assert.equal((await session()).ply,2);
assert.deepEqual(await act("ground.state.lastMove"),['c5','c6']);
await play('e5d6');
const resume=p.locator('.eg-rejoin');
await resume.waitFor({timeout:3000});
assert.equal((await session()).returnPly,2);
assert.equal(await act('saved.endgames.records["8aa0621067c3"]?.due'),undefined);
await p.reload();await p.waitForFunction(()=>window.__courseReady);await p.setViewportSize({width:390,height:844});await enter();
assert.ok(await resume.isVisible());
assert.deepEqual(await act('ground.state.lastMove'),['e5','d6']);
await resume.click();
assert.deepEqual(await act('ground.state.lastMove'),['b5','b6']);
assert.equal((await session()).ply,2);
await play('e7d8');
assert.ok((await session()).done);
assert.deepEqual((await session()).errors,[]);
assert.equal(await p.locator('.eg-alternatives button').count(),3);
await p.locator('.eg-alternatives button').last().click();
assert.deepEqual(await act('ground.state.lastMove'),['e5','d6']);
const r=await act('saved.endgames.records["8aa0621067c3"]');
assert.equal(r.replay.variations.length,1);assert.deepEqual(Object.keys(r.moves),['0','2']);
console.log('PASS branch, explicit return, resume, replay and scheduling');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
