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
const wrong=await act("board.moves({verbose:true}).map(Studio.uci).find(u=>u!==puzzlePath[2]&&!offlineReplies.get(item)?.[2]?.[u])");await playStep(wrong);
await p.waitForFunction(()=>!!wrongMove&&!wrongPreview);
assert.equal(await act('Mistakes.due(0)[0].fen'),expectedFen);
assert.equal(await act('Mistakes.due(0)[0].moves[0]'),line[2]);
await p.reload();await p.waitForFunction(()=>window.__courseReady);
await p.locator('.hub-course .eg-learn').first().click();await p.waitForSelector('#course-board');
assert.equal(await act('key'),id);assert.equal(await act('board.fen()'),expectedFen);
assert.equal(await act('puzzlePly'),2);
await p.click('#hint');assert.equal(await act('hintVisible'),true);
await playStep(line[2],'#course-board',true);await p.waitForFunction(()=>mode==='solution');
assert.equal(await act('scores[0]'),6);
await p.click('.puzzle-review-tree .fail');assert.ok(await act("document.querySelector('.puzzle-review-tree .fail').getAttribute('aria-pressed')==='true'"));
await p.click('.puzzle__solution-nav button:nth-child(2)');
assert.equal(await act('ground.getFen()'),expectedFen.split(' ')[0]);
if(width<1000)await p.click('.learn-toggle');await p.click('.learn-rail .eg-review');await p.click('.learn-rail .rail-item');
await p.waitForFunction(()=>mode==='mistakes');
assert.equal(await act('ground.getFen()'),expectedFen.split(' ')[0]);
await playStep(line[2],'.course-board-holder');await p.waitForFunction(()=>Mistakes.due(0).length===0);
assert.equal(await act("Object.values(saved.mistakeCards).find(c=>c.topic===key).streak"),1);
assert.equal(await p.locator('.mist-trace .fail').count(),1);
console.log('PASS',id,line,side,'wrong step, reload, hint, correction, variation, timed review');
}
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
