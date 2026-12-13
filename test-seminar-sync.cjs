const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const remote={},errors=[];
const url=require('node:url').pathToFileURL(__dirname+'/ui/index.html').href;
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
 await p.goto(url);await p.waitForFunction(()=>window.__courseReady&&ChessCloud.active);
 await p.evaluate(()=>menu(12));return p
}
const a=await openPage(1280),b=await openPage(390);
const sync=async p=>assert(await p.evaluate(()=>ChessCloud.sync()));
await a.locator('.basic-study').first().click();await a.locator('.lesson-switch button').nth(1).click();await a.locator('.recall-help').click();
await sync(a);await sync(b);
assert((await b.locator('.basic-study').first().innerText()).includes('↻'));
await b.locator('.basic-study').first().click();await b.locator('.retry-moves').click();
const box=await b.locator('cg-board').first().boundingBox();
for(const y of [5,0])await b.mouse.click(box.x+3.5*box.width/8,box.y+(y+.5)*box.height/8);
await b.waitForSelector('.study-clean');await sync(b);await sync(a);
assert(await a.locator('.recall-help').count());
await a.evaluate(()=>menu(12));assert(!(await a.locator('.basic-study').first().innerText()).includes('↻'));assert(!errors.length);
console.log('PASS desktop hint to mobile retry to desktop cleared, no mid-exercise reset')
}finally{await browser.close()}})()
