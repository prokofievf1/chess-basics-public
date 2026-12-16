const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({locale:'zh-CN'}),errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
page.setDefaultTimeout(3500);
const click=(s,i=0)=>page.locator(s).nth(i).click();
await page.clock.install();await page.goto(require('node:url').pathToFileURL(__dirname+'/ui/index.html').href);

await page.setViewportSize({width:390,height:820});await page.waitForFunction(()=>window.__courseReady);await click('.hub-card',1);
const btn=n=>page.getByText(n,{exact:true}).first().click();
await btn('＋ 导入课程');await page.locator('.ac-file').setInputFiles({name:'White.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "White"]\n\n1.d4 {testnote} d5 *')});
await btn('导入课程');await page.waitForSelector('.ac-entry',{timeout:90000});await page.getByText('课程设置',{exact:true}).click();await page.locator('details[open] input[type=checkbox]').first().uncheck();await page.getByText('课程设置',{exact:true}).click();await click('.ac-entry .study-name');await click('.reader-entry .study-name');
const panel=()=>page.locator('.ac-panel').innerText();await btn('学习新路线');
const move=async x=>{const box=await page.locator('cg-board').first().boundingBox();for(const y of [6,4])await page.mouse.click(box.x+(x+.5)*box.width/8,box.y+(y+.5)*box.height/8);await page.waitForTimeout(300)};
const next=async()=>{await move(3);assert((await panel()).includes('testnote'));await btn('下一题 →')};
await move(4);assert(!(await panel()).includes('testnote'));
for(let i=0;i<3;i++)await next();
assert((await panel()).includes('错招重练'));await move(4);await next();assert((await panel()).includes('错招重练'));await next();console.log(await panel(),errors);assert(!(await panel()).includes('错招重练'));assert(!errors.length)
await btn('返回课程');
await btn('错招记录');
await click('.mistake-list .study-name');
const preview=page.locator('.mistake-preview');
assert.match(await preview.innerText(),/✓ d4\s+× 5\s+× e4\s+× 2/);
await click('.mistake-san',1);
assert.equal(await preview.locator('square.last-move').count(),2);
await btn('错招记录');
await btn('复习计划');const readPlan=()=>page.locator('.ac-forecast strong').allTextContents();console.log(await readPlan());assert.deepEqual(await readPlan(),['0','1','0','0','0','1','1','1','1']);await page.clock.fastForward(4*3600000+500);console.log(await readPlan(),errors);assert(await page.locator('.ac-plan[open]').count());assert.equal((await readPlan())[3],'1');assert(!errors.length)
for(const w of [360,1280]){await page.setViewportSize({width:w,height:750});for(let i=0;i<9;i++){
const r=await page.evaluate(i=>{language=i;render();const e=document.querySelector('.ac-plan');e.open=true;return [document.documentElement.lang,e.scrollWidth-e.clientWidth,e.innerText.slice(0,90)]},i);assert(r[1]<3);assert(!r[2].includes('undefined'))}}assert(!errors.length);console.log('Opening retry, four-hour rollover and responsive plan verified')
}finally{await browser.close()}})()
