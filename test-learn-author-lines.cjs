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
await p.setViewportSize({width:390,height:780});
const trigger=async(id,n,u)=>{
 await act('key="'+id+'";page=pageFor(key);start();if(number!=='+n+')jumpQuestion('+n+')');
 await act('move("'+u.slice(0,2)+'","'+u.slice(2,4)+'")');
 await p.waitForSelector('.plan-compare',{timeout:3500});
 assert.equal(await act('scores[number]'),10);
};
await trigger('plan_majority~6',0,'f2f4');
assert.match(await p.locator('#feedback').innerText(),/d2/);
const bot=()=>p.locator('.plan-compare button').filter({hasText:'Botvinnik'});
await bot().click();
assert.deepEqual(await act('ground.state.lastMove'),['e3','d2']);
await p.locator('.plan-compare button').first().click();
assert.deepEqual(await act('ground.state.lastMove'),['f2','f4']);
await trigger('plan_majority~8',1,'f6e6');
await bot().click();
assert.deepEqual(await act('ground.state.lastMove'),['d6','e7']);
assert.match(await p.locator('#feedback').innerText(),/e7/);
await trigger('plan_pCenter~8',0,'e4g2');
await p.locator('.plan-alternative button').last().click();
assert.ok(await p.locator('.plan-alternative button').count()>=5);
const pos=await act("ground.getFen()");
await p.click('#appearance');await p.locator('#language').selectOption('7');await p.click('#settings-close');
assert.equal(await act('ground.getFen()'),pos);
assert.equal(await p.locator('.plan-alternative button').last().getAttribute('aria-pressed'),'true');
assert.equal(await act('scores[number]'),10);
await p.locator('.plan-solved .game-reader>button').click();
await p.locator('.reader-tools button').first().click();
assert.ok(await p.locator('.plan-compare').isHidden());
const contextFen=await act('ground.getFen()');
await p.click('#appearance');await p.locator('#language').selectOption('2');await p.click('#settings-close');
assert.equal(await act('ground.getFen()'),contextFen);
await p.keyboard.press('Escape');
assert.equal(await act('ground.getFen()'),pos);
assert.equal(await act('scores[number]'),10);
console.log('PASS game move, Botvinnik annotation, mirrored alternative and eight-ply attack');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
