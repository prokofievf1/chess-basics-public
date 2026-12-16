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
const audit=await act(`(()=>{
const failures=[],rows=new Set(),books=new Map();
for(const lang of [0,1,2,3,4,5,6,7,8]){
 language=lang;
 for(let p=0;p<pages.length;p++){
   for(const [idx,link] of GameSeminars.examples(p).entries()){
     try{
       link.click();
       const label=app.querySelector('.study-question')?.textContent?.trim();
       if(!label||label.includes('undefined')||mode!=='seminar'||app.querySelector('.study-choices,.study-score,.ply-info,.study-summary')||!ground.state.movable.color)throw Error(label||mode);
       if(ground.state.orientation!==ground.state.movable.color)throw Error('wrong side');
       rows.add(p+'-'+idx);books.set(p,(books.get(p)||0)+1)
     }catch(e){failures.push([lang,p,idx,e.message])}
   }
 }
}
return [rows.size,books.size,failures.slice(0,8),failures.length]
})()`);console.log(audit);assert.equal(audit[3],0);assert.ok(audit[0]>=50);
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
