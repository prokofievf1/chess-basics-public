const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs'),{Chess}=require('./ui/vendor/chess.cjs');
const src=fs.readFileSync('ui/game-review.js','utf8').replace('return {open,view,title,accountButtons,restore,loginLabel,receive,back}','return {normalize}')+'\nGameReview';
const {normalize}=vm.runInNewContext(src,{Chess});
async function get(url,nd){
const res=await fetch(url,{headers:{'User-Agent':'ChessBasics/1.22.6 (+https://github.com/prokofievf1/chess-basics-public)',Accept:nd?'application/x-ndjson':'application/json'},signal:AbortSignal.timeout(30000)});
console.log(res.status,url.split('?')[0]);assert(res.ok);return nd?(await res.text()).trim().split('\n').map(s=>JSON.parse(s)):res.json()
}
(async()=>{
let until=Date.now(),ids=new Set;
for(let i=0;i<2;i++){
const gs=await get('https://lichess.org/api/games/user/thibault?max=5&moves=true&clocks=false&sort=dateDesc&until='+until,true);
for(const g of gs){assert(!ids.has(g.id));ids.add(g.id);const r=normalize(g,{network:'lichess',user:'thibault'});if(r){const b=new Chess();for(const m of r.moves)b.move(m)}}
until=gs.at(-1).createdAt-1;
}
assert.equal(ids.size,10);console.log(ids.size,'distinct games');
})().then(async()=>{
const {archives}=await get('https://api.chess.com/pub/player/hikaru/games/archives');console.log(archives.length,'months');
for(const link of archives.slice(0,2)){const {games}=await get(link);let n=0,broken=0;for(const g of games){try{if(normalize(g,{network:'chess',user:'hikaru'}))n++}catch(e){if(!broken)console.log(e.message.slice(0,100));broken++}}assert.equal(broken,0);assert(n>0);console.log(games.length,n,broken)}
})
