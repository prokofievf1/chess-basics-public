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
  await page.locator('.ac-import select').first().selectOption('b');
  await page.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n1.e4 {center} e5 {also center} (1...c5 {alternative}) 2.Nf3 Nc6 *\n\n[Event "Promo"]\n[SetUp "1"]\n[FEN "4k3/8/8/8/8/8/1p6/7K b - - 0 42"]\n\n42...b1=N *')});
  await btn('导入课程');
  await page.setViewportSize({width:390,height:844});
  await page.getByText('课程设置',{exact:true}).click();
  await page.locator('details[open] select').selectOption('1');
  await btn('学习新路线 · 2');
  const step=async m=>{
    const b=await page.locator('cg-board:visible').first().boundingBox();
    for(const [x,y] of m.match(/../g))await page.mouse.click(b.x+(104.5-x.charCodeAt(0))*b.width/8,b.y+(y-.5)*b.height/8)
  };
  await check(/1\. e4[\s\S]*center[\s\S]*1\.\.\. e5/);
  const ask=async()=>{await page.locator('.ac-recall').click();await check(/黑方走/)};
  await ask();await step('c7c5');await check(/其他路线/);
  assert(!await panel.locator('.oberr').count());
  await step('e7e5');await check(/2\.\.\. Nc6/);await ask();await step('b8c6');
  await check(/100%/);await btn('下一条');
  await check(/42\.\.\. b1=N/);await ask();await step('b2b1');
  const promotion=page.locator('dialog[open]');
  await promotion.getByText('b1=N',{exact:true}).click();
  await check(/100%/);assert(!await promotion.count());assert.deepEqual(errors,[]);
  console.log('Black perspective, nested response, numbering from FEN and underpromotion passed.');
 }finally{await browser.close()}
})()
