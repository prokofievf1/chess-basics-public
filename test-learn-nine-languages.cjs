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
await p.setViewportSize({width:320,height:568});
await act("topic(pages[pageFor('fork')].find(k=>themeFor(k)==='fork'&&questions[k][0].line?.length===3));start();helpAvailableAt=0");
const labels= new Set(), tasks=new Set();
for(let i=0;i<9;i++){
 await act('language='+i+';render()');
 const [panel,...strings]=await act(`[document.querySelector('.course-panel').innerText, questionText({goal:'patternMate'}),Studio.L('主线','主線','Main line'),Studio.L('变化','變化','Variation')]`);
 assert.ok(!panel.includes('undefined'));tasks.add(panel);
 for(const s of strings){assert.ok(s);labels.add(s)}
}
assert.equal(tasks.size,9);
assert.equal(labels.size,27);
console.log('Nine localized tasks and mate, main line and variation labels');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
