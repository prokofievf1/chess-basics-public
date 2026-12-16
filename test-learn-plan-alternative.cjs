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
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const box=await p.locator('.course-board-holder cg-board').boundingBox();
 const reverse=await act('ground.state.orientation==="black"');
 for(const sq of u.match(/../g)){
   const x=sq.charCodeAt(0)-97,y=8-Number(sq[1]);
   await p.mouse.click(box.x+box.width*((reverse?7-x:x)+.5)/8,box.y+box.height*((reverse?7-y:y)+.5)/8);
 }
 await p.waitForSelector('.plan-alternative,.mist-reference',{timeout:3500});
};

const id='plan_battery~8';
const info=await act(`(()=>{
 topic("plan_battery~8");
 const n=questions[key].findIndex(x=>x.idx===26);
 if(n!==number)jumpQuestion(n);
 const chosen=StrategyCourse.alternatives(item).find(x=>x.ok&&x.path.length>1);
 return [number,item.mirror,chosen.path[0],item.moves[0],item.fen]
})()`);
assert(info[1]>0);
await play(info[2]);
assert.equal(await act('solved'),true);
assert.equal(await act('scores[number]'),10);
assert.equal(await act('takenLine[0]'),info[2]);
const line=p.locator('.plan-alternative');
assert.ok(await line.isVisible());
const position=async u=>act('(()=>{const b=new Chess(item.fen);playUci(b,"'+u+'");return b.fen().split(" ")[0]})()');
assert.equal(await act('ground.getFen()'),await position(info[2]));
await p.click('.plan-compare button:first-child');
assert.equal(await act('ground.getFen()'),await position(info[3]));
await p.reload();await p.waitForFunction(()=>window.__courseReady);await act('topic("plan_battery~8")');
assert.equal(await act('takenLine[0]'),info[2]);
assert.ok(await line.isVisible());
assert.equal(await act('ground.getFen()'),await position(info[2]));
console.log('Alternate moves in mirrored independent tests and recovery',info.slice(0,4));
await act('openRecordedQuestion(recordForScore(key,number,10,item),"play")');
assert.ok(await p.locator('.reference-explanation').isHidden());
await p.locator('.lesson-options button').first().click();
assert.ok(await p.locator('.reference-explanation').isVisible());
await act('Mistakes.put(0,item.fen,item.moves,{topic:key,question:number});Mistakes.begin(0,[key])');
await play(info[2]);
assert.ok(await p.locator('.mist-reference').isVisible());
assert.equal(await act('Mistakes.due().length'),0);
console.log('History separates original explanation; a due card accepts the same alternative');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
