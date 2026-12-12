// node download-games.cjs lichess USER white output.pgn
const fs=require('node:fs');
const C=require('./ui/opening-core.js')(require('./ui/vendor/chess.cjs').Chess);
const net=require('./ui/opening-online.js')(C,(url,o)=>fetch(url,{...o,headers:{...o.headers,'User-Agent':'ChessBasics/1.8 (https://github.com/prokofievf1/chess-basics-public)'}}));
async function run(){
 const [site,user,color,file]=process.argv.slice(2);
 if(!['lichess','chess'].includes(site)||!['white','black'].includes(color)||!file?.endsWith('.pgn'))throw Error('node download-games.cjs lichess|chess USER white|black FILE.pgn');
 const games=await net.games(site,user,color[0]);
 if(!games.length)throw Error('No matching games');
 const result=games.map(({main,tags,uid})=>{
   const fields={Event:site,Site:uid,White:tags.White,Black:tags.Black,WhiteElo:tags.WhiteElo,BlackElo:tags.BlackElo,Result:tags.Result};
   const headers=Object.entries(fields).filter(([,v])=>v).map(([k,v])=>'['+k+' "'+String(v).replace(/["\\\r\n]/g,'')+'"]').join('\n');
   return headers+'\n\n'+main.map((m,i)=>(i%2?'':(1+i/2)+'. ')+m).join(' ')+' '+tags.Result;
 }).join('\n\n');
 if(C.parse(result).length!==games.length)throw Error('PGN validation failed');
 fs.writeFileSync(file,result,{flag:'wx'});console.log(games.length+' games · '+file);
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
