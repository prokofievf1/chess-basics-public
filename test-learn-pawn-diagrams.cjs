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
const square=fen=>act("Endgames.pawnDiagram(new Chess('"+fen+"')).targets");
assert.deepEqual(await square('8/2k5/8/2K5/2P5/8/8/8 w - - 0 1'),['b6','c6','d6']);
assert.deepEqual(await square('2k5/8/2K5/2P5/8/8/8/8 w - - 0 1'),['b6','c6','d6','b7','c7','d7']);
assert.deepEqual(await square('8/8/8/8/5p2/5k2/8/5K2 b - - 0 1'),['e3','f3','g3','e2','f2','g2']);
const coverage=await act(`(()=>{
let n=0,steps=0,translated=0;
for(const raw of EndgameData.filter(q=>q.group==='one')){
 for(let k=0;k<4;k++){
   const q=Endgames.transform(raw,k),b=new Chess(q.fen);n++;
   for(const [u] of [...q.steps,[null]]){
     const d=Endgames.pawnDiagram(b);steps++;
     if(d&&d.targets.some(t=>!/^[a-h][1-8]$/.test(t)))throw Error(q.id);
     for(let i=0;i<9;i++){
       language=i;const note=Endgames.pawnExplanation(q,b);
       if(!note||/undefined|\\{[a-z]\\}/.test(note))throw Error([q.id,k,i,note].join(' '));
       translated++
     }
     if(u)Endgames.move(b,u)
   }
 }
}
language=2;return [n,steps,translated]
})()`);console.log('Pawn diagrams, positions, translations',coverage);
await act('Endgames.open()');await p.click('.learn-card:first-child .eg-learn');
console.log(await act("[saved.endgames.session.id, app.querySelector('h1').innerText,ground.state.drawable.autoShapes]"));
assert.equal(await act('ground.state.drawable.autoShapes.length'),1);
await p.click('.eg-advance');assert.ok(await act("ground.state.drawable.autoShapes.some(x=>x.dest)"));
await p.click('.eg-advance');assert.deepEqual(await act("ground.state.drawable.autoShapes"),[]);
console.log("PASS diagrams disappear before recall");
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
