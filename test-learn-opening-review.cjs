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
  await page.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n1.e4 {1} e5 2.Nf3 {2} Nc6 3.Bc4 {3} Bc5 4.c3 {4} Nf6 5.d3 {5} d6 6.b4 {6} Bb6 7.a4 {7} a5 8.b5 {8} Ne7 *\n\n[Event "Counterexample"]\n1.d4? d5 *')});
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
  const moves='e2e4 g1f3 f1c4 c2c3 d2d3 b2b4 a2a4 b4b5'.split(' ');
  async function reopen(){
    await page.reload();await page.waitForFunction(()=>window.__courseReady);
    await page.locator('.hub-card').nth(1).click();
    await page.locator('.ac-resume').click()
  }
  const book=page.locator('.eg-book-switch');
  await book.click();await page.locator('.ac-seek button').last().click();await check(/Ne7/);
  await book.click();await check(/1\/8/);
  await next(moves[0]);await reopen();await check(/2\/8/);
  await play(moves[1]);await page.getByText('✓ Nf3',{exact:true}).waitFor();await reopen();
  await check(/✓ Nf3/);await btn('下一题 →');
  for(const m of moves.slice(2))await next(m);
  await btn('返回课程');
  await page.clock.fastForward(14400500);
  await btn('到期复习 · 1');
  assert(!await page.locator('.ac-rail').isVisible());
  await page.locator('.ac-toggle').click();assert(await page.locator('.ac-rail').isVisible());
  await page.locator('.ac-toggle').click();assert(!await page.locator('.ac-rail').isVisible());
  await book.click();await check(/Ne7/);await book.click();assert(!/Ne7/.test(await panel.innerText()));
  await play('d2d4');await check(/再试一次/);
  await reopen();await check(/d4.*这条路线/);
  await page.evaluate(()=>{language=2;render()});
  await check(/d4.*different move/);
  await page.evaluate(()=>{language=0;render()});
  assert.equal(await page.locator('.cg-shapes circle').count(),0);
  assert(await page.locator('.reader-stage .ac-foot').getByText('看提示').isVisible());
  for(const m of moves)await next(m);
  await check(/错招重练 1\/2/);
  await next('e2e4');await reopen();await check(/错招重练 2\/2/);
  await play('d2d4');await check(/再试一次/);await next('e2e4');await check(/错招重练 1\/2/);
  await next('e2e4');await next('e2e4');
  assert.equal(await page.locator('.ac-panel .obbody').evaluate(e=>e.scrollTop),0);
  await check(/87\.5%/);assert.equal(await panel.locator('.ac-remaining strong').innerText(),'0');
  await panel.locator('.ac-corrections .ac-wrong-san').click();
  assert.equal(await panel.locator('.annotated-score [aria-current]').innerText(),'1. d4');
  assert.equal(await panel.locator('.annotated-score button').count(),1);
  await page.locator('.ac-foot button').first().click();await check(/87\.5%/);
  await panel.locator('.ac-corrections button:not(.ac-wrong-san)').click();
  assert.equal(await panel.locator('.annotated-score [aria-current]').innerText(),'1. e4');
  await book.click();await check(/87\.5%/);
  await btn('返回课程');await page.getByRole('button',{name:'复习已学 · 1',exact:true}).waitFor();
  assert.equal(await page.locator('.ac-resume').count(),0);await page.clock.fastForward(14400500);
  await btn('到期复习 · 1');await check(/走法 1\/1/);
  await next('e2e4');await check(/100%/);
  await btn('返回课程');
  await page.clock.fastForward(20*3600000+500);
  await btn('到期复习 · 1');await check(/走法 1\/7/);
  await next('g1f3');await check(/走法 2\/7/);
  assert.deepEqual(errors,[]);console.log('Opening review: 8 decisions, two clean recalls, failed second retry resets streak, 87.5%, queue cleared.');
 }finally{await browser.close()}
})()
