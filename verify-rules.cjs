const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const context=vm.createContext({});
const load=file=>vm.runInContext(fs.readFileSync('ui/'+file+'.js','utf8'),context);
for(const file of ['vendor/rules','vendor/exercises','vendor/expansion','lesson-rules'])load(file);
const {Chess,exerciseBank,expansionBank,lessonPosition,shortestRoute,lessonMoves}=vm.runInContext("function firstRole(q){return q.moves.find(m=>m.length===5)?.[4]||'q'};({Chess,exerciseBank,expansionBank,lessonPosition,shortestRoute,lessonMoves})",context);
let total=0,routes=0,extra=0;
for(const topic of ['rook','bishop','queen','king','knight','pawn','setup','castling','enpassant','stalemate','checkmate1']){
  for(const q of [...exerciseBank[topic],...expansionBank[topic]]){
    total++;
    const pos=lessonPosition(q);
    if(q.targets){
      routes++;
      const route=shortestRoute(q),left=new Set(q.targets);
      let from=q.origin;
      for(const uci of route){
        assert.equal(from,uci.slice(0,2));
        const to=uci.slice(2);
        assert(pos.moves({square:from,verbose:true}).some(m=>m.to===to&&!m.captured));
        pos.put(pos.remove(from),to);
        assert.equal(lessonPosition(q,pos.fen()).fen(),pos.fen());
        from=to;left.delete(to);
      }
      assert.equal(left.size,0);
      assert(route.length<=q.min);
    }else if(q.goal==='state'){
      assert.equal(q.answer,pos.isStalemate()?'draw':pos.isCheckmate()?'win':'play');
    }else if(q.answer){
      if(q.goal==='setupMissing')assert(!pos.get(q.answer));
      else assert(/^[a-h][1-8]$/.test(q.answer));
    }else{
      const solutions=lessonMoves(q,pos);
      assert(solutions.includes(q.moves[0]),JSON.stringify(q));
      assert.equal(pos.fen(),new Chess(q.fen).fen());
      extra+=solutions.filter(m=>!q.moves.includes(m)).length;
    }
  }
}
const queen=exerciseBank.queen[0];
const pos=lessonPosition(queen);
assert(pos.moves({square:'f4',verbose:true}).some(m=>m.to==='c7'));
assert.equal(1+shortestRoute(queen,'c7',queen.targets).length,shortestRoute(queen).length);
console.log({total,routes,extra});
