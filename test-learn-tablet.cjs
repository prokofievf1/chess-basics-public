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
const resize=async name=>{
 for(const [width,height] of [[768,1024],[1024,768],[820,1180],[1180,820],[900,1080],[1024,1366],[1031,1380],[1100,1500],[1200,1600],[1600,1200],[390,844],[844,390]]){
  await p.setViewportSize({width,height});
  const [b,a]=await p.evaluate(async()=>{
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    return ['.course-board-holder','.course-panel'].map(s=>document.querySelector(s)?.getBoundingClientRect().toJSON())
  });
  assert(b&&a,name+' '+width);
  const stack=height>width&&width<=1200;
  if(width===1100||width===820){
   const opening=name==='opening',rail=p.locator(opening?'.ac-rail':'.learn-rail');
   const menu=p.locator(opening?'.ac-toggle':'.learn-toggle');
   assert.equal(await rail.isVisible(),false,name+' starts folded');
   await menu.tap();await rail.waitFor();
   await (opening?p.locator('.ac-menu-close'):menu).tap();
   await rail.waitFor({state:'hidden'});
   assert.equal(await p.locator('.course-grid').evaluate(n=>n.inert),false)
  }
  if(a.width<Math.min(270,width*.70)||a.height<130||a.right>width+1||a.bottom>height+1||b.bottom>height||b.left<0||b.width<Math.min(200,height*.45)||(stack?b.bottom>a.top+1:b.right>a.left+1))errors.push([name,width,[b.x,b.y,b.width,b.height,a.x,a.y,a.width,a.height].map(Math.round).join(',')])
 }
}
await act("topic('plan_pCenter~1');if(mode==='rules')start()");
await p.locator('.eg-book-switch').tap();await resize('book');
await p.locator('#home').tap();await act("topic(pages[pageFor('fork')].find(k=>themeFor(k)==='fork'&&questions[k][0].line?.length===3));start()");await resize('fork');
await act('Endgames.open()');await p.locator('.learn-card:first-child .eg-learn').tap();await resize('endgame');
await p.locator('#home').tap();await act('language=0;render()');
await p.locator('.hub-card').nth(1).tap();await p.getByText('＋ 导入课程',{exact:true}).tap();
await p.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n1.e4 {1} e5 *')});
for(const name of ['导入课程','学习新路线 · 1'])await p.getByRole('button',{name,exact:true}).first().tap();
await resize('opening');
console.log('Rotated four training layouts')
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
