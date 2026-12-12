/* A route is a movement drill. Keep friendly blockers and the rival king
   only in king drills, where the distance between kings matters. */
function lessonPosition(q,fen=q.fen){
  const pos=new Chess(fen,{skipValidation:!!q.targets});
  if(q.targets){
    const mover=pos.get(q.origin)??new Chess(q.fen).get(q.origin);
    if(mover.type!=='k')for(const p of pos.board().flat()){
      if(p?.type==='k'&&p.color!==pos.turn())pos.remove(p.square);
    }
  }
  return pos;
}
const routePlans=new WeakMap();
function shortestRoute(q,start=q.origin,targets=q.targets){
  let edges=routePlans.get(q);
  if(!edges){edges=new Map();routePlans.set(q,edges);}
  const queue=[[start,targets,[]]],seen=new Set();
  for(const [from,left,path] of queue){
    if(!left.length)return path;
    const id=from+left.join('');
    if(seen.has(id))continue;
    seen.add(id);
    if(!edges.has(from)){
      const pos=lessonPosition(q);
      const piece=pos.remove(q.origin);
      pos.put(piece,from);
      edges.set(from,pos.moves({square:from,verbose:true}).filter(m=>!m.captured).map(m=>m.to));
    }
    for(const to of edges.get(from))queue.push([to,left.filter(s=>s!==to),path.concat(from+to)]);
  }
  throw Error('Unreachable route '+q.fen);
}
function meetsLessonGoal(q,pos,m){
  switch(q.goal){
    case 'roleCapture':return m.piece===q.role&&!!m.captured;
    case 'roleSafe':
      if(m.piece!==q.role||!m.captured)return false;
      pos.move(m);
      try{return !pos.moves({verbose:true}).some(r=>r.to===m.to&&r.captured);}
      finally{pos.undo();}
    case 'roleCheck':return m.piece===q.role&&/[+#]$/.test(m.san);
    case 'roleEscape':return m.piece==='k'&&pos.isCheck();
    case 'pawnAdvance':return m.piece==='p'&&m.from===q.origin&&!m.captured&&!m.promotion;
    case 'promote':return m.promotion===firstRole(q);
    case 'castleShort':return m.isKingsideCastle();
    case 'castleLong':return m.isQueensideCastle();
    case 'enpassant':return m.isEnPassant();
    case 'checkmate1':return m.san.endsWith('#');
    case 'stalemate':
      pos.move(m);
      try{return pos.isStalemate();}finally{pos.undo();}
    default:return q.moves.includes(m.from+m.to+(m.promotion||''));
  }
}
function lessonMoves(q,pos){
  return pos.moves({verbose:true}).filter(m=>meetsLessonGoal(q,pos,m)).map(m=>m.from+m.to+(m.promotion||''));
}
const ruleLessons={
  rook:[
    '车沿横线或竖线走，距离不限。先看这条线上遇到的第一枚棋子。是己子就只能停在它前面，是敌子就可以吃掉它，停在它的格子上。车不能越过棋子。',
    '車沿橫線或直線走，距離不限。先看這條線上遇到的第一枚棋子。是己子就只能停在它前面，是敵子就可以吃掉它，停在它的格子上。車不能越過棋子。',
    'A rook moves any distance along a rank or file. Look for the first piece in its path. Stop short of a friendly piece. You may capture an enemy piece by landing on its square. You cannot pass either one.'],
  bishop:[
    '象沿斜线走，不能跳过棋子。每走一格，横向和纵向各移动一格。所以浅格象永远在浅格上，即使多走几步也到不了深格。',
    '象沿斜線走，不能跳過棋子。每走一格，橫向和縱向各移動一格。所以淺格象永遠在淺格上，即使多走幾步也到不了深格。',
    'A bishop moves diagonally without jumping. Each step changes the file and rank by one. A bishop that starts on a light square can never reach a dark square.'],
  queen:[
    '后可以像车一样横走或直走，也可以像象一样斜走。一步只能沿一条直线走，不能拐弯或跳子。目标不在同一条线上时，先找一个能连接两条线的格子。',
    '后可以像車一樣橫走或直走，也可以像象一樣斜走。一步只能沿一條直線走，不能轉彎或跳子。目標不在同一條線上時，先找一個能連接兩條線的格子。',
    'The queen combines the rook’s straight moves and the bishop’s diagonals. It cannot turn or jump in a single move. If the target is off the line, look for a square where two lines meet.'],
  knight:[
    '马走一个“日”字，沿一边走两格，再向垂直方向偏一格，这算一步。中间有棋子也能跳过。只看落点，不能落在己子上，可以吃掉落点的敌子。',
    '馬走一個「日」字，沿一邊走兩格，再向垂直方向偏一格，這算一步。中間有棋子也能跳過。只看落點，不能落在己子上，可以吃掉落點的敵子。',
    'A knight moves two squares in one direction and one at a right angle, all in one move. It jumps over intervening pieces. It can land on an empty square or capture an enemy on its destination.'],
  king:[
    '除王车易位外，王每次只走一格，横、直、斜都可以。吃子前要看敌子移走后，后面是否有车、象或后保护它。王不能走进受攻击的格子，两王也不能相邻。',
    '除王車易位外，王每次只走一格，橫、直、斜都可以。吃子前要看敵子移走後，後面是否有車、象或后保護它。王不能走進受攻擊的格子，兩王也不能相鄰。',
    'Except when castling, the king moves one square in any direction. Before capturing, check for a rook, bishop or queen behind the target. A king cannot enter an attacked square or stand next to the other king.'],
  pawn:[
    '白兵向第 8 行走，黑兵向第 1 行走。兵直进一格，不能后退。从起始格可直进两格，前提是两格都空。吃子时向前斜走一格。到达底线必须立刻换成同色的后、车、象或马。',
    '白兵向第 8 行走，黑兵向第 1 行走。兵直進一格，不能後退。從起始格可直進兩格，前提是兩格都空。吃子時向前斜走一格。到達底線必須立刻換成同色的后、車、象或馬。',
    'White pawns advance toward rank 8 and black pawns toward rank 1. Move straight ahead one square, or two from the starting square if both are empty. Capture one square diagonally forward. On the last rank, promote immediately to a queen, rook, bishop or knight.'],
  setup:[
    '面向棋盘，右下角是浅色格。底线从两角向中间依次放车、马、象。后戴皇冠，站在与自己同色的格子，白后在 d1，黑后在 d8。王在旁边的 e 列。八个兵排在它们前面。',
    '面向棋盤，右下角是淺色格。底線從兩角向中間依序放車、馬、象。后戴皇冠，站在與自己同色的格子，白后在 d1，黑后在 d8。王在旁邊的 e 列。八個兵排在它們前面。',
    'Keep a light square on your right. From each corner place a rook, knight and bishop toward the middle. The queen wears a crown and starts on her own color, d1 for White and d8 for Black. Put the king on the e-file and the eight pawns in front.'],
  castling:[
    '王和参与易位的车都没走过，中间也没有棋子，才有可能易位。检查王的起点、经过格和终点，三格都不能受攻击。王从 e 列走到 g 列或 c 列，车随即落在 f 列或 d 列。车本身受攻不妨碍易位。',
    '王和參與易位的車都沒走過，中間也沒有棋子，才有可能易位。檢查王的起點、經過格和終點，三格都不能受攻擊。王從 e 列走到 g 列或 c 列，車隨即落在 f 列或 d 列。車本身受攻不妨礙易位。',
    'Neither the king nor the chosen rook may have moved. All squares between them must be empty. The king cannot start in check, cross an attacked square or land on one. Move the king from e to g or c. The rook goes to f or d respectively. The rook itself may be under attack.'],
  enpassant:[
    '对方刚把兵从起始格直进两格，停在己兵旁边。你可以立即让己兵斜向前走到它经过的空格，拿掉旁边那枚兵。只有这一步能这样吃，而且走完后己方王必须安全。',
    '對方剛把兵從起始格直進兩格，停在己兵旁邊。你可以立即讓己兵斜向前走到它經過的空格，拿掉旁邊那枚兵。只有這一步能這樣吃，而且走完後己方王必須安全。',
    'When an enemy pawn advances two squares and stops beside yours, you can capture it by moving diagonally onto the square it crossed. Remove the pawn beside yours. You must do this immediately and your king must remain safe.'],
  stalemate:[
    '先看轮到谁走，再看这一方的王有没有被将军。王没被将军时，还要检查所有其他棋子，哪怕有一个兵能走，也不算逼和。只有全军无合法走法且王未受将，才是逼和。',
    '先看輪到誰走，再看這一方的王有沒有被將軍。王沒被將軍時，還要檢查所有其他棋子，哪怕有一個兵能走，也不算逼和。只有全軍無合法走法且王未受將，才是逼和。',
    'Identify the side to move. If the king is not in check, look for a move by any piece, even a pawn. Stalemate is a draw only when the king is not in check and the entire side has no legal move.'],
  checkmate1:[
    '将军就是攻击对方的王。要判断是否将杀，依次检查对方能否把王移到安全格、吃掉将军的棋子，或挡住攻击线。如果三种应对都不成立，就是将杀，棋局立即结束。',
    '將軍就是攻擊對方的王。要判斷是否將殺，依序檢查對方能否把王移到安全格、吃掉將軍的棋子，或擋住攻擊線。如果三種應對都不成立，就是將殺，棋局立即結束。',
    'Check means the king is attacked. Can the defender move the king to safety, capture the checking piece or block the attack? If none of these replies is legal, it is checkmate. The game ends immediately.']
};
const routeInstruction=[
  '只移动蓝圈里的棋子。让它在每个绿圈里停一次，顺序不限。路过不算，停到后绿圈会消失。',
  '只移動藍圈裡的棋子。讓它在每個綠圈裡停一次，順序不限。路過不算，停到後綠圈會消失。',
  'Move only the piece in the blue ring. Land on each green ring in any order to clear it. Passing over it does not count.',
  'Pohybujte jen figurou v modrém kruhu. V libovolném pořadí postupně zastavte na všech zeleně označených polích. Najděte nejkratší cestu.',
  'Siirrä vain sinisellä ympyröityä nappulaa. Pysähdy jokaisessa vihreällä merkityssä ruudussa missä tahansa järjestyksessä. Etsi lyhin reitti.',
  'Ходите только фигурой в синем круге. Остановитесь на каждом отмеченном зелёным поле в любом порядке. Найдите кратчайший путь.',
  'Ruszaj tylko figurą w niebieskim kółku. Zatrzymaj się na każdym oznaczonym na zielono polu w dowolnej kolejności. Znajdź najkrótszą trasę.',
  'Ziehe nur die Figur im blauen Kreis. Lande in beliebiger Reihenfolge auf jedem grün markierten Feld. Finde den kürzesten Weg.',
  '青い丸の駒だけを動かし、緑の丸が付いたすべてのマスに止まりましょう。順番は自由です。最短経路を探しましょう。'
];
function routeMarks(square,targets){
  return [{orig:square,brush:'blue'},...Array.from(targets,orig=>({orig,brush:'green'}))];
}
