const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
const server=require('http').createServer((req,res)=>{const file='ui'+new URL(req.url,'http://localhost').pathname;if(file.includes('..')||!fs.existsSync(file)){res.writeHead(404);res.end();return}if(file.endsWith('.svg'))res.setHeader('content-type','image/svg+xml');if(file.endsWith('.wasm'))res.setHeader('content-type','application/wasm');fs.createReadStream(file).pipe(res)});await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const p=await browser.newPage({viewport:{width:1250,height:800}});
 p.setDefaultTimeout(20000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 await p.waitForFunction(()=>window.__courseReady);
 const act=async s=>p.evaluate(s);
 await act("language=2;render()");
 for(const width of [1250,375]){
 await p.setViewportSize({width,height:800});
 for(const id of ['home','opening','help']){
 await p.click('#'+id);await p.waitForTimeout(300);
 console.log(id,await act("[mode,document.body.scrollWidth,$('top').scrollWidth,app.innerText.slice(0,55)]"));
 if(id==='opening'){await p.locator('.tabs127 button').last().click();await p.locator('.db-game').first().click();assert.ok(await act("app.innerText.includes('1.')"))}
 }
 }
 await p.click('#home');await p.locator('.hub-card').last().click();await p.locator('.study-index button').filter({hasText:'Games'}).last().click();
 await act("showHub();Mistakes.put(2,new Chess().fen(),['e2e4']);Mistakes.open()");
 await p.locator('.study-index .button').first().click();
 const move=async (x,y)=>{const a=await p.locator('cg-board').first().boundingBox();await p.mouse.click(a.x+a.width*(x+.5)/8,a.y+a.width*(y+.5)/8)};
 await p.waitForTimeout(300);
 for(const x of [3,4]){await move(x,6);await move(x,4);await p.waitForTimeout(300);console.log(await act('app.innerText.slice(-120)'))}
 assert.equal(await act('Mistakes.due().length'),0);
 await p.reload();await p.waitForFunction(()=>window.__courseReady);assert.deepEqual(await act('Object.values(saved.mistakeCards).map(c=>c.streak)'),[1]);
 assert.equal(await act(`(()=>{
   const c=Object.values(saved.mistakeCards)[0];
   for(const hours of [4,24,72,168]){
     const card=saved.mistakeCards[c.id];if(card.due-card.updated!==hours*3600000)return false;
     Mistakes.schedule(card,true)
   }
   if(saved.mistakeCards[c.id].streak!==5||Mistakes.due().length)return false;
   Mistakes.schedule(saved.mistakeCards[c.id],false);return Mistakes.due().length===1
 })()`),true);
 let scans=0;
 await p.route('https://api.chess.com/**',r=>{scans++;return r.fulfill({json:{archives:[]}})});
 await act("saved.scanPlayer={network:'chess',user:'mockscan',auto:true};remember()");
 await p.reload();await p.waitForFunction(()=>document.querySelector('#scan-status')?.textContent.includes('mockscan')&&!document.querySelector('#scan-status').textContent.includes('正在扫描'));
 assert.equal(scans,1);console.log('PASS automatic scan, due schedule, mastery and reset');
 for(const end of [false,true])for(const i of [0,1,2]){
   await p.click('#home');await p.locator('.hub-card').nth(end?2:0).click();
   assert.equal(await p.locator('.course-volume').count(),3);
   await p.locator('.course-volume').nth(i).click();
   assert.equal(await p.locator('.eg-chapter').count(),(end?[11,4,13]:[7,40,18])[i]);
   console.log(await p.locator('#course h1').innerText(),await p.locator('.eg-chapter').count());
   await p.locator('.eg-chapter').first().click();
   assert.equal(await p.locator('.study-map,.eg-cover').count(),0);
   if(end&&i===1){await p.locator('.study-example').first().click();assert.equal(await act('mode'),'rules')}
 }
 await act("menu(pageFor('plan_hole~1'))");await p.locator('.study-example').first().click();console.log(await act('app.innerText.slice(0,100)'));
 await act("menu(pageFor('plan_hole~1'))");await p.locator('.plan-row .button').first().click();assert.equal(await act('mode'),'play');
 await p.locator('[data-choice]').first().waitFor();
 await act("app.querySelector('[data-choice]:not([data-choice='+item.moves[0]+'])').click()");
 assert.equal(await act('Mistakes.due(0).length'),1);
 await act('Mistakes.begin(0)');assert.equal(await act('mode'),'mistakes');
 assert.deepEqual(errors,[]);console.log('PASS illustrated game, solve, mistake and retry')
}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
