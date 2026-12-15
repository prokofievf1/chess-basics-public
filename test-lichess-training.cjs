const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const server=require('http').createServer((req,res)=>{const path='ui'+new URL(req.url,'http://localhost').pathname;if(path.includes('..')||!fs.existsSync(path)||!fs.statSync(path).isFile()){res.writeHead(404);res.end();return}res.setHeader('Content-Type',path.endsWith('.wasm')?'application/wasm':path.endsWith('.js')?'application/javascript':path.endsWith('.css')?'text/css':path.endsWith('.html')?'text/html':path.endsWith('.jpg')?'image/jpeg':path.endsWith('.png')?'image/png':'image/svg+xml');fs.createReadStream(path).pipe(res)});
await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const remote={},errors=[];
const url="http://127.0.0.1:"+server.address().port+"/index.html";
const p=await browser.newPage({viewport:{width:390,height:850}});
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
const calls=[];
if(!process.env.LIVE){
 await p.route('https://lichess.org/**',async route=>{
 const req=route.request(),u=new URL(req.url());
 if(u.pathname==='/api/puzzle/daily')return route.fulfill({json:{game:{pgn:'f3 e5 g4'},puzzle:{id:'testDaily',solution:['d8h4'],rating:1100}}});
 if(u.pathname==='/api/token')return route.fulfill({json:{access_token:'fixture'}});
 assert.equal(req.headers().authorization,'Bearer fixture');
 if(u.pathname==='/api/account')return route.fulfill({json:{username:'test',perfs:{puzzle:{rating:1510}}}});
 assert.equal(u.pathname,'/api/puzzle/batch/mix');
 if(req.method()==='POST'){
 const answer=req.postDataJSON().solutions[0];calls.push(answer);
 return route.fulfill({json:{rounds:[answer]}})
 }
 const game={pgn:'f3 e5 g4'};
 const one={game,puzzle:{id:'testA',solution:['d8h4'],rating:1100}};
 const two={game:{pgn:'e4 e5 Bc4 Nc6 Qh5 Nf6'},puzzle:{id:'testB',solution:['h5f7'],rating:900}};
 return route.fulfill({json:{puzzles:[one,two]}})
 })
}
await p.goto(url,{timeout:45000});
await p.locator('.hub-card').nth(3).click();
if(process.env.LIVE){
 await p.locator('.lp-lobby button.button').last().click();
 await p.waitForSelector('.lp-info',{timeout:30000});
 console.log('Live guest',await p.locator('.lp-info').innerText());
 await p.locator('.lp-panel button').last().click();
 await p.waitForSelector('.match-line button');
 console.log('Live moves',await p.locator('.match-line').innerText())
}else{
 await p.locator('.lp-lobby button.button').first().click();
 const auth=new URL(await p.locator('.lp-lobby input').first().inputValue());
 assert.equal(auth.searchParams.get('scope'),'puzzle:read puzzle:write');
 await p.locator('.lp-lobby input').last().fill(auth.searchParams.get('state')+'.test');
 await p.locator('.lp-lobby input').last().locator('..').locator('input + button:not(.auth-copy)').click();
 await p.waitForSelector('.lp-lobby label');
 assert(await p.locator('.lp-lobby input[type=checkbox]').isChecked());
 const toggle=p.locator('.lp-lobby input[type=checkbox]');
 await toggle.uncheck();assert(!await toggle.isChecked());
 await toggle.check();
 await p.locator('.lp-lobby button.button').last().click();
 async function move(from,to,black){
 const board=await p.locator('cg-board').boundingBox();
 for(const sq of [from,to]){
 let x=sq.charCodeAt(0)-96.5,y=8.5-Number(sq[1]);
 await p.mouse.click(board.x+(black?8-x:x)*board.width/8,board.y+(black?8-y:y)*board.height/8)
 }}
 await p.waitForSelector('.lp-panel');
 await move('b8','c6',true);await p.waitForSelector('.lp-wrong');
 await p.locator('.lp-panel button').first().click();
 assert.match(await p.locator('.lp-info').innerText(),/#testA/);
 await move('d8','h4',true);
 await p.locator('.lp-panel>.button:not(.button-empty)').click();
 await p.waitForSelector('.lp-panel button');
 await p.locator('.lp-panel button').first().click();
 await move('h5','f7',false);
 await p.locator('.lp-panel>.button:not(.button-empty)').click();
 assert.equal(await p.locator('.round-score').innerText(),'1 / 2');
 assert.deepEqual(calls,[{id:'testA',win:false,rated:true},{id:'testB',win:true,rated:false}]);
 console.log('PASS mock OAuth, black and white, retry, no duplicate posts, finish')
}
assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}})()
