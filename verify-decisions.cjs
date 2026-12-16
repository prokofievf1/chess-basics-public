'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {Chess}=require('./ui/vendor/chess.cjs');
const ctx={Chess,playUci:(b,u)=>b.move(u),courseLocales:{themes:{},wording:{}},studyPages:new Map(),studyGroups:{},language:0};
const src=['position-bank','course-extension','study-language','position-course','game-context','model-analysis','game-study'].map(p=>fs.readFileSync('ui/'+p+'.js','utf8')).join('\n');
const [S,G,M,C,models,plans]=vm.runInNewContext(src+'\n;[StrategyCourse,GameStudy,ModelLesson,ConversionStudies,modelAnalysis,planAnalysis]',ctx);S.register([]);
const tally={decisions:0,models:0,exercises:0,originals:0,available:0,lines:0,moves:0,coaching:0};
const quick=process.argv.includes('--models'),partial=process.argv.includes('--partial');
function validate(fen,path){
 const b=new Chess(fen);
 for(const u of path){assert.equal(b.move(u).lan,u);tally.moves++}
 tally.lines++
}
for(const [id,qs] of S.demos)if(id.endsWith('~1'))for(const q of [...qs.slice(0,2),C.study(id)].filter(Boolean)){
 const {points,history}=M.build(q);
 tally.models++;
 if(!q.study)assert(S.meetsGoal(q,q.moves[0]),id);
 for(const i of points){
   const key=(q.study?.id||q.strategy+'_'+q.idx)+'-'+i,m=history[i];
   tally.decisions++;
   assert(!M.protectedFen(m.before),key);
   assert.equal(models[key][0],m.lan,key);
   const seen=new Set([m.lan]),opts=M.analysed(q,i,m);
   for(const entry of opts){
     assert(!seen.has(entry.path[0]),key);seen.add(entry.path[0]);
     validate(m.before,entry.path);
     assert.equal(M.cardAccepts({modelId:key.split('-')[0],modelPly:i,moves:[m.lan]},entry.path[0]),!!entry.ok)
   }
   const note=M.coaching[key];
   if(note?.u){
     assert(opts.some(x=>x.ok&&x.path[0]===note.u),key);
     for(const words of [note.ask,note.why])assert.equal(words.filter(Boolean).length,9);
     tally.coaching++
   }
 }
}
assert.equal(tally.decisions,466);assert.equal(Object.keys(models).length,466);
if(!quick){
 for(const [id,qs] of Object.entries(S.sets))for(const q of qs){
   const u=q.moves[0],k=q.strategy+'_'+q.idx;
   tally.exercises++;if(!q.mirror)tally.originals++;
   assert(S.meetsGoal(q,u),id+' '+k);
   if(!plans[k]&&partial)continue;
   assert.equal(plans[k][0],S.reflect(u,q.mirror),k);
   const paths=S.alternatives(q);
   assert.equal(paths.length,plans[k].length-2);
   assert(S.accepts(q,u),id);tally.available++;
   for(const e of paths){
     validate(q.fen,e.path);
     assert.equal(S.accepts(q,e.path[0]),!!e.ok&&(S.independent(q)||S.meetsGoal(q,e.path[0])),k)
   }
 }
 assert.equal(tally.exercises,4422);assert.equal(tally.originals,2278);
 if(!partial)assert.equal(Object.keys(plans).length,2278)
}
console.log(tally);
