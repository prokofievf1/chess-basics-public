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
  await page.locator('.ac-file').setInputFiles({name:'2.Nf3.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "2.Nf3"]\n\n1.e4 {central pawn} (1.d4?! {Compare the alternative here} d5) e5 {counterclaim} 2.Nf3 {pressure} Nc6 *')});
  assert.equal(await page.locator('.ac-pgn-name').textContent(),'2.Nf3.pgn');
  await btn('导入课程');
  await btn('学习新路线 · 1');

  const headers=()=>page.locator('.ac-header,.ac-brand,.ac-category,.ac-link').evaluateAll(nodes=>nodes.map(el=>el.textContent+' '+el.title).join(' '));
  assert.doesNotMatch(await headers(),/Nf3|Nc6/);
  async function play(uci){
    const board=page.locator('.course-board-holder cg-board:visible').first();
    await board.waitFor();const box=await board.boundingBox();
    for(const [x,y] of uci.match(/../g))await page.mouse.click(box.x+(x.charCodeAt(0)-96.5)*box.width/8,box.y+(8.5-y)*box.height/8);
  }
  const ask=async()=>{
    await page.locator('.ac-recall').click();
    await panel.getByText('白方走',{exact:true}).waitFor();
    assert.doesNotMatch(await panel.innerText(),/e4|Nf3|pressure|counterclaim|central pawn/);
    assert.doesNotMatch(await headers(),/e4|Nf3|Nc6/);
    assert.equal(await page.locator('cg-board square.selected').count(),0);
  };
  await check(/central pawn/);await page.clock.fastForward(1400);
  await play('d2d4');await check(/central pawn/);assert(!await page.locator('.oberr').count());
  await page.locator('.ac-replay').click();
  await ask();await page.clock.fastForward(1400);
  await play('d2d4');await check(/再试一次/);
  await play('e2e4');
  await check(/counterclaim[\s\S]*pressure/);
  await ask();await play('g1f3');
  await check(/轮次 2\/3/);
  for(const n of [2,3]){
    for(const [i,m] of ['e2e4','g1f3'].entries()){
      await check(new RegExp('轮次 '+n+'/3 · 走法 '+(i+1)+'/2'));
      await panel.getByText('白方走',{exact:true}).waitFor();
      assert(!await page.locator('.ac-recall').count());
      await play(m)
    }
  }
  await check(/错招重练/);await play('e2e4');await check(/50%/);
  const correction=panel.locator('.ac-corrections');
  assert.match(await correction.innerText(),/d4\?![\s\S]*e4/);
  await correction.locator('.ac-wrong-san').click();
  await check(/Compare the alternative here/);
  await page.locator('.ac-foot button').first().click();await check(/50%/);assert.deepEqual(errors,[]);
  await page.locator('.ac-seek button').first().click();
  assert.match(await panel.locator('.ac-replay-score').innerText(),/50%.*每轮都独立答对.*1 \/ 2.*下次复习/);
  await page.locator('.eg-book-switch').click();
  assert.match(await panel.locator('.first-score').innerText(),/50%/);
  assert.deepEqual(errors,[]);
  console.log('Guided miss survives two perfect rounds, selective retry and annotated replay.');
 }finally{await browser.close()}
})()
