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
const book=p.locator('.eg-book-switch'),snap=()=>act('JSON.stringify([saved.attempts,saved.reviewLog,saved.mistakeCards,saved.best,number,scores,board.fen()])');
for(const [i,width] of [[4,1265],[2,390],[1,390]]){
 await p.setViewportSize({width,height:width===390?844:658});
 const id=await act(`(()=>{const id=Courses.list(${i}).flatMap(k=>pages[k]).find(x=>questions[x]?.length>=3&&(${i}===1?questions[x][0].line?.length>1&&!questions[x][0].drill:questions[x][0].strategy));topic(id);if(mode==='rules')start();return id})()`);
 console.log(id,await act('mode'));
 const base=await snap(),fen=await act('ground.getFen()');
 await book.click({timeout:3000});assert.equal(await act('mode'),'lineRead');
 assert.ok(await p.locator('.line-reader .reader-tools').isVisible());
 assert.equal(await act('ground.getFen()'),fen);
 await p.keyboard.press('ArrowRight');assert.notEqual(await act('ground.getFen()'),fen);
 if(i!==1){
 assert.ok(await p.locator('.reader-facts').count());
 assert.ok(await p.locator('.reader-tools').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
}await p.keyboard.press('ArrowLeft');assert.equal(await act('ground.getFen()'),fen);
 await p.keyboard.press('Escape');
 assert.equal(await snap(),base);assert.equal(await act('mode'),'play');
 await book.click();await p.keyboard.press('n');assert.equal(await snap(),base);
 assert.notEqual(await act('ground.getFen()'),fen);
 await book.click();assert.equal(await act('number'),1);
 assert.equal(await act('mode'),'play');assert.equal(await act('Object.keys(saved.reviewLog||{}).length'),0);
 assert.equal(await act('Object.keys(saved.mistakeCards||{}).length'),0);
 console.log('PASS',id,width,'read, arrows, exit, continue and switch')
};
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
