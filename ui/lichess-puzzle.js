'use strict';

// Adapted from Lichess lila ui/puzzle/src/moveTest.ts, ctrl.ts, view/feedback.ts and view/after.ts.
// Revision fae6e174e647edcb3cccd2f96ad309a7161803a4, AGPL-3.0-or-later.
const lichessPuzzle = (() => {
  const altCastles={e1a1:'e1c1',e1h1:'e1g1',e8a8:'e8c8',e8h8:'e8g8'};
  const uciFor=({from,to,promotion})=>from+to+(promotion??'');

  function test(line, prefix, played, alternate) {
    const uci=uciFor(played);
    if(played.san.endsWith('#'))return {state:'win',uci};
    const solution=alternate?[...prefix,...alternate]:line;
    const expected=solution[prefix.length];
    const castle=played.piece==='k'?altCastles[expected]:undefined;
    if(prefix.some((move,i)=>move!==solution[i])||(uci!==expected&&uci!==castle))return {state:'fail',uci};
    const reply=solution[prefix.length+1];
    return reply?{state:'good',uci,solution,reply}:{state:'win',uci,solution};
  }

  function feedback(root,state,title,subtitle,color) {
    root.className='puzzle__feedback '+state;
    const player=document.createElement('div');
    player.className='player';
    const marker=document.createElement('span');
    marker.className='icon'+(state==='play'?' side-'+color:'');
    marker.setAttribute('aria-hidden','true');
    marker.textContent=state==='fail'?'✗':state==='play'?'':'✓';
    const instruction=document.createElement('div');
    instruction.className='instruction';
    const heading=document.createElement('strong');
    const detail=document.createElement('em');
    heading.textContent=title;
    detail.textContent=subtitle;
    instruction.append(heading,detail);
    player.append(marker,instruction);
    root.replaceChildren(player);
  }
  // As in Lichess's viewSolution, merge the answer with the moves already
  // played, with the solution first and failed moves kept as variations.
  function reviewTree(fen, solution, played=[], mistakes=[]){
    const root={fen,children:[]};
    const positionKey=fen=>fen.split(' ').slice(0,4).join(' ');
    function reviewMove(position,raw){
      if(typeof raw!=='string')return null;
      const uci=raw.replace(/\[object Object\]$/,'');
      if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci))return null;
      const isKing=position.get(uci.slice(0,2))?.type==='k';
      try{return playUci(position,isKing?(altCastles[uci]??uci):uci);}
      catch{return null;}
    }
    function insert(parent,raw,kind){
      const position=new Chess(parent.fen);
      const move=reviewMove(position,raw);
      if(!move)return null;
      const uci=uciFor(move);
      const existing=parent.children.find(child=>child.uci===uci);
      if(existing)return existing;
      const node={fen:position.fen(),parent,uci,move,kind,children:[]};
      parent.children.push(node);
      return node;
    }
    function merge(path,kind){
      const nodes=[root];
      for(const uci of Array.isArray(path)?path:[]){
        const node=insert(nodes.slice(-1)[0],uci,kind);
        if(!node)break;
        nodes.push(node);
      }
      return nodes;
    }
    const main=merge(solution,'solution');
    const attempted=merge(played,'played');
    for(const mistake of Array.isArray(mistakes)?mistakes:[]){
      if(!mistake?.uci||typeof mistake.fen!=='string')continue;
      const key=positionKey(mistake.fen);
      // Prefer the actual branch even if another line transposes to this FEN.
      if(Array.isArray(mistake.prefix)){
        const position=new Chess(fen);
        if(mistake.prefix.every(raw=>reviewMove(position,raw))&&positionKey(position.fen())===key){
          insert(merge(mistake.prefix,'played').slice(-1)[0],mistake.uci,'fail');
          continue;
        }
      }
      const candidate=attempted[mistake.ply];
      const parent=candidate&&positionKey(candidate.fen)===key?candidate
        :attempted.find(node=>positionKey(node.fen)===key)??main.find(node=>positionKey(node.fen)===key);
      if(parent)insert(parent,mistake.uci,'fail');
    }
    return {root,main};
  }
  return {test,uciFor,feedback,reviewTree};
})();
