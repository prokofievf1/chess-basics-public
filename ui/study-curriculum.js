'use strict';

// Android 11's original WebView lacks Element.replaceChildren.
if(typeof Element!=='undefined'&&!Element.prototype.replaceChildren){
  Object.defineProperty(Element.prototype,'replaceChildren',{configurable:true,writable:true,value:function(...children){
    this.textContent='';
    this.append(...children);
  }});
}

// Keep bank identifiers stable so an older in-progress set can still be resumed.
const syllabus = [
  ['findLoose', 'squareLoose,loose'],
  ['learnDevelop', 'developKnight,developBishop,developMixed'],
  ['learnCapture', 'freeCapture'],
  ['learnCounting', 'counting,countAttack,countDefense'],
  ['learnFork', 'fork'],
  ['learnPin', 'pin'],
  ['learnSkewer', 'skewer'],
  ['learnDiscovery', 'discovery'],
  ['learnCheck', 'discoveredCheck,doubleCheck'],
  ['learnGuard', 'removeGuard'],
  ['learnOverload', 'overload'],
  ['learnDefendPiece', 'defendPiece'],
  ['learnDefendKing', 'defendKing'],
  ['learnXray', 'xray'],
  ['learnDecoy', 'decoy'],
  ['learnInterference', 'interference'],
  ['learnTrap', 'trap'],
  ['learnBetween', 'zwischen'],
  ['learnPromotion', 'promotionTactics'],
  ['learnDraw', 'drawTactics'],
  ['learnMateOne', 'mateOne,endMateOne'],
  ['learnMateNets', 'mateNets,pawnMate'],
  ['learnMateTwo', 'mateTwo,endMateTwo'],
  ['learnMaterial', 'endWinPiece'],
  ['learnCombinations', 'endCombination'],
  ['learnAdvanced', 'mateDeep'],
  ['learnMixedOne', 'mixed'],
  ['learnMixedTwo', 'endMixed'],
  ['theoryMates', 'ladderMate,queenMate,rookMate,bishopsMate'],
  ['theoryPawns', 'kingPawn'],
].map(([title, topics]) => ({title, topics:topics.split(',')}));

const studySets={};
const studyGroups={};
const studyPages=new Map();

function balanceStudy(existing, lessonTopics, expansion){
  for(const id of Object.keys(studySets))delete studySets[id];
  for(const id of Object.keys(studyGroups))delete studyGroups[id];
  studyPages.clear();
  return lessonTopics.map((topics,page)=>topics.flatMap(topic=>{
    const entries=[...existing[topic],...(expansion[topic]??[])];
    const count=Math.max(1,Math.round(entries.length/12));
    const size=Math.floor(entries.length/count);
    const remainder=entries.length%count;
    let offset=0;
    studyPages.set(topic,page);
    return Array.from({length:count},(_,index)=>{
      const id=topic+'~group~'+(index+1);
      const length=size+(index<remainder?1:0);
      studySets[id]=entries.slice(offset,offset+length);
      studyGroups[id]={topic,part:index+1};
      studyPages.set(id,page);
      offset+=length;
      return id;
    });
  }));
}

// Rearrange whole exercise groups so their identifiers, questions and grades stay stable.
function arrangeChapters(){
  const byTopic=new Map();
  for(const [id,group] of Object.entries(studyGroups)){
    if(!byTopic.has(group.topic))byTopic.set(group.topic,[]);
    byTopic.get(group.topic).push(id);
  }
  const groups=(...topics)=>topics.flatMap(topic=>byTopic.get(topic)??[]);
  const split=(ids,count)=>{
    const sections=[];
    let remaining=ids.reduce((sum,id)=>sum+studySets[id].length,0);
    let offset=0;
    for(let section=0;section<count-1;section++){
      const target=remaining/(count-section);
      let size=0;
      const start=offset;
      while(offset<ids.length-(count-section-1)){
        const next=studySets[ids[offset]].length;
        if(size&&Math.abs(target-size)<=Math.abs(target-size-next))break;
        size+=next;
        offset++;
      }
      sections.push(ids.slice(start,offset));
      remaining-=size;
    }
    return [...sections,ids.slice(offset)];
  };
  const positionMaterial=row=>[...row.fen.split(' ')[0]].filter(char=>/[prnbqk]/i.test(char)).length;
  const groupMaterial=id=>studySets[id].reduce((sum,row)=>sum+positionMaterial(row),0)/studySets[id].length;
  const [firstMate,moreMate]=split(groups('endMateOne','mateOne').sort((a,b)=>groupMaterial(a)-groupMaterial(b)),2);
  const endMateTwo=groups('endMateTwo');
  const [winMaterial,linkMaterial,combinations]=split(groups('endWinPiece','endCombination'),3);
  const [mixedOne,mixedTwo,mixedThree]=split(groups('mixed','endMixed'),3);
  const chapters=[
    ['first',groups('rook','bishop','queen','king','knight','pawn','setup')],
    ['specialRulesAndCapture',groups('castling','enpassant','stalemate','checkmate1','capture','protection','combat')],
    ['dynamicsAndDevelopment',groups('check1','outOfCheck','value','check2','developKnight','developBishop','developMixed')],
    ['looseAndCapture',groups('squareLoose','loose','freeCapture')],
    ['moreMateOne',firstMate],
    ['basicEndgameTheory',groups('ladderMate','queenMate','rookMate','kingPawn','bishopsMate')],
    ['learnMateOne',moreMate],
    ['learnCounting',groups('counting','countAttack','countDefense')],
    ['learnFork',groups('fork')],
    ['learnPin',groups('pin')],
    ['skewerAndXray',groups('skewer','xray')],
    ['discoveryAndInterference',groups('discovery','interference')],
    ['learnCheck',groups('discoveredCheck','doubleCheck')],
    ['breakTheDefense',groups('removeGuard','overload','zwischen')],
    ['learnDefendPiece',groups('defendPiece')],
    ['learnDefendKing',groups('defendKing')],
    ['decoyAndTrap',groups('decoy','trap')],
    ['promotionAndDraw',groups('promotionTactics','drawTactics')],
    ['learnMateNets',groups('mateNets','pawnMate')],
    ['learnMateTwo',groups('mateTwo')],
    ['endMateTwoChapter',endMateTwo.slice(0,-3)],
    ['learnAdvanced',[...endMateTwo.slice(-3),...groups('mateDeep')]],
    ['learnMaterial',winMaterial],
    ['materialAndCombinations',linkMaterial],
    ['learnCombinations',combinations],
    ['learnMixedOne',mixedOne],
    ['learnMixedTwo',mixedTwo],
    ['learnMixedThree',mixedThree],
  ];
  studyPages.clear();
  chapters.forEach(([,ids],page)=>{
    for(const id of ids){
      studyPages.set(id,page);
      const topic=studyGroups[id].topic;
      if(!studyPages.has(topic))studyPages.set(topic,page);
    }
  });
  return chapters;
}

function registerSupplement(topic, entries, page) {
  const groups=[];
  if(!entries?.length)return groups;
  const size=Math.ceil(entries.length/Math.ceil(entries.length/14));
  for(let offset=0;offset<entries.length;offset+=size){
    const part=groups.length+1;
    const id=topic+'~extra~'+part;
    studySets[id]=entries.slice(offset,offset+size);
    studyGroups[id]={topic,part,supplement:true};
    studyPages.set(id,page);
    groups.push(id);
  }
  return groups;
}

function registerStudy(existing, extra, expansion={}) {
  const bank={...existing,...extra};
  return syllabus.map(({title,topics}, index)=>{
    const groups=[];
    for (const topic of topics) {
      const entries=bank[topic];
      if (!entries?.length) throw new Error('Empty course topic: '+topic);
      studyPages.set(topic,index+2);
      if (entries[0].drill) {
        groups.push(topic);
        groups.push(...registerSupplement(topic,expansion[topic],index+2));
        continue;
      }
      const buckets=new Map();
      for (const entry of entries) {
        const role=entry.focus??(topic==='fork'&&entry.moves[0]
          ? new Chess(entry.fen).get(entry.moves[0].slice(0,2))?.type : '');
        const bucket=(role??'')+'|'+(entry.cohort??0);
        if(!buckets.has(bucket))buckets.set(bucket,[]);
        buckets.get(bucket).push(entry);
      }
      // Separate modules by feature for identification and forks, while alternating exercise groups within each feature.
      const focusGroups=new Map();
      for(const [bucket,rows] of buckets){
        const [focus]=bucket.split('|');
        if(!focusGroups.has(focus))focusGroups.set(focus,[]);
        focusGroups.get(focus).push(rows);
      }
      const size=['loose','squareLoose','fork'].includes(topic)?6:16;
      const streams=[];
      for(const [focus,lists] of focusGroups){
        const merged=[];
        for(let i=0;i<Math.max(...lists.map(list=>list.length));i++){
          for(const list of lists)if(list[i])merged.push(list[i]);
        }
        const modules=[];
        for(let offset=0;offset<merged.length;offset+=size){
          const part=offset/size+1;
          const id=topic+'~'+focus+'~'+part;
          studySets[id]=merged.slice(offset,offset+size);
          studyGroups[id]={topic,focus,part,stage:part>2};
          studyPages.set(id,index+2);
          modules.push(id);
        }
        streams.push(modules);
      }
      for(let i=0;i<Math.max(...streams.map(list=>list.length));i++){
        for(const list of streams)if(list[i])groups.push(list[i]);
      }
      groups.push(...registerSupplement(topic,expansion[topic],index+2));
    }
    return {title,groups,topics};
  });
}
