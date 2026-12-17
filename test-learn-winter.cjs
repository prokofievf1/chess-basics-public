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
 const target=p.locator('cg-board').first();
 await target.waitFor({state:'visible'});
 await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
 const box=await target.boundingBox();
 const reverse=await act('ground.state.orientation==="black"');
 for(const sq of u.match(/../g)){
   const x=sq.charCodeAt(0)-97,y=8-Number(sq[1]);
   await p.mouse.click(box.x+box.width*((reverse?7-x:x)+.5)/8,box.y+box.height*((reverse?7-y:y)+.5)/8);
 }
 await p.locator('.study-clean').waitFor({state:'visible'})
};

for(const [theme,n,u,expected] of [['bishop',9,'c6c5','d4'],['bishop',10,'g7g5','g5'],['bishop',12,'c8g4','gxf3'],['eMinor',19,'f8b8','h4'],['eMinor',23,'c5c4','Rb4']]){
 const id='plan_'+theme+'~1';
 const chapter=await act('pageFor("'+id+'")');
 await act('menu('+chapter+')');
 const panel=p.locator('.plan-unit').filter({has:p.locator('.seminar-decision')});
 if(!(await panel.evaluate(e=>e.open)))await panel.locator('summary').first().click();
 await panel.locator('.seminar-decision').filter({hasText:'1919 · '+n+'…'}).click();
 assert.equal(await act('ground.state.orientation'),'black');
 assert.equal(await p.locator('.study-summary').count(),0);
 await play(u);
 assert.ok((await p.locator('.lesson-reason').innerText()).includes(expected));
 await p.click('.eg-book-switch');
 await p.locator('.lesson-alt[open] [data-step]').last().click();
 await p.click('.branch-return');
 await p.click('.course-heading button:last-child');
 assert.equal(await act('page'),chapter);
 console.log('Winter – Capablanca',chapter,n,u)
};
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
