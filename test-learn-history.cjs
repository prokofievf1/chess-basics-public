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
const color='w';const setup=await act(`(()=>{
const id=pages[pageFor('fork')].find(k=>themeFor(k)==='fork'&&questions[k][0].line?.length===3&&questions[k][0].fen.split(' ')[1]==='${color}');
if(!id)throw Error('Missing fixture');
topic(id);return [key,puzzlePath,board.turn()]
})()`);
const [id,line,side]=setup;
const playStep=async(u,selector='#course-board',selected=false)=>{
 await p.locator(selector).waitFor({state:'visible'});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const r=await p.locator(selector).boundingBox();
 for(const off of (selected?[2]:[0,2])){
   const file=u.charCodeAt(off)-97,rank=8-Number(u[off+1]);
   await p.mouse.click(r.x+((side==='w'?file:7-file)+.5)*r.width/8,r.y+((side==='w'?rank:7-rank)+.5)*r.height/8)
 }
};
await playStep(line[0]);await p.waitForFunction(()=>puzzlePly===2&&!busy);
const expectedFen=await act('board.fen()');

await p.click('#hint');await playStep(line[2],'#course-board',true);
await p.waitForFunction(()=>mode==='solution');
const stats=()=>act("Object.values(saved.reviewLog).filter(x=>x.id===key&&x.index===0).map(r=>[r.firstScore,r.score,r.bestScore,r.gradedCount])");
assert.deepEqual(await stats(),[[6,6,6,1]]);
await p.click('.continue');await p.click('.restart-topic');await p.locator('#restart-topic button').last().click();
await playStep(line[0]);await p.waitForFunction(()=>puzzlePly===2&&!busy);
await playStep(line[2]);await p.waitForFunction(()=>mode==='solution');
assert.deepEqual(await stats(),[[6,10,10,2]]);
await p.click('.continue');await p.click('#show-solution');
await p.reload();await p.waitForFunction(()=>window.__courseReady);
await p.click('#review-library');
await p.waitForSelector('.review-entries button');
assert.equal(await p.locator('.review-entries button').count(),2);
await p.locator('.review-entries button').first().click();
assert.equal(await act('reviewEntry.index'),1);
await p.locator('.review-siblings button').last().click();
assert.equal(await act('reviewEntry.index'),0);
assert.deepEqual(await p.locator('.review-grades dd').allTextContents(),['6/10','10/10','10/10']);
await p.locator('.review-siblings button').first().click();
await p.locator('.course-heading button').last().click();
await p.locator('.example-picker button').last().click();
assert.equal(await p.locator('.review-entries button').count(),1);
await p.locator('.review-entries button').first().click();
assert.equal(await act('reviewEntry.index'),1);assert.equal(await p.locator('.review-siblings').count(),0);
console.log('PASS originally 6, latest 10, peak 10; filtered history, reload, next and previous');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
