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
for(const width of [320,360,390,750,751,800,1001,1024,1140,1141,1265]){
await p.setViewportSize({width,height:700});
for(let i=0;i<9;i++){
 const check=await act(`(()=>{language=${i};toolbar();const top=$('top');return [top.offsetHeight,top.scrollWidth,Array.from(top.querySelectorAll('button')).filter(b=>b.scrollWidth>b.offsetWidth+1||b.getBoundingClientRect().right>innerWidth+1).map(b=>b.id)]})()`);
 if(check[2].length||check[1]>width+2||check[0]>67)errors.push([width,i,check])
}
}
await p.setViewportSize({width:360,height:720});
await act("Mistakes.put(2,new Chess().fen(),['e2e4']);Mistakes.open()");
for(let i=0;i<9;i++){
 await act('language='+i+';render()');
 const report=await act("[app.innerText.slice(0,320),app.scrollWidth,app.clientWidth]");
 console.log(i,report[0].slice(0,42),report[1],report[2]); 
 if(i!==2)assert.doesNotMatch(report[0],/Beginner & strategy|Game drills|Due |Games & scanning|Retry due mistakes|Mastered /);
 assert.ok(report[1]<=report[2]+2);

 await p.locator('.mist-source').nth(2).click();
 const label=await act("app.innerText");
 if(i!==2)assert.doesNotMatch(label,/Find the best move|Tactics|Back/);
 await p.locator('.course-heading button').last().click()
}
console.log("PASS localized mistake index and training")
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
