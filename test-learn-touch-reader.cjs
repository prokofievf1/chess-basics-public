const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
const server=require('http').createServer((req,res)=>{const file='ui'+new URL(req.url,'http://localhost').pathname;if(file.includes('..')||!fs.existsSync(file)){res.writeHead(404);res.end();return}if(file.endsWith('.svg'))res.setHeader('content-type','image/svg+xml');if(file.endsWith('.wasm'))res.setHeader('content-type','application/wasm');fs.createReadStream(file).pipe(res)});await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:1250,height:800}});
 p.setDefaultTimeout(20000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,200))});
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 await p.waitForFunction(()=>window.__courseReady);
 const act=async s=>p.evaluate(s);
 await act("language=2;render()");
await p.setViewportSize({width:320,height:568});
await act("topic('plan_pCenter~1');if(mode==='rules')start()");
await p.locator('.eg-book-switch').tap();
const frame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
for(const [width,height] of [[320,568],[360,740],[390,844]]){
 await p.setViewportSize({width,height});
 for(let i=0;i<9;i++){
   await act("language="+i+";render()");await frame();await frame();
   const metrics=await act(`(()=>{
     const get=s=>document.querySelector('.course-book '+s).getBoundingClientRect();
     const m=get('.reader-notation [aria-current]'),strip=get('.reader-notation'),paragraph=get('article p');
     return [Math.floor(m.left-strip.left),Math.floor(strip.right-m.right),Math.floor(innerHeight-paragraph.top),Math.floor(strip.height)]
   })()`);
   if(metrics[0]<-1||metrics[1]<-1||metrics[2]<24||metrics[3]>45)errors.push([width,i,metrics]);
 }
}
await p.setViewportSize({width:320,height:568});await frame();
const tools=p.locator('.course-book .reader-tools button'),selected=p.locator('.reader-notation [aria-current]');
const initial=await selected.textContent(),holder=p.locator('.course-board-holder'),rect=await holder.boundingBox();
for(const step of [0,1,1,0]){
 await tools.nth(step).tap();await frame();
 const now=await holder.boundingBox();
 assert.deepEqual(now,rect);
 assert.equal(await act('scrollY'),0);
 assert.equal(await selected.count(),1);
}
assert.equal(await selected.textContent(),initial);
console.log('Nine languages, three phone sizes, touch navigation and fixed board');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
