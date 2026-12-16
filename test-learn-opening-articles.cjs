const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage({locale:'zh-CN'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(7500);
  const btn=name=>page.getByRole('button',{name,exact:true}).first().click();
  const panel=page.locator('.ac-panel'),check=async pattern=>{await panel.filter({hasText:pattern}).waitFor();assert.match(await panel.innerText(),pattern)};
  await page.clock.install();
  await page.goto(require('node:url').pathToFileURL(__dirname+'/ui/index.html').href);
  await page.waitForFunction(()=>window.__courseReady);
  await page.locator('.hub-card').nth(1).click();
  await btn('＋ 导入课程');
  await page.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n{Introduction first.} 1. -- *\n\n[White "Guide"]\n[Black "Plan"]\n{Introduction second.} 1. -- *\n\n[White "Guide"]\n[Black "Play"]\n1.e4 Ν e5 *')});
  await btn('导入课程');
  await page.locator('#home').click();const learn=page.locator('.hub-opening .eg-learn');
  await learn.click();await check(/Introduction first/);
  await page.locator('.ac-article-nav .button').click();await check(/Introduction second/);
  await page.locator('#home').click();await page.reload();await learn.click();await check(/Introduction second/);
  await page.keyboard.press('ArrowRight');await check(/1\. e4/);
  assert(!await page.locator('.ac-article-nav').count());assert.deepEqual(errors,[]);
  console.log('Read-only course records resume at the next unread introduction, without scoring phantom moves');
 }finally{await browser.close()}
})()
