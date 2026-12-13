const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({});
for(const f of ['vendor/rules','endgame-data','endgames'])vm.runInContext(fs.readFileSync('ui/'+f+'.js','utf8'),ctx);
const {Chess,EndgameData:bank,Endgames:e}=vm.runInContext('({Chess,EndgameData,Endgames})',ctx);
assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
let plies=0;
for(const q of bank)for(const k of [0,2,3]){
 const p=e.transform(q,k),b=new Chess(p.fen);
 assert.deepEqual(e.transform(p,k),q);
 assert(p.steps.at(-1)[1]);
 if(p.contrast){
   const [index,line]=p.contrast,probe=new Chess(p.fen);
   assert(!p.steps[index][1].includes(line[0]));
   for(const [uci] of p.steps.slice(0,index))assert(e.move(probe,uci));
   for(const uci of line)assert(e.move(probe,uci))
 }
 for(const [m,a] of p.steps){
 assert.equal(!!a,b.turn()===p.side);
 if(a){
 assert(a.includes(m));
 const legal=new Set(b.moves({verbose:true}).map(x=>x.from+x.to+(x.promotion||'')));
 for(const x of a)assert(legal.has(x),q.id+' '+x)
 }
 assert(e.move(b,m));plies++
 }
}
console.log(bank.length,'positions',plies,'plies across all reflections');


// Exercise the same session transitions as switching between study and a test.
const sessions=vm.createContext({saved:{},remember(){},render(){}});
vm.runInContext(fs.readFileSync('ui/endgames.js','utf8').replace('return {open,view,transform,move}','return {start,eligible}'),sessions);
const api=vm.runInContext('Endgames',sessions);
const [q,next]=bank;
api.start([q,next],'learn');
const d=sessions.saved.endgames;
d.session.round=2;
api.start([q],'test');
assert.equal(d.session.round,3);
api.start([q],'learn',true);
assert.equal(d.session.round,2);
assert.equal(d.session.queue[0],next.id);
d.records[next.id]={due:Date.now()+3600000,errors:[]};
for(const mode of ['learn','review','errors'])assert(!api.eligible(next,mode));
d.records[next.id]={due:1,errors:[0]};
assert(api.eligible(next,'review')&&api.eligible(next,'errors'));

// Every endgame label has nine translations. Lesson rows also have nine explanations.
const source=fs.readFileSync('ui/endgames.js','utf8');
const strings=new Set([...source.matchAll(/['"]([^'"\n]*[\u4e00-\u9fff][^'"\n]*)['"]/g)].map(m=>m[1]));
let lessonCount=0;
for(const row of strings){
 const fields=row.split('|');
 assert([9,18].includes(fields.length),fields[0]);
 assert(fields.every(v=>v.trim().length>0),fields[0]);
 if(fields.length===18)lessonCount++;
}
assert.equal(lessonCount,new Set(bank.map(q=>q.group)).size);
assert(strings.size>=50);
console.log(strings.size,'localized rows including',lessonCount,'lessons in nine languages');
