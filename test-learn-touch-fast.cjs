const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
const server=require('http').createServer((req,res)=>{const file='ui'+new URL(req.url,'http://localhost').pathname;if(file.includes('..')||!fs.existsSync(file)){res.writeHead(404);res.end();return}if(file.endsWith('.svg'))res.setHeader('content-type','image/svg+xml');if(file.endsWith('.wasm'))res.setHeader('content-type','application/wasm');fs.createReadStream(file).pipe(res)});await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:1250,height:800}});
 p.setDefaultTimeout(20000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,200))});
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 await p.waitForFunction(()=>window.__courseReady);
 const act=async s=>p.evaluate(s);
 await act("language=2;render()");
const client=await p.context().newCDPSession(p);
const frame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
for(const [color,width,height] of [['w',320,568],['b',390,844]]){
 await p.setViewportSize({width,height});
 const line=await act("topic(pages[pageFor('fork')].find(k=>themeFor(k)==='fork'&&questions[k][0].line?.length===3&&questions[k][0].fen.split(' ')[1]==='"+color+"'));puzzlePath");
 const points=async u=>{
   await frame();
   const rect=await p.locator('#course-board').boundingBox();
   return [0,2].map(off=>{
     const x=u.charCodeAt(off)-97,y=8-Number(u[off+1]);
     return {x:Math.round(rect.x+((color==='w'?x:7-x)+.5)*rect.width/8),y:Math.round(rect.y+((color==='w'?y:7-y)+.5)*rect.height/8)}
   })
 };
 const [a,b]=await points(line[0]);
 // Emulate touch input delivered while the WebView has not painted a frame.
 await p.evaluate(()=>{window.pendingFrames=[];window.realFrame=window.requestAnimationFrame;window.requestAnimationFrame=fn=>window.pendingFrames.push(fn)});
 const touch=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
 await touch('touchStart',a);await touch('touchMove',b);await touch('touchEnd');
 await p.evaluate(()=>{window.requestAnimationFrame=window.realFrame;for(const f of window.pendingFrames)requestAnimationFrame(f)});
 await p.waitForFunction(()=>puzzlePly===2&&!busy,null,{timeout:4000});
 assert.equal(await act('puzzlePly'),2);
 assert.equal(await act('ground.state.selected'),undefined);
 console.log('Drag without animation frames',color)
}
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
