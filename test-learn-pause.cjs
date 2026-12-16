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

await p.click('.study-pause');
const pausedAt=await act("PuzzleStudy.time()");
assert.equal(await act("getComputedStyle(app.querySelector('cg-board piece')).visibility"),'hidden');
const mask=await p.locator('.study-resume').boundingBox(),rect=await p.locator('#course-board').boundingBox();
assert.ok(Math.abs(rect.y-mask.y)<2&&Math.abs(rect.x-mask.x)<2,JSON.stringify([mask,rect]));
assert.equal(await act('PuzzleStudy.time()'),pausedAt);
await p.click('.study-resume');
const lastMove=await act('ground.state.lastMove');
await p.evaluate(()=>{
  ground.selectSquare(null);
  ground.selectSquare(puzzlePath[puzzlePly].slice(0,2));
  ground.state.dom.redrawNow();
  if(![...document.querySelectorAll('#course-board .move-dest')].some(el=>el.getClientRects().length))throw Error('Missing selected piece fixture');
  document.querySelector('#hint').click();
  if([...document.querySelectorAll('#course-board .move-dest')].some(el=>el.getClientRects().length))
    throw Error('Stale destinations in hint frame');
});
assert.deepEqual(await act('ground.state.lastMove'),lastMove);
assert.equal(await act('ground.state.selected'),undefined);
assert.deepEqual(await act('ground.state.drawable.autoShapes.map(s=>s.orig)'),[line[2].slice(0,2)]);
assert.equal(await p.locator('#course-board .move-dest:visible').count(),0);
assert.match(await p.locator('#hint').innerText(),/know/i);
await p.reload();await p.waitForFunction(()=>window.__courseReady);
await p.evaluate(k=>{language=2;resume(k)},id);
assert.equal(await act('board.fen()'),expectedFen);
assert.deepEqual(await act('ground.state.lastMove'),lastMove);
assert.deepEqual(await act('ground.state.drawable.autoShapes.map(s=>[s.orig,s.dest||null])'),[[line[2].slice(0,2),null]]);
await p.click('#hint');await p.waitForSelector('.study-next');
assert.equal(await act('ground.state.viewOnly'),true);
assert.equal(await act("ground.getFen()===getPosition(item.fen,puzzlePath).fen().split(' ')[0]"),true);
assert.equal(await act('board.fen()'),expectedFen);
await p.click('.study-next');assert.equal(await act('board.fen()'),expectedFen);
assert.equal(await act('ground.state.selected'),undefined);
assert.equal(await act('scores[0]'),undefined);
assert.equal(await act('saved.attempts[key].hintPly'),undefined);
await playStep(line[2]);await p.waitForFunction(()=>mode==='solution');
assert.equal(await act('scores[0]'),6);
assert.equal(await act('Mistakes.due(0).find(c=>c.topic===key).fen'),expectedFen);
assert.equal(await act('Mistakes.due(0).find(c=>c.topic===key).moves[0]'),line[2]);
assert.equal(await act('app.querySelector(".study-count").value'),1);
console.log('PASS',id,side,'pause and guided step',mask)
}
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
