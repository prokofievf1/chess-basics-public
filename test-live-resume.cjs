// Optional Windows integration test. Reads public games, no login or writes.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{createInterface}=require('node:readline');
const {Chess}=require('./ui/vendor/chess.cjs');
const source=fs.readFileSync('ui/game-review.js','utf8')
 .replace('async function persist(p,write=true){','async function persist(p,write=true){return save(p);')
 .replace('return {open,view,title,accountButtons,restore,loginLabel,receive,back}', 'return {async start(p){profile=p;await run();return message}}')+'\nGameReview';
const engine=spawn('engine/stockfish/stockfish-windows-x86-64-sse41-popcnt.exe',[],{windowsHide:true});
const lines=createInterface({input:engine.stdout})[Symbol.asyncIterator]();
engine.stdin.write('uci\nsetoption name Threads value 1\nisready\n');
async function score(fen,move=''){
 engine.stdin.write('position fen '+fen+'\ngo nodes 500'+(move?' searchmoves '+move:'')+'\n');
 let result;
 for(;;){
   const {value,done}=await lines.next();
   assert(!done);
   const m=value.match(/ score (mate|cp) (-?\d+)/);
   if(m)result={kind:m[1],score:Number(m[2])};
   if(value.startsWith('bestmove ')){
     assert(result);return {...result,move:value.split(' ')[1]}
   }
 }
}
async function test(network,user){
 let disk={network,user,count:0,skipped:0,puzzles:[],seen:[],resume:{}},calls=0;
 const pages=[],lich=network==='lichess';
 async function get(url,opts){
   if(!url.endsWith('archives')){
     pages.push(url);
     if(pages.length===2)throw Error('test disconnect');
     if(pages.length===4)throw Error('test limit');
   }
   const r=await fetch(url,{...opts,headers:{...opts.headers,'User-Agent':'ChessBasics/1.22.6 (+https://github.com/prokofievf1/chess-basics-public)'}});
   console.log(network,r.status,new URL(url).pathname);
   return r
 }
 const boot=()=>vm.runInNewContext(source,{Chess,language:2,mode:'hub',fetch:get,openingAuth:{},AbortController,clearTimeout,setTimeout,
   save:p=>disk=structuredClone(p),engineSearch:async(fen,move)=>{
     calls++;const best=await score(fen),played=await score(fen,move);
     assert.equal(played.move,move);return {best,played}
   }});
 assert.match(await boot().start(structuredClone(disk)),/test disconnect/);
 const n=disk.count,first=calls;
 assert(n>0&&first>0&&disk.checkpoint);
 assert.match(await boot().start(structuredClone(disk)),/test limit/);
 assert.equal(pages[1],pages[2]);assert.notEqual(pages[0],pages[2]);
 assert(disk.count>n&&calls>first);
 assert.equal(new Set(disk.seen).size,disk.seen.length);
 assert.equal(disk.count+disk.skipped,disk.seen.length);
 if(lich)assert.equal(disk.seen.length,100);
 assert.equal(new Set(disk.puzzles.map(q=>q.id+':'+q.ply)).size,disk.puzzles.length);
 console.log('PASS',network,{firstPage:n,total:disk.count,skipped:disk.skipped,positions:calls})
}
(async()=>{try{await test('lichess','thibault');await test('chess','hikaru')}finally{engine.kill()}})().catch(e=>{console.error(e);process.exitCode=1})


