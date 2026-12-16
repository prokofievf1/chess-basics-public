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

 const line='[Event "Center"]\n[FEN "8/pp3ppp/4p3/2p5/2PP4/8/PP3PPP/8 w - - 0 1"]\n{Isolated pawn diagram} *\n[Event "Center"]\n[PlyCount"2"]\n1.d4 d5 *';
 await p.locator('.ac-file').setInputFiles({name:'Demo.pgn',mimeType:'text/plain',buffer:Buffer.from(line)});
 await btn();await p.locator('.ac-import-result').waitFor();
 assert.match(await p.locator('.ac-import-result').innerText(),/1 main lines/);
 await p.locator('#home').click();await p.locator('.hub-opening .eg-learn').click();
 await p.getByText('Isolated pawn diagram',{exact:true}).waitFor();
 assert.equal(await p.locator('cg-board piece.pawn:visible').count(),14);
 assert.equal(await p.locator('cg-board piece.king:visible').count(),0);
 await p.locator('.ac-intro-next').click();await p.locator('.ac-recall').waitFor();
 assert.equal(await p.locator('cg-board piece.king:visible').count(),2);
 console.log('Diagram with 14 pawns remained read-only then yielded to a normal legal move lesson');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
