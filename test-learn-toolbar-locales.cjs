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

 const bad=[];
 for(const w of [320,360,375,390,412,480,540,568,640,750,751,800,1024,1141,1280]){
  const h=w>=568&&w<=800?360:800;
  await p.setViewportSize({width:w,height:h});
  for(let i=0;i<9;i++){
   const issues=await p.evaluate(i=>{language=i;toolbar();return [...document.querySelectorAll('#top button')].map(e=>{
     const range=document.createRange();range.selectNodeContents(e);
     return range.getClientRects().length>1||e.scrollWidth-e.clientWidth>1||e.getBoundingClientRect().right>innerWidth+1?e.textContent:null
   }).filter(Boolean)},i);
   if(issues.length)bad.push([w,i,issues]);

  }
 }
 assert.deepEqual(bad,[]);console.log('Nine-language navigation across 15 portrait, landscape and desktop widths stays on one line');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
