const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage(),errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
page.setDefaultTimeout(3500);
const click=(s,i=0)=>page.locator(s).nth(i).click();
await page.goto(require('node:url').pathToFileURL(__dirname+'/ui/index.html').href);
await click('.hub-card');

await page.setViewportSize({width:390,height:820});

await page.evaluate(()=>{menu(12);document.querySelector('.basic-study').click()});
await click('.lesson-switch button',1);
await click('.recall-help');const box=await page.locator('cg-board').first().boundingBox();const sq=async(x,y)=>page.mouse.click(box.x+(x+.5)*box.width/8,box.y+(y+.5)*box.height/8);
await sq(3,5);await sq(3,0);await page.waitForTimeout(350);
assert((await page.locator('.study-panel').innerText()).includes('✓'));
await click('.study-panel>button.button:visible');await page.waitForTimeout(300);
await sq(3,6);await sq(6,3);await page.waitForTimeout(300);assert((await page.locator('.study-panel').innerText()).includes('✓'));assert(await page.locator('.retry-moves').count());await page.reload();await page.waitForFunction(()=>window.__courseReady);await page.evaluate(()=>{menu(12);document.querySelector('.basic-study').click()});await click('.retry-moves');assert.equal(await page.locator('.study-choices').count(),0);
await sq(3,5);await sq(4,4);await page.waitForTimeout(300);assert(await page.locator('.study-pick').count());
await sq(3,5);await sq(3,0);await page.waitForTimeout(300);await click('.retry-moves');await sq(3,5);await sq(3,0);await page.waitForTimeout(300);assert(await page.locator('.study-clean').count());assert(!errors.length);console.log('Model game recall survives reload, retries only assisted moves and clears after independent recall')
}finally{await browser.close()}})()
