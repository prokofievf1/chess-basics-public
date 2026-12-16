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
for(const [id,width] of [['plan_eKing~1',1265],['plan_eKing~3',390],['plan_pCenter~3',375]]){
 await p.setViewportSize({width,height:width===1265?658:844});
 await act('topic("'+id+'");if(mode==="rules")start()');
 const data=await act(`(()=>{
  const [fen,i,line,vars,engine]=GameStudy.sequence(item);
  const position=new Chess(item.fen);playUci(position,line[i]);
  const move=u=>playUci(new Chess(position.fen()),u);
  return [i,position.fen().split(' ')[0],move(line[i+1]),move(engine[0]),item.mirror]
 })()`);
 const [at,position,main,alternative,k]=data;
 const state=()=>act('JSON.stringify([saved.attempts,saved.mistakeCards,saved.reviewLog])');
 const before=await state();
 await p.click('.eg-book-switch');await p.keyboard.press('ArrowRight');
 const score=p.locator('.reader-notation button');
 assert.equal(await score.count(),at+2);
 assert.equal(await act('ground.getFen()'),position);
 const choice=s=>p.locator('.reader-candidate').filter({hasText:new RegExp('^'+s.replace('+','\\+')+'$')}).click({timeout:3000});
 if(id==='plan_eKing~1')assert.match(await p.locator('.reader-text').innerText(),/blockade/);
 await choice(alternative.san);
 if(id==='plan_eKing~1')assert.match(await p.locator('.reader-text').innerText(),/one tempo/);
 assert.equal(await act('ground.getFen()'),alternative.after.split(' ')[0]);
 await p.locator('.reader-tools button').last().click();
 assert.equal(await act('ground.getFen()'),position);
 assert.equal(await score.count(),at+2);
 await choice(main.san);
 assert.equal(await act('ground.getFen()'),main.after.split(' ')[0]);
 assert.ok(await score.count()>at+2);
 await p.keyboard.press('Escape');
 assert.equal(await state(),before);
 console.log('PASS',id,k,width,main.san,alternative.san)
};
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
