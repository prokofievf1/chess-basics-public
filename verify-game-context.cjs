'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {Chess}=require('./ui/vendor/chess.cjs');
const ctx={Chess,courseLocales:{themes:{},wording:{}},studyPages:new Map(),studyGroups:{},language:0};
const src=['position-bank','course-extension','study-language','position-course','game-context','game-study'].map(p=>fs.readFileSync('ui/'+p+'.js','utf8')).join('\n');
const [S,G]=vm.runInNewContext(src+'\n;[StrategyCourse,GameStudy]',ctx);
S.register([]);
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
