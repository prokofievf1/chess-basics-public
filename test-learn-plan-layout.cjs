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
let checked=0;
const fit=async s=>{await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const bad=await p.evaluate(()=>[...document.querySelectorAll('#course-board,.plan-controls,.plan-controls button:not([hidden]),.course-panel,.course-heading')].filter(e=>e.getClientRects().length).flatMap(el=>{
  const r=el.getBoundingClientRect();return r.left<-.5||r.top<-.5||r.bottom>innerHeight+.5||r.right>innerWidth+.5||el.scrollWidth>el.clientWidth+3?[el.className,r.y,r.bottom,r.width,el.clientWidth,el.scrollWidth]:[]
 }));
 assert.deepEqual(bad,[],s);checked++};
for(const [width,height] of [[1250,800],[375,720],[320,568],[844,390],[568,320]]){
 await p.setViewportSize({width,height});
 for(const l of [0,1,2,3,4,5,6,7,8]){
 const id='plan_hole~2';
 await act('language='+l+';key="'+id+'";page=pageFor(key);start()');
 await fit(width+'-'+l+'-ready');
 await act('move("a3","b4")');
 if(await act('wrongMove!==null')){await fit(width+'-'+l+'-miss');await act('retryMove()')}
 await act('if(!solved){const u=item.moves[0];move(u.slice(0,2),u.slice(2,4))}');
 assert.ok(await act('solved'));
 await fit(width+'-'+l+'-done');
 }
}
console.log('PASS',checked,'layouts');;
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
