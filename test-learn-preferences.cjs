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
await p.setViewportSize({width:390,height:844});
const change=async n=>{
 await p.locator('#appearance').click();
 await p.locator('#language').selectOption(String(n));
 await p.locator('#settings-preferences select').nth(4).selectOption(n===7?'hide':'show');
 await p.locator('#settings-close').click()
};
await act("topic('plan_pCenter~1');if(mode==='rules')start()");
await p.locator('.eg-book-switch').click();
await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');
const fen=()=>act('ground.getFen()'),position=await fen();
await change(7);assert.equal(await fen(),position);
await p.locator('#home').click();await act("topic(pages[pageFor('fork')].find(k=>themeFor(k)==='fork'&&questions[k][0].line?.length===3));start()");
await p.locator('#hint').click();await change(2);
assert.equal(await act('hintVisible'),true);assert.ok(await p.locator('#coaching-hint').isVisible());
await p.locator('#home').click();await p.locator('.hub-card').nth(1).click();
await p.getByText('＋ Import course',{exact:true}).click();
await p.locator('.ac-file').setInputFiles({name:'Temporary.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "A"]\n1.e4 e5 *\n[Event "B"]\n1.d4 d5 *')});
await p.locator('.ac-sections').waitFor();await p.locator('.ac-range input').first().fill('2');
await p.locator('.ac-import .obrow select').first().selectOption('b');
await change(0);
assert.equal(await p.locator('.ac-range input').first().inputValue(),'2');
assert.equal(await p.locator('.ac-import .obrow select').first().inputValue(),'b');
assert.equal(await p.locator('.ac-file').evaluate(f=>f.files[0].name),'Temporary.pgn');
await p.getByRole('button',{name:'导入课程',exact:true}).click();await p.locator('.ac-bar').waitFor();
assert.equal(await p.locator('.ac-entry').count(),1);
console.log('Reader position, hint, file, range and side preserved through preferences');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
