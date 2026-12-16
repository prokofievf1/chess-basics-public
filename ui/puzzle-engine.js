'use strict';

const engineRequests = new Map();
const enginePositions = new Map();
const pendingPositions = new Map();
let sequence = 0;
let engineQueue=Promise.resolve();
const webview = window.chrome?.webview;
webview?.addEventListener('message', ({data}) => engineRequests.get(data?.id)?.(data));

let portableWorker;
const androidWebViewVersion=/AndroidWebView\/(\d+)/.exec(navigator.userAgent)||/Android.*; wv\).*Chrome\/(\d+)/.exec(navigator.userAgent);
const workerPath=androidWebViewVersion && Number(androidWebViewVersion[1])<97 && location.port==='39735'
  ? 'engine/stockfish-18-asm.js' : 'engine/stockfish-18-lite-single.js';
let currentWorkerPath;
function portablePosition(fen,count=1,pref={}){
  const path=pref.engine==='17'?'engine/stockfish-17.1-lite-single-03e3232.js':workerPath;
  if(portableWorker&&currentWorkerPath!==path){portableWorker.terminate();portableWorker=null}currentWorkerPath=path;
  return new Promise(resolve=>{
    let worker;
    try { if(!portableWorker)portableWorker=new Worker(path); worker=portableWorker; }
    catch {resolve({error:true});return;}
    const scores=new Map(),depths=new Map();
    const bounds=new Map();
    let active=false, settled=false;
    const finish=(result,restart=false)=>{
      if(settled)return;
      settled=true;
      clearTimeout(timeout);
      worker.onmessage=worker.onerror=worker.onmessageerror=null;
      if(restart){worker.terminate();portableWorker=null;}
      resolve(result);
    };
    const timeout=setTimeout(()=>finish({error:true},true),18000);
    const send=(...commands)=>{
      try { for(const command of commands)worker.postMessage(command); }
      catch { finish({error:true},true); }
    };
    worker.onmessage=({data})=>{
      for(const line of String(data).split('\n')){
        if(line.trim()==='readyok'&&!active){
          active=true;
          send('position fen '+fen,'go nodes '+(Number(pref.nodes)||75000)+' movetime '+(pref.nodes?10000:1800));
          continue;
        }
        if(!active||settled)continue;
        const info=line.match(/\bscore (cp|mate) (-?\d+)\b.*?\bpv (.+)$/);
        if(info){
          const moves=info[3].trim().split(/\s+/);
          const target=/\b(?:lower|upper)bound\b/.test(line)?bounds:scores;
          if(moves[0])target.set(moves[0],{kind:info[1],score:Number(info[2]),moves});
          if(count>1&&target===scores){
            const depth=Number(line.match(/\bdepth (\d+)/)?.[1]),rank=Number(line.match(/\bmultipv (\d+)/)?.[1]);
            if(depth&&rank){
              if(!depths.has(depth))depths.set(depth,[]);
              depths.get(depth)[rank-1]=scores.get(moves[0])
            }
          }
          continue;
        }
        const best=line.match(/^bestmove (\S+)/);
        if(best){
          const evaluation=scores.get(best[1])??bounds.get(best[1]);
          const group=[...depths.values()].reverse().find(lines=>lines.filter(Boolean).length===count&&lines[0].moves[0]===best[1]);
          finish(group?{best:group[0],lines:group}:evaluation?{best:evaluation}:{error:true});
          return;
        }
      }
    };
    worker.onerror=worker.onmessageerror=()=>finish({error:true},true);
    send('setoption name MultiPV value '+count,'ucinewgame','isready');
  });
}

function nativePosition(fen) {
  return new Promise(resolve => {
    const id = ++sequence;
    const timeout = setTimeout(() => done({error:true}), 11500);
    function done(result) {
      clearTimeout(timeout);
      engineRequests.delete(id);
      resolve(result);
    }
    engineRequests.set(id, done);
    try { webview.postMessage({id, fen}); }
    catch { done({error:true}); }
  });
}

function evaluatePosition(fen) {
  const cached=enginePositions.get(fen);
  if(cached){
    enginePositions.delete(fen);
    enginePositions.set(fen,cached);
    return Promise.resolve(cached);
  }
  const pending=pendingPositions.get(fen);
  if(pending)return pending;
  // Both engines run one search at a time. Start response timeouts on
  // dispatch, so other callers' work does not eat into a search's deadline.
  const run=engineQueue.then(async()=>{
    const preferred=webview&&!window.__portableEngine?nativePosition:portablePosition;
    try {
      for(const request of [preferred,portablePosition]){
        const {best}=await request(fen);
        if(!best||!['cp','mate'].includes(best.kind)||!Number.isInteger(best.score)||!Array.isArray(best.moves))continue;
        const position=new Chess(fen);
        const legal=[];
        for(const move of best.moves){
          try {playUci(position,move);legal.push(move);}
          catch {break;}
        }
        if(!legal.length)continue;
        const result={...best,moves:legal};
        enginePositions.set(fen,result);
        if(enginePositions.size>96)enginePositions.delete(enginePositions.keys().next().value);
        return result;
      }
      return null;
    } finally {pendingPositions.delete(fen);}
  });
  engineQueue=run.catch(()=>{});
  pendingPositions.set(fen,run);
  return run;
}

async function engineSearch(fen, move) {
  try {
    const position=new Chess(fen);
    if(position.isGameOver())return {terminal:true};
    if(move){
      playUci(position,move);
      if(position.isCheckmate()){
        const played={kind:'mate',score:1,moves:[move]};
        return {best:played,played};
      }
    }
    const best=await evaluatePosition(fen);
    if(!best)return {error:true};
    if(!move||best.moves[0]===move)return {best,played:best};
    if(position.isDraw())return {best,played:{kind:'cp',score:0,moves:[move]}};
    const after=await evaluatePosition(position.fen());
    if(!after)return {best,error:true};
    // Stockfish scores the reply position for the opponent, so flip perspective.
    const score=-after.score+(after.kind==='mate'&&after.score<0?1:0);
    return {best,played:{kind:after.kind,score,moves:[move,...after.moves]}};
  } catch {
    return {error:true};
  }
}

function playUci(position, uci) {
  return position.move({from:uci.slice(0,2), to:uci.slice(2,4), promotion:uci[4]});
}

async function analysisCandidates(fen,valid,pref={}){
  const count=Math.min(Number(pref.pv)||3,new Chess(fen).moves().length);
  if(!count)return {terminal:true};
  const job=engineQueue.then(()=>valid()?portablePosition(fen,count,pref):{});
  engineQueue=job.catch(()=>{});
  const result=await job.catch(()=>({}));
  return result
}
// Short first pass. Only the normal engine can confirm a blunder.
async function screenCandidate(fen,move){
  if(typeof portablePosition!=='function'||typeof Worker==='undefined'||localStorage.getItem('cb-full-scan')==='yes')return engineSearch(fen,move);
  const search=async pos=>{
    const job=engineQueue.then(()=>portablePosition(pos,1,{nodes:4500}));
    engineQueue=job.catch(()=>{});return (await job).best
  };
  try{
    const b=new Chess(fen);playUci(b,move);
    if(b.isGameOver())return engineSearch(fen,move);
    const best=await search(fen);
    if(best?.moves[0]===move)return {best,played:best};
    if(best?.kind==='cp'){
      const after=await search(b.fen());
      if(after?.kind==='cp'&&best.score+after.score<95)return {best,played:{kind:'cp',score:-after.score,moves:[move,...after.moves]}}
    }
  }catch{}
  return engineSearch(fen,move)
}
