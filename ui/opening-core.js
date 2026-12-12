'use strict';
function OpeningCore(Chess){
  const pos=b=>b.fen().split(' ').slice(0,4).join(' ');
  const board=line=>{const b=new Chess();for(const m of line)b.move(m);return b};
  function parse(raw){
    if(raw.length>6000000)throw Error('PGN > 6 MB');
    const games=[];
    for(const chunk of raw.trim().split(/\r?\n\s*(?=\[Event\s)/i)){
      const tags={},lines=[],notes={};
      const body=chunk.replace(/^\s*\[(\w+)\s+"(.*)"\s*\]\s*$/gm,(_,k,v)=>{tags[k]=v;return ''})
        .replace(/;[^\n]*/g,'').replace(/\$\d+/g,' ');
      if(tags.FEN&&pos(new Chess(tags.FEN))!==pos(new Chess()))throw Error('FEN');
      let b=new Chess(),path=[],stack=[];
      function end(){if(path.length)lines.push(path)}
      for(let word of body.match(/\{[^}]*\}|[()]|[^\s(){}]+/g)||[]){
        if(word==='('){if(!path.length)throw Error('(');stack.push([path,b]);path=path.slice(0,-1);b=board(path);continue}
        if(word===')'){end();if(!stack.length)throw Error(')');[path,b]=stack.pop();continue}
        if(word.startsWith('{')){notes[pos(b)]=word.slice(1,-1).trim();continue}
        word=word.replace(/^\d+\.+|^\.+|[?!]+$/g,'');
        if(!word||/^(\*|1-0|0-1|1\/2-1\/2)$/.test(word)){if(word)tags.Result=word;continue}
        if(path.length>=500)throw Error('500');
        path.push(b.move(word).san);
      }
      if(stack.length)throw Error(')');
      end();if(lines.length)games.push({tags,lines,notes,main:path});
    }
    if(!games.length)throw Error('PGN');
    return games;
  }
  function graph(lines){
    const map={};
    for(const path of lines){
      let b=new Chess();
      for(const m of path){
        const id=pos(b),move=b.move(m);
        if(!map[id])map[id]={};
        map[id][move.san]=pos(b);
      }
    }
    return map;
  }
  function walk(tree){
    const queue=[[pos(new Chess()),[]]],seen=new Set(),nodes=[];
    for(const [id,path] of queue){
      if(seen.has(id))continue;
      seen.add(id);nodes.push({id,path});
      for(const [m,to] of Object.entries(tree[id]||{}))queue.push([to,path.concat(m)]);
    }
    return nodes;
  }
  function pgn(book){
    const seen=new Set();
    function line(id,i){
      if(seen.has(id))return '';
      seen.add(id);
      const opts=Object.entries(book.tree[id]||{});
      const move=([m,to])=>(1+(i>>1))+(i%2?'... ':'. ')+m+(book.notes[to]?' {'+book.notes[to].replace(/[{}]/g,'')+'}':'');
      if(!opts.length)return '';
      return [move(opts[0]),...opts.slice(1).map(o=>'('+move(o)+' '+line(o[1],i+1)+')'),line(opts[0][1],i+1)].join(' ').trim();
    }
    const root=pos(new Chess());
    return '[Event "'+book.name.replace(/["\\\n]/g,'')+'"]\n[Result "*"]\n\n'+(book.notes[root]?'{'+book.notes[root].replace(/[{}]/g,'')+'} ':'')+line(root,0)+' *';
  }
  function grade(old,ok,now=Date.now()){
    const n=ok?(old?.n||0)+1:0;
    return {n,due:now+(ok?[1,3,7,14,30,60][Math.min(n-1,5)]*86400000:600000),
      tries:(old?.tries||0)+1,miss:(old?.miss||0)+Number(!ok)};
  }
  return {board,pos,parse,graph,walk,pgn,grade};
}
if(typeof module!=='undefined')module.exports=OpeningCore;
