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

