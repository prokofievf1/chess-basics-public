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
let calls=[];let paused=true;
await p.route('https://api.chess.com/**',r=>{const url=r.request().url();calls.push(url.slice(-7));if(url.endsWith('archives'))return r.fulfill({json:{archives:['2026/01','2026/02','2026/03','2026/04'].map(x=>'https://api.chess.com/pub/player/alpha/games/'+x)}});
if(url.endsWith('2026/02')&&paused){paused=false;return r.fulfill({status:503,json:{}})}
const month=url.slice(-2);return r.fulfill({json:{games:[1,15,28].map(day=>({end_time:Date.UTC(2026,+month-1,day)/1000,url:url+day,white:{username:'Alpha'},black:{username:'Beta'},pgn:'[Result "1-0"]\n\n1.e4 e5 2.Nf3 Nc6 1-0',rules:'chess'}))}})});
const tree=async()=>{await p.click('#opening');await p.click('.tabs127 button:nth-child(3)');await p.selectOption('.player127 select >> nth=0','chess');await p.fill('.player127 input[placeholder]','alpha');assert.equal(await p.locator('.player127 select').last().inputValue(),'Infinity');await p.locator('input[type=date]').first().fill('2026-02-15');await p.locator('input[type=date]').last().fill('2026-03-15');await p.click('.player127 button')};
await tree();await p.waitForSelector('.db127>small');console.log(await act('app.innerText.slice(-130)'),calls);
assert.deepEqual(calls,['rchives','2026/03','2026/02']);await p.reload();await p.waitForFunction(()=>window.__courseReady);await tree();
await p.waitForFunction(()=>app.innerText.includes('alpha · 4'));console.log('resume',calls);assert.equal(calls.at(-1),'2026/02');assert.equal(calls.length,4);await p.click('.db-row:not(.labels127)');assert.ok(await act("app.innerText.includes('e5')"));
await p.reload();await p.waitForFunction(()=>window.__courseReady);
let pages=0;const epoch=Date.UTC(2025,2,1);
await p.route('https://lichess.org/api/games/user/**',async r=>{
 const url=new URL(r.request().url()),i=pages++;
 assert.equal(url.searchParams.get('color'),'black');
 if(i)assert.equal(Number(url.searchParams.get('until')),epoch-(300*i-1)*1000-1);
 const games=Array.from({length:i<2?300:11},(_,n)=>({id:'g'+(300*i+n),createdAt:epoch-(300*i+n)*1000,moves:'d4 Nf6 c4',players:{white:{},black:{}},status:'mate',variant:'standard',winner:'black'}));
 await r.fulfill({body:games.map(g=>JSON.stringify(g)).join('\n')})
});
await act("Studio.playerHistory('lichess','beta','b')");await p.click('.player127 button');
await p.waitForFunction(()=>app.innerText.includes('beta · 611'));assert.equal(pages,3);
await p.click('.db-row:not(.labels127)');assert.ok(await act("app.innerText.includes('Nf6')"));
const query=[];await p.route('https://explorer.lichess.ovh/**',r=>{query.push(r.request().url());return r.fulfill({json:{white:0,black:0,draws:0}})});
await p.click('.tabs127 button:first-child');await p.click('.player-filters summary');
await p.locator('.range127 input').first().fill('1990');await p.locator('.range127 input').last().fill('1991');
await p.click('.range127 button:first-of-type');await p.waitForSelector('.db-results p');assert.ok(query.at(-1).endsWith('since=1990&until=1991'));
console.log('611 games and master year filters OK');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
