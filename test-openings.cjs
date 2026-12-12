const assert=require('node:assert/strict');
const {Chess}=require('./ui/vendor/chess.cjs');
const C=require('./ui/opening-core.js')(Chess);
const games=C.parse('[Event "A"]\n[White "Alpha"]\n\n1.e4 e5 (1... c5 {Sicilian} 2.Nf3 (2.Nc3)) 2.Nf3 Nc6 *\n\n[Event "B"]\n\n1.d4 Nf6 *');
assert.equal(games.length,2);
assert.equal(games[0].lines.length,3);
const tree=C.graph(games.flatMap(g=>g.lines));
const {notes}=games[0];
assert.equal(notes[C.pos(C.board(['e4','c5']))],'Sicilian');
const exported=C.pgn({name:'Test',tree,notes});
const [again]=C.parse(exported);
assert.deepEqual(C.graph(again.lines),tree);
assert.deepEqual(again.notes,notes);
assert.equal(C.pos(C.board(['Nf3','d5','d4'])),C.pos(C.board(['d4','d5','Nf3'])));
assert.throws(()=>C.parse('1.e4 e5 2.Qh9'));
assert.throws(()=>C.parse('1.e4 e5 (1...c5'));
const s=C.grade(null,true,0);
assert.equal(s.due,86400000);
assert.equal(C.grade(s,false,0).due,600000);
const cycle=C.graph([['Nf3','Nf6','Ng1','Ng8']]);
assert.equal(C.walk(cycle).length,4);
assert.deepEqual(C.graph(C.parse(C.pgn({name:'Cycle',tree:cycle,notes:{}}))[0].lines),cycle);
console.log('PGN, nested branches, annotations, cycles, transpositions and schedules OK');
const R=require('./ui/opening-review.js')(require('./ui/vendor/ts-fsrs.js'));
const book={games:[],stats:{}};
R.record(book,'a',true);R.record(book,'b',false);
assert.equal(R.streak(book),1);
assert.equal(R.recommended(book,[{id:'a',path:[]},{id:'b',path:[]}],1)[0].id,'b');
assert.equal(book.stats.a.tries,1);
assert.equal(book.stats.b.miss,1);
(async()=>{
 const n=require('./ui/opening-online.js')(C,async url=>{
   if(url.endsWith('/archives'))return Response.json({archives:['2026/10','2026/11']});
   if(url.endsWith('2026/11'))return new Response('',{status:404});
   if(url.endsWith('2026/10'))return Response.json({games:[{rules:'chess',white:{username:'tester'},black:{username:'other'},url:'x',pgn:'1. d4 d5 *'}]});
   throw Error('Unexpected request');
 });
 const a=await n.games('chess','tester','w');
 assert.equal(a.length,1);assert.equal(n.merge(a,a).length,1);
 assert.equal((await n.games('chess','tester','b')).length,0);
 const vm=require('node:vm');
 let session,login,requests=0;
 const location={...Object.fromEntries(['protocol','hostname','pathname','origin'].map(k=>[k,new URL('https://prokofievf1.github.io/chess-basics-public/')[k]])),assign:u=>login=new URL(u)};
 const auth=vm.runInNewContext(require('node:fs').readFileSync('ui/opening-auth.js','utf8')+';openingAuth',{
   location,crypto,URLSearchParams,TextEncoder,btoa,sessionStorage:{setItem:(k,v)=>session=v,getItem:()=>session,removeItem:()=>session=null},
   history:{replaceState(){}},fetch:async(url,params)=>{requests++;assert.equal(url,'https://lichess.org/api/token');assert(params.body.get('code_verifier'));return Response.json({access_token:'test'})}
 });
 await auth.login();location.search='?state=wrong&code=test';await auth.finish();assert.equal(requests,0);
 location.search='?state='+login.searchParams.get('state')+'&code=test';assert(await auth.finish());assert.equal(auth.token,'test');
 auth.logout();assert.equal(auth.token,'');assert.equal(session,null);
 console.log('FSRS, archive fallback, color, deduplication and simulated OAuth callback OK');
})().catch(err=>{console.error(err);process.exitCode=1});
