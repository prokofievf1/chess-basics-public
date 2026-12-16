'use strict';
const PatternLessons=(()=>{
const names={
anastasiaMate:["Anastasia’s mate","马先封住王身侧的两个退格，中间一格由守方自己的兵堵住。沿边线找车的入口，必要时先用后引走挡路的兵。","The knight seals two flight squares with an enemy pawn between them. Open the edge file for the rook, even if it costs the queen."],
arabianMate:["Arabian mate","王在角落时，马既保护贴近王的车，又控制另一出口。先检查马能否带将就位，再看需要引走哪个守子才能让车进入。","The knight guards the rook beside the cornered king and covers the other exit. Look for a knight check and a clearance sacrifice."],
backRankMate:["Back rank mate","先看王前的兵有没有留出口，再沿底线数守子。若对方能挡车，先把挡路的子引开，或准备第二辆车接替。","Check for a flight square in the pawn shelter. Count defenders of the back rank and deflect the blocker or bring a second rook."],
balestraMate:["Balestra mate","后从近处限制王的横向与纵向退路，象沿斜线完成将杀。先看象的斜线是否畅通，再找迫使王走向后控制区的将军。","The queen closes the exits along ranks and files. Clear the diagonal so the bishop can deliver mate."],
blindSwineMate:["Blind swine mate","两车侵入倒数第二横线，一车将军，另一车切断王的退路。先检查对方是否有自己的棋子挡住王沿底线逃跑。","Two rooks occupy the penultimate rank. One checks while the other cuts off escape. Look for a defender blocking its own king."],
bodenMate:["Boden’s mate","两象的斜线在王区交叉。先找到被己子堵住的退路，再计算能否弃后引兵吃子，让另一条斜线贯通。","Two bishops cross through the king’s shelter. Look for a pawn that can be drawn off a diagonal by a sacrifice."],
cornerMate:["Corner mate","角落的王被自己的兵和远处的重子限制。找一匹能将军的马，确认对方无法吃马。马将无法垫子。","A long-range piece and the king’s own men close the exits. A knight check cannot be blocked. Can the knight be captured?"],
doubleBishopMate:["Double bishop mate","两象分别控制深浅色格。一象将军时，逐格检查另一象封住的退路，找出还需用兵或王控制的格子。","Trace each colour complex separately. One bishop checks, the other cuts off escape. Which square still needs a pawn or king?"],
dovetailMate:["Dovetail mate","后从斜角贴身将军。王身后呈燕尾形的两个格子正被己子占据。先确认后有根，再看能否引王走到这两枚棋子中间。","The queen checks diagonally at close range. Two friendly pieces block the king’s rear exits. Find the piece that protects the queen."],
epauletteMate:["Epaulette mate","王两肩被自己的棋子堵住。沿垂直方向找后或车的将军，核实王能否向前方两侧逃跑。","The king’s own pieces block both shoulders. Check at right angles to that line and test the two forward escapes."],
hookMate:["Hook mate","找到兵、马、车的保护链。兵护马，马护车，车贴身将军。若先动兵会让马失去保护，就重新考虑走子顺序。","Trace the chain from pawn to knight to rook. The rook checks at close range. Do not remove the knight’s support too soon."],
killBoxMate:["Kill box mate","后与车在王旁形成一个小方框，车负责将军。先划出后控制的退格，再检查守方能否吃车或垫子。","The queen closes a small box around the king. Find the rook check and test captures and interpositions."],
pillsburysMate:["Pillsbury’s mate","车和象形成闪击。计算移车时能否双将，迫使王移动，再让象沿斜线完成将杀。","A rook move uncovers the bishop. Test a double check to force the king to move and clear the final diagonal."],
morphysMate:["Morphy’s mate","车限制王的活动，象沿长斜线将军。找出遮住象的棋子，计算移开它时是否还能带将。","The rook restricts the king. Clear the bishop’s diagonal with tempo, looking for a discovered check."],
operaMate:["Opera mate","车沿开放线深入底线，象保护车或封住逃格。若入口被堵，先算弃后能否把守子调开。","A rook enters the back rank with bishop support. Can a queen sacrifice draw the defender away?"],
swallowstailMate:["Swallow’s tail mate","后贴身将军，王背后的两个斜向退格被自己人占住。先找保护后的棋子，别漏掉王直接吃后的应手。","A supported queen checks at close quarters. The king’s two rear diagonals are blocked by its own pieces."],
triangleMate:["Triangle mate","后负责将军，车既护后又封住王的退格。先找车能同时完成这两个任务的位置，再安排后的进入。","The rook must protect the checking queen and cover an escape. Find the square where it does both."],
vukovicMate:["Vuković’s mate","王被逼到边线。马管住侧面的出口，受保护的车从正面将军。检查守王能否贴近并吃掉车。","Drive the king to the edge. A knight guards the exits while a protected rook delivers the check."],
smotheredMate:["Smothered mate","王被己子围住，只剩马能越过障碍将军。若还空着一格，考虑能否弃后迫使对方的车填上。","The knight can jump over the king’s shelter. If one exit remains, look for a queen sacrifice that forces a rook to plug it."]};
const labels={arabianMate:'阿拉伯杀法',backRankMate:'底线杀王',smotheredMate:'闷杀',doubleBishopMate:'双象交叉杀',epauletteMate:'双肩杀',hookMate:'钩形杀',cornerMate:'角落杀',operaMate:'歌剧杀法'};
const samples={};
function install(chapters){
 for(const [k,bank] of Object.entries(patternBank)){
   if(bank.length<4)continue;
   const [label,zh,en]=names[k],key='pattern_'+k,head='lesson_'+k;
   const title=[labels[k]||label,label,label];
   courseLocales.wording[head]=title;courseLocales.themes[key]=[title,[zh,zh,en]];
   const ids=[],idx=chapters.length;
   const data=bank.slice().sort((a,b)=>a.line.length-b.line.length);
   samples[key]=[data.shift(),data.splice(Math.floor(data.length/2),1)[0]];
   const size=Math.ceil(data.length/10);
   for(let i=0;i<size;i++){
     const id=key+'~'+(i+1);
     ids.push(id);studySets[id]=data.slice(Math.floor(i*data.length/size),Math.floor((i+1)*data.length/size));studyGroups[id]={topic:key,part:i+1};studyPages.set(id,idx)
   }
   chapters.push([head,ids])
 }
}
function excludeExercises(groups){
 const position=q=>q.fen.split(' ').slice(0,4).join(' ');
 const seen=new Set();
 for(const group of groups)for(const q of group)seen.add(position(q));
 for(const [id,pair] of Object.entries(samples)){
   const unique=pair.filter(q=>!seen.has(position(q)));
   if(unique.length)samples[id]=unique;
   else delete samples[id]
 }
}
return {install,samples,names,excludeExercises}
})();
