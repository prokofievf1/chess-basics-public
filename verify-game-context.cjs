'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {Chess}=require('./ui/vendor/chess.cjs');
const ctx={Chess,courseLocales:{themes:{},wording:{}},studyPages:new Map(),studyGroups:{},language:0};
const src=['position-bank','course-extension','study-language','position-course','game-context','game-study'].map(p=>fs.readFileSync('ui/'+p+'.js','utf8')).join('\n');
const [S,G]=vm.runInNewContext(src+'\n;[StrategyCourse,GameStudy]',ctx);
S.register([]);
const examples=[...new Map([...Object.values(S.sets).flat(),...[...S.demos.values()].flat()].filter(q=>S.insight(q,0)).map(q=>[q.strategy+'_'+q.idx,q])).values()];
assert(examples.length>=16);
for(const example of examples)for(const step of [0,1]){
 const q={...example,mirror:0};
 ctx.language=2;
 const squares=s=>[...new Set(s.match(/[a-h][1-8]/g)||[])].sort().join(' ');
 const ref=squares(S.insight(q,step));
 for(let lang=0;lang<9;lang++){
   ctx.language=lang;
   const note=S.insight(q,step);
   assert(note&&!note.includes('undefined'));
   assert.equal(squares(note),ref,q.strategy+' '+q.idx+' '+lang+' '+step);
   if(lang!==2)assert(!/\b(the|and|king|rook|pawn)\b/i.test(note));
   for(const mirror of [1,2,3])assert.equal(S.insight({...q,mirror},step),S.reflect(note,mirror))
 }
}
console.log('PASS paired commentaries in nine languages',examples.length);
let count=0,branches=0,alternatives=0,moves=0;
for(const q of Object.values(S.sets).flat()){
 if(!q.mirror)continue;
 const row=G.sequence(q);
 assert(row,q.strategy+q.idx);
 const [fen,start,main,vars,engine]=row;
 assert.equal(start,0);assert.equal(fen,q.fen);assert.equal(main[0],q.moves[0]);
 const b=new Chess(fen);
 for(const [i,u] of main.entries()){
   for(const c of vars[i]||[]){
     const v=new Chess(b.fen());
     for(const m of c)v.move(m);
     branches++;
   }
   if(i===1&&engine.length){
     const v=new Chess(b.fen());
     for(const m of engine)v.move(m);
     alternatives++
   }
   b.move(u);moves++
 }
 count++
}
console.log('PASS mirrored game contexts',{count,moves,branches,alternatives});
