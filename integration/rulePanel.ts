import { h } from 'snabbdom';
import { Chessground } from '@lichess-org/chessground';
import { onInsert } from '../upstream/ui/lib/src/view/snabbdom';

type Example = {fen:string; expected?:string[]; marks:string[]; prompt:string; why:string; illegal?:string};
type Rule = {name:string; rules:string[]; demo:Example; practice?:Example[]; game?:Example[]};
declare const topics: (Rule & {id:string})[];
declare const Chess: any;

const ruleMap: Record<string,string[]> = {
  rook:['rook'], bishop:['bishop'], queen:['queen'], king:['king'], knight:['knight'],
  pawn:['pawn','promotion'], capture:['capture'], protection:['protection'], combat:['capture','protection'],
  check1:['check'], outOfCheck:['check'], checkmate1:['mate'], setup:['setup'],
  castling:['short','long'], enpassant:['ep'], stalemate:['stale'], value:['value'], check2:['check'],
};
const captureExample = {
  fen:'7k/8/8/8/3R2n1/8/8/K7 w - - 0 1',
  expected:['d4g4'],marks:['g4'],prompt:'白车沿第四行吃掉黑马。',why:'白车停在 g4，黑马离开棋盘。'
};
const added: Record<string,Rule> = {
  capture:{name:'吃子',rules:['通常走到敌子所在的格子就吃掉它，己方棋子留在目标格。','兵向前斜吃，吃过路兵是例外。不能吃己方棋子。'],demo:captureExample},
  protection:{name:'保护棋子',rules:['如果敌子吃掉一枚受保护的棋子，你可以考虑用保护它的棋子回吃。','先观察对手可以怎样回吃，以及回吃后王是否安全。'],demo:{
    fen:'7k/8/8/8/3R1nr1/8/8/K7 w - - 0 1',expected:['d4f4','g4f4'],marks:['f4'],
    prompt:'先看白车吃黑马，再看黑车回吃。',why:'g4 的黑车保护 f4。吃子前要把回吃也算进去。'}},
  value:{name:'棋子的相对价值',rules:['常用估值为兵 1、马和象各 3、车 5、后 9。','分值有助于判断交换，实际价值取决于局面。王不能参加交换，将死会直接结束棋局。'],demo:captureExample},
};
const blocked = (fen:string, illegal:string, prompt:string, why:string):Example =>
  ({fen,illegal,prompt,why,marks:[]});
const negative: Record<string,Example[]> = {
  setup:[blocked('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','e7e5','能先走黑兵吗？','白方先走。e7 的黑兵必须等轮到黑方。')],
  rook:[
    blocked('7k/8/8/3P4/3R4/8/8/K7 w - - 0 1','d4d7','能跳过 d5 的白兵去 d7 吗？','不能。车不能越过棋子，也不能吃掉己方兵。'),
    blocked('7k/8/8/8/3R4/8/8/K7 w - - 0 1','d4f6','车能斜走到 f6 吗？','不能。车只沿同一行或同一列走。')],
  bishop:[blocked('8/7k/8/8/3B4/8/8/K7 w - - 0 1','d4d7','象能直走到 d7 吗？','不能。象沿对角线走，不能直走。')],
  queen:[blocked('8/7k/8/8/3Q4/8/8/K7 w - - 0 1','d4f5','后能像马一样跳到 f5 吗？','不能。后只沿横线、竖线或斜线走，不能跳。')],
  king:[blocked('7k/8/4r3/8/3K4/8/8/8 w - - 0 1','d4e4','王能走到相邻的 e4 吗？','不能。e4 在黑车的攻击线上。')],
  knight:[blocked('7k/8/8/8/3N4/8/8/K7 w - - 0 1','d4d6','马能直走两格到 d6 吗？','不能。马必须一个方向走两格、再垂直走一格。')],
  pawn:[blocked('7k/8/8/8/4P3/8/8/K7 w - - 0 1','e4d5','没有敌子的 d5 能斜着走进去吗？','不能。兵只能斜着吃子，吃过路兵是特例。'),
    blocked('7k/8/8/8/4P3/8/8/K7 w - - 0 1','e4e6','已经到 e4 的兵还能再走两格吗？','不能。两格只允许兵从自己的起始行第一次前进。')],
  promotion:[blocked('7k/4P3/8/8/8/8/8/K7 w - - 0 1','e7e8k','兵可以升变成王吗？','不能。只能选后、车、象、马。')],
  short:[blocked('4kr2/8/8/8/8/8/8/4K2R w K - 0 1','e1g1','f1 被黑车攻击时能短易位吗？','不能。易位时，王出发、经过、停留的格子必须全部安全。')],
  long:[blocked('4k3/8/8/8/8/8/8/RN2K3 w Q - 0 1','e1c1','b1 有己方马，王不经过 b1，还能长易位吗？','不能。王车之间每一格都必须空着，包括 b1。')],
  ep:[blocked('7k/8/8/3pP3/8/8/8/K7 w - - 0 1','e5d6','黑兵不是刚刚双步到 d5，还能吃吗？','不能。只有敌兵双步后的紧接着一着可以吃过路兵。')],
  stale:[blocked('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1','h8h7','黑王能逃到 h7 吗？','不能。h7 被白后攻击，g7 和 g8 也不安全。h8 本身没被攻击，所以是逼和。')],
  mate:[blocked('7k/6Q1/5K2/8/8/8/8/8 b - - 0 1','h8g7','黑王能吃掉 g7 的白后来解将吗？','不能。白王保护 g7。黑王被将且没有合法解法，所以将死。')],
};
const reviews = new WeakMap<HTMLElement, ReturnType<typeof Chessground>>();

function mountLesson(root:HTMLElement, stageKey:string) {
  const panel = root.querySelector<HTMLElement>('.example-text')!;
  const boardEl = root.querySelector<HTMLElement>('.offline-example-board')!;
  const buttons = root.querySelector<HTMLElement>('.example-picker')!;
  const message = root.querySelector<HTMLElement>('.offline-example-answer')!;
  const replay = root.querySelector<HTMLButtonElement>('.example-play')!;
  const examples = (ruleMap[stageKey]??[]).flatMap(id=>{
    const rule=added[id]??topics.find(t=>t.id===id);
    if (!rule) return [];
    return [rule.demo,...(rule.practice??[]),...(negative[id]??[])].map(item=>({rule,item}));
  });
  if (!examples.length) return;
  let active=0, board:any, version=0;
  let item=examples[0].item;
  const ground=Chessground(boardEl,{
    draggable:{enabled:true,showGhost:true,autoDistance:false,distance:3},
    selectable:{enabled:true},premovable:{enabled:false},drawable:{enabled:false},autoCastle:false,
    movable:{free:true,events:{after:(from,to)=>playDrag(from,to)}},
  });
  reviews.set(root,ground);
  function paint(last?:string, invalid?:string) {
    const color=board.turn()==='w'?'white':'black';
    ground.set({fen:board.fen(),turnColor:color,check:board.isCheck()?color:false,
      movable:{color,free:true},lastMove:last?[last.slice(0,2),last.slice(2,4)]:[]});
    ground.selectSquare(null);
    ground.setAutoShapes(invalid
      ? [{orig:invalid.slice(0,2),dest:invalid.slice(2,4),brush:'red'}]
      : item.marks.map(orig=>({orig,brush:'paleGreen'})));
  }
  function load(index:number) {
    version++;
    active=index;
    const entry=examples[index];
    item=entry.item;
    board=new Chess(item.fen);
    paint();
    message.textContent='';
    panel.querySelector('h3')!.textContent=entry.rule.name;
    panel.querySelector('.example-prompt')!.textContent=item.prompt;
    const rules=panel.querySelector('ul')!;
    rules.replaceChildren(...entry.rule.rules.map(rule=>Object.assign(document.createElement('li'),{textContent:rule})));
    for (const [i,button] of Array.from(buttons.children).entries()) button.setAttribute('aria-pressed',String(i===index));
    replay.textContent=item.illegal?'看为什么不可以':'播放示范';
  }
  function playDrag(from:string,to:string,promotion?:string) {
    if (item.illegal && from+to===item.illegal.slice(0,4)) {
      paint(undefined,item.illegal);
      message.textContent=item.why;
      return;
    }
    const choices=board.moves({square:from,verbose:true}).filter((m:any)=>m.to===to&&m.promotion);
    if (choices.length && !promotion) {
      paint();
      message.replaceChildren(document.createTextNode('升变成： '));
      for (const role of choices) {
        const button=document.createElement('button');
        button.type='button';
        button.className='button button-empty';
        button.textContent=({q:'后',r:'车',b:'象',n:'马'} as Record<string,string>)[role.promotion];
        button.onclick=()=>playDrag(from,to,role.promotion);
        message.append(button);
      }
      return;
    }
    try {
      board.move({from,to,promotion});
      paint(from+to);
      message.textContent=item.expected?.some(m=>m===from+to+(promotion||'')) ? item.why : '这步合法。选择示例可重置棋盘。';
    } catch {
      paint(undefined,from+to);
      message.textContent='这步不合法。对照右侧规则，或播放示范。';
    }
  }
  replay.onclick=async()=>{
    load(active);
    if (item.illegal) {
      paint(undefined,item.illegal);
      message.textContent=item.why;
      return;
    }
    const ticket=version;
    const sequence=item.expected??[];
    for (const [index,move] of sequence.entries()) {
      if (index) await new Promise(resolve=>setTimeout(resolve,575));
      if (ticket!==version||!root.isConnected) return;
      board.move({from:move.slice(0,2),to:move.slice(2,4),promotion:move[4]});
      paint(move);
    }
    message.textContent=item.why;
    replay.textContent='重播示范';
  };
  examples.forEach(({item},index)=>{
    const button=document.createElement('button');
    button.className='button button-empty';
    button.type='button';
    button.textContent=(item.illegal?'不可 ':'示例 ')+(index+1);
    button.onclick=()=>load(index);
    buttons.append(button);
  });
  load(0);
}

export function rulesPanel(stageKey:string) {
  return h('div.offline-rule-set',{key:stageKey,hook:{
    ...onInsert(el=>mountLesson(el,stageKey)),
    destroy:vnode=>reviews.get(vnode.elm as HTMLElement)?.destroy(),
  }},[
    h('div.offline-example-board',{attrs:{'aria-label':'可拖动的示范棋盘'}}),
    h('div.example-text',[
      h('h3'),h('ul'),h('div.example-picker'), h('p.example-prompt'),
      h('button.button.example-play',{attrs:{type:'button'}},'播放示范'),
      h('p.offline-example-answer',{attrs:{role:'status'}}),
    ]),
  ]);
}
