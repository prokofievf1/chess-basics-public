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
  await page.locator('details[open] input[type=checkbox]').first().uncheck();
  await page.locator('details[open] select').selectOption('1');
  await btn('学习新路线 · 1');
  async function play(uci){
    const board=page.locator('.course-board-holder cg-board:visible').first();
    await board.waitFor();const box=await board.boundingBox();
    for(const [x,y] of uci.match(/../g))await page.mouse.click(box.x+(x.charCodeAt(0)-96.5)*box.width/8,box.y+(8.5-y)*box.height/8);
  }
  async function next(m){await play(m);await btn('下一题 →')}
  await next('e2e4');await btn('返回课程');
  await page.clock.fastForward(14400500);await btn('到期复习 · 1');
  assert.equal(await page.locator('.ac-pause').count(),0);
  await page.setViewportSize({width:390,height:844});
  const settings=page.locator('.opening-options');
  await page.locator('.ac-preferences').click();
  await settings.locator('.ac-pref-tab').last().click();
  assert.equal(await settings.locator('[name=seconds]').inputValue(),'0');
  await settings.locator('[name=seconds]').selectOption('10');
  await settings.locator('footer .button').click();
  await page.locator('.ac-pause').waitFor();
  await page.clock.fastForward(2200);
  await page.locator('.ac-pause').click();
  assert.equal(await page.locator('cg-board piece:visible').count(),0);
  const remaining=await page.locator('.ac-seconds').innerText();
  await page.clock.fastForward(20000);
  assert.equal(await page.locator('.ac-seconds').innerText(),remaining);
  await page.locator('.ac-play').click();
  assert.equal(await page.locator('cg-board piece:visible').count(),32);
  await page.clock.fastForward(9000);await check(/时间到/);
  await page.locator('.ac-foot button').first().click();
  await next('e2e4');await check(/错招重练 1\/2/);
  await next('e2e4');await check(/错招重练 2\/2/);
  await next('e2e4');await check(/0%/);assert.deepEqual(errors,[]);
  console.log('Optional review clock hides pieces, freezes the countdown and retries timed-out decisions twice.');
 }finally{await browser.close()}
})()
