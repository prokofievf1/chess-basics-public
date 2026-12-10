const fs=require('node:fs');const vm=require('node:vm');const {Chess}=require('./ui/vendor/chess.cjs');
const bank=vm.runInNewContext(fs.readFileSync('ui/vendor/exercises.js','utf8')+'\nexerciseBank');
const lang=vm.runInNewContext(fs.readFileSync('ui/vendor/course-locales.js','utf8')+'\ncourseLocales');
const translations=vm.createContext({});
const loadLocale=code=>vm.runInContext(fs.readFileSync('ui/locales/'+code+'.js','utf8'),translations);
loadLocale('index');
const localizedRows=[];
for(const group of ['wording','goals','caseTopics']){
  for(const [key,row] of Object.entries(lang[group])){
    if(key!=='exampleMove'&&key!=='exampleCapture')localizedRows.push([group+'.'+key,row]);
  }
}
for(const [key,rows] of Object.entries(lang.themes)){
  rows.forEach((row,i)=>localizedRows.push(['themes.'+key+'.'+i,row]));
}
for(const [key,entry] of Object.entries(lang.cases)){
  for(const field of ['prompt','why'])localizedRows.push(['cases.'+key+'.'+field,entry[field]]);
}
const placeholders=text=>(text.match(/\{\d+\}/g)??[]).sort().join();
for(const code of ['cs','fi','ru','pl','de','ja']){
  const dictionary=loadLocale(code);
  for(const [key,[,,english]] of localizedRows){
    const text=dictionary[key];
    if(typeof text!=='string'||(english&&!text)||placeholders(english)!==placeholders(text)){
      throw Error(code+' has a missing or invalid translation for '+key);
    }
  }
}
console.log('Verified '+localizedRows.length+' translated entries for each of the six added languages');
let verified=0;
for(const [theme,list] of Object.entries(bank))for(const item of list){
  const b=new Chess(item.fen);
  if(item.targets){
    const pending=new Set(item.targets);
    for(const move of item.moves){
      const f=move.slice(0,2),t=move.slice(2);
      const played=b.move({from:f,to:t});
      if(b.isCheck()||played.captured)throw Error(theme+' bad route');
      b.undo();const piece=b.remove(f);b.put(piece,t);pending.delete(t);
    }
    if(pending.size||item.moves.length!==item.min)throw Error(theme+' wrong route size');
  } else {
    for(const move of item.moves){
      const p=new Chess(item.fen);
      const m=p.move({from:move.slice(0,2),to:move.slice(2,4),promotion:move[4]});
      if(theme==='checkmate1'&&!p.isCheckmate())throw Error('mate');
      if(theme==='stalemate'&&!p.isStalemate())throw Error('draw');
      if(theme==='castling'&&!(/[kq]/.test(m.flags)))throw Error('castle');
      if(theme==='enpassant'&&!m.isEnPassant())throw Error('en passant');
    }
    if(item.goal==='state'&&(item.answer==='draw'?!b.isStalemate():!b.isCheckmate()))throw Error('outcome');
  }
  verified++;
}
console.log('Verified',verified,'; castle mix:',bank.castling.map(x=>x.moves));console.log('Taiwan',lang.wording.q[1],lang.themes.queen[0][1],lang.themes.stalemate[0][1]);
const puzzles=vm.runInNewContext(fs.readFileSync('ui/vendor/puzzles.js','utf8')+'\npuzzleBank');
const limits={mateOne:1,endMateOne:1,mateTwo:3,endMateTwo:3,mateDeep:null};
let imported=0;
for(const [theme,list] of Object.entries(puzzles)){
  if(!lang.themes[theme]||!list.length)throw Error('Missing theme '+theme);
  const seen=new Set();
  for(const entry of list){
    const position=new Chess(entry.fen);
    const fingerprint=entry.fen.split(' ').slice(0,4).join(' ');
    if(seen.has(fingerprint)||position.isGameOver())throw Error('Invalid start '+theme);
    seen.add(fingerprint);
    if(!entry.drill&&entry.line.length%2!==1)throw Error('Invalid solution '+theme);
    for(const move of entry.line)position.move({from:move.slice(0,2),to:move.slice(2,4),promotion:move[4]});
    if(theme in limits&&(!position.isCheckmate()||(limits[theme]&&entry.line.length!==limits[theme]))){
      throw Error('Wrong mate length '+theme);
    }
    imported++;
  }
}
console.log('Verified',imported,'puzzles in',Object.keys(puzzles).length,'themes');
const foundations=vm.runInNewContext(fs.readFileSync('ui/vendor/foundations.js','utf8')+'\nfoundationBank');
for(const list of Object.values(foundations))for(const entry of list){
  const position=new Chess(entry.fen);
  if(entry.mark&&!position.get(entry.mark))throw Error('Missing target');
  if(entry.answer&&!position.get(entry.answer))throw Error('Missing answer');
  for(const move of entry.moves){
    const candidate=new Chess(entry.fen);
    candidate.move({from:move.slice(0,2),to:move.slice(2,4),promotion:move[4]});
  }
}
const schedule=vm.runInNewContext(fs.readFileSync('ui/study-curriculum.js','utf8')+
  '\n({study:registerStudy(puzzles,foundations),studySets})',{puzzles,foundations,Chess});
const grouped=schedule.study.flatMap(lesson=>lesson.groups.flatMap(group=>
  schedule.studySets[group]??puzzles[group]??foundations[group]));
const originals=Object.values({...puzzles,...foundations}).flat();
if(grouped.length!==originals.length||new Set(grouped).size!==originals.length)throw Error('Curriculum lost or repeated entries');
console.log('Verified',grouped.length+verified,'total exercises in',schedule.study.length+2,'lessons');
const replies=vm.runInNewContext(fs.readFileSync('ui/vendor/puzzle-replies.js','utf8')+'\npuzzleReplies');
let alternatives=0;
const play=(board,uci)=>board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});
for(const [theme,topics] of Object.entries(replies))for(const [index,entry] of Object.entries(topics)){
  const puzzle=puzzles[theme][index];
  if(puzzle.drill)throw Error('Live practice should not have a fixed reply');
  for(const [ply,branches] of Object.entries(entry))for(const [move,line] of Object.entries(branches)){
    const position=new Chess(puzzle.fen);
    for(const uci of puzzle.line.slice(0,Number(ply)))play(position,uci);
    if(line[0]!==move||line.length%2!==1||move===puzzle.line[ply])throw Error('Invalid alternative structure');
    for(const uci of line)play(position,uci);
    if(theme in limits&&!position.isCheckmate())throw Error('Alternative misses mate');
    alternatives++;
  }
}
console.log('Verified',alternatives,'precomputed alternative lines');
const expansion=vm.runInNewContext(fs.readFileSync('ui/vendor/expansion.js','utf8')+'\nexpansionBank');
const allThemes={...bank,...puzzles,...foundations};
for(const topic of Object.keys(allThemes)){
  if(!expansion[topic]?.length)throw Error('Missing additional exercises for '+topic);
  const fingerprint=entry=>JSON.stringify([entry.fen.split(' ').slice(0,4),entry.mark,entry.focus]);
  const seen=new Set(allThemes[topic].map(fingerprint));
  for(const entry of expansion[topic]){
    const key=fingerprint(entry);
    if(seen.has(key))throw Error('Duplicate supplemental exercise in '+topic);
    seen.add(key);
    if(entry.line?.length){
      const position=new Chess(entry.fen);
      for(const uci of entry.line)play(position,uci);
      if(topic in limits&&!position.isCheckmate())throw Error('Additional solution misses mate');
    }else{
      for(const uci of entry.moves)play(new Chess(entry.fen),uci);
    }
  }
}
const expandedSchedule=vm.runInNewContext(fs.readFileSync('ui/study-curriculum.js','utf8')+
  '\n({study:registerStudy(puzzles,foundations,expansion),studySets})',{puzzles,foundations,expansion,Chess});
for(const [id,rows] of Object.entries(schedule.studySets)){
  if(expandedSchedule.studySets[id]?.some((row,index)=>row!==rows[index])||
      expandedSchedule.studySets[id]?.length!==rows.length)throw Error('Old progress mapping changed: '+id);
}
const added=Object.values(expansion).flat().length;
const extraReplies=vm.runInNewContext(fs.readFileSync('ui/vendor/expansion-replies.js','utf8')+'\nexpansionReplies');
let extraAlternatives=0;
for(const [theme,topics] of Object.entries(extraReplies))for(const [index,entry] of Object.entries(topics)){
  const puzzle=expansion[theme][index];
  for(const [ply,branches] of Object.entries(entry))for(const [uci,line] of Object.entries(branches)){
    const position=new Chess(puzzle.fen);
    if(line[0]!==uci||line.length%2!==1||puzzle.line[ply]===uci)throw Error('Invalid supplemental alternative');
    for(const move of [...puzzle.line.slice(0,Number(ply)),...line])play(position,move);
    if(theme in limits&&!position.isCheckmate())throw Error('Supplemental alternative misses mate');
    extraAlternatives++;
  }
}
console.log('Verified',added,'additional exercises across',Object.keys(expansion).length,'topics');
console.log('Verified',extraAlternatives,'supplemental alternatives');
console.log('Total exercises:',grouped.length+verified+added);
const balanced=vm.runInNewContext(fs.readFileSync('ui/study-curriculum.js','utf8')+
  '\n({pages:balanceStudy(allThemes,Object.keys(allThemes).map(topic=>[topic]),expansion),chapters:arrangeChapters(),studySets})',{allThemes,expansion});
for(const setIds of balanced.pages){
  const sizes=setIds.map(id=>balanced.studySets[id].length);
  if(Math.max(...sizes)-Math.min(...sizes)>1)throw Error('Uneven exercise groups');
}
const balancedRows=Object.values(balanced.studySets).flat();
if(new Set(balancedRows).size!==balancedRows.length||balancedRows.length!==grouped.length+verified+added){
  throw Error('A question was lost or duplicated when regrouping');
}
const chapterGroups=balanced.chapters.flatMap(([,ids])=>ids);
if(new Set(chapterGroups).size!==chapterGroups.length||chapterGroups.length!==Object.keys(balanced.studySets).length){
  throw Error('A group was lost or duplicated when rearranging chapters');
}
console.log('Chapter sizes:', balanced.chapters.map(([,ids])=>ids.reduce((sum,id)=>sum+balanced.studySets[id].length,0)).join(', '));
