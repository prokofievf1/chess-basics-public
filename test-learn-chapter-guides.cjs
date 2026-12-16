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
const overview=await act(`(()=>{
const chapters=[...Courses.list(2),...Courses.list(4)],unique=new Set();
for(const pg of chapters){
 page=pg;key=pages[page][0];mode='chapter';
 for(language=0;language<9;language++){
 render();
 const goal=app.querySelector('.chapter-question')?.textContent;
 if(!goal||goal.includes('undefined'))throw Error(pg+' / '+language);
 unique.add(goal);
 if(app.querySelectorAll('.chapter-game').length<6)throw Error('Missing examples '+pg)
 }
}
language=2;return [chapters.length,unique.size]})()`);
console.log(overview);
assert.equal(overview[0],22);
assert(overview[1]>=190);
await act('menu(pageFor("plan_eTrade~1"))');
await p.locator('.chapter-game').filter({hasText:'Bönsch'}).click();
assert.equal(await act('item.study.id'),'conversion2001');
await p.locator('.course-heading button').last().click();
assert.equal(await act('mode'),'menu');
await act('Courses.chapterStart("plan_hole~1")');
await p.click('.chapter-reader .eg-advance');
assert.equal(await act('mode'),'model');
await p.click('.eg-book-switch');
assert.equal(await act('mode'),'rules');
await p.click('.model-enter');
assert.equal(await act('mode'),'model');
console.log('Chapter guide → first game → full line → decision OK');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
