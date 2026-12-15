'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {Chess}=require('./ui/vendor/chess.cjs');
const ctx={Chess,courseLocales:{themes:{},wording:{}},studyPages:new Map(),studyGroups:{},language:0};
const src=['position-bank','course-extension','study-language','position-course'].map(p=>fs.readFileSync('ui/'+p+'.js','utf8')).join('\n');
const S=vm.runInNewContext(src+'\nStrategyCourse',ctx),chapters=[];
S.register(chapters);
const origins=new Set(),games=new Set(),positions=new Set(),topics={},kinds=[0,0,0,0];
let test=0,demo=0;
function verify(q){
 const g=S.details(q),pos=new Chess(q.fen);
 const unique=q.fen.split(' ').slice(0,2).join(' ');
 assert(!positions.has(unique));
 positions.add(unique);
 assert.equal(g.fen,q.fen);checkPlan(q,g);
 assert.equal(g.line[0],q.moves[0]);
 assert.equal(g.options.length,3);
 assert.equal(new Set(g.options.map(x=>x[0])).size,3);
 assert(g.options.some(x=>x[0]===g.line[0]));
 for(const [u,san] of g.options){
   const m=pos.move(u);
   if(san)assert.equal(m.san,san);
   pos.undo()
 }
 for(const u of g.line)pos.move(u);
 if(q.mirror){
   const pair=S.details({...q,mirror:0}),p=new Chess(pair.fen);
   assert(!(q.mirror&1)||pair.fen.split(' ')[2]==='-');
   for(const u of pair.line)p.move(u);
   const other=new Chess(q.fen);
   for(let x=0;x<5;x++)other.move(g.line[x]);
   for(const sq of p.board().flat().filter(Boolean)){
     const [a,b]=sq.square;
     const dst=(q.mirror&1?'hgfedcba'[a.charCodeAt(0)-97]:a)+(q.mirror&2?9-Number(b):b);
     const there=other.get(dst);
     assert.equal(there?.type,sq.type);
     assert.equal(there.color===sq.color,!(q.mirror&2))
   }
 }else{
   assert(!origins.has(unique));origins.add(unique);games.add(g.game)
 }
 for(const l of [0,1,2,3,4,5,6,7,8]){
   ctx.language=l;
   for(const msg of [S.explain(q),S.format(q,'ask'),S.caption(q)])assert(msg&&!/[{}�]|undefined/.test(msg),msg)
 }
}
for(const [,keys] of chapters){
 for(const id of keys){
   const qs=S.sets[id];
   assert(qs.length>=6&&qs.length<=8);
   if(S.exam.has(id))test+=qs.length;
   else if(!qs[0].part){for(const q of S.demos.get(id)){verify(q);demo++}}
   for(const q of qs){verify(q);kinds[q.mirror]++;if(!q.mixed)topics[q.strategy]=(topics[q.strategy]||0)+1}
 }
}
assert.equal(chapters.length,22);assert.equal(Object.keys(topics).length,67);
assert(Object.values(topics).every(n=>n===64));
assert.equal(demo,134);assert.equal(test,134);
console.log({chapters:chapters.length,topics:Object.keys(topics).length,sets:Object.keys(S.sets).length,demo,test,games:games.size,originals:origins.size,boards:positions.size,kinds});

function checkPlan(q,g){
 const p=new Chess(g.fen),who=p.turn(),enemy=who==='w'?'b':'w';
 const {x,y,line}=g,a=line[0].slice(0,2),z=line[0].slice(2,4);
 const file=s=>s.charCodeAt(0),diff=(u,v)=>Math.abs(file(u)-file(v));
 const pieces=()=>p.board().flat().filter(Boolean);
 const controls=(u,v,c=who)=>p.attackers(v,c).includes(u);
 const reach=u=>Array.from({length:64},(_,i)=>'abcdefgh'[i%8]+(1+(i>>3))).filter(s=>controls(u,s)&&p.get(s)?.color!==who).length;
 const check=value=>assert(value,[q.strategy,q.idx,q.mirror,g.game,g.line[0]].join(' '));
 const pawns=c=>pieces().filter(t=>t.type==='p'&&t.color===c).map(t=>t.square);
 const rel=u=>who==='w'?+u[1]:9-u[1];
 const isolated=(u,c)=>pawns(c).every(s=>diff(s,u)!==1);
 const passed=u=>pawns(enemy).every(s=>diff(s,u)>1||rel(s)<=rel(u));
 const hole=u=>pawns(enemy).every(s=>diff(s,u)!==1||rel(s)<=rel(u));
 const centre=u=>Math.max(0,Math.abs(file(u)-100.5)-.5,Math.abs(+u[1]-4.5)-.5);
 const before=['bishop','improve'].includes(q.strategy)?reach(a):0;
 if(q.strategy==='guard')check(controls(z,x,enemy));
 if(q.strategy==='defend')check(!p.isAttacked(x,who)&&p.isAttacked(x,enemy));
 const m=p.move(line[0]);
 switch(q.strategy){
 case 'develop':check(rel(a)===1&&controls(z,x));break;
 case 'castle':check(/^O-O/.test(m.san));break;
 case 'tempo':check(p.get(x)?.type==='q'&&controls(z,x));break;
 case 'duo':check(rel(z)===4&&pawns(who).includes(x)&&diff(z,x)===1);break;
 case 'break':case 'space':check(controls(z,x)&&p.get(x).color===enemy);break;
 case 'hole':check(hole(z)&&rel(z)>4);break;
 case 'guard':check(hole(x)&&!p.get(x)&&pawns(who).some(s=>controls(s,x)));break;
 case 'outpost':check(hole(z)&&controls(x,z)&&m.piece==='n');break;
 case 'doublepawn':check(x!==z&&pawns(who).includes(x)&&!diff(x,z)&&pawns(who).every(s=>diff(s,a)));break;
 case 'isolated':check(isolated(z,who)&&m.piece==='p');break;
 case 'target':check(isolated(x,enemy)&&controls(z,x)&&pawns(enemy).includes(x));break;
 case 'chain':check(controls(x,z)&&controls(z,y));break;
 case 'majority':{
 const count=c=>pawns(c).filter(s=>z[0]<'d'?s[0]<'d':s[0]>'e').length;
 check(count(who)===3&&count(enemy)===2);break
 }
 case 'passer':check(passed(z)&&!m.captured);break;
 case 'central':check(!centre(z)&&m.piece==='n');break;
 case 'route':case 'lift':check(line[2].slice(0,4)===z+x);break;
 case 'block':check(isolated(x,enemy)&&!diff(x,z)&&rel(x)===rel(z)+1&&pawns(enemy).includes(x));break;
 case 'fianchetto':check(x===a&&line[2].endsWith(x)&&p.get(line[2].slice(0,2))?.type==='b');break;
 case 'bishop':check(reach(z)>=before+4);break;
 case 'pair':check(pieces().filter(t=>t.type==='b'&&t.color===who).length===2&&m.captured==='b');break;
 case 'open':case 'entry':check([...pawns(who),...pawns(enemy)].every(s=>diff(s,z)));break;
 case 'semi':check(!diff(z,x)&&pawns(enemy).includes(x)&&pawns(who).every(s=>diff(s,z)));break;
 case 'battery':check(!diff(z,x)&&p.get(x)?.type==='r'&&controls(x,z)&&controls(z,x));break;
 case 'seventh':check(rel(z)===7&&rel(x)===7&&controls(z,x));break;
 case 'prevent':check(controls(z,x)&&!p.get(x)&&p.isAttacked(x,enemy));break;
 case 'defend':check(controls(z,x));break;
 case 'luft':check(x===a&&!p.isAttacked(a,enemy));break;
 case 'pin':check(controls(z,x)&&p.get(x)?.type==='n'&&p.get(y)?.type==='k');p.remove(x);check(controls(z,y));break;
 case 'improve':check(before<4&&reach(z)>=6);break;
 case 'switch':check(diff(a,z)>=4&&controls(z,x));break;
 case 'queens':case 'trade':check(m.captured===m.piece&&line[1].slice(2,4)===z);break;
 case 'king':check(centre(z)<centre(a));break;
 case 'behind':check(passed(x)&&rel(z)<rel(x)&&controls(z,x)&&pawns(who).includes(x));break;
 case 'pCenter':check(centre(x)===0&&controls(z,x));break;
 case 'pLink':case 'rLink':case 'rCover':case 'pAnchor':case 'eEscort':check(controls(z,x)&&p.get(x).color===who);break;
 case 'pGain':case 'rPawn':case 'rMinor':case 'pPush':case 'eRaid':case 'eKing':case 'eMinor':case 'eLever':check(controls(z,x)&&p.get(x).color===enemy);break;
 case 'pStorm':check(m.piece==='p'&&diff(z,x)<=1&&rel(z)>=4);break;
 case 'rCenter':check(m.piece==='r'&&diff(z,a)>0&&'de'.includes(z[0])&&rel(z)<=3);break;
 case 'rOpen':check(diff(z,a)>0&&[...pawns(who),...pawns(enemy)].every(s=>diff(s,z)));break;
 case 'rSemi':check(diff(z,a)>0&&!diff(z,x)&&pawns(enemy).includes(x)&&pawns(who).every(s=>diff(s,z)));break;
 case 'rRaise':check(rel(a)===1&&[3,4].includes(rel(z))&&!diff(a,z));break;
 case 'rSwing':check(diff(a,z)>=3&&rel(z)>1);break;
 case 'rInvade':check(rel(z)>=6&&rel(a)<6);break;
 case 'rSeventh':check(rel(z)===7&&rel(a)!==7);break;
 case 'rCheck':case 'eCheck':check(p.isCheck()&&!m.captured);break;
 case 'eNear':check(Math.max(diff(z,x),Math.abs(rel(z)-rel(x)))<Math.max(diff(a,x),Math.abs(rel(a)-rel(x))));break;
 case 'eDeep':check(rel(z)>=6&&!p.isCheck());break;
 case 'ePass':check(rel(z)>=5&&passed(z));break;
 case 'eSwap':case 'eTake':check(m.captured==='p'&&z===x);break;
 case 'eTrade':check(m.piece==='r'&&m.captured==='r');break;
 default:throw Error(q.strategy)
 }
}


