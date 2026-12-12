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
   return group(cards).map((node,i)=>{
     const c=node.targets?.[0]||node;
     const v=book.stats[c.id];
     const recall=v?.card?Number(fs.get_retrievability(v.card,new Date(now),false)):0;
     const probability=(1+book.games.filter(g=>c.path.every((m,j)=>g.main[j]===m)).length)/(1+book.games.length);
     return {c:node.targets||[node],i,score:probability*(1-recall+.05)*(v&&!v.n?2:1)};
   }).sort((a,b)=>b.score-a.score).slice(0,limit).sort((a,b)=>a.i-b.i).flatMap(v=>v.c);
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
 function daily(book,cards,now=Date.now(),root){
   const games=book.games.filter(g=>{
     const rating=Number(g.tags?.[book.side==='b'?'WhiteElo':'BlackElo']);
     return !book.band||rating>=book.band&&(book.band===2400||rating<book.band+400)
   });
   const sample=games.length?games:book.chapters||[],counts=new Map();
   for(const g of sample){
     let key='',pos=root;const visited=new Set();
     for(const m of g.main||g.line){
       if(pos&&!visited.has(pos)){visited.add(pos);counts.set(pos,1+(counts.get(pos)||0))}
       pos=book.tree?.[pos]?.[m];
       key+=' '+m;counts.set(key,1+(counts.get(key)||0))
     }
   }
   const due=[],fresh=[],today=new Date(now).toLocaleDateString('sv-SE');
   const used=new Set(Object.entries(book.stats).filter(([,v])=>v.first===today).map(([id])=>id)).size;
   const limit=[0,5,10,20,30].includes(book.newLimit)?book.newLimit:10;
   for(const c of cards){
     const old=book.stats[c.id];

     if(old?.due>now)continue;
     const freq=root&&c.position?(counts.get(c.position)||0):c.path.length?counts.get(' '+c.path.join(' '))||0:sample.length;
     (old?due:fresh).push({...c,freq})
   }
   const sort=(a,b)=>b.freq-a.freq||a.path.length-b.path.length;
   due.sort((a,b)=>book.stats[a.id].due-book.stats[b.id].due||sort(a,b));
   return {limit,used,samples:games.length,total:sample.length,set:due.slice(0,50).concat(fresh.sort(sort).slice(0,Math.max(0,Math.min(50-due.length,limit-used))))}
 }
  // One review item per saved reply. Transposed paths share the same position.
 function items(book,nodes){
   return nodes.flatMap(({id,path})=>{
     const moves=Object.keys(book.tree[id]||{});
     if(moves.length>1&&book.stats[id]){
       book.stats[id+'|'+moves[0]]??=book.stats[id];
       delete book.stats[id]
     }
     if(moves.length===1&&book.stats[id+'|'+moves[0]]){
       book.stats[id]??=book.stats[id+'|'+moves[0]];
       delete book.stats[id+'|'+moves[0]]
     }
     return moves.map(move=>({id:moves.length>1?id+'|'+move:id,position:id,move,path}))
   })
 }
 function group(cards){
   const out=[],byPosition=new Map();
   for(const c of cards){
     if(!c.position){out.push(c);continue}
     const key=c.position+'|'+!!c.guided;
     if(!byPosition.has(key)){
       const node={id:c.position,path:c.path,targets:[],guided:!!c.guided};
       byPosition.set(key,node);out.push(node)
     }
     const node=byPosition.get(key);
     if(!node.targets.some(x=>x.id===c.id))node.targets.push(c)
   }
   return out
 }
 // Keep the selected move order, including when a transposition has other parents.
 function routes(book,cards,root,offset,mode){
   if(!root||!['once','each'].includes(mode)||!cards.every(c=>c.position))return group(cards);
   const tips=new Map(),prefixes=new Set(),wanted=new Set(cards.map(c=>c.id));
   for(const c of cards){
     const key=c.path.concat(c.move).join(' ');
     tips.set(key,c);
     let p='';
     for(const m of c.path){p=p?p+' '+m:m;prefixes.add(p)}
   }
   const seen=new Set(),out=[];
   for(const [key,c] of tips){
     if(prefixes.has(key))continue;
     let id=root;
     const path=[];
     for(const move of [...c.path,c.move]){
       const edges=book.tree[id]||{},to=edges[move];
       if(!to)break;
       if(path.length>=offset&&id.split(' ')[1]===book.side){
         const k=Object.keys(edges).length>1?id+'|'+move:id;
         if(mode==='each'||!seen.has(k)){
           out.push({id,path:path.slice(),targets:[{position:id,id:k,move,path:path.slice(),context:!wanted.has(k)}]});
           seen.add(k)
         }
       }
       path.push(move);id=to
     }
   }
   return out.length?out:group(cards)
 }
 function queue(book,cards,guide,root,offset=0){
   const groups=routes(book,cards,root,offset,book.practiceMode),out=[],shown=new Set();
   // Prefer a line boundary. Keep short side lines with their parent.
   let chunk=[];
   function flush(){
     if(guide)for(const node of chunk){
       if(!node.targets){
         if(!book.stats[node.studyKey||node.id])out.push({...node,guided:true});
       }else{
         const targets=node.targets.filter(c=>!c.context&&!book.stats[c.id]&&!shown.has(c.id));
         for(const c of targets)shown.add(c.id);
         if(targets.length)out.push({...node,targets,guided:true})
       }
     }
     out.push(...chunk);chunk=[]
   }
   for(const node of groups){
     if(chunk.length>=16&&node.path.length<=chunk.at(-1).path.length)flush();
     chunk.push(node)
   }
   flush();return out
 }
 function mastery(book,cards){
   if(!cards.length)return 0;
   const sum=cards.reduce((total,c)=>{
     const days=book.stats[c.id]?.card?.scheduled_days||0;
     return total+Math.log1p(Math.min(100,Math.max(0,days)))/Math.log(101)
   },0);
   return Math.round(1000*sum/cards.length)/10
 }
 function shouldPause(pref,note,error,guided){
   return pref==='always'||(!pref&&!guided)||pref==='notes'&&!!note||pref==='errors'&&error
 }
 function preview(tree,incoming,side){
   const seen=new Set(Object.values(tree).flatMap(Object.values));
   let added=0,reused=0,alternatives=0,transpositions=0;
   for(const [id,edges] of Object.entries(incoming)){
     let count=Object.keys(tree[id]||{}).length;
     for(const [m,to] of Object.entries(edges)){
       if(tree[id]?.[m]){reused++;continue}
       added++;
       if(count++&&id.split(' ')[1]===side)alternatives++;
       if(seen.has(to))transpositions++;
       seen.add(to)
     }
   }
   return {added,reused,alternatives,transpositions}
 }
 return {daily,record,recommended,streak,branch,prepare,items,group,queue,preview,mastery,shouldPause};
}
if(typeof module!=='undefined')module.exports=OpeningReview;
