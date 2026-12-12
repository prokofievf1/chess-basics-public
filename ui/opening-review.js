'use strict';
function OpeningReview(F){
 const fs=F.fsrs({enable_fuzz:false});
 function record(book,id,ok){
   const old=book.stats[id],now=new Date(),card=fs.next(old?.card||F.createEmptyCard(now),now,ok?F.Rating.Good:F.Rating.Again).card;
   book.stats[id]={card,n:ok?(old?.n||0)+1:0,due:+card.due,tries:(old?.tries||0)+1,miss:(old?.miss||0)+Number(!ok)};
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
 return {record,recommended,streak};
}
if(typeof module!=='undefined')module.exports=OpeningReview;
