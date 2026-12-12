'use strict';
function OpeningReview(F){
 const fs=F.fsrs({enable_fuzz:false});
 function record(book,id,ok){
   const old=book.stats[id],now=new Date(),card=fs.next(old?.card||F.createEmptyCard(now),now,ok?F.Rating.Good:F.Rating.Again).card;
   book.stats[id]={first:old?.first||now.toLocaleDateString("sv-SE"),card,n:ok?(old?.n||0)+1:0,due:+card.due,tries:(old?.tries||0)+1,miss:(old?.miss||0)+Number(!ok)};
   const day=now.toLocaleDateString('sv-SE');
   book.days=book.days||{};
   book.days[day]=(book.days[day]||0)+1;
 }
 function recommended(book,cards,limit=10){
   const now=Date.now();
   return cards.map((c,i)=>{
     const v=book.stats[c.id];
     const recall=v?.card?Number(fs.get_retrievability(v.card,new Date(now),false)):0;
     const probability=(1+book.games.filter(g=>c.path.every((m,j)=>g.main[j]===m)).length)/(1+book.games.length);
     return {c,i,score:probability*(1-recall+.05)*(v&&!v.n?2:1)};
   }).sort((a,b)=>b.score-a.score).slice(0,limit).sort((a,b)=>a.i-b.i).map(v=>v.c);
 }
 function streak(book){
   const date=new Date();let count=0;
   if(!book.days?.[date.toLocaleDateString('sv-SE')])date.setDate(date.getDate()-1);
   while(book.days?.[date.toLocaleDateString('sv-SE')]){count++;date.setDate(date.getDate()-1)}
   return count;
 }
 // Depth first, so a learner follows one line before switching branches.
 function branch(book,id,path){
   const stack=[{id,path}],seen=new Set(),cards=[];
   while(stack.length){
     const node=stack.pop();
     if(seen.has(node.id))continue;
     seen.add(node.id);
     const replies=Object.entries(book.tree[node.id]||{});
     if(replies.length&&node.id.split(' ')[1]===book.side)cards.push(node);
     for(const [m,to] of replies.reverse())stack.push({id:to,path:node.path.concat(m)})
   }
   return cards
 }
 function prepare(book,cards,guide){
   const queue=[];
   for(let i=0;i<cards.length;i+=8){
     const group=cards.slice(i,i+8);
     if(guide)for(const card of group)if(!book.stats[card.studyKey||card.id])queue.push({...card,guided:true});
     queue.push(...group)
   }
   return queue
 }
 function daily(book,cards,now=Date.now()){
   const games=book.games.filter(g=>{
     const rating=Number(g.tags?.[book.side==='b'?'WhiteElo':'BlackElo']);
     return !book.band||rating>=book.band&&(book.band===2400||rating<book.band+400)
   });
   const sample=games.length?games:book.chapters||[],counts=new Map();
   for(const g of sample){
     let key='';
     for(const m of g.main||g.line){
       key+=' '+m;counts.set(key,1+(counts.get(key)||0))
     }
   }
   const due=[],fresh=[],today=new Date(now).toLocaleDateString('sv-SE');
   const used=new Set(Object.entries(book.stats).filter(([,v])=>v.first===today).map(([id])=>id.split('|')[0])).size;
   const limit=[0,5,10,20,30].includes(book.newLimit)?book.newLimit:10;
   for(const c of cards){
     const old=book.stats[c.id];

     if(old?.due>now)continue;
     const freq=c.path.length?counts.get(' '+c.path.join(' '))||0:sample.length;
     (old?due:fresh).push({...c,freq})
   }
   const sort=(a,b)=>b.freq-a.freq||a.path.length-b.path.length;
   due.sort((a,b)=>book.stats[a.id].due-book.stats[b.id].due||sort(a,b));
   return {limit,used,samples:games.length,total:sample.length,set:due.slice(0,50).concat(fresh.sort(sort).slice(0,Math.max(0,Math.min(50-due.length,limit-used))))}
 }
 return {daily,record,recommended,streak,branch,prepare};
}
if(typeof module!=='undefined')module.exports=OpeningReview;
