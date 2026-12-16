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
  await page.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n[SetUp "1"]\n[FEN "7k/5K2/6Q1/8/8/8/8/8 w - - 0 24"]\n\n24.Qg7# {original explanation} *')});
  await btn('导入课程');
  await page.getByText('课程设置',{exact:true}).click();
  await page.locator('details[open] select').selectOption('1');await btn('学习新路线 · 1');

  async function play(uci){
    const board=page.locator('.course-board-holder cg-board:visible').first();
    await board.waitFor();const box=await board.boundingBox();
    for(const [x,y] of uci.match(/../g))await page.mouse.click(box.x+(x.charCodeAt(0)-96.5)*box.width/8,box.y+(8.5-y)*box.height/8);
  }
  await page.locator('.ac-recall').click();
  await play('g6h6');await check(/✓ Qh6#/);
  assert(!/original explanation/.test(await panel.innerText()));
  await btn('下一题 →');await check(/100%/);await check(/Qh6#[\s\S]*Qg7#/);
  assert(!/original explanation/.test(await panel.innerText()));
  await page.locator('.ac-summary-line button').first().click();await check(/original explanation/);
  assert.deepEqual(errors,[]);console.log('Alternate checkmate accepted and shown on the board, PGN line and its own commentary retained.');
 }finally{await browser.close()}
})()
