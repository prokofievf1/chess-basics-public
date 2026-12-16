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
const report=await act(`(()=>{
const games=new Set(),counts={},clip=[];
for(const group of StrategyCourse.demos.values())for(const q of group.slice(0,2)){
 const code=q.strategy+'_'+q.idx;if(games.has(code))continue;games.add(code);
 const raw=GameStudy.sequence(q),[fen,base,main,vars,engine]=GameStudy.previewSequence(raw),data=ModelLesson.build(q);
 if(!data||data.history.length!==main.length-base)throw Error(code);
 const {points,history}=data;
 if(raw[2].length>main.length)clip.push(code);
 counts[points.length]=(counts[points.length]||0)+1;
 for(const i of points){
   const m=history[i];if(i%2||ModelLesson.protectedFen(m.before))throw Error(code+' leak');
   for(language=0;language<9;language++){
     const a=StudyCoach.details(m);
     if(!a||!StrategyCourse.explain(q))throw Error(code+' prose')
   }
 }
 const b=new Chess(fen);
 for(let j=0;j<=main.length;j++){
  const check=line=>{
    const alt=new Chess(b.fen());
    for(const u of line){if(ModelLesson.protectedFen(alt.fen()))throw Error(code+' branch');playUci(alt,u)}
  };
  for(const us of vars[j]||[])check(us);
  if(j===base+1)check(engine);
  if(j<main.length)playUci(b,main[j]);
 }
}
return [games.size,counts,clip.length]})()`);
assert.equal(report[0],134);console.log(report);
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
