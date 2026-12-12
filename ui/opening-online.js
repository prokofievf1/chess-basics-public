'use strict';
function OpeningOnline(C,fetcher=fetch){
  const explorer='https://explorer.lichess.ovh/masters';
  async function get(url,accept='*/*'){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
    try{
      const headers={Accept:accept};
      if(url.startsWith('https://lichess.org/api/games/user/')&&typeof openingAuth!=='undefined'&&openingAuth.token)headers.Authorization='Bearer '+openingAuth.token;
      const r=await fetcher(url,{headers,signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
      if(!r.ok)throw Error('HTTP '+r.status);
      const text=await r.text();
      if(text.length>24000000)throw Error('24 MB');
      return text;
    }finally{clearTimeout(timer)}
  }
  async function games(provider,username,side){
    const user=username.trim().toLowerCase(),color=side==='w'?'white':'black';
    if(!/^[a-z0-9_-]{2,40}$/.test(user))throw Error('Username');
    const games=[];
    if(provider==='lichess'){
      const raw=await get('https://lichess.org/api/games/user/'+user+'?max=50&color='+color+'&moves=true&clocks=false','application/x-ndjson');
      for(const row of raw.trim().split('\n').filter(Boolean)){
        const g=JSON.parse(row);
        if(g.variant!=='standard'||!g.moves||g.players[color]?.user?.id!==user||g.status==='started')continue;
        games.push({uid:'lichess:'+g.id,main:g.moves.split(' '),tags:{WhiteElo:g.players.white.rating,BlackElo:g.players.black.rating,White:g.players.white.user?.name,Black:g.players.black.user?.name,Result:g.winner?(g.winner==='white'?'1-0':'0-1'):'1/2-1/2'}});
      }
    }else{
      const base='https://api.chess.com/pub/player/'+user+'/games/';
      const {archives}=JSON.parse(await get(base+'archives'));
      let failed,loaded=false;
      for(const link of archives.slice(-3).reverse()){
        const month=link.slice(-7);
        if(!/^\d{4}\/\d{2}$/.test(month))continue;
        let list;
        try{list=JSON.parse(await get(base+month)).games;loaded=true}
        catch(e){if(e.message==='HTTP 404'||e.name==='TypeError'){failed=e;continue}throw e}
        for(const g of list.reverse()){
          if(g.rules!=='chess'||g[color].username.toLowerCase()!==user||!g.pgn||/\[FEN "/.test(g.pgn))continue;
          const {main,tags}=C.parse(g.pgn.replace(/\{[^}]*\}/g,''))[0];
          games.push({uid:'chess:'+g.url,main,tags});
          if(games.length===50)return games;
        }
      }
      if(failed&&!loaded)throw failed;
    }
    return games;
  }
  function merge(old,incoming){
    const sig=g=>g.uid||[g.tags.Site,g.tags.Date,g.tags.White,g.tags.Black,g.main.join(' ')].join('|');
    const seen=new Set(old.map(sig));
    return incoming.filter(g=>{const k=sig(g);if(seen.has(k))return false;seen.add(k);return true}).concat(old);
  }
  async function masters(b){
    const play=b.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||'')).join(',');
    return JSON.parse(await get(explorer+'?moves=16&topGames=5&play='+play));
  }
  async function model(id){
    if(!/^\w{8}$/.test(id))throw Error('ID');
    return C.parse(await get(explorer+'/pgn/'+id))[0].main;
  }
  async function study(link){
    const match=link.trim().match(/^(?:https:\/\/lichess\.org\/study\/)?([a-zA-Z0-9]{8})(?:\/([a-zA-Z0-9]{8}))?\/?(?:[?#].*)?$/);
    if(!match)throw Error('https://lichess.org/study/…');
    return get('https://lichess.org/api/study/'+match[1]+(match[2]?'/'+match[2]:'')+'.pgn');
  }
  return {games,merge,masters,model,study};
}
if(typeof module!=='undefined')module.exports=OpeningOnline;
