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
 const box=await p.locator('#course-board cg-board').boundingBox();
 const reverse=await act('ground.state.orientation==="black"');
 for(const sq of u.match(/../g)){
   const x=sq.charCodeAt(0)-97,y=8-Number(sq[1]);
   await p.mouse.click(box.x+box.width*((reverse?7-x:x)+.5)/8,box.y+box.height*((reverse?7-y:y)+.5)/8);
 }
 await p.waitForTimeout(100);
};

for(const id of ['plan_hole~8','posChapter0Test']){
 await act('topic("'+id+'")');
 assert.equal(await act('mode'),'play');
 const label=()=>p.locator('#task-prompt').innerText();
 assert.match(await label(),/what move/i);
 assert.ok(await p.locator('.plan-options').isHidden());
 const u=await act('item.moves[0]');
 if(id.includes('Test')){
   await p.click('#hint');
   assert.doesNotMatch(await label(),/what move/i);
   assert.ok(await p.locator('.plan-options').isHidden());
   await p.click('#hint');
   assert.ok(await p.locator('.plan-options').isVisible());
   await p.click('#appearance');await p.locator('#language').selectOption('6');await p.click('#settings-close');
   assert.ok(await p.locator('.plan-options').isVisible());
   assert.equal(await act('assisted'),true);
 }
 await play(u);
 assert.equal(await act('solved'),true);
 assert.equal(await act('scores[0]'),id.includes('Test')?6:10);
 assert.ok(await p.locator('.plan-line').isVisible())
}
console.log('Independent recall and two levels of guidance pass');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
