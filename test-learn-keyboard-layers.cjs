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
await p.setViewportSize({width:820,height:1180});
await act("topic('plan_pCenter~1');if(mode==='rules')start()");
await p.locator('.eg-book-switch').click();
await p.locator('.learn-toggle').click();
assert(await p.locator('.learn-rail').isVisible());
await p.keyboard.press('Escape');
assert(await p.locator('.learn-rail').isHidden());
assert.equal(await act('mode'),'lineRead','Escape should only close drawer');
await p.keyboard.press('ArrowRight');
await p.keyboard.press('Escape');assert.equal(await act('mode'),'play');
await p.locator('#home').click();await act('language=0;render()');
await p.locator('.hub-card').nth(1).click();await p.getByText('＋ 导入课程',{exact:true}).click();
await p.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n1.e4 {1} e5 2.Nf3 *')});
for(const name of ['导入课程','学习新路线 · 1'])await p.getByRole('button',{name,exact:true}).first().click();
await p.locator('.eg-book-switch').click();
const current=()=>p.locator('.ac-seek span').textContent();
const before=await current();
await p.locator('.ac-toggle').click();assert.ok(await p.locator('.ac-rail').isVisible());
await p.keyboard.press('End');
assert.equal(await current(),before,'Jumping in the hidden reader');
await p.keyboard.press('Escape');assert(await p.locator('.ac-rail').isHidden());
await p.keyboard.press('End');assert.notEqual(await current(),before);

const back=async(mobile=true)=>assert.equal(await act('dismissStudyLayer('+mobile+')'),true);
await back(false);assert(!await p.locator('.ac-seek').count());
await back();await p.locator('.ac-bar').waitFor();
await back();await p.locator('.hub-card').first().waitFor();
assert.equal(await act('dismissStudyLayer(false)'),false);
await act('Endgames.open()');await p.locator('.learn-card:first-child .eg-learn').click();
const book=p.locator('.eg-book-switch');
await book.click();await p.locator('.learn-toggle').click();
await back(false);assert.equal(await book.getAttribute('aria-pressed'),'true');
await back(false);assert.equal(await book.getAttribute('aria-pressed'),'false');
assert.equal(await act('dismissStudyLayer(false)'),false);
await back();await p.locator('.eg-menu').waitFor();
console.log('Back navigates drawer, book, exercise and course in order');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
