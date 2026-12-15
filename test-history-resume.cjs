const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {Chess}=require('./ui/vendor/chess.cjs');
const source=fs.readFileSync('ui/game-review.js','utf8')
 .replace('async function persist(p,write=true){','async function persist(p,write=true){return save(p);')
 .replace('return {open,view,title,accountButtons,restore,loginLabel,receive,back}', 'return {canonical,async start(p,files){profile=p;await run(files);return message}}')+'\nGameReview';
const user='abc';
const base={user,count:0,skipped:0,puzzles:[],seen:[],resume:{}};
async function test(network){
 let disk={...structuredClone(base),network},interrupted=true,first=0,calls=0;
 const months=['2020/01','2021/04'];
 const g=(i)=>({id:'id'+i,variant:'standard',players:{white:{user:{name:user}},black:{user:{name:'bob'}}},moves:'f3 e5 g4 Qh4#',createdAt:1700000000000-i*1000,status:'mate'});
 const pgn='[Event "Test"]\n[White "abc"]\n[Black "bob"]\n[Result "0-1"]\n\n1.f3 e5 2.g4 Qh4# 0-1';
 const game=i=>({rules:'chess',white:{username:user},black:{username:'bob'},url:'https://www.chess.com/game/live/'+i,pgn});
 const fetch=async url=>{
   const l=network==='lichess',until=+new URL(url).searchParams.get('until');
   if(url.endsWith('archives'))return Response.json({archives:months});
   const isFirst=l?until>=g(0).createdAt:url.endsWith(months[1]);
   if(isFirst)first++;
   if(!isFirst&&interrupted){interrupted=false;throw Error('offline')}
   if(l)return new Response((isFirst?Array.from({length:50},(_,i)=>g(i)):[g(49),{...g(50),id:'badgame1',moves:'f3 e5 g4 Qa9'},g(51)]).map(x=>JSON.stringify(x)).join('\n'));
   return Response.json({games:isFirst?[game(1)]:[game(2),{...game(3),pgn:pgn.replace('Qh4#','Qa9')},game(1)]})
 };
 const boot=()=>vm.runInNewContext(source,{Chess,language:2,mode:'hub',fetch,openingAuth:{},AbortController,clearTimeout,setTimeout:(f,n)=>setTimeout(f,n===1100?0:n),save:p=>disk=structuredClone(p),engineSearch:async()=>{calls++;return {best:{score:100},played:{score:-400}}}});
 assert.match(await boot().start(structuredClone(disk)),/offline/);
 assert(disk.checkpoint);
 await boot().start(structuredClone(disk));
 assert(!disk.checkpoint);assert.equal(first,1);
 assert.equal(disk.count,network==='lichess'?51:2);
 assert.equal(disk.skipped,1);
 assert.deepEqual(disk.skippedIds,[network==='lichess'?'badgame1':game(3).url]);
 assert.equal(disk.count*2,calls);
 assert.equal(disk.puzzles.length,calls);
 const file=name=>({name,text:async()=>pgn});
 await boot().start(structuredClone(disk),[file('a.pgn'),file('b.pgn')]);
 assert.equal(disk.count,network==='lichess'?52:3);
 assert.equal(boot().canonical('https://chess.com/game/live/42?foo=1'),game(42).url);
 console.log('PASS',network,'offline page recovery, duplicate boundary, renamed PGN')
}
Promise.all([test('lichess'),test('chess')]).catch(e=>{console.error(e);process.exitCode=1})
