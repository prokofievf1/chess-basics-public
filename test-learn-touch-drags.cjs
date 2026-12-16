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
 const drag=async u=>{
   const [a,b]=await points(u);
   const touch=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
   await touch('touchStart',a);
   for(let i=1;i<=5;i++)await touch('touchMove',{x:a.x+(b.x-a.x)*i/5,y:a.y+(b.y-a.y)*i/5});
   await touch('touchEnd');
 };
 const tap=async u=>{for(const pt of await points(u))await p.touchscreen.tap(pt.x,pt.y)};
 await drag(line[0]);await p.waitForFunction(()=>puzzlePly===2&&!busy);
 const wrong=await act("board.moves({verbose:true}).map(Studio.uci).find(u=>u!==puzzlePath[2]&&!offlineReplies.get(item)?.[2]?.[u])");
 await tap(wrong);await p.waitForFunction(()=>!!wrongMove&&!wrongPreview);
 await frame();
 await p.locator('#hint').tap();await frame();
 assert.ok(await p.locator('#coaching-hint').isVisible());
 assert.ok(await p.locator('#feedback').isHidden());
 assert.ok((await p.locator('#coaching-hint').boundingBox()).y<height-32);
 await drag(line[2]);await p.waitForFunction(()=>mode==='solution');
 assert.equal(await act('scores[0]'),6);assert.equal(await act('scrollY'),0);
 await frame();
 const nav=await p.locator('.puzzle__solution-nav').boundingBox();
 assert.ok(nav.y+nav.height<=height);
 const title=p.locator('.puzzle-heading h2'),score=p.locator('.puzzle-heading .complete');
 for(let i=0;i<9;i++){
   await act("language="+i+";render()");await frame();
   const a=await title.boundingBox(),b=await score.boundingBox();
   assert.ok(a.x+a.width<=b.x+1||a.y+a.height<=b.y+1,'Title and score overlap: '+i)
 }
 await p.locator('.puzzle-review-tree .fail').tap();
 const wrongBoard=await act('ground.getFen()');
 await p.locator('#appearance').tap();
 await p.locator('#language').selectOption('2');
 await p.locator('#settings-close').tap();
 assert.equal(await act('ground.getFen()'),wrongBoard);
 assert.equal(await p.locator('.puzzle-review-tree .fail').getAttribute('aria-pressed'),'true');
 await p.locator('.puzzle__solution-nav button:nth-child(2)').tap();
 assert.equal(await act('ground.getFen()'),await act('board.history({verbose:true}).at(-1).before.split(" ")[0]'));
 console.log('Touch drag, tap, hint, correction, replay',color)
}
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
