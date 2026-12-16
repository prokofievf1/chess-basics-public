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
 await p.locator('.ac-file').setInputFiles({name:'A.pgn',mimeType:'text/plain',buffer:Buffer.from('[White "Alpha"]\n1.e4 *\n[White "Beta"]\n1.d4 *\n[White "Alpha"]\n1.c4 *')});
 await pick.waitFor();assert.equal(await pick.locator('option').count(),3);
 const limits=p.locator('.ac-range input');
 await limits.first().fill('3');await limits.last().fill('1');await btn();
 await p.locator('.ac-import p').filter({hasText:'1–3'}).waitFor();
 await pick.selectOption({index:1});assert(!await limits.first().isVisible());
 assert(await act("document.querySelector('.ac-import').scrollWidth<=document.querySelector('.ac-import').clientWidth+1"));
 await btn();
 const result=p.locator('.ac-import-result');await result.waitFor();assert.match(await result.innerText(),/2 main lines/);
 await p.locator('.ac-entry .study-name').first().click();assert.equal(await p.locator('.reader-entry .study-name').count(),2);
 console.log('Selected chapter imported both nonadjacent lines and ignored an old range');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
