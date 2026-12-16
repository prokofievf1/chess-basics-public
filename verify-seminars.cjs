const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {Chess}=require('./ui/vendor/chess.cjs');
const source=fs.readFileSync("ui/study-coach.js","utf8")+"\n"+fs.readFileSync("ui/classic-games.js","utf8")+"\n"+fs.readFileSync('ui/game-seminars.js','utf8');
const env=vm.createContext({Chess,language:0});
const {matingLines,mateNotes,cases,prepareCase,badge,concise,words,games,commentary,askAt,coach:StudyCoach}=vm.runInContext(
  source.replace(/return \{insert,view,badge,[^}]+\}/,'return {connect,matingLines,mateNotes,cases,prepareCase,badge,concise,words,games,commentary,askAt,coach:StudyCoach}')+'\nGameSeminars',env);
env.GameSeminars=vm.runInContext('GameSeminars',env);env.GameSeminars.connect(id=>id.includes('bishop')?53:68);
assert.equal(new Set(games.map(g=>g[2])).size,50);
assert.equal(new Set(cases.map(c=>c[1]).filter(n=>n>=0)).size,50);
let branches=0,extraMates=0;
for(const c of cases){
 const [chapter,g,at,alt,end,,title,prompt,note]=c;
 const {main,options,variations}=prepareCase(c);
 for(let p=at;p<end;p+=2){
   const b=new Chess(main[p].fen);
   for(const san of b.moves().filter(x=>x.endsWith('#')&&x!==main[p+1].m.san)){
     assert.equal(mateNotes[g+':'+san].split('|').filter(Boolean).length,9);extraMates++
   }
 }
 for(const [san,[moves,text]] of Object.entries(matingLines[g]||{})){
   const b=new Chess(main[at].fen),[move,answer,mate]=moves.split(' ');
   assert.equal(move,san);b.move(move);assert.equal(text.split('|').filter(Boolean).length,9);
   assert(b.moves().includes(answer));
   for(const other of b.moves()){
     b.move(other);b.move(mate);assert(b.isCheckmate());b.undo();b.undo()
   }
 }
 assert(at<end&&end<main.length);
 assert.equal(new Set(options).size,alt?2:0);
 if(alt)assert(variations.some(v=>v[0].fen===main[at].fen&&v[1].m.san===alt));
 assert(variations.every(v=>v.length>1&&main.some(m=>m.fen===v[0].fen)));
 branches+=variations.length;
 if(title)assert.equal(title.split('|').length,9);
 assert.equal(prompt.split('|').length,c.decision?9:3);
 assert.equal(note.split('|').length,c.decision?9:3);
 if(alt)assert.equal(concise[chapter].split('|').length,6);
 for(let i=0;i<9;i++){
   env.language=i;
   assert(badge(chapter));
   assert(askAt(cases.indexOf(c)));
   assert(variations.length);
   if(g>=7)assert(commentary[g-7].split('|')[i-3]||i<3);
   for(const v of Object.values(StudyCoach.terms))assert(v.split('|')[i]);
   for(const seq of [main.slice(at+1,end+1),...variations.map(v=>v.slice(1))]){
     for(const {m} of seq){
       const {text,arrows}=StudyCoach.details(m);
       assert(text&&!/undefined|\{\d\}/.test(text));
       const b=new Chess(m.after);
       for(const a of arrows)assert(b.attackers(a.dest,m.color).includes(a.orig));
       if(b.isCheck())assert.equal(arrows.length,b.attackers(b.findPiece({type:'k',color:b.turn()})[0],m.color).length)
     }
   }
   for(const v of Object.values(words))assert(v.split('|')[i]);
 }
 if(g===6){
   const final=main.at(-1);
   const defenses=new Chess(final.fen).moves();
   assert.equal(defenses.length,2);
   for(const move of defenses)assert(variations.some(v=>v[0].fen===final.fen&&v[1].m.san===move&&new Chess(v.at(-1).fen).isCheckmate()))
 }
}
assert.equal(extraMates,Object.keys(mateNotes).length);console.log(extraMates,'additional mates');console.log(cases.length,'studies and',branches,'analysis lines verified');
