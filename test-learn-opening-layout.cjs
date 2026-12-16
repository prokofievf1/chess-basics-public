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
  const metrics=()=>page.evaluate(async()=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const b=document.querySelector('cg-board').getBoundingClientRect();
    const within=Array.from(document.querySelectorAll('.ac-panel,.ac-context,.ac-foot,.ac-seek,.course-heading,.ac-rail')).filter(e=>e.clientWidth>0).map(e=>[e.className,e.scrollWidth-e.clientWidth]);
    return [b.x,b.y,b.width,Math.max(document.documentElement.scrollWidth-innerWidth,...within.map(x=>x[1])),within];
  });
  const switchBook=()=>page.locator('.eg-book-switch').click();
  for(const [width,height] of [[390,844],[1280,800],[320,640],[844,390]]){
    await page.setViewportSize({width,height});
    if(width<1080){
      await page.locator('.ac-toggle').click();
      assert(await page.locator('.ac-rail').isVisible());
      assert(await page.locator('.reader-grid').evaluate(e=>e.inert));
      await page.keyboard.press('Escape');
      assert(!await page.locator('.ac-rail').isVisible());
      assert(!await page.locator('.reader-grid').evaluate(e=>e.inert));
    }
    for(let i=0;i<9;i++){
      await page.evaluate(i=>{language=i;render()},i);
      const before=await metrics();
      if(i>2)assert.doesNotMatch(await panel.innerText(),/Play the indicated move|Hide guidance|Italian Game/);
      await switchBook();const after=await metrics();
      assert(Math.abs(before[1]-after[1])<2&&Math.abs(before[0]-after[0])<2&&before[2]===after[2],JSON.stringify({width,i,before,after}));
      assert(before[3]<3&&after[3]<3,JSON.stringify({width,i,before,after}));
      assert(after[2]>100);assert(await page.locator('.ac-panel').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+1));await switchBook();
    }
  }
  assert.deepEqual(errors,[]);console.log('Opening book and practice share a fixed board across nine languages, portrait, landscape and desktop.');
 }finally{await browser.close()}
})()
