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
  await page.locator('.ac-home-import').click();
  await page.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n1.e4 e5 2.Nf3 *\n\n[Event "Test 2"]\n\n1.e4 e5 2.Nf3 Nc6 3.Bc4 *\n\n[Event "Shared prefix"]\n\n1.e4 e5 *')});
  await btn('导入课程');
  assert.match(await page.locator('.ac-course').innerText(),/可练路线\s+0 \/ 2 · PGN 3 条主线/);
  await page.getByText('课程设置',{exact:true}).click();await page.locator('details[open] select').selectOption('1');
  const home=()=>page.locator('#home').click(),learn=page.locator('.hub-opening .eg-learn'),review=page.locator('.hub-opening .eg-review');
  await home();assert.match(await learn.innerText(),/2/);assert(!await review.isEnabled());await learn.click();

  async function play(uci){
    const board=page.locator('.course-board-holder cg-board:visible').first();
    await board.waitFor();const box=await board.boundingBox();
    for(const [x,y] of uci.match(/../g))await page.mouse.click(box.x+(x.charCodeAt(0)-96.5)*box.width/8,box.y+(8.5-y)*box.height/8);
  }
  await page.locator('.ac-recall').click();await play('e2e4');
  await check(/Nf3/);await home();await page.reload();
  await learn.waitFor();assert.match(await learn.innerText(),/继续/);await learn.click();
  await check(/Nf3/);await page.locator('.ac-recall').click();await play('g1f3');await check(/100%/);
  await home();assert.match(await learn.innerText(),/1/);
  await learn.click();await check(/Bc4/);await home();
  await page.clock.fastForward(14400500);
  assert(await review.isEnabled());await review.click();await check(/到期复习/);assert.doesNotMatch(await panel.innerText(),/Nf3|Bc4/);
  await play('e2e4');await check(/走法 2\/2/);await home();await page.reload();
  await learn.waitFor();assert.match(await learn.innerText(),/继续/);await learn.click();await check(/Bc4/);
  await home();await review.click();await check(/走法 2\/2/);
  await play('g1f3');await check(/100%/);await home();await learn.click();await check(/Bc4/);
  assert.deepEqual(errors,[]);console.log('Opening home import, continue, new branch and review due while idle passed');
 }finally{await browser.close()}
})()
