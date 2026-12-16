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
  await page.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n1.e4 {1} e5 2.Nf3 {2} *\n[Event "Test"]\n1.d4 {A} d5 2.c4 {B} *')});
  await btn('导入课程');
  await page.getByText('课程设置',{exact:true}).click();
  await page.locator('details[open] input[type=checkbox]').first().uncheck();
  await page.locator('details[open] select').selectOption('1');
  await btn('学习新路线 · 2');
  async function play(uci){
    const board=page.locator('.course-board-holder cg-board:visible').first();
    await board.waitFor();const box=await board.boundingBox();
    for(const [x,y] of uci.match(/../g))await page.mouse.click(box.x+(x.charCodeAt(0)-96.5)*box.width/8,box.y+(8.5-y)*box.height/8);
  }
  async function next(m){await play(m);await btn('下一题 →')}

  const rail=page.locator('.ac-rail'),lines=rail.locator('.ac-link');
  await next('e2e4');await check(/走法 2\/2/);
  await lines.nth(1).click();await next('d2d4');await check(/走法 2\/2/);
  await page.clock.fastForward(2500); // Allow the normal per-line save before simulating a stale journal.
  await page.locator('#home').click();
  // A stale journal can refer to a different position after replacing a book.
  await page.evaluate(()=>{
    const key=Object.keys(localStorage).find(k=>k.startsWith('opening-resume-v1:'));
    const journal=JSON.parse(localStorage.getItem(key));
    journal.updated+=1000;
    journal.snapshot.line=['e4','e5','Nf3'];
    journal.record={paused:true};
    localStorage.setItem(key,JSON.stringify(journal));
  });
  await page.reload();
  await page.locator('.hub-opening .eg-learn').click();await check(/走法 2\/2/);
  assert.match(await page.locator('.ac-location').innerText(),/2 \/ 2/);
  await lines.first().click();await check(/走法 2\/2/);
  await next('g1f3');await check(/✓ 完成/);
  await btn('返回课程');await btn('学习新路线 · 1');await check(/走法 2\/2/);
  await next('c2c4');await check(/✓ 完成/);
  await btn('返回课程');await page.clock.fastForward(14400500);await btn('到期复习 · 2');
  assert(await rail.isVisible());await next('e2e4');await lines.nth(1).click();
  await next('d2d4');await lines.first().click();await check(/走法 2\/2/);
  await next('g1f3');await check(/100%/);
  await btn('返回课程');await btn('到期复习 · 1');await check(/走法 2\/2/);
  await next('c2c4');await check(/100%/);
  assert.deepEqual(errors,[]);console.log('Two distinct learn and review cursors survive switching lines and a reload.');
 }finally{await browser.close()}
})()
