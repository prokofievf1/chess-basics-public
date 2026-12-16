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
await act("topic(pages[pageFor('fork')].find(k=>themeFor(k)==='fork'&&questions[k][0].line?.length===3))");
for(const [width,height] of [[320,568],[360,670],[1265,658]]){
await p.setViewportSize({width,height});
for(let i=0;i<9;i++){
await act("language="+i+";start();helpAvailableAt=0;render()");
for(const click of ['','#hint','#hint','.study-next','#show-solution','.repeat-now','.repeat-exit','.continue']){
if(click==='#show-solution')await act('helpAvailableAt=0;render()');
if(click)await p.click(click,{timeout:5000});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
let info=await act(`[...document.querySelectorAll('.course-board-side,.course-board-side button,.course-board-holder,.course-heading,.course-panel')].filter(n=>n.offsetWidth&&(!n.hidden&&n.getBoundingClientRect().right>innerWidth+1||n.scrollWidth>n.clientWidth+3||n.getBoundingClientRect().bottom>innerHeight+1||n.getBoundingClientRect().left< -1)).map(n=>n.className+' '+n.scrollWidth+'/'+n.clientWidth+' '+n.getBoundingClientRect().bottom)`);
if(info.length)errors.push([width,i,click,info.join(',')])
}
}
console.log('checked',width)
}
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
