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
  await page.locator('.ac-recall').click();
  await page.getByText('看提示',{exact:true}).click();
  await page.reload();await page.locator('.hub-opening .eg-learn').click();
  for(const [width,height] of [[1280,665],[390,844],[844,390],[1920,1080]]){
    await page.setViewportSize({width,height});
    await page.waitForFunction(()=>{
      const svg=document.querySelector('.cg-shapes'),c=svg?.querySelector('circle')?.getBoundingClientRect();
      const b=document.querySelector('cg-board')?.getBoundingClientRect();
      if(!b||!c||b.width<100||svg.innerHTML.includes('NaN'))return false;
      const file=(c.x+c.width/2-b.x)*8/b.width,rank=(c.y+c.height/2-b.y)*8/b.height;
      return Math.abs(file-4.5)<.01&&Math.abs(rank-6.5)<.01&&c.width>b.width/10
    });
  }
  await page.locator('.ac-foot button').first().click();
  await panel.getByText('1. e4',{exact:true}).waitFor();await page.locator('.ac-foot button').first().click();
  assert.equal(await page.locator('.cg-shapes circle').count(),0);
  assert.deepEqual(errors,[]);console.log('Opening hint survives zero-size mount, home resume, rotation and resizing with a centered e2 circle');
 }finally{await browser.close()}
})()
