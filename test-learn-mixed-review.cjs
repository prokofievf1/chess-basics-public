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
const fixture=await act(`(()=>{
 Endgames.open();
 const qs=EndgameData.filter(q=>q.group==='one'&&q.steps.length===1).slice(0,2);
 for(const [i,q] of qs.entries())saved.endgames.records[q.id]={due:Date.now()-4000+i,lastK:1,errors:[]};
 const id=Courses.list(4).flatMap(p=>pages[p]).find(k=>questions[k]?.[0]?.strategy);
 const x=questions[id][0];
 Mistakes.lesson(x,id,0,{fen:x.fen},x.line);
 Mistakes.put(2,new Chess().fen(),['e2e4']);
 showHub();
 return [qs.map(q=>q.id),id,x.moves,Mistakes.due(1).length]
})()`);
console.log(fixture);
const review=p.locator('.hub-course .eg-review').last();
console.log(await review.innerText());
assert.match(await review.innerText(),/3$/);
await review.click();
const session=()=>act('saved.endgames.session');
const play=async(u,side)=>{
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const b=await p.locator('.course-board-holder').boundingBox();
 for(const n of [0,2]){const x=u.charCodeAt(n)-97,y=8-Number(u[n+1]);await p.mouse.click(b.x+((side==='w'?x:7-x)+.5)*b.width/8,b.y+((side==='w'?y:7-y)+.5)*b.height/8)}
};
for(let i=0;i<2;i++){
 const s=await session();assert.equal(s.kind,'review');assert.equal(s.id,fixture[0][i]);assert.equal(s.k,2);
 const [u,side]=await act("(()=>{const s=saved.endgames.session,q=Endgames.transform(EndgameData.find(q=>q.id===s.id),s.k^1);return [q.steps[s.ply][0],q.side]})()");
 await play(u,side);await p.waitForFunction(()=>saved.endgames.session.done,null,{timeout:3500});
 if(!i){
    await p.reload();await p.waitForFunction(()=>window.__courseReady);await p.setViewportSize({width:390,height:844});
    assert.match(await review.innerText(),/2$/);
    await review.click();
 }
}
assert.match(await p.locator('.eg-practical').innerText(),/1$/);
await p.click('.eg-practical');
await p.waitForSelector('.mist-hint',{timeout:3500});
assert.equal(await act('mode'),'mistakes');
const [answer,color]=await act("(()=>{const card=Mistakes.due(1)[0];return [card.moves[0],card.fen.split(' ')[1]]})()");
await play(answer,color);await p.click('.mist-next',{timeout:3700});
assert.equal(await act('mode'),'hub');
assert.ok(await review.isDisabled());
assert.equal(await act('Mistakes.due(1).length'),0);
assert.equal(await act('Mistakes.due(2).length'),1);
console.log('PASS theory to practice with refresh and independent tactics');
await act("Object.values(saved.mistakeCards).find(c=>c.source===1).due=Date.now()+1500;render()");
assert.ok(await review.isDisabled());
await p.waitForFunction(()=>![...app.querySelectorAll('.hub-course .eg-review')].at(-1).disabled,null,{timeout:4900});
assert.match(await review.innerText(),/1$/);
await review.click();
assert.equal(await act('mode'),'mistakes');
await p.locator('.course-heading button').last().click();
assert.equal(await act('mode'),'hub');
console.log('PASS future review wakes on an idle home and returns home');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
