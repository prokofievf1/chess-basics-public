const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const server=require('http').createServer((req,res)=>{const path='ui'+new URL(req.url,'http://localhost').pathname;if(path.includes('..')||!fs.existsSync(path)||!fs.statSync(path).isFile()){res.writeHead(404);res.end();return}res.setHeader('Content-Type',path.endsWith('.wasm')?'application/wasm':path.endsWith('.js')?'application/javascript':path.endsWith('.css')?'text/css':path.endsWith('.html')?'text/html':path.endsWith('.jpg')?'image/jpeg':path.endsWith('.png')?'image/png':'image/svg+xml');fs.createReadStream(path).pipe(res)});
await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const remote={},errors=[];
const url="http://127.0.0.1:"+server.address().port+"/index.html";
async function openPage(width){
 const p=await browser.newPage({viewport:{width,height:820}});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(5000);
 const origin=require('node:fs').readFileSync(__dirname+'/ui/cloud.js','utf8').match(/const origin='([^']+)'/)[1];
 await p.addInitScript(origin=>localStorage.setItem('chess-auth:'+origin,JSON.stringify({access_token:'test',expires_at:9e10,user:{id:'local-mock'}})),origin);
 await p.route('https://*.supabase.co/**',async route=>{
  const req=route.request(),q=new URL(req.url()).searchParams;
  const body=req.postDataJSON(),k=q.get('section')?.slice(3)||body?.section;
  let result;
  if(req.method()==='GET')result=k?[remote[k]]:Object.values(remote);
  else if(req.method()==='PATCH'&&remote[k].revision!==Number(q.get('revision').slice(3)))result=[];
  else result=[remote[k]={section:k,revision:1,...body}];
  await route.fulfill({json:result})
 });
 await p.goto(url,{timeout:45000});await p.waitForFunction(()=>window.__courseReady&&ChessCloud.active);
 await p.evaluate(()=>menu(12));return p
}
const a=await openPage(1280),b=await openPage(390);
const sync=async p=>assert(await p.evaluate(()=>ChessCloud.sync()));
await a.evaluate(()=>GameReview.open());await a.fill('.match-form input','abc');
await a.locator('.match-form ~ input[type=file]').setInputFiles({name:'one.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "NOT_FOR_UPLOAD"]\n[White "abc"]\n[Black "xyz"]\n[Result "0-1"]\n\n1.f3 e5 2.g4 Qh4# 0-1')});
await a.waitForSelector('.match-list button',{timeout:30000});
await sync(a);assert(!JSON.stringify(remote).includes('NOT_FOR_UPLOAD'));
await sync(b);await b.evaluate(()=>GameReview.open());await b.locator('.match-list button').first().click();
await b.getByText('显示走法',{exact:true}).click();
await b.locator('.review-tools button').click();
await b.waitForSelector('.candidate-line button',{timeout:30000});
const choices=await b.locator('.candidate-line button:first-of-type').allTextContents();
assert.equal(new Set(choices).size,3);
console.log('Stockfish MultiPV',choices);
const boardBefore=await b.locator('cg-board').elementHandle();
await b.locator('.candidate-line').nth(1).locator('button').first().click();
await b.waitForFunction(()=>analysis.ply===2);
assert(await boardBefore.evaluate(el=>el.isConnected));
await b.waitForSelector('.candidate-line button',{timeout:30000});
await b.locator('.course-heading button').click();
await sync(b);await sync(a);
await a.waitForFunction(()=>document.querySelector('.match-list')?.innerText.includes('↻'));
await a.locator('.match-list button').first().click();
const move=await a.evaluate(()=>{const q=Object.values(saved.matchReviews['chess:abc'].items)[0];return q.best.moves[0]});
const box=await a.locator('cg-board').boundingBox();
for(const i of [0,2])await a.mouse.click(box.x+(move.charCodeAt(i)-96.5)*box.width/8,box.y+(8.5-Number(move[i+1]))*box.height/8);
await a.waitForSelector('.match-line');await sync(a);await sync(b);
assert(await b.locator('.match-line').count());
await b.evaluate(()=>GameReview.open());
assert((await b.locator('.match-list').innerText()).includes('✓'));
await b.evaluate(()=>showHub());
await b.locator('.hub-card').last().click();await b.locator('#game-drills').click();
await b.waitForSelector('.round-meter');
await b.getByText('显示走法',{exact:true}).click();
await b.locator('.round-next').click();
assert.equal(await b.locator('.round-score').innerText(),'0 / 1');
await b.locator('.round-dots button.again').click();
await b.waitForSelector('.match-line');
assert.equal(await b.evaluate(()=>ground.getFen()),await b.evaluate(()=>Object.values(saved.matchReviews['chess:abc'].items)[0].fen.split(' ')[0]));
await b.locator('.course-heading button').click();
assert.equal(await b.locator('.round-score').innerText(),'0 / 1');
await b.locator('.round-summary > button').first().click();
await b.evaluate(()=>saved.autoAdvance=true);
const bb=await b.locator('cg-board').boundingBox();
for(const i of [0,2])await b.mouse.click(bb.x+(move.charCodeAt(i)-96.5)*bb.width/8,bb.y+(8.5-Number(move[i+1]))*bb.height/8);
await b.waitForSelector('.round-summary');
assert.equal(await b.locator('.round-score').innerText(),'1 / 1');
await b.locator('.round-dots button.clean').click();
await b.locator('.match-attempt button').click();
assert.equal(await b.evaluate(()=>ground.getFen()),await b.evaluate(move=>{
 const initial=Object.values(saved.matchReviews['chess:abc'].items)[0];
 const game=new Chess(initial.fen);playUci(game,move);return game.fen().split(' ')[0]
},move));
await b.locator('.course-heading button').click();
assert.equal(await b.locator('.round-score').innerText(),'1 / 1');
console.log('PASS direct training, reveal, finish, retry, first answer replay, auto completion');
await a.evaluate(()=>{
 const items=saved.matchReviews['chess:abc'].items;
 for(const [i,san] of new Chess().moves().slice(0,13).entries()){
   const c=new Chess();c.move(i===12?'a3':san);
   const id='round'+i;
   items['x'+id+':1']={id,opponent:id,side:'b',ply:1,fen:c.fen(),done:false,updated:Date.now(),best:{kind:'cp',score:40,moves:['e7e5']},played:{kind:'cp',score:-320,moves:['f7f6']}};
 }
 showHub()
});
await a.locator('.hub-card').last().click();await a.locator('#game-drills').click();
const seen=new Set();
for(let i=0;i<10;i++){
 const meter=a.locator('.round-meter');
 assert.equal(await meter.getAttribute('max'),'10');
 assert.equal(await meter.getAttribute('value'),String(i));
 if(i===4){
   const before=await a.evaluate(()=>ground.getFen());
   await a.evaluate(()=>showHub());
   await a.locator('.hub-card').last().click();await a.locator('#game-drills').click();
   assert.equal(await a.evaluate(()=>ground.getFen()),before);
   assert.equal(await meter.getAttribute('value'),'4');
   await sync(a);await sync(b);
   await b.evaluate(()=>showHub());
   await b.locator('.hub-card').last().click();await b.locator('#game-drills').click();
   await b.waitForSelector('.round-meter');
   assert.equal(await b.locator('.round-meter').getAttribute('value'),'4');
   assert.equal(await b.evaluate(()=>ground.getFen()),before);
   assert.equal(await b.evaluate(()=>saved.matchReviews['chess:abc'].round.answers[3]),'f7f6');
   console.log('PASS cross-device round, original wrong move and position at question five')
 }
 const position=await a.evaluate(()=>ground.getFen());
 assert(!seen.has(position));seen.add(position);
 assert(await a.locator('.course-heading h1').innerText().then(s=>s.includes('round')));
 if(i===3){
   const area=await a.locator('cg-board').boundingBox();
   for(const u of ['f7f6','e7e5']){
     for(const j of [0,2])await a.mouse.click(area.x+(104.5-u.charCodeAt(j))*area.width/8,area.y+(Number(u[j+1])-.5)*area.height/8);
     if(u==='f7f6')await a.getByText(/f6.*再试一次/).waitFor()
   }
   assert.equal(await a.locator('.match-attempt button').innerText(),'1... f6')
 }else await a.getByText('显示走法',{exact:true}).click();
 await a.locator('.round-next').click();
}
assert.equal(await a.locator('.round-score').innerText(),'0 / 10');
assert.equal(await a.locator('cg-board').count(),0);
await a.locator('.round-dots button').nth(3).click();
assert.equal(await a.locator('.match-attempt button').innerText(),'1... f6');
await a.locator('.round-browse button').last().click();
assert.equal(await a.locator('.round-meter').getAttribute('value'),'5');
await a.locator('.course-heading button').click();
assert.equal(await a.locator('.round-score').innerText(),'0 / 10');
console.log('PASS 10 distinct unsolved positions, end of queue, read-only replay');
assert(!errors.length);
console.log('PASS real Stockfish, isolated browsers, mock transport, PGN privacy, retry and solved in both directions')
}finally{await browser.close();server.close()}})()