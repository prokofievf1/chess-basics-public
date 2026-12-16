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
  await page.locator('.ac-file').setInputFiles({name:'Test.pgn',mimeType:'text/plain',buffer:Buffer.from('[Event "Test"]\n\n1.e4 e5 2.Nf3 {'+'Check the centre before moving. '.repeat(28)+'Replies: 2...d6 or 2...Nc6 3.Nc3 g6. Also 2...Nf6 3.Nc3 Bb4. Control d4. Ignore 2...Ba3#.} *')});
  await btn('导入课程');
  await page.locator('.ac-entry .study-name').first().click();
  await page.locator('.reader-entry .study-name').first().click();
  await page.setViewportSize({width:390,height:844});
  const links=panel.locator('.ac-inline');
  assert.deepEqual(await links.allTextContents(),['2...d6','2...Nc6','3.Nc3','g6','2...Nf6','3.Nc3','Bb4']);
  const next=()=>page.keyboard.press('ArrowRight');
  const here=()=>panel.locator('.ac-inline[aria-current]').innerText();
  await links.first().click();
  assert.equal(await here(),'2...d6');await next();assert.equal(await here(),'2...d6');
  assert.equal(await page.locator('.ac-inline-nav button:visible').count(),1);
  await links.nth(1).click();await page.keyboard.press('ArrowLeft');assert.equal(await here(),'2...Nc6');
  await next();await next();assert.equal(await here(),'g6');await next();assert.equal(await here(),'g6');
  await links.nth(4).click();assert.equal(await here(),'2...Nf6');
  assert.equal(await page.locator('.ac-inline-nav').evaluate(e=>e.scrollWidth-e.clientWidth),0);
  const before=await page.evaluate(()=>ground.getFen());
  await page.locator('#appearance').click();
  await page.locator('#language').selectOption('8');
  await page.locator('#settings-close').click();
  assert.equal(await here(),'2...Nf6');assert.equal(await page.evaluate(()=>ground.getFen()),before);
  await page.clock.fastForward(250);
  const a=await panel.locator('.ac-inline[aria-current]').boundingBox(),body=await panel.locator('.obbody').boundingBox();
  assert.ok(a.y>=body.y-1&&a.y+a.height<=body.y+body.height+1,JSON.stringify({a,body}));
  await page.keyboard.press('Escape');
  await page.keyboard.press('End');assert.equal(await panel.locator('.annotated-score button[aria-current]:not(.ac-inline)').innerText(),'2. Nf3');
  await page.keyboard.press('Home');assert.equal(await panel.locator('.annotated-score [aria-current]').count(),0);
  assert.equal(await page.locator('.ac-inline-nav').count(),0);
  assert.equal(await links.count(),7);assert.deepEqual(errors,[]);
  console.log('Legal inline notes, separate alternatives, mobile return and invalid SAN filtering passed.');
 }finally{await browser.close()}
})()
