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
const id=await act(`(()=>{
 Endgames.open();
 const line=EndgameData.find(q=>q.steps.filter(x=>x[1]).length===8&&q.group==='one');
 saved.endgames.records[line.id]={stage:1,due:Date.now()-400,lastK:1,errors:[]};
 showHub();return line.id
})()`);
const review=()=>p.locator('.hub-course .eg-review').last().click();
await review();
const session=()=>act('saved.endgames.session');
const s=await session();assert.equal(s.id,id);
const line=await act('Endgames.transform(EndgameData.find(x=>x.id===saved.endgames.session.id),saved.endgames.session.k^1)');
const play=async u=>{
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const old=await p.locator('#course-board').elementHandle();
 const b=await p.locator('#course-board').boundingBox();
 for(const n of [0,2]){const x=u.charCodeAt(n)-97,y=8-Number(u[n+1]);await p.mouse.click(b.x+((line.side==='w'?x:7-x)+.5)*b.width/8,b.y+((line.side==='w'?y:7-y)+.5)*b.height/8)}
 if(u.length===5)await p.locator('dialog[open] button').filter({hasText:'='+u[4].toUpperCase()}).first().click();
 await old.waitForElementState('hidden',{timeout:3500});
};
let wrongFen;
const bad=s.pending[1];
for(const i of s.pending){
 assert.equal((await session()).ply,i);
 if(i===bad){
   wrongFen=await act('ground.getFen()');
   const wrong=await p.evaluate(({line,i})=>{
    const b=new Chess(line.fen);
    for(const [u] of line.steps.slice(0,i))Endgames.move(b,u);
    return b.moves({verbose:true}).map(m=>m.from+m.to+(m.promotion||'')).find(u=>!line.steps[i][1].includes(u))
   },{line,i});
   assert.ok(wrong);await play(wrong);
   assert.deepEqual((await session()).errors,[bad]);
 }
 await play(line.steps[i][0])
}
const check=async round=>{
 const state=await session();
 assert.equal(state.correction.round,round);assert.equal(state.ply,bad);
 assert.equal(state.corrections.length,1);assert.equal(await act('ground.getFen()'),wrongFen);
 assert.ok(await act('saved.endgames.records[saved.endgames.session.id].due<=Date.now()'))
};
await check(2);
await play(line.steps[bad][0]);await check(3);
await p.reload();await p.waitForFunction(()=>window.__courseReady);await p.setViewportSize({width:390,height:844});await act('language=2;render()');await review();
await check(3);
await p.click('.eg-hint');await play(line.steps[bad][0]);await check(3);
await play(line.steps[bad][0]);
assert.ok((await session()).done);assert.equal((await session()).ply,bad+1);
const record=await act('saved.endgames.records[saved.endgames.session.id]');
assert.deepEqual(record.errors,[]);assert.equal(record.moves[bad].stage,0);
assert.equal(record.moves[s.pending[2]].stage,2);
assert.match(await p.locator('.eg-stats').innerText(),/87.5%/);
assert.equal(await act('Mistakes.due(1).length'),0);
console.log('PASS 8 decisions, wrong move, selective repetitions, unassisted retry, mobile resume and accuracy',id);
const snap=()=>act('JSON.stringify(saved.endgames.session)');
const before=await snap(),lineUI=p.locator('.eg-line');
assert.equal(await lineUI.locator('.eg-current .move-san').innerText(),'Kd2');
await p.keyboard.press('ArrowLeft');
assert.equal(await act('ground.getFen()'),wrongFen);
await p.keyboard.press('End');
assert.equal(await lineUI.locator('.eg-current .move-san').innerText(),'Ke1');
await p.keyboard.press('Home');
assert.equal(await act('ground.getFen()'),line.fen.split(' ')[0]);
await p.click('.learn-toggle');
assert.equal(await p.locator('.eg-due-list [aria-current] i').innerText(),'✓');
assert.match(await p.locator('.eg-review-finished').innerText(),/No reviews due[\s\S]*Next review/);
assert.equal(await p.locator('.eg-review-finished time').getAttribute('datetime'),new Date(record.due).toISOString());
assert.match(await p.locator('.eg-stats').innerText(),/87.5%/);
await p.keyboard.press('Escape');
assert.equal(await snap(),before);
console.log('PASS review selection and keyboard replay');
await p.locator('.eg-line button').nth(3).click();
assert.deepEqual(await act("ground.state.drawable.autoShapes.map(x=>[x.orig,x.brush])"),[['d3','red'],['e3','red'],['f3','blue']]);
for(let i=0;i<9;i++){
 await act('language='+i+';render()');
 const text=await p.locator('.eg-theory').innerText();
 assert.match(text,/d2/);assert.match(text,/d3 \/ e3/);assert.doesNotMatch(text,/undefined|NaN|\{|\}/)
}
await act('language=2;render()');
await p.keyboard.press('ArrowRight');
assert.equal(await act('ground.state.drawable.autoShapes.length'),6);
await p.locator('.eg-compare:not(.eg-misses) .eg-bar').last().locator('button').nth(1).click();
assert.match(await p.locator('.eg-inspect-controls').innerText(),/key square d3/);
console.log('PASS defended key squares and sideline in nine locales');
// Two decisions in the same drawing loop have the same board and move.
// The first card can already exist in a save from before per-ply IDs.
const loop=await p.evaluate(()=>{
 const id='5eb6cc80e16e',fen='8/PK5r/8/2k5/8/8/8/8 w - - 0 1';
 const legacy='1:::8/PK5r/8/2k5/8/8/8/8_w_-_-:b7a6';
 saved.mistakeCards[legacy]={id:legacy,endgameId:id,endgamePly:0};
 const record=saved.endgames.records[id]={errors:[0,4]};
 for(const ply of [0,4])Mistakes.put(1,ply?fen.replace('0 1','4 3'):fen,['b7a6'],{endgameId:id,endgamePly:ply});
 const cards=Mistakes.due(1).filter(c=>c.endgameId===id).sort((a,b)=>a.endgamePly-b.endgamePly);
 const states=cards.map(card=>{Mistakes.schedule(card,true);return [...record.errors]});
 return [cards.length,cards[0].id===legacy,states];
});
assert.deepEqual(loop,[2,true,[[4],[]]]);
console.log('PASS separate review clocks on repeated boards and legacy card reuse');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
