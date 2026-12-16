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

const states=[[2,'4…','g4f3'],[2,'6.','f1c4'],[2,'7…','d8e7'],[9,'12…','a8d8'],[19,'13.','d1d7'],[19,'14.','h1d1']];
for(const [chapter,label,u] of states){
 await act('Courses.chapterStart(pages['+chapter+'][0])');
 const game=p.locator('.course-panel .seminar-example').filter({hasText:'1858 · '+label});
 await game.click();
 assert.equal(await act('ground.state.orientation'),label.endsWith('…')?'black':'white');
 assert.equal(await p.locator('.study-summary,.study-score').count(),0);
 await play(u);
 await p.waitForSelector('.study-clean',{timeout:3500});
 assert.ok((await p.locator('.lesson-reason').innerText()).length>40);
 await p.click('.seminar-head .eg-book-switch');
 await p.locator('.lesson-alt summary').first().click();
 await p.locator('.lesson-alt[open] [data-step]').last().click();
 await p.locator('.branch-return').click();
 console.log(label,u,'OK')
}
await p.reload();await p.waitForFunction(()=>window.__courseReady);
assert.equal(await act("Object.values(saved.seminarPractice).filter(r=>r.done).length"),6);;
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
