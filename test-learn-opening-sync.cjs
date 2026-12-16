const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const remote={},errors=[];
const url=require('node:url').pathToFileURL(__dirname+'/ui/index.html').href;
async function openPage(width){
 const p=await browser.newPage({locale:'zh-CN',viewport:{width,height:820}});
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
 return p
}
const a=await openPage(1280),b=await openPage(390);
const sync=async p=>assert(await p.evaluate(()=>ChessCloud.sync()));
const home=async p=>{await p.evaluate(()=>showHub());await p.locator('.hub-card').nth(1).click()};
await home(b);await home(a);
await a.getByText('＋ 导入课程',{exact:true}).click();
await a.locator('.ac-file').setInputFiles({name:'White.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n1.d4 d5 2.c4 *')});
await a.getByText('导入课程',{exact:true}).click();
await a.locator('.ac-entry').first().waitFor();
await a.getByText('课程设置',{exact:true}).click();
await a.locator('details[open] select').selectOption('1');
await a.getByText('学习新路线 · 1',{exact:true}).click();
const move=async(p,x)=>{
 await p.locator('.ac-recall').click();
 const box=await p.locator('cg-board:visible').first().boundingBox();
 for(const y of [6,4])await p.mouse.click(box.x+(x+.5)*box.width/8,box.y+(y+.5)*box.height/8)
};
await move(a,3);await a.locator('.ac-demo-own').filter({hasText:'c4'}).waitFor();
await a.getByText('‹ 返回',{exact:true}).click();
await sync(a);const revision=remote.books.revision;await sync(b);
await home(b);await b.locator('.ac-resume').click();
await b.locator('.ac-demo-own').filter({hasText:'c4'}).waitFor();await move(b,2);
await b.locator('.first-score').waitFor();
await sync(b);await sync(a);await home(a);
await a.getByText('复习已学 · 1',{exact:true}).waitFor();assert.equal(await a.locator('.ac-resume').count(),0);
assert.equal(remote.books.revision,revision);assert.deepEqual(errors,[]);
console.log('PASS desktop imports, mobile picks up move 2 and desktop sees completion without a reload or PGN retransmit');
}finally{await browser.close()}
})()
