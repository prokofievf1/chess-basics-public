const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage({locale:'zh-CN'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(7500);
  const btn=name=>page.getByRole('button',{name,exact:true}).first().click();
  const panel=page.locator('.ac-panel'),check=async pattern=>assert.match(await panel.innerText(),pattern);
  await page.clock.install();
  await page.goto(require('node:url').pathToFileURL(__dirname+'/ui/index.html').href);
  await page.waitForFunction(()=>window.__courseReady);
  await page.locator('.hub-card').nth(1).click();
  await btn('＋ 导入课程');
  await page.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n1.e4 {root} e5 {main} (1... c5 {parent} 2.Nf3 (2.Nc3 {child} Nc6 (2...d6 {grandchild}))) 2.Nf3 *')});
  await btn('导入课程');
  await page.locator('.ac-entry .study-name').first().click();
  await page.locator('.reader-entry .study-name').first().click();
  const fork=async m=>{
    const alt=panel.locator('.lesson-alt');
    assert.equal(await alt.count(),1);
    await alt.locator('summary').click();const button=alt.locator('button');assert.match(await button.innerText(),m);await button.click()
  };
  await check(/main/);await fork(/c5/);await check(/parent/);assert(!/main/.test(await panel.innerText()));
  await fork(/Nc3/);await check(/parent[\s\S]*child/);await fork(/d6/);await check(/parent[\s\S]*child[\s\S]*grandchild/);
  const back=()=>page.locator('.ac-foot button').first().click();
  await back();await check(/child/);await back();await check(/parent/);await back();await check(/main/);
  assert(!/parent|child/.test(await panel.innerText()));assert.deepEqual(errors,[]);
  console.log('Three nested variations, correct parent notes and return to each fork.');
 }finally{await browser.close()}
})()
