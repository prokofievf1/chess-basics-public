'use strict';
function OpeningCore(Chess){
  const pos=b=>b.fen().split(' ').slice(0,4).join(' ');
  const board=(line,fen)=>{const b=fen?new Chess(fen):new Chess();for(const m of line)b.move(m);return b};
  function decodePGN(input,encoding='auto'){
    const bytes=new Uint8Array(input);
    let result;
    if(encoding!=='auto')result=new TextDecoder(encoding).decode(bytes);
    else if(bytes[0]===255&&bytes[1]===254)result=new TextDecoder('utf-16le').decode(bytes);
    else if(bytes[0]===254&&bytes[1]===255)result=new TextDecoder('utf-16be').decode(bytes);
    else{
      result=new TextDecoder().decode(bytes);
      if(result.includes('\uFFFD')){
        // Some archives contain a few single-byte punctuation marks inside
        // otherwise valid UTF-8. Never reinterpret the entire file as Latin.
        const utf=new TextDecoder('utf-8',{ignoreBOM:true}),legacy=new TextDecoder('windows-1252');
        const parts=[];
        let start=0;
        for(let i=0;i<bytes.length;){
          const lead=bytes[i];
          if(lead<128){i++;continue}
          const length=lead>=194&&lead<=223?2:lead>=224&&lead<=239?3:lead>=240&&lead<=244?4:0;
          const second=bytes[i+1];
          let valid=!!length&&i+length<=bytes.length&&!(lead===224&&second<160||lead===237&&second>159||lead===240&&second<144||lead===244&&second>143);
          for(let n=1;n<length&&valid;n++)valid=(bytes[i+n]&192)===128;
          if(valid){i+=length;continue}
          if(start<i)parts.push(utf.decode(bytes.subarray(start,i)));
          parts.push(legacy.decode(bytes.subarray(i,i+1)));
          start=++i
        }
        parts.push(utf.decode(bytes.subarray(start)));result=parts.join('')
      }
    }
    return result.replace(/^\uFEFF/,'').replace(/\u0000/g,'')
  }
  async function readPGN(file,encoding){
    if(file.arrayBuffer)return decodePGN(await file.arrayBuffer(),encoding);
    if(typeof FileReader==='undefined')return file.text();
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>{try{resolve(decodePGN(reader.result,encoding))}catch(e){reject(e)}};
      reader.onerror=()=>reject(reader.error);reader.readAsArrayBuffer(file)
    })
  }
  function splitGames(source){
    // A new header block after movetext starts a record. Event is optional in
    // many course exports, which instead start with White, SetUp or FEN.
    // Some programs append the next game directly to a result or even a
    // truncated record. Require a second tag to recover a damaged boundary.
    const raw=source.replace(/^\[Date[ \t]+([^\]\r\n\x22]+)\]$/gmi,'[Date "$1"]').replace(/^\[(PlyCount|Event|Site|White|Black|Date|FEN|Result)"/gmi,'[$1 "').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\x1a\s*$/,'')
      .replace(/([}*])(\[Event ".*"\])(?=\s*\n\2\s*\n\[Site ")/gi,'$1')
      .replace(/([^\n])(?=\[Event ".*"\]\s*\n\[(?:Site|Date|White) ")/gi,'$1\n')
      .replace(/(1-0|0-1|1\/2-1\/2|\*)(?=\[Event "[^\n]*$)/gi,'$1\n').trim();
    const parts=[];
    let start=0,body=false,comment=false;
    const keys=new Set();
    for(const line of raw.matchAll(/^.+$/gm)){
      const text=line[0].trim();
      if(!text)continue;
      if(!comment&&body&&/^\[Event "/i.test(text)&&!text.endsWith(']')){
        parts.push(raw.slice(start,line.index).trim());start=line.index;keys.clear();body=false
      }
      if(comment&&/^\[Event ".*"\]$/i.test(text)&&/^\s*\[(?:Site|Date|White) "/i.test(raw.slice(line.index+line[0].length,line.index+line[0].length+100)))comment=false;
      const tag=!comment&&text.match(/^\[([\w-]+(?:[ \t]+[\w-]+)*)\s+".*"\s*\]$/);
      if(tag){
        const key=tag[1].toLowerCase();
        if(body||keys.has(key)&&['event','white','fen'].includes(key)){
          const part=raw.slice(start,line.index).trim();
          if(part)parts.push(part);
          start=line.index;keys.clear();body=false
        }
        keys.add(key);
        continue
      }
      if(text.startsWith('%')&&!comment)continue;
      body=true;
      for(const token of text.matchAll(/[{};]/g)){
        if(token[0]===';'&&!comment)break;
        if(token[0]!==';')comment=token[0]==='{'
      }
    }
    const last=raw.slice(start).trim();
    if(last)parts.push(last);
    return parts
  }
  function validDiagram(placement){
    if(!placement||typeof placement!=='string')return false;
    const ranks=placement.split('/');
    return ranks.length===8&&ranks.every(rank=>/^[1-8kqrbnp]+$/i.test(rank)&&
      Array.from(rank).reduce((n,c)=>n+(Number(c)||1),0)===8)
  }
  function parse(...args){
    const iterator=parseSteps(...args);
    let step;
    do{step=iterator.next()}while(!step.done);
    return step.value
  }
  async function parseAsync(raw,only,recover,options){
    const iterator=parseSteps(raw,only,recover,options);
    for(;;){
      if(options.signal?.aborted)throw Error('cancelled');
      const step=iterator.next();
      if(step.done)return step.value;
      await new Promise(resolve=>setTimeout(resolve,0))
    }
  }
  function* parseSteps(raw,mainOnly=false,recover=false,options={}){
    if(raw.length>16000000)throw Error('PGN > 16 MB');
    const games=[],cache=options.cache||new Map(),standard=pos(new Chess());
    for(const chunk of splitGames(raw)){
      const tags={},lines=[],notes={},comments={},variations=[],issues=[];
      let body=chunk.replace(/^\x60{3}(?:pgn)?[ \t]*$/gmi,'').replace(/^%.*$/gm,'').replace(/\{[^}]*\}|\b[A-Z][a-z]+, [^{}()\n]+?(?=\{\s*\[FEN:)/g,s=>s.startsWith('{')?s:'{'+s+'}').replace(/^\s*\[([\w-]+(?:[ \t]+[\w-]+)*)\s+"(.*)"\s*\]\s*$/gm,(_,k,v)=>{tags[({event:'Event',site:'Site',white:'White',black:'Black',fen:'FEN',result:'Result'})[k.toLowerCase()]||k]=v;return ''});
      if(options.articles){
        if(/\{[^{}]*\{/.test(body)){
          const flat=repairAnnotationTail(body,true);
          if(flat!==body){body=flat;issues.push('PGN {…}')}
        }
        body=body.replace(/\{[^}]*\}|;[^\n]*|(\b\d+)[ \t]+(?=\.{1,3}(?:\s|[a-hKQRBN0O]))/g,(s,n)=>n||s);
        body=body.replace(/^\s*(\d{1,2}:[0-5]\d:[0-5]\d)\s*(?=\{)/,'{$1}\n');
        // Never paint a detached gallery of diagrams onto the final position.
        const gallery=/^[ \t]*(\*|0-1|1-0|1\/2-1\/2)[ \t]*\n\s*(?=\{?\[(?:%|\/variation\/))/m.exec(body);
        if(gallery&&/^(?:\s|\{?\[%(?:cal|csl|mdl) [^\]]*\]\}?|\[\/variation\/[^\]]*\])*$/.test(body.slice(gallery.index+gallery[0].length))){
          body=body.slice(0,gallery.index)+' '+gallery[1];issues.push('PGN {…}')
        }
        if(options.articleFallback&&body.includes('{')){
          // A plan described with two consecutive moves by the same side
          // belongs in the reader, never in the legal move tree.
          const prose=body.replace(/\{([^}]*)\}|(?:\bZ0\b|--)/g,(s,note)=>note==null?'…':'\n'+note+'\n').replace(/\s*\*\s*$/,'').trim();
          body='{'+prose.replace(/[{}]/g,' ')+'} *'
        }
        // Some exports use right braces as list punctuation in a text-only
        // lesson. Preserve that prose, without inventing playable moves.
        const article=body.match(/^\s*\{([\s\S]*)\}\s*1\.\s*(?:--|Z0)\s*\*?\s*$/);
        if(article&&!article[1].includes('{')&&article[1].includes('}'))
          body='{'+article[1].replace(/}/g,')')+'} *';
        body=body.replace(/(\s\*)\s+([\p{L}.'’-]+)\s*$/u,'$1 {$2}')
      }
      if(tags.FEN&&options.positions){
        const fields=tags.FEN.trim().split(/\s+/);
        if(fields.length===5&&fields[2]==='-'&&/^\d+$/.test(fields[3])&&/^\d+$/.test(fields[4]))fields.splice(2,0,'-');
        if(fields.length===4)fields.push('0','1');
        else if(fields.length===5)fields.push('1');
        if(fields.length===6&&fields[5]==='0')fields[5]='1';
        // Teaching diagrams may deliberately omit kings, e.g. a pawn skeleton.
        // Preserve the supplied board and prose, never create a playable FEN.
        const diagram=fields[0];
        if(options.articles&&validDiagram(diagram)&&(fields.length===1||!diagram.includes('k')||!diagram.includes('K'))){
          const prose=body.replace(/\{([^}]*)\}/g,(_,s)=>'\n'+s+'\n').replace(/\s*(?:\*|0-1|1-0|1\/2-1\/2)\s*$/,'').trim();
          delete tags.FEN;
          games.push({diagram,tags,lines,notes,main:[],comments:prose?{0:prose}:{},ids:[],variations,issues:['diagram']});
          continue
        }
        tags.FEN=fields.join(' ')
      }
      const initial=tags.FEN?new Chess(tags.FEN):null,root=initial?pos(initial):standard;
      if(!options.positions&&root!==standard)throw Error('FEN');
      const offset=initial?2*(initial.moveNumber()-1)+Number(initial.turn()==='b'):0;
      let path=[],ids=[root],stack=[],depth=0,placeholder=false,branch=null,skip=0;
      function end(){
        if(branch&&path.length<=branch.start){
          // A comment-only RAV annotates its fork, even after a null placeholder.
          const parent=stack[stack.length-1],text=branch.notes[branch.start];
          if(parent&&text){
            const destination=parent[3]?.notes||comments;
            destination[branch.start]=[destination[branch.start],text].filter(Boolean).join('\n')
          }
          return
        }
        if(path.length)lines.push(path);
        if(branch)variations.push({...branch,line:path})
      }
      function note(s){
        s=s.replace(/\[%mdl\s+\d+\]/gi,'').trim();if(!s||s==='•')return;
        const id=ids[ids.length-1];
        notes[id]=notes[id]?notes[id]+'\n'+s:s;
        const map=branch?branch.notes:comments;
        map[path.length]=map[path.length]?map[path.length]+'\n'+s:s
      }
      let visited=0,unplayed=[];
      const tokens=body.match(/\{[^}]*\}|;[^\n]*|\$\d+|[()]|[^\s(){};$]+/g)||[];
      for(let word of tokens){
        if(options.pulse&&++visited%128===0&&options.pulse(games.length,visited/tokens.length))yield;
        if(mainOnly){
          if(word==='('){depth++;continue}
          if(word===')'){if(--depth<0)throw Error(')');continue}
          if(depth)continue
        }
        if(skip){
          if(word==='(')skip++;
          if(word===')'&&!--skip){
            if(unplayed.length)note(unplayed.join(' '));
            end();unplayed=[];[path,ids,placeholder,branch]=stack.pop()
          }else unplayed.push(word.startsWith('{')?word.slice(1,-1).trim():word)
          continue
        }
        if(word==='--'||word==='Z0'&&options.articles&&!branch){placeholder=true;continue}
        if(word==='Ν'||word==='N'&&path.length){note('N');continue}
        if(word==='('){
          if(!path.length&&!placeholder)throw Error('(');
          stack.push([path,ids,placeholder,branch]);
          path=path.slice(0,placeholder?path.length:-1);ids=ids.slice(0,placeholder?ids.length:-1)
          branch={start:path.length,notes:{}};placeholder=false;continue
        }
        if(word===')'){end();if(!stack.length)throw Error(')');[path,ids,placeholder,branch]=stack.pop();continue}
        if(word.startsWith('{')){note(word.slice(1,-1).trim());continue}
        if(word.startsWith(';')){note(word.slice(1).trim());continue}
        if(word.startsWith('$')){note(['','!','?','!!','??','!?','?!'][+word.slice(1)]||word);continue}
        const number=word.match(/^(\d+)(\.{3}|\.)/);
        if(recover&&options.articles&&!branch&&number&&path.length){
          const ply=2*(Number(number[1])-1)+Number(number[2]==='...')-offset;
          if(ply===path.length-1&&word.slice(number[0].length).replace(/[!?]+$/,'')===path[path.length-1]){
            issues.push(word);continue
          }
        }
        if(recover&&branch&&number){
          const ply=2*(Number(number[1])-1)+Number(number[2]==='...')-offset;
          if(ply>=branch.start&&ply<path.length){
            end();path=path.slice(0,ply);ids=ids.slice(0,ply+1);
            branch={start:ply,notes:{}}
          }
        }
        word=word.replace(/^\d+\.+|^\.+/g,'');
        if((word==='--'||word==='Z0')&&options.articles&&!branch){placeholder=true;continue}
        if(word==='1/2')word='1/2-1/2';
        if(!word||/^(\*|1-0|0-1|1\/2-1\/2)$/.test(word)){if(word)tags.Result=word;continue}
        function truncate(reason){
          if(!recover||!branch)throw Error(reason);
          issues.push((1+((offset+path.length)>>1))+((offset+path.length)%2?'...':'.')+word);
          unplayed=[word==='Z0'?'…':word];skip=1
        }
        if(placeholder||word==='Z0'){truncate('Null move');continue}
        const glued=word.match(/^(.+?)\.(\d+)\./);
        const remainder=glued&&recover&&branch?word.slice(glued[1].length+1):'';
        if(remainder){issues.push(word);word=glued[1]}

        word=word.replace(/[–—]/g,'-').replace(/！/g,'!').replace(/？/g,'?');
        // Older scores omit the x in a pawn capture, e.g. bc3 or gh8Q.
        // Require adjacent files and let the rules engine validate the capture.
        if(/^[a-h][a-h][1-8](?:=?[QRBN])?[+#?!]*$/.test(word)&&Math.abs(word.charCodeAt(0)-word.charCodeAt(1))===1)
          word=word[0]+'x'+word.slice(1);
        const suffix=word.match(/(?:[!?µ±∓∞⩲⩱□↑→↗⇆⇄⟳∆⊕⊙∼≈+=−\-]+)$/)?.[0]||'';
        if(suffix)word=word.slice(0,-suffix.length);
        if(!word){note(suffix);continue}
        if(path.length>=500)throw Error('500');
        const id=ids[ids.length-1],key=id+' '+word;
        let edge=cache.get(key);
        if(!edge){
          const b=new Chess(id+' 0 1');
          try{edge=[b.move(word).san,pos(b)];if(cache.size>=45000)cache.clear();cache.set(key,edge)}catch(e){truncate(e.message);continue}
        }
        path.push(edge[0]);ids.push(edge[1]);if(remainder)note(remainder);note(suffix.replace(/^[+](?!-)/,''));
      }
      if(stack.length||depth)throw Error(')');
      end();if(lines.length||options.articles&&(comments[0]||initial))games.push({tags,lines,notes,main:path,comments,ids,variations,issues});
    }
    if(!games.length)throw Error('PGN');
    return games;
  }
  function repairAnnotationTail(chunk,nestedOnly=false){
    // Repair a truncated tail only on a failed import. Treat nested braces as prose and retain a
    // cut-off comment. Do not invent a continuation for an unfinished RAV.
    const out=[],rav=[];
    let depth=0,semicolon=false,start=0;
    for(let i=0;i<chunk.length;i++){
      const c=chunk[i];
      if(semicolon){if(c==='\n')semicolon=false;continue}
      if(!depth&&c===';'){semicolon=true;continue}
      if(c==='{'){
        if(depth++){out.push(chunk.slice(start,i),' ');start=i+1}
      }else if(c==='}'){
        if(depth&&--depth){out.push(chunk.slice(start,i),' ');start=i+1}
      }else if(!depth){
        if(c==='(')rav.push(i);
        if(c===')')rav.pop()
      }
    }
    if(nestedOnly&&depth)return chunk;
    if(!nestedOnly&&rav.length)return chunk.slice(0,rav[0]).trim();
    return out.join('')+chunk.slice(start)+(depth?'}':'')
  }
  function courseIndex(records,field='Auto'){
    const rows=records.map(record=>{
      const tags={};
      for(const line of record.matchAll(/^.+$/gm)){
        const text=line[0].trim();
        if(!text||text.startsWith('%'))continue;
        if(!text.startsWith('['))break;
        const tag=text.match(/^\[(White|Black|Event|Site)\s+"(.*)"\s*\]$/i);
        if(tag&&tag[2]!=='?')tags[tag[1].toLowerCase()]=tag[2]
      }
      return tags
    });
    const tags=new Set(rows.map(r=>r.white).filter(Boolean));
    const key=field==='Auto'?(tags.size&&tags.size<rows.length*.8?'White':'Event'):field;
    const groups=new Map();
    for(const [index,row] of rows.entries()){
      const name=row[key.toLowerCase()]||'';
      if(!groups.has(name))groups.set(name,[]);
      groups.get(name).push(index)
    }
    return {key,groups}
  }
  function previewBook(text,settings){
    const records=splitGames(text),{key,groups}=courseIndex(records,settings.field);
    return {field:key,total:records.length,groups:[...groups].map(([name,ids])=>[name,ids.length])}
  }
  async function course(text,progress=()=>{},only=true,options={}){
    options={...options,cache:new Map()};
    const games=[],warnings=[],records=splitGames(text);
    const first=options.first??1,last=options.last??records.length;
    if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<1||last<first||first>records.length)throw Error('PGN · 1–'+records.length);
    const indexes=options.groupName!=null?courseIndex(records,options.field).groups.get(options.groupName)?.filter(i=>i>=first-1&&i<last)||[]:null;
    const chunks=indexes?indexes.map(i=>records[i]):records.slice(first-1,last);
    const number=i=>indexes?indexes[i]+1:i+first;
    for(let i=0;i<chunks.length;i+=(options.batch||40)){
      progress(i,chunks.length);
      let ticks=0,stamp=Date.now();
      let offset=0;
      options.pulse=(records,fraction)=>{
        ticks+=128;
        if(Date.now()-stamp<(options.signal?32:300))return false;
        stamp=Date.now();
        progress(i+offset+records,chunks.length,ticks,fraction);return !!options.signal
      };
      await new Promise(resolve=>setTimeout(resolve,0));
      const part=chunks.slice(i,i+(options.batch||40));
      async function collect(input,base,expected=1){
        offset=base-i;
        const parsed=await parseAsync(input,only,true,options);
        // Retry individually when an empty record would shift later warning numbers.
        if(parsed.length!==expected)throw Error("PGN");
        parsed.forEach((g,j)=>{if(g.issues.length)warnings.push('#'+number(base+j)+' · '+g.issues.join(', '))});
        if(options.accept)parsed.forEach(options.accept);else games.push(...parsed)
      }
      try{await collect(part.join('\n'),i,part.length)}
      catch(error){
        if(options.signal?.aborted)throw error;
        for(const [j,ch] of part.entries()){
          try{await collect(ch,i+j)}
          catch(e){
            if(options.signal?.aborted)throw e;
            // Recover only broken analysis followed by an explicitly numbered continuation.
            const cleaned=ch.replace(/(\b\d+\.\.\.\s+\w+) was [^{}\n]*?(?=\[FEN:)/g,'{$&}').replace(/\{[^}]*\}|\[FEN:[^\]]+\]/g,s=>s.startsWith('{')?s:'{'+s+'}')
              .replace(/\)\s*\d+\.[A-Za-z0-9+#=!?]+\s+[^()]*?(?=\(\s*(?:\{[^}]*\}\s*)?\d+\.\.\.)/g,(s,offset,input)=>{
                const after=input.slice(offset+s.length).match(/^\(\s*(?:\{[^}]*\}\s*)?(\d+)\.\.\./);
                return after&&Number(s.match(/\d+/)[0])>Number(after[1])+1?') {'+s.slice(1).replace(/[{}]/g,' ').trim()+'} ':s
              });
            try{if(cleaned===ch)throw e;await collect(cleaned,i+j);warnings.push('#'+number(i+j)+' · RAV')}
            catch{
              if(options.articles){
                if(e.message==='Null move'){
                  try{
                    const [article]=await parseAsync(ch,false,true,{...options,articleFallback:true});
                    if(!article.main.length){
                      if(options.accept)options.accept(article);else games.push(article);
                      warnings.push('#'+number(i+j)+' · article-null');continue
                    }
                  }catch{}
                }
                const repaired=repairAnnotationTail(ch);
                if(repaired!==ch){
                  try{await collect(repaired,i+j);warnings.push('#'+number(i+j)+' · PGN …');continue}catch{}
                }
              }
              if(!only){
                try{const fallback=await parseAsync(ch,true,false,options);if(options.accept)fallback.forEach(options.accept);else games.push(...fallback);warnings.push('#'+number(i+j)+' · main line only');continue}catch{}
              }
              warnings.push('#'+number(i+j)+' · '+e.message)
            }
          }
        }
      }
    }
    if(!games.length&&!options.accept)throw Error(warnings[0]||'PGN');
    progress(chunks.length,chunks.length);
    return {games,warnings}
  }

  async function importBook(text,settings,progress){
    const {filename,side,field,include,batch,first,last,groupName}=settings;
    const b={name:filename,side,tree:{},notes:{},stats:{},games:[],hidden:{},chapters:[],includeBranches:include};
    const white=new Set();
    function accept(g){
      const tag=k=>g.tags[k]&&g.tags[k]!=='?'?g.tags[k]:'';
      if(!b.name)b.name=tag('Event')||'PGN';
      const tags={White:tag('White'),Black:tag('Black'),Event:tag('Event'),Site:tag('Site')};
      if(tags.White)white.add(tags.White);
      const c={tags,line:g.main,notes:g.comments,variations:g.variations};
      if(!g.main.length)c.article=true;
      if(g.tags.FEN)c.fen=g.tags.FEN;
      if(g.diagram)c.diagram=g.diagram;
      b.chapters.push(c);
      g.main.forEach((m,p)=>{
        const id=g.ids[p],to=g.ids[p+1];
        if(!b.tree[id])b.tree[id]={};
        b.tree[id][m]=to;
        if(g.comments[p+1]&&!b.notes[to])b.notes[to]=g.comments[p+1];
      });
    }
    const {warnings}=await course(text,progress,false,{accept,positions:true,articles:true,batch,first,last,field,groupName,signal:settings.signal});
    if(!b.chapters.length)throw Error(warnings[0]||'PGN');
    const key=field==='Auto'?(white.size&&white.size<b.chapters.length*.8?'White':'Event'):field;
    for(const c of b.chapters){
      c.group=c.tags[key]||b.name;
      c.caption=['White','Black','Event'].filter(k=>k!==key&&(key!=='White'||k==='Black')).map(k=>c.tags[k]).filter(Boolean).join(' · ')||
        c.line.slice(0,6).map((m,i)=>{
          const fields=c.fen?.split(' '),p=i+Number(fields?.[1]==='b');
          return (p%2?(i?'':fields[5]+'... '):(Number(fields?.[5]||1)+Math.floor(p/2))+'. ')+m
        }).join(' ');
      c.caption||=c.group;
      c.title=c.group+' · '+c.caption;
      delete c.tags;
    }
    return {book:b,warnings};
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
  // Imported PGNs store full paths in close-bracket order. Resolve each branch
  // against the actual prefix it leaves, without renumbering saved exercises.
  const indexes=new WeakMap();
  function teachingLimit(line,notes,fen,side){
    const first=(fen?.split(' ')[1]||'w')===side?0:1;
    for(let i=first;i<line.length;i+=2){
      if(/^\s*\?/.test(notes?.[i+1]||''))return i
    }
    return line.length
  }
  // The navigation tree also contains annotated refutations. Only count moves
  // before the first error by the learner as alternative repertoire answers.
  function taughtMoves(book){
    const choices=new Map(),start=pos(new Chess());
    for(const c of book.chapters){
      if(c.article)continue;
      let id=c.fen?c.fen.split(' ').slice(0,4).join(' '):start;
      if(c.fen&&!book.tree[id])id=pos(new Chess(c.fen));
      const limit=teachingLimit(c.line,c.notes,c.fen,book.side);
      for(let p=0;p<limit;p++){
        const move=c.line[p],to=book.tree[id]?.[move];
        if(!to)break;
        if(!choices.has(id))choices.set(id,new Set());
        choices.get(id).add(move);
        id=to
      }
    }
    return choices
  }
  function variationIndex(chapter){
    const variations=chapter.variations||[],cached=indexes.get(chapter);
    if(cached?.count===variations.length)return cached;
    const root={children:new Map()},parts=[chapter,...variations],parents=[],children=parts.map(()=>[]),notes=[chapter.notes||{}];
    const order=parts.map((_,i)=>i).sort((a,b)=>(a?parts[a].start:-1)-(b?parts[b].start:-1));
    for(const i of order){
      const part=parts[i],start=i?part.start:0;
      let node=root;
      for(let j=0;j<=part.line.length;j++){
        if(j===start&&i){
          const parent=node.owner??0;
          parents[i]=parent;children[parent].push(i);
          const inherited=Object.fromEntries(Object.entries(notes[parent]).filter(([k])=>+k<=start));
          for(const [k,text] of Object.entries(part.notes||{}))
            inherited[k]=[inherited[k],text].filter(Boolean).join('\n');
          notes[i]=inherited
        }
        if(!i||j>start)node.owner??=i;
        if(j===part.line.length)break;
        const m=part.line[j];
        if(!node.children.has(m))node.children.set(m,{children:new Map()});
        node=node.children.get(m)
      }
    }
    const result={count:variations.length,parts,parents,children,notes};
    indexes.set(chapter,result);
    return result
  }
  // Numbered SAN in a PGN comment is clickable only if the move is legal
  // on this path. Never treat a square mentioned in prose as a bare move.
  function noteMoves(text,line,fen,at){
    if(!/\d+\.|…/.test(text))return [];
    const base=fen?new Chess(fen):new Chess();
    const offset=2*(base.moveNumber()-1)+Number(base.turn()==='b');
    const pattern=/(?:(\d{1,3})\s*(\.{3}|…|\.)\s*|(\.{3}|…)\s*)?(O-O(?:-O)?|0-0(?:-0)?|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|(?:[a-h]x)?[a-h][1-8](?:=?[QRBN])?)([+#]?)([!?]{0,2})(?![\w-])/g;
    const entries=[];
    let candidates=0;
    let branch=null,last=-1,position,sequence=0;
    for(const match of text.matchAll(pattern)){
      if(++candidates>160)break;
      if(match.index&&/[\w.]/.test(text[match.index-1]))continue;
      const [raw,num,dots,ellipsis,move,check]=match;
      const continued=branch&&/^\s*$/.test(text.slice(last,match.index));
      const index=num?2*(Number(num)-1)+Number(dots!=='.')-offset:
        ellipsis?(at-((offset+at)%2)+1):continued?branch.length:-1;
      if(index<0||index>=500)continue;
      if(!continued||index!==branch.length){
        if(index>line.length||index>at+1)continue;
        sequence++;
        branch=line.slice(0,index);
        position=board(branch,fen)
      }
      const token=move.replace(/0/g,'O');
      const actual=position.moves().find(m=>m.replace(/[+#]$/,'')===token&&(!check||m.endsWith(check)));
      if(!actual){branch=null;continue}
      const played=position.move(actual);branch.push(actual);
      last=match.index+raw.length;
      entries.push({sequence,start:match.index,end:last,label:raw,move:actual,fen:position.fen(),last:[played.from,played.to],check:position.isCheck()})
    }
    return entries
  }
  // A line is due when its earliest active decision is due. Earlier releases
  // stored one date for the line, so seed the first review from that date.
  function decisionDate(record,ply){
    return record.decisions?.[ply]?.due??record.due
  }
  function duePlies(record,plies,now=Date.now()){
    return plies.filter(p=>decisionDate(record,p)<=now)
  }
  function reviewDate(record,plies){
    if(!record.decisions||!plies.length)return record.due;
    return Math.min(...plies.map(p=>decisionDate(record,p)))
  }
  function intervals(hours){
    return Array.isArray(hours)&&hours.length===8&&hours.every((v,i)=>Number.isFinite(v)&&v>=1/60&&v<=8760&&(!i||v>=hours[i-1]))?
      hours:[4,24,72,168,336,720,1440,2880]
  }
  function schedule(record,active,attempted,errors,now=Date.now(),custom){
    const hours=intervals(custom);
    const decisions=record.decisions??={};
    for(const p of active)if(!decisions[p]&&record.due)decisions[p]={due:record.due,level:record.level??0};
    for(const p of attempted){
      const level=errors.has(p)?0:Math.min(hours.length-1,(decisions[p]?.level??-1)+1);
      decisions[p]={level,due:now+hours[level]*3600000}
    }
    const selected=active.length?active:attempted;
    if(!selected.length)return;
    record.first??=now;record.last=now;
    record.due=reviewDate(record,selected);
    record.level=Math.min(...selected.map(p=>decisions[p]?.level??0))
  }
  return {board,pos,readPGN,decodePGN,splitGames,validDiagram,previewBook,duePlies,reviewDate,intervals,schedule,noteMoves,variationIndex,teachingLimit,taughtMoves,parse,course,importBook,graph,walk,pgn,grade};
}
if(typeof module!=='undefined')module.exports=OpeningCore;
