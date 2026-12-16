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
await act('Endgames.open()');
await p.click('.learn-card:first-child .eg-learn');
for(const [width,height,k] of [[1265,658,1],[375,720,3]]){
 await p.setViewportSize({width,height});
 const [fen,start,prior,main,alt,second]=await act(`(()=>{
 const q=EndgameData.find(q=>q.id==='cf37305e316a'),m=Endgames.transform(q,${k}^1);
 Object.assign(saved.endgames.session,{id:q.id,ply:1,k:${k},preview:'key'});render();
 const pos=new Chess(m.fen),result=[m.fen,pos.fen().split(' ')[0]];
 for(const [u] of m.steps){Endgames.move(pos,u);result.push(pos.fen().split(' ')[0])}
 pos.undo();for(const u of m.contrast[1].slice(0,2)){Endgames.move(pos,u);result.push(pos.fen().split(' ')[0])}
 return result
 })()`);
 const snapshot=()=>act("JSON.stringify(saved.endgames.session)");
 const original=await snapshot(),check=async expected=>assert.equal(await act('ground.getFen()'),expected);
 await check(main);
 await p.click('.eg-opponent');await check(prior);
 await p.click('.eg-demo-base');await check(start);
 await p.click('.eg-demonstration .eg-san');await check(main);
 await p.locator('.branch-move').first().click();await check(alt);
 assert.equal(await p.locator('.eg-theory').isVisible(),false);
 await p.keyboard.press('ArrowLeft');await check(prior);
 await p.keyboard.press('ArrowRight');await check(alt);
 await p.keyboard.press('ArrowRight');await check(second);
 await p.click('.branch-base');await check(main);
 assert.equal(await p.locator('.eg-theory').isVisible(),true);
 assert.equal(await snapshot(),original);
 await p.locator('.branch-move').last().click();await p.click('.eg-advance');await check(prior);
 assert.equal(await p.locator('.branch-move,.eg-demonstration').count(),0);
 assert.equal(await act('ground.state.movable.color'),k===1?'black':'white');
 const step=async raw=>{
 const u=await act("(()=>{const q=Endgames.transform(EndgameData.find(q=>q.id==='cf37305e316a'),saved.endgames.session.k^1);return "+(raw?'q.contrast[1][0]':'q.steps[1][0]')+"})()");
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const b=await p.locator('#course-board').boundingBox();
 for(const off of [0,2]){
 const file=u.charCodeAt(off)-97,rank=8-Number(u[off+1]);
 await p.mouse.click(b.x+((k===1?7-file:file)+.5)*b.width/8,b.y+((k===1?7-rank:rank)+.5)*b.height/8)
 }
};
await act('saved.endgames.session.rounds=1');
await step(true);await p.waitForSelector('.eg-feedback',{timeout:3500});
await step(false);await p.waitForSelector('.eg-misses',{timeout:3500});
const done=await snapshot();
await p.locator('.eg-misses .eg-variation-step').first().click();await check(alt);
await p.locator('.eg-misses .eg-variation-step').last().click();await check(main);
await p.locator('.eg-compare:not(.eg-misses) .eg-variation-step').nth(2).click();await check(second);
assert.equal(await act('mode'),'endgames');
await p.click('.eg-branch-analysis');await p.waitForFunction(()=>mode==='analysis');
assert.deepEqual(await act('[analysis.selected,analysis.ply]'),[1,2]);
if(width<700)assert.equal(await act('dismissStudyLayer(true)'),true);else await p.locator('.course-heading button').last().click();
await p.waitForSelector('.eg-back-line',{timeout:3500});await check(second);
await p.click('.eg-back-line');await check(main);assert.equal(await snapshot(),done);
await p.waitForFunction(()=>document.activeElement?.classList.contains('eg-variation-step'));
assert(await p.evaluate(()=>{
 const a=document.activeElement.getBoundingClientRect(),b=document.querySelector('.eg-panel').getBoundingClientRect();
 return a.top>=b.top-1&&a.bottom<=b.bottom+1
}));
await act("Endgames.open()");await p.locator('.learn-card:first-child .eg-learn').click();
console.log('PASS',width,'prior, keyboard branch, main, unassisted turn')
}
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
