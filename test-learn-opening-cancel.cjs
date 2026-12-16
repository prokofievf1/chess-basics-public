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

 const input=p.locator('.ac-file'),dialog=p.locator('.ac-import-progress');
 const fixture=Array.from({length:2000},(_,i)=>'[Event "Book '+i+'"]\n1.e4 e5 2.Nf3 Nc6 *').join('\n');
 await input.setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from(fixture)});
 await pick.waitFor();await btn();await dialog.waitFor();
 await p.keyboard.press('Escape');
 await dialog.waitFor({state:'detached'});
 assert.match(await p.locator('.ac-import').innerText(),/Import cancelled/);
 assert.equal(await p.locator('.ac-entry').count(),0);
 await p.locator('.ac-range input').last().fill('2');
 await btn();await p.locator('#home').click();await p.locator('.hub-opening .eg-learn').waitFor();
 assert.equal(await dialog.count(),0);console.log('Cancel cleanly then import a subset without a race with Home');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
