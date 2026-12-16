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
for(const [chapter,index,seq,san] of [[11,1,['d7d5'],'d5#'],[16,6,['h5f7'],'Qf7#'],[18,6,['g4c8','c3d5','c8e6'],'Qe6#']]){
 await p.setViewportSize({width:chapter===16?375:1250,height:800});
 await act('Courses.chapterStart(pages['+chapter+'][0])');
 await p.locator('.course-panel .seminar-example').nth(index).click();
 const prior=await act('Object.keys(saved.seminarMoves||{}).length');
 for(const u of seq)await play(u);
 await p.waitForSelector('.mate-note',{timeout:3500});
 assert.equal(await act('Object.keys(saved.seminarMoves||{}).length'),prior+seq.length);
 assert.ok(await act("Object.values(saved.seminarPractice).every(x=>x.done)"));
 assert.equal(await p.locator('.retry-moves').count(),0);
 assert.ok((await p.locator('.study-position').innerText()).includes(san));
 assert.ok((await p.locator('.first-score').innerText()).includes(seq.length+' / '+seq.length+' · 100%'));
 const final=await act('ground.getFen()');
 await p.locator('.reader-nav button').nth(1).click();
 assert.notEqual(await act('ground.getFen()'),final);
 await p.locator('.reader-nav button').nth(2).click();
 assert.equal(await act('ground.getFen()'),final);
 await p.locator('.lesson-switch button').first().click();
 await p.waitForSelector('.study-summary');
 console.log('PASS',san,seq.length,'decisions, game move and replay separate')
};
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
