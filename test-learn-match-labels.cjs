const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
const server=require('http').createServer((req,res)=>{const file='ui'+new URL(req.url,'http://localhost').pathname;if(file.includes('..')||!fs.existsSync(file)){res.writeHead(404);res.end();return}if(file.endsWith('.svg'))res.setHeader('content-type','image/svg+xml');if(file.endsWith('.wasm'))res.setHeader('content-type','application/wasm');fs.createReadStream(file).pipe(res)});await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const p=await browser.newPage({viewport:{width:1250,height:800}});
 p.setDefaultTimeout(20000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,200))});
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 await p.waitForFunction(()=>window.__courseReady);
 const act=async s=>p.evaluate(s);
 await act("language=2;render()");

const source=fs.readFileSync('ui/game-review.js','utf8');
const used=new Set([...source.matchAll(/\bT\('[^']*','[^']*','([^']*)'\)/g)].map(m=>m[1]));
const labels=JSON.parse(source.match(/const reviewLabels=(\{[\s\S]*?\n \});/)[1]);
for(const k of used)assert(labels[k]?.length===6&&labels[k].every(Boolean),k);
for(const width of [320,1280]){
  await p.setViewportSize({width,height:720});
  for(let lang=0;lang<9;lang++){
    await act('language='+lang+';GameReview.open()');
    const text=await p.locator('.match-wrap').innerText();
    if(lang!==2)assert.doesNotMatch(text,/Scan all games|Import game PGN|Authorize Lichess|Finished standard games only/);
    const diff=await act("app.scrollWidth-app.clientWidth");
    assert(diff<=1,JSON.stringify({lang,width,diff}))
  }
}
console.log('Nine languages, desktop and narrow review form,',used.size,'interface strings');
assert.deepEqual(errors,[])}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
