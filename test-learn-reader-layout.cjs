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
for(const [width,height] of [[320,568],[390,844],[844,390],[1265,658]]){
 await p.setViewportSize({width,height});
 for(const id of ['plan_eKing~1','plan_eDeep~3','plan_pCenter~1']){
   await act("topic('"+id+"');if(mode==='rules')start()");
   await p.click('.eg-book-switch');
   for(let i=0;i<9;i++){
     await act('language='+i+';render()');
     await p.keyboard.press('ArrowRight');
     const d=await p.evaluate(async()=>{
       await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
       const info=[...document.querySelectorAll('.course-board-side,.course-board-side button,.course-board-holder,.course-heading,.course-panel,.reader-tools,.reader-notation')].filter(n=>n.offsetWidth&&(!n.hidden&&n.getBoundingClientRect().right>innerWidth+1||!n.matches(".reader-notation")&&n.scrollWidth>n.clientWidth+3||n.getBoundingClientRect().bottom>innerHeight+1||n.getBoundingClientRect().left< -1)).map(n=>n.className+' '+n.scrollWidth+'/'+n.clientWidth+' '+n.getBoundingClientRect().bottom);
       const panel=document.querySelector('.line-reader');
       const a=panel.querySelector('.reader-notation [aria-current]')?.getBoundingClientRect(),l=panel.querySelector('.reader-notation').getBoundingClientRect();if(a&&(a.x<l.x-1||a.right>l.right+1))info.push('active outside');if(panel.clientHeight<115)info.push('short panel '+panel.clientHeight);
       return info
     });
     if(d.length)errors.push([width,i,id,d.join(',')]);
   }
   await p.click('#home')
 }
 console.log(width,errors.length,errors.at(-1))
};
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
