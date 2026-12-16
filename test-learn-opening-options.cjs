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
  await page.getByText('试学一条路线',{exact:true}).click();
  await page.setViewportSize({width:390,height:844});
  const settings=page.locator('.opening-options');
  await page.locator('.ac-preferences').click();
  await settings.waitFor();
  await settings.locator('[name=speed]').selectOption('slow');
  await settings.locator('[name=quiz]').selectOption('fast');
  await settings.locator('[name=dots]').uncheck();
  await settings.locator('.ac-pref-tab').nth(1).click();
  await settings.locator('[name=navigate]').check();
  await settings.locator('[name=chain]').selectOption('2');
  await settings.locator('[name=retry]').selectOption('1');
  await settings.locator('footer .button').click();
  const ask=()=>page.locator('.ac-recall').click();
  await page.locator('.ac-replay').click();await ask();
  await panel.getByText('2. Nf3',{exact:true}).waitFor();await ask();
  await panel.getByText('白方走',{exact:true}).waitFor();
  const play=async m=>{
    const b=await page.locator('cg-board:visible').first().boundingBox();
    for(const [x,y] of m.match(/../g))await page.mouse.click(b.x+(x.charCodeAt(0)-96.5)*b.width/8,b.y+(8.5-y)*b.height/8)
  };
  await play('d2d4');await page.locator('.oberr').waitFor();
  await play('d2d4');await panel.getByText('1. e4',{exact:true}).waitFor();
  await page.locator('.ac-foot button').first().click();await play('e2e4');
  await panel.getByText(/走法 2\/5/).waitFor();
  await panel.getByText('白方走',{exact:true}).waitFor();assert(!await page.locator('.ac-recall').count());
  await play('g1f3');await panel.getByText('3. Bc4',{exact:true}).waitFor();
  await page.locator('.ac-preferences').click();assert.equal(await settings.locator('[name=speed]').inputValue(),'slow');
  await page.mouse.click(3,3);await settings.waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);console.log('Opening preferences: pace, retries, two-move recall, manual preview and dismissal passed');
 }finally{await browser.close()}
})()
