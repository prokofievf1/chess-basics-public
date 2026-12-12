// CC0 data from https://github.com/lichess-org/chess-openings
const fs=require('fs'),{Chess}=require('./ui/vendor/chess.cjs'),core=require('./ui/opening-core.js')(Chess);
(async()=>{
const lines=(await Promise.all([...'abcde'].map(async x=>{
const r=await fetch('https://raw.githubusercontent.com/lichess-org/chess-openings/master/'+x+'.tsv');
if(!r.ok)throw Error(r.status);
return (await r.text()).trim().split('\n').slice(1).map(l=>l.split('\t'))
}))).flat();
const index={};
for(const [i,row] of lines.entries()){
 const b=new Chess(),path=[];
 for(const m of row[2].split(/\s+/).filter(x=>!/^\d+\.$/.test(x))){
  const k=core.pos(b),san=b.move(m).san;
  path.push(san);
  const rec=index[k]||(index[k]={moves:{}});
  rec.moves[san]=(rec.moves[san]||0)+1;
 }
 row[2]=path;
 (index[core.pos(b)]||(index[core.pos(b)]={moves:{}})).name=i;
}
fs.writeFileSync('ui/opening-data.js','const openingLines='+JSON.stringify(lines)+',openingIndex='+JSON.stringify(index)+';\n');
console.log(lines.length,Object.keys(index).length)
})();
