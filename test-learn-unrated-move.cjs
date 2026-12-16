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
await act('language=2;topic("plan_hole~8")');
const start=await act('ground.getFen()');
const attempt=await act(`(()=>{
 const known=StrategyCourse.alternatives(item).map(x=>x.path[0]);
 const chosen=board.moves({verbose:true}).find(m=>m.lan!==item.moves[0]&&!known.includes(m.lan)&&!m.promotion);
 move(chosen.from,chosen.to);
 return chosen
})()`);
const confirm=async()=>{
 assert.equal(await act('ground.getFen()'),attempt.after.split(' ')[0]);
 assert.equal(await act('assisted'),false);
 assert.equal(await act('ground.state.drawable.autoShapes.some(x=>x.brush==="red")'),false);
 assert.match(await p.locator('#feedback').innerText(),/not evaluated/i);
 assert.ok(await p.locator('#analyze').isVisible())
};
await confirm();await p.reload();await p.waitForFunction(()=>window.__courseReady);await act('language=2;topic("plan_hole~8")');await confirm();
await p.click('#retry-move');
assert.equal(await act('ground.getFen()'),start);
await act('move(item.moves[0].slice(0,2),item.moves[0].slice(2,4))');
assert.equal(await act('scores[number]'),10);
const play=async u=>{
 const box=await p.locator('cg-board').first().boundingBox();
 const reverse=await act('ground.state.orientation==="black"');
 for(const sq of u.match(/../g)){
   const x=sq.charCodeAt(0)-97,y=8-Number(sq[1]);
   await p.mouse.click(box.x+box.width*((reverse?7-x:x)+.5)/8,box.y+box.height*((reverse?7-y:y)+.5)/8);
 }
 await p.waitForTimeout(300)
};

await act('Mistakes.put(0,item.fen,item.moves,{topic:key,question:number});Mistakes.begin(0,[key])');
const before=await act('JSON.stringify(saved.mistakeCards)');
await play(attempt.lan);
assert.equal(await act('ground.getFen()'),attempt.after.split(' ')[0]);
assert.equal(await act('JSON.stringify(saved.mistakeCards)'),before);
await p.click('.mist-neutral',{timeout:3000});
assert.equal(await act('ground.getFen()'),start);
console.log('PASS out-of-book option stays on board with neutral feedback and no penalty after reload');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
