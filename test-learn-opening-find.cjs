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

 const lines=['[Event "A"]\n1.Nf3 d5 2.d4 Nf6 (2...c5 {Gambit}) 3.c4 *','[Event "B"]\n1.d4 d5 2.Nf3 e6 {Transposed} *'];
 await p.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from(lines.join('\n'))});
 await btn();await p.locator('.ac-entry .study-name').first().click();await p.locator('.reader-entry .study-name').first().click();
 await p.getByText('2. d4',{exact:true}).click();await p.locator('.ac-find').click();
 const list=p.locator('.ac-found');
 assert.deepEqual((await list.locator('summary').allTextContents()).sort(),['Nf6 · 1','c5 · 1','e6 · 1']);
 await list.getByText('e6 · 1').click();await list.locator('details[open] button').first().click();
 assert.match(await p.locator('.ac-panel').innerText(),/Transposed/);
 await p.locator('.ac-foot button').first().click();
 assert.equal(await p.locator('.annotated-score [aria-current]').innerText(),'2. d4');
 await p.locator('.ac-find').click();await list.getByText('c5 · 1').click();await list.locator('details[open] button').first().click();
 assert.match(await p.locator('.ac-panel').innerText(),/Gambit/);
 console.log('Transposing move orders and read-only alternatives found by position with return to the exact move');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
