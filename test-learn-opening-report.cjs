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

 const input=p.locator('.ac-file'),supply=(text)=>input.setInputFiles({name:'Cut.pgn',mimeType:'text/plain',buffer:Buffer.from(text)});
 await supply('[Event "A"]\n1.e4 {cut');await pick.waitFor();
 await supply('[Event "B"]\n1.d4 d5 (1...Nf6.2.c4) (1...d4) 2.c4 (2.Nf3 Z0 3.e3) *\n[Event "C"]\n1.Qh9 *\n[Event "D"]\n1.e4 {cut');
 await pick.locator('option').first().filter({hasText:'3'}).waitFor({state:'attached'});
 await btn();
 const result=p.locator('.ac-import-result');await result.waitFor();
 await result.locator('summary').click();
 await result.locator('pre').filter({hasText:'Joined moves'}).waitFor();
 assert.match(await result.innerText(),/Variation practice stops before this move · 1...d4/);
 assert.match(await result.innerText(),/reading only · 2...Z0/);
 assert.match(await result.innerText(),/#2 · Unrecognized move · Qh9/);
 assert.match(await result.innerText(),/#3 · Incomplete record/);
 assert.match(await result.innerText(),/2 main lines/);
 console.log('Import report distinguishes skipped, recovered and valid games after changing selection');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
