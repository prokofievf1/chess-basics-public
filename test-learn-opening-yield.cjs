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

 await p.setViewportSize({width:360,height:740});
 const pick=p.locator('.ac-sections'),btn=()=>p.getByRole('button',{name:'Import course',exact:true}).click();
 await p.locator('.hub-card').nth(1).click();
 await p.getByText('＋ Import course',{exact:true}).click();

 await p.evaluate(()=>{window.Worker=undefined});const file={name:'Deep.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Long"]\n1.e4 '+'(1.d4 d5 2.c4 e6 {Structure}) '.repeat(35000)+'e5 *')};
 p.setDefaultTimeout(15000);
 await p.locator('.ac-file').setInputFiles(file);await pick.waitFor();
 await btn();await p.locator('.ac-import-progress').waitFor();

 const meter=p.locator('.ac-import-progress p');
 await meter.filter({hasText:/Parsing/}).waitFor();
 assert.match(await meter.innerText(),/%/);const fraction=await p.locator('.ac-import-progress progress').evaluate(e=>e.value);assert(fraction>0&&fraction<1);
 console.time('Cancel');await p.locator('.ac-import-progress button').click();await p.locator('.ac-import p').filter({hasText:/cancelled/i}).waitFor();console.timeEnd('Cancel');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
