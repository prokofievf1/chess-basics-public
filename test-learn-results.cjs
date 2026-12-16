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
for(const [color,width,height] of [['w',1250,800],['b',390,844]]){
await p.setViewportSize({width,height});
const setup=await act(`(()=>{
const id=pages[pageFor('fork')].find(k=>themeFor(k)==='fork'&&questions[k][0].line?.length===3&&questions[k][0].fen.split(' ')[1]==='${color}');
if(!id)throw Error('Missing fixture');
key=id;page=pageFor(id);start();return [key,puzzlePath,board.turn()]
})()`);
const [id,line,side]=setup;
const playStep=async(u,selector='#course-board',selected=false)=>{
 await p.locator(selector).waitFor({state:'visible'});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const r=await p.locator(selector).boundingBox();
 for(const off of (selected?[2]:[0,2])){
   const file=u.charCodeAt(off)-97,rank=8-Number(u[off+1]);
   await p.mouse.click(r.x+((side==='w'?file:7-file)+.5)*r.width/8,r.y+((side==='w'?rank:7-rank)+.5)*r.height/8)
 }
};

const n=await act("scores=Array(questions[key].length).fill(10);scores[0]=undefined;saveAttempt();scores.length");
await playStep(line[0]);await p.waitForFunction(()=>puzzlePly===2&&!busy);
await p.click('#hint');await p.click('#hint');await p.click('.study-next');
await playStep(line[2]);await p.waitForFunction(()=>mode==='solution');
await p.click('.continue');
await p.waitForSelector('.score-total');
const total=(10*n-4)+' / '+10*n;
assert.equal(await p.locator('.score-total').innerText(),total);
assert.equal(await p.locator('.score-breakdown button').count(),n);
assert.equal(await p.locator('.score-breakdown .set-line').first().textContent(),await act("exampleSummary(item)"));
await p.screenshot({path:'../eg-tools/view12summary'+width+'.png'});
await p.locator('.score-breakdown button').first().click();
await p.waitForFunction(()=>mode==='record');
await p.locator('.review-siblings button').last().click();
assert.equal(await act('reviewEntry.index'),1);
await p.locator('.review-siblings button').first().click();
assert.equal(await act('reviewEntry.index'),0);
await p.locator('.course-heading button').last().click();
await p.click('.set-retry');
await p.waitForFunction(()=>mode==='mistakes');
await playStep(line[2],'.course-board-holder');await p.click('.mist-next');
await p.waitForSelector('.score-total');assert.equal(await p.locator('.score-total').innerText(),total);
assert.equal(await p.locator('.set-retry').count(),0);
assert.equal(await act('saved.best[key]'),10*n-4);
await p.click('.next-set');
assert.notEqual(await act('key'),id);
console.log('PASS',id,side,total,'summary, variation, targeted review, next group')
}
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
