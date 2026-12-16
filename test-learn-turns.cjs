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
const set=await act(`(()=>{
const one=EndgameData.filter(q=>q.group==='one');
const twins=one.filter(q=>one.some(z=>z!==q&&z.fen.split(' ')[0]===q.fen.split(' ')[0]&&q.fen.split(' ')[1]!==z.fen.split(' ')[1]));
let clicks=0;
for(const raw of twins)for(let k=0;k<4;k++){
 const q=Endgames.transform(raw,k),s=saved.endgames.session;
 Object.assign(s,{id:raw.id,k:k^1,ply:raw.steps.findIndex(x=>x[1])});
 language=(clicks+k)%9;
 render();
 const snap=JSON.stringify(s),rows=app.querySelectorAll('.turn-study .learn-branch');
 if(rows.length!==2)throw Error('Missing comparison '+raw.id);
 const texts=app.querySelector('.turn-study').textContent;
 if(/undefined|\\{p\\}/.test(texts))throw Error(texts);
 for(const [index,row] of Array.from(rows).entries()){
   const target=index?Endgames.transform(twins.find(z=>z!==raw&&z.fen.split(' ')[0]===raw.fen.split(' ')[0]),k):q;
   const b=new Chess(target.fen);
   row.querySelector('.turn-base').click();
   if(ground.getFen()!==b.fen().split(' ')[0])throw Error('base');
   for(const [i,el] of [...row.querySelectorAll('.turn-step')].entries()){
     const m=Endgames.move(b,target.steps[i][0]);
     el.click();clicks++;
     if(!el.textContent.includes(m.san)||ground.getFen()!==b.fen().split(' ')[0])throw Error('line mismatch '+raw.id+' '+m.san)
   }
 }
 if(JSON.stringify(s)!==snap)throw Error('practice mutated')
}
return [twins.length,clicks]
})()`);console.log(set);assert.equal(set[0],18);
await p.setViewportSize({width:390,height:844});
await act("language=2;Object.assign(saved.endgames.session,{id:'1de175f33219',ply:1,k:1});render()");
const snap=await act('JSON.stringify(saved.endgames.session)'),fen=await act('ground.getFen()');
await p.click('.turn-study summary');
await p.locator('.turn-study .learn-branch').last().locator('.turn-step').first().click();
assert.notEqual(await act('ground.getFen()'),fen);
await p.click('.turn-study summary');
await p.waitForFunction(f=>ground.getFen()===f,fen);
assert.equal(await act('JSON.stringify(saved.endgames.session)'),snap);
await p.click('.eg-advance');await p.click('.eg-advance');
assert.equal(await p.locator('.turn-study').count(),0);
assert.deepEqual(await act('ground.state.drawable.autoShapes'),[]);
console.log('PASS turn comparison, restored base and hidden quiz');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
