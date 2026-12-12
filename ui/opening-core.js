'use strict';
function OpeningCore(Chess){
  const pos=b=>b.fen().split(' ').slice(0,4).join(' ');
  const board=line=>{const b=new Chess();for(const m of line)b.move(m);return b};
  function parse(raw,mainOnly=false){
    if(raw.length>16000000)throw Error('PGN > 16 MB');
    const games=[],cache=new Map(),root=pos(new Chess());
    for(const chunk of raw.trim().split(/\r?\n\s*(?=\[Event\s)/i)){
      const tags={},lines=[],notes={},comments={};
      const body=chunk.replace(/^\s*\[(\w+)\s+"(.*)"\s*\]\s*$/gm,(_,k,v)=>{tags[k]=v;return ''});
      if(tags.FEN&&pos(new Chess(tags.FEN))!==root)throw Error('FEN');
      let path=[],ids=[root],stack=[],depth=0;
      function end(){if(path.length)lines.push(path)}
      function note(s){
        s=s.replace(/\[%mdl\s+\d+\]/gi,'').trim();if(!s||s==='•')return;
        const id=ids.at(-1);
        notes[id]=notes[id]?notes[id]+'\n'+s:s;
        if(!stack.length)comments[path.length]=comments[path.length]?comments[path.length]+'\n'+s:s
      }
      for(let word of body.match(/\{[^}]*\}|;[^\n]*|\$\d+|[()]|[^\s(){};$]+/g)||[]){
        if(mainOnly){
          if(word==='('){depth++;continue}
          if(word===')'){if(--depth<0)throw Error(')');continue}
          if(depth)continue
        }
        if(word==='('){if(!path.length)throw Error('(');stack.push([path,ids]);path=path.slice(0,-1);ids=ids.slice(0,-1);continue}
        if(word===')'){end();if(!stack.length)throw Error(')');[path,ids]=stack.pop();continue}
        if(word.startsWith('{')){note(word.slice(1,-1).trim());continue}
        if(word.startsWith(';')){note(word.slice(1).trim());continue}
        if(word.startsWith('$')){note(['','!','?','!!','??','!?','?!'][+word.slice(1)]||word);continue}
        word=word.replace(/^\d+\.+|^\.+/g,'');
        if(!word||/^(\*|1-0|0-1|1\/2-1\/2)$/.test(word)){if(word)tags.Result=word;continue}
        const suffix=word.match(/(?:[!?±∓∞⩲⩱□↑→↗⇆⇄⟳∆⊕⊙∼≈+=−\-]+)$/)?.[0]||'';
        if(suffix)word=word.slice(0,-suffix.length);
        if(!word){note(suffix);continue}
        if(path.length>=500)throw Error('500');
        const id=ids.at(-1),key=id+' '+word;
        let edge=cache.get(key);
        if(!edge){
          const b=new Chess(id+' 0 1');
          edge=[b.move(word).san,pos(b)];cache.set(key,edge)
        }
        path.push(edge[0]);ids.push(edge[1]);note(suffix.replace(/^[+](?!-)/,''));
      }
      if(stack.length||depth)throw Error(')');
      end();if(lines.length)games.push({tags,lines,notes,main:path,comments,ids});
    }
    if(!games.length)throw Error('PGN');
    return games;
  }
  async function course(text,progress=()=>{},only=true){
    const games=[],warnings=[],chunks=text.trim().split(/\r?\n\s*(?=\[Event\s)/i);
    for(let i=0;i<chunks.length;i+=40){
      progress(i,chunks.length);
      await new Promise(resolve=>setTimeout(resolve,0));
      const part=chunks.slice(i,i+40);
      try{games.push(...parse(part.join('\n'),only))}
      catch{
        for(const [j,ch] of part.entries()){
          try{games.push(...parse(ch,only))}
          catch(e){
            if(!only){
              try{games.push(...parse(ch,true));warnings.push('#'+(i+j+1)+' · main line only');continue}catch{}
            }
            // Recover only broken analysis followed by an explicitly numbered continuation.
            const cleaned=ch.replace(/(\b\d+\.\.\.\s+\w+) was [^{}\n]*?(?=\[FEN:)/g,'{$&}')
              .replace(/\)\s*\d+\.[A-Za-z0-9+#=!?]+\s+[^()]*?(?=\(\s*(?:\{[^}]*\}\s*)?\d+\.\.\.)/g,(s,offset)=>{
                const after=ch.slice(offset+s.length).match(/^\(\s*(?:\{[^}]*\}\s*)?(\d+)\.\.\./);
                return after&&Number(s.match(/\d+/)[0])>Number(after[1])+1?') ':s
              });
            try{if(cleaned===ch)throw e;games.push(...parse(cleaned,true));warnings.push('#'+(i+j+1)+' · RAV')}
            catch{warnings.push('#'+(i+j+1)+' · '+e.message)}
          }
        }
      }
    }
    if(!games.length)throw Error(warnings[0]||'PGN');
    return {games,warnings}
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
  return {board,pos,parse,course,graph,walk,pgn,grade};
}
if(typeof module!=='undefined')module.exports=OpeningCore;
