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
const [id,size]=await act(`(()=>{
const id=pages[pageFor('fork')].find(k=>themeFor(k)==='fork'&&questions[k][0].line?.length===3);
topic(id);return [key,rounds(key).length]
})()`);
let moves=0;const sideSet=new Set();
for(let i=0;i<size;i++){
  await p.waitForFunction(n=>number===n&&mode==='play'&&!busy,i);
  if(i===4){
    await p.reload();await p.waitForFunction(()=>window.__courseReady);
    await p.locator('.hub-course .eg-learn').first().click();await p.waitForSelector('#course-board');
    assert.equal(await act('number'),i);assert.equal(await act('key'),id);
    assert.deepEqual(await act('scores.slice(0,4)'),[10,10,10,10]);
    await p.setViewportSize({width:375,height:720});
  }
  const [line,side]=await act('[puzzlePath,board.turn()]');
  sideSet.add(side);
  
const playStep=async(u,selector='#course-board',selected=false)=>{
 await p.locator(selector).waitFor({state:'visible'});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const r=await p.locator(selector).boundingBox();
 for(const off of (selected?[2]:[0,2])){
   const file=u.charCodeAt(off)-97,rank=8-Number(u[off+1]);
   await p.mouse.click(r.x+((side==='w'?file:7-file)+.5)*r.width/8,r.y+((side==='w'?rank:7-rank)+.5)*r.height/8)
 }
};

  for(let ply=0;ply<line.length;ply+=2){
    assert.equal(await act('puzzlePly'),ply);
    await playStep(line[ply]);moves++;
    await p.waitForFunction(before=>mode==='solution'||(puzzlePly>before&&!busy)||wrongMove,ply,{timeout:3500});
    assert.equal(await act('wrongMove'),null);
    if(await act("mode==='solution'"))break;
  }
  await p.waitForSelector('.study-result-tools .continue');
  assert.equal(await act('scores[number]'),10);
  assert.equal(await act("app.querySelector('.study-count').value"),i+1);
  await p.click('.study-result-tools .continue');
}
await p.waitForSelector('.score-total');
assert.equal(await p.locator('.score-total').innerText(),10*size+' / '+10*size);
assert.equal(await p.locator('.score-breakdown .set-line').count(),size);
assert.equal(await p.locator('.set-retry').count(),0);
assert.equal(await act('saved.attempts[key]'),undefined);
assert.equal(await act('saved.best[key]'),size*10);
assert.equal(await act('Object.values(saved.reviewLog).filter(r=>r.id===key).length'),size);
assert.equal(sideSet.size,2);
const savedPage=await act('page');
await p.reload();await p.waitForFunction(()=>window.__courseReady);
await act('menu('+savedPage+')');
await p.locator('[data-topic="'+id+'"] .course-enter').click();
await p.waitForSelector('.score-total');
assert.equal(await act('mode'),'result');
assert.equal(await act('saved.attempts[key]'),undefined);
assert.equal(await p.locator('.score-total').innerText(),10*size+' / '+10*size);
await p.click('.restart-topic');await p.locator('#restart-topic button').first().click();
assert.equal(await act('mode'),'result');
await p.click('.next-set');
assert.notEqual(await act('key'),id);
console.log('PASS',id,size,moves,'all moves on board, desktop to mobile, scores, records and continuation');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
