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
await act("Mistakes.put(2,new Chess().fen(),['e2e4']);Mistakes.begin(2)");
const play=async u=>{
 await p.waitForSelector('cg-board');
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const r=await p.locator('cg-board').first().boundingBox();
 for(const n of [0,2])await p.mouse.click(r.x+(u.charCodeAt(n)-96.5)*r.width/8,r.y+(8.5-Number(u[n+1]))*r.height/8)
};

const hint=p.locator('.mist-hint'),san=p.locator('.mist-san');
await hint.click();assert.equal(await act('ground.state.drawable.autoShapes[0].orig'),'e2');
assert.equal(await act('ground.state.drawable.autoShapes[0].dest'),undefined);
assert.equal(await san.isVisible(),false);
await act('language=1;render()');
await hint.click();assert.equal(await san.innerText(),'e4');
assert.equal(await act('ground.state.drawable.autoShapes[0].dest'),'e4');
await play('e2e4');
await p.waitForFunction(()=>app.querySelector('[role=status]')?.innerText.length>0);
assert.equal(await act('Mistakes.due()[0].streak'),0);
await play('e2e4');await p.waitForSelector('.mist-due');
assert.equal(await act('Object.values(saved.mistakeCards).map(c=>c.due-c.updated)[0]'),14400000);
console.log(await p.locator('.mist-due').innerText());
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
