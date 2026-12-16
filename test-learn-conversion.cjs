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
const play=async u=>{
 const box=await p.locator('#course-board cg-board').boundingBox();
 const reverse=await act('ground.state.orientation==="black"');
 for(const sq of u.match(/../g)){
   const x=sq.charCodeAt(0)-97,y=8-Number(sq[1]);
   await p.mouse.click(box.x+box.width*((reverse?7-x:x)+.5)/8,box.y+box.height*((reverse?7-y:y)+.5)/8);
 }
 await p.waitForTimeout(100);
};

await act('previewLesson("plan_eTrade~1")');
await p.locator('.rail-model').filter({hasText:'Bönsch'}).click();
assert.equal(await act('item.study.id'),'conversion2001');
const next=async()=>p.locator('.eg-finish-actions button').last().click();
for(const u of ['g4g5','c7f7','c4f7','e4d5']){
 assert.equal(await act('saved.modelLessons.conversion2001.stage'),'ask');
 await play(u);
 assert.equal(await act('saved.modelLessons.conversion2001.stage'),'right');
 await next();
}
const tabs=p.locator('.model-compare .reader-branches button');
for(let l=0;l<9;l++){
 await act('language='+l+';render()');
 await p.waitForTimeout(70);
 for(let i=0;i<2;i++){
 await tabs.nth(i).click();
 assert.equal(await act('ground.getFen()'),i?'8/5k2/6p1/6P1/4K3/8/8/8':'8/5k2/6p1/8/4K1P1/8/8/8');
 await p.locator('.model-compare .reader-notation button').last().click();
 }
}
console.log('Yusupov–Bönsch: four decisions, both pawn endings, nine languages');
await act('language=2;previewLesson("plan_trade~1")');
await p.locator('.rail-model').filter({hasText:'Ragozin'}).click();
const score=await act(`(()=>{const {points,history}=ModelLesson.build(item);const data=item.study;
for(const i of points)if(data.why[i].split('|').length!==9)throw Error(i);
return points.map(i=>history[i].san)})()`);
assert.deepEqual(score,['Qb5','Nd4','Rc3','Nc3','b5','bxc6','Rg6','h4']);
for(const u of ['a4b5','f3d4','c1c3','e2c3','b4b5','b5c6','d6g6','h3h4']){
 if(await act("saved.modelLessons.conversion1936.stage==='show'"))await next();
 await play(u);
 assert.equal(await act('saved.modelLessons.conversion1936.stage'),'right',u);
 if(u==='b4b5'){
  await tabs.first().click();
  await p.locator('.model-compare .reader-notation button').last().click();
  await tabs.last().click();
 }
 await next()
}
assert.equal(await act('saved.modelLessons.conversion1936.stage'),'done');
console.log('Capablanca–Ragozin 1936: eight decisions, en passant, rook capture branch, finish');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
