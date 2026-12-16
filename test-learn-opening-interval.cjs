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
  await page.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n1.e4 {1} e5 *')});
  await btn('导入课程');
  await page.getByText('课程设置',{exact:true}).click();
  await page.setViewportSize({width:320,height:568});
  const first=page.locator('.ac-setting').first(),box=first.locator('input');
  assert.equal(await box.isChecked(),true);
  assert.ok((await first.boundingBox()).height>=44);
  assert.equal((await box.boundingBox()).width,20);
  await first.locator('span').click();
  assert.equal(await box.isChecked(),false);
  await page.locator('details[open] select').selectOption('1');

  await page.setViewportSize({width:390,height:844});
  await page.locator('.ac-plan>summary').click();await page.locator('.ac-intervals summary').click();
  const inputs=page.locator('.ac-intervals input'),unit=page.locator('.ac-intervals select').first();
  await inputs.first().fill('48');await btn('应用');await page.locator('.ac-intervals .oberr').filter({hasText:'365'}).waitFor();
  await unit.selectOption('0');await inputs.first().fill('2');
  await btn('应用');await page.reload();await page.locator('.hub-card').nth(1).click();
  await page.locator('.ac-plan>summary').click();await page.locator('.ac-intervals summary').click();
  assert.equal(await inputs.first().inputValue(),'2');assert.equal(await unit.inputValue(),'0');
  await btn('学习新路线 · 1');
  async function play(uci){
    const board=page.locator('.course-board-holder cg-board:visible').first();
    await board.waitFor();const box=await board.boundingBox();
    for(const [x,y] of uci.match(/../g))await page.mouse.click(box.x+(x.charCodeAt(0)-96.5)*box.width/8,box.y+(8.5-y)*box.height/8);
  }
  async function next(m){await play(m);await btn('下一题 →')}
  await next('e2e4');await btn('返回课程');

  await page.clock.fastForward(110000);assert.equal(await page.getByText('到期复习 · 1',{exact:true}).count(),0);
  await page.clock.fastForward(11000);await btn('到期复习 · 1');await next('e2e4');
  await check(/100%/);await btn('返回课程');await page.clock.fastForward(23*3600000);
  assert.equal(await page.getByText('到期复习 · 1',{exact:true}).count(),0);
  await page.clock.fastForward(3600500);await btn('到期复习 · 1');
  assert.deepEqual(errors,[]);console.log('Custom intervals persisted and triggered at two minutes, then one day.');
 }finally{await browser.close()}
})()
