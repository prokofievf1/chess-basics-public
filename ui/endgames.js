const Endgames=(()=>{
const lessons={
Q:'单后杀王|單后殺王|Queen mate|用后缩小敌王的活动区，再靠王将杀。留给敌王一个合法格，避免逼和。|用后縮小敵王的活動區，再靠王將殺。給敵王留一格，避免逼和。|Fence the king in with the queen. Leave a flight square while your king approaches.',
R:'单车杀王|單車殺王|Rook mate|用车封锁一行或一列。两王相对时，横向将军把敌王再逼退一行。|用車封鎖一行或一列。兩王相對時，橫向將軍把敵王再逼退一行。|Cut off a rank or file. When the kings face each other, check from the side to push the king back.',
RR:'双车杀王|雙車殺王|Two rooks|一车封路，另一车将军。敌王靠近时先把受攻的车调到远端。|一車封路，另一車將軍。敵王靠近時先把受攻的車調到遠端。|One rook bars the way while the other checks. Shift a threatened rook to the far side.',
BB:'双象杀王|雙象殺王|Two bishops|双象控制相邻斜线，王补上缺口，逐步把敌王赶向角落。|雙象控制相鄰斜線，王補上缺口，逐步把敵王趕向角落。|Cover adjacent diagonals and bring the king up to close the gap.',
one:'王兵对王|王兵對王|King and pawn|先看兵的升变格，再看谁能占住兵前的关键格。两王相隔一格时，轮到谁走往往决定胜和。|先看兵的升變格，再看誰能佔住兵前的關鍵格。兩王相隔一格時，輪到誰走往往決定勝和。|Locate the promotion square and the key squares ahead of the pawn. With one square between the kings, check who must move.',
pair:'多兵对王|多兵對王|Connected and separated pawns|计算敌王吃掉一个兵之后，还能否赶上另一个兵。|計算敵王吃掉一個兵之後，還能否趕上另一個兵。|After the king captures one pawn, count whether it can catch the other.',
pawns:'兵残局|兵殘局|Pawn endings|分别数双方升变所需的步数，注意升变是否带将。保留兵步可以迫使敌王先让路。|分別數雙方升變所需的步數，注意升變是否帶將。保留兵步可以迫使敵王先讓路。|Count both promotion races, including checks. A spare pawn move can force the opposing king to give way.',
block:'轻子与兵|輕子與兵|Minor pieces and pawns|找出能封锁通路兵的格子，再看敌王能否赶走封锁子。|找出能封鎖通路兵的格子，再看敵王能否趕走封鎖子。|Find a blockade square and check whether the king can drive the blockader away.',
race:'车与兵|車與兵|Rooks and pawns|先数兵到升变还差几步，再找能迫使王离开兵的将军。|先數兵到升變還差幾步，再找能迫使王離開兵的將軍。|Count moves to promotion. Look for checks that separate the king from its pawn.',
queen:'后与兵|后與兵|Queens and pawns|检查连续将军能否争取时间。兵到第七行时，特别留意角落的逼和。|檢查連續將軍能否爭取時間。兵到第七行時，特別留意角落的逼和。|Can checks buy time? With a pawn one step from promotion, watch for stalemate in the corner.',
rookPawn:'车兵对车|車兵對車|Rook and pawn vs rook|看守方的王能否挡在兵前。若王被切断，检查侧面将军的距离和进攻方能否用车挡将。|看守方的王能否擋在兵前。若王被切斷，檢查側面將軍的距離和進攻方能否用車擋將。|Can the defending king get in front? If cut off, measure the distance for side checks and look for a rook shield.',
bishops:'象兵对象|象兵對象|Bishop and pawn vs bishop|看双象是否同色，再找守方象控制升变格的斜线。|看雙象是否同色，再找守方象控制升變格的斜線。|Compare bishop colors and trace the defensive diagonal to promotion.',
minor:'象与马|象與馬|Bishop vs knight|计算马需要几步才能封锁兵，同时检查象能否控制马的中转格。|計算馬需要幾步才能封鎖兵，同時檢查象能否控制馬的中轉格。|Count knight jumps to the blockade and see which landing squares the bishop covers.',
BN:'象马杀王|象馬殺王|Bishop and knight mate|目标是与象同色的角。王负责封路，马控制象无法控制的逃格。|目標是與象同色的角。王負責封路，馬控制象無法控制的逃格。|Aim for a corner of the bishop’s color. Use the king to cut off escape and the knight to cover the other color.',
rb:'车象对车|車象對車|Rook and bishop vs rook|留意底线将杀与串击。守方要找连续将军或安全兑车的机会。|留意底線將殺與串擊。守方要找連續將軍或安全兌車的機會。|Watch for back-rank mates and skewers. Look for defensive checks or a safe rook trade.',
heavy:'重子残局|重子殘局|Heavy pieces|将军之前先找对方最强的反将，注意王和重子是否在同一条线上。|將軍之前先找對方最強的反將，注意王和重子是否在同一條線上。|Before checking, find the strongest countercheck. Watch for the king lining up with a heavy piece.',
mix:'综合残局|綜合殘局|Mixed endings|先判断兑子后的胜和，再决定是否简化。|先判斷兌子後的勝和，再決定是否簡化。|Evaluate the resulting ending before choosing an exchange.'
};
const tr=(s,i=0)=>s.split('|')[i+Math.min(language,2)], title=g=>tr(lessons[g]);
const sq=(s,k)=>String.fromCharCode(k&1?201-s.charCodeAt(0):s.charCodeAt(0))+(k&2?9-Number(s[1]):s[1]);
function transform(q,k){
 const f=q.fen.split(' '),flip=c=>c==='w'?'b':'w',move=m=>sq(m,k)+sq(m.slice(2),k)+m.slice(4);
 let rows=f[0].split('/');
 if(k&1)rows=rows.map(r=>[...r].reverse().join(''));
 if(k&2){rows.reverse();rows=rows.map(r=>r.replace(/[a-z]/gi,c=>c===c.toLowerCase()?c.toUpperCase():c.toLowerCase()));f[1]=flip(f[1])}
 f[0]=rows.join('/');if(f[3]!=='-')f[3]=sq(f[3],k);
 return {...q,fen:f.join(' '),side:k&2?flip(q.side):q.side,steps:q.steps.map(([m,a])=>a?[move(m),a.map(move)]:[move(m)])}
}
const data=()=>saved.endgames??={records:{},mirror:1}, rec=q=>data().records[q.id]||{};
const due=q=>rec(q).due<=Date.now(), missed=q=>!!rec(q).errors?.length;
const goal=q=>tr(q.win?'走棋取胜|走棋取勝|Play to win':'守住和棋|守住和棋|Hold the draw');
const go=(s,fn)=>button(tr(s),fn,'button button-empty');
let group=null,playing=false,hint=0,msg='',cursor=null;
function saveSession(){data().session.updated=Date.now();remember()}
function update(){saveSession();render()}
function open(){mode='endgames';group=null;playing=false;render()}
function resume(){playing=true;hint=0;msg='';cursor=null;if(!data().session.updated)saveSession();else remember();render()}
const slot=s=>s.id+'-'+s.kind;
const eligible=(q,kind)=>q&&(kind==='review'?due(q):kind==='errors'?missed(q):kind==='learn'?!rec(q).due:true);
const label=s=>tr(({learn:'学习|學習|Learn',test:'测验|測驗|Test',review:'复习|複習|Review',errors:'错步|錯步|Mistakes'})[s.kind]);
function start(list,kind,keepQueue=false){
 if(!list.length)return;
 const q=list[0],d=data();
 const prior=d.session;
 d.paused??={};
 for(const [key,value] of Object.entries(d.paused)){
  if(key!==slot(value)){d.paused[slot(value)]=value;delete d.paused[key]}
 }
 if(prior&&!prior.done)d.paused[slot(prior)]=prior;
 const key=slot({id:q.id,kind});
 if(d.paused[key]){
 d.session=d.paused[key];delete d.paused[key];
 if(!keepQueue)d.session.queue=list.slice(1).map(x=>x.id);
 if(kind==='errors')d.session.ply=rec(q).errors[0];
 resume();return
 }
 d.session={id:q.id,queue:list.slice(1).map(x=>x.id),kind,k:data().mirror,round:kind==='learn'?1:3,ply:kind==='errors'?rec(q).errors[0]:q.steps.findIndex(s=>s[1]),errors:[]};
 resume()
}
function menu(){
 app.className='eg-menu';
 const d=data(),all=EndgameData,items=group?all.filter(q=>q.group===group):all;
 const heading=make('div','course-heading');
 heading.append(make('h1','',group?title(group):hubLabels[language][2]),go('返回|返回|Back',group?open:showHub));app.append(heading);
 const bar=make('div','eg-bar');
 const s=d.session,old=all.find(q=>q.id===s?.id);
 for(const paused of Object.values(d.paused||{})){
 const q=all.find(x=>x.id===paused.id);
 if(q&&group===q.group&&(paused.kind!=='errors'||missed(q)))bar.append(button(tr('继续|繼續|Resume')+' · '+(items.indexOf(q)+1)+' · '+label(paused),()=>start([q],paused.kind,true)));
 }
 if(old&&!s.done&&(!group||old.group===group))bar.append(button(tr('继续|繼續|Resume')+' · '+title(old.group)+' · '+(all.filter(x=>x.group===old.group).indexOf(old)+1)+' · '+label(s),resume));
 const mirror=make('select','eg-select');
 ['左右镜像|左右鏡像|Mirror files','交换黑白|交換黑白|Swap colors','双重镜像|雙重鏡像|Both reflections'].forEach((v,i)=>mirror.add(new Option(tr(v),i+1)));
 mirror.value=d.mirror;mirror.onchange=()=>{d.mirror=+mirror.value;remember()};
 for(const [kind,text,list] of [['review','今日复习|今日複習|Due',items.filter(due).sort((a,b)=>rec(a).due-rec(b).due)],['errors','错步重练|錯步重練|Retry mistakes',items.filter(missed)]]){
 const b=go(text,()=>start(list,kind));b.append(' · '+list.length);b.disabled=!list.length;bar.append(b)}
 bar.append(mirror);app.append(bar);
 const list=make('div','eg-list');
 if(group){
 const fresh=items.filter(q=>!rec(q).due);
 list.append(make('p','',tr(lessons[group],3)));
 if(fresh.length)list.append(button(tr('学习新局面|學習新局面|Learn new positions'),()=>start(fresh,'learn')));
 items.forEach((q,i)=>{
 const row=make('div','eg-row');
 row.append(make('strong','',(i+1)+' · '+goal(q)),make('span','',missed(q)?tr('待重练|待重練|Retry'):due(q)?tr('待复习|待複習|Due'):rec(q).due?'✓':''),go('学习|學習|Learn',()=>start([q],'learn')),go('测验|測驗|Test',()=>start([q],'test')));list.append(row)})
 }else Object.keys(lessons).forEach((g,i)=>{
 const set=items.filter(q=>q.group===g),n=set.filter(q=>rec(q).due).length;
 const row=button('',()=>{group=g;render()},'eg-row');
 const meter=make('progress');meter.max=set.length;meter.value=n;
 row.append(make('strong','',(i+1)+'. '+title(g)),meter,make('span','',n+' / '+set.length+'   ›'));list.append(row)
 });
 app.append(list)
}

function move(b,m){return b.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]})}
function train(){
 const d=data(),s=d.session,q=transform(EndgameData.find(x=>x.id===s.id),s.k^1),steps=q.steps;
 const b=new Chess(q.fen),history=[],at=cursor??s.ply,active=!s.done&&cursor===null;
 for(let i=0;i<at;i++)history.push(move(b,steps[i][0]));
 const color=b.turn()==='w'?'white':'black',last=history.at(-1),expected=steps[at]?.[0];
 app.className='course-screen';
 const head=make('div','course-heading'),layout=make('div','course-grid'),left=make('section','course-board-side'),holder=make('div','course-board-holder'),panel=make('section','course-panel eg-panel');
 holder.id='course-board';head.append(make('h1','',title(q.group)+' · '+(1+EndgameData.filter(x=>x.group===q.group).findIndex(x=>x.id===q.id))),go('返回|返回|Back',()=>{group=q.group;playing=false;render()}));
 left.append(holder);layout.append(left,panel);app.append(head,layout);
 function error(){
 if(!s.errors.includes(at))s.errors.push(at);
 d.records[q.id]={...rec(q),errors:[...new Set([...(rec(q).errors||[]),at])].sort((a,b)=>a-b)};saveSession()
 }
 function answer(m){
 if(!holder.isConnected||!active)return;
 const u=m.from+m.to+(m.promotion||'');
 if(u!==expected){
 const ok=steps[at][1].includes(u);
 if(!ok)error();
 msg=m.san+' · '+tr(ok?(q.win?'也能赢。请沿示范路线继续。|也能贏。請沿示範路線繼續。|Also wins. Follow the model line here.':'也能守和。请沿示范路线继续。|也能守和。請沿示範路線繼續。|Also draws. Follow the model line here.'):(q.win?'失去胜势，再试一次。|失去勝勢，再試一次。|No longer winning. Try again.':'无法守和，再试一次。|無法守和，再試一次。|This loses. Try again.'));
 hint=ok?2:1;render();return
 }
 playMoveSound();hint=0;msg='';
 if(s.kind==='errors'){
 const r=rec(q);r.errors=r.errors.filter(i=>i!==at);
 if(r.errors.length){s.ply=r.errors[0];update();return}
 }else if(at+2<steps.length){s.ply=at+2;update();return}
 if(s.round<3){s.round++;s.ply=steps.findIndex(x=>x[1]);update();return}
 s.done=true;s.ply=at+1;
 if(s.kind!=='errors'){
 const r=rec(q),early=r.due>Date.now()&&!s.errors.length,stage=s.errors.length?0:early?r.stage:Math.min(6,(r.stage??-1)+1);
 d.records[q.id]={...r,reviewed:Date.now(),stage,due:early?r.due:Date.now()+[4,24,72,168,336,720,1440][stage]*3600000,errors:s.errors};
 }
 update()
 }
 ground=LocalChessground.Chessground(holder,{fen:b.fen(),orientation:q.side==='w'?'white':'black',turnColor:color,coordinates:saved.coordinates!=='hide',check:b.isCheck()?color:false,lastMove:last?[last.from,last.to]:[],premovable:{enabled:false},autoCastle:false,movable:{free:false,color:active?color:undefined,dests:active?legalDestinations(b):new Map(),events:{after:(from,to)=>{
 if(!active||!holder.isConnected)return;
 const options=b.moves({verbose:true,square:from}).filter(m=>m.to===to);
 if(options.length===1)return answer(options[0]);
 const dlg=$('promotion');dlg.replaceChildren(...options.map(m=>button(m.san,()=>{dlg.close();answer(m)})));dlg.oncancel=()=>setTimeout(()=>{if(holder.isConnected)render()},0);dlg.showModal()
 }}}});
 const guide=s.round===1;
 if(active&&(guide||hint)){
 const shape={orig:expected.slice(0,2),brush:'green'};
 if(guide||hint===2)shape.dest=expected.slice(2,4);
 ground.setAutoShapes([shape])
 }
 panel.append(make('h2','',s.done?tr('本局完成|本局完成|Line complete'):s.kind==='learn'?s.round+'/3 · '+tr(guide?'跟随示范|跟隨示範|Guided':'独立练习|獨立練習|Recall'):goal(q)));
 if(active){
 panel.append(make('p','task-side'+(color==='black'?' black-side':''),tr(color==='white'?'白方走|白方走|White to move':'黑方走|黑方走|Black to move')+' · '+goal(q)));
 if(guide)panel.append(make('p','',tr(lessons[q.group],3)));
 if(msg)panel.append(make('p','eg-feedback',msg));
 if(guide||hint===2)panel.append(make('strong','eg-san',move(new Chess(b.fen()),expected).san));
 else panel.append(go(hint?'显示走法|顯示走法|Reveal move':'提示|提示|Hint',()=>{hint++;error();render()}));
 }
 function seek(i){cursor=!s.done&&i===s.ply?null:i;render()}
 const nav=make('div','eg-bar');
 if(at)nav.append(go('上一步|上一步|Previous',()=>seek(at-1)));
 if(at<s.ply||s.done&&at<steps.length)nav.append(go('下一步|下一步|Next move',()=>seek(at+1)));
 if(!s.done&&!active)nav.append(button(tr('继续练习|繼續練習|Return to exercise'),()=>seek(null)));
 nav.append(go('分析局面|分析局面|Analyze',()=>{analysis={fen:b.fen(),orientation:q.side,standalone:true,returnMode:'endgames',lines:[],ply:0,selected:0};mode='analysis';render()}));panel.append(nav);
 if(s.done){
 const ids=new Map(EndgameData.map(x=>[x.id,x]));const rest=s.queue.map(id=>ids.get(id)).filter(x=>eligible(x,s.afterRetry||s.kind));
 if(rest.length)panel.append(button(tr('下一局|下一局|Next position'),()=>start(rest,s.afterRetry||s.kind)));
 if(missed(q))panel.append(go('错步重练|錯步重練|Retry mistakes',()=>{s.afterRetry=s.kind;s.updated=Date.now();s.kind='errors';s.done=false;s.ply=rec(q).errors[0];s.errors=[];resume()}));
 panel.append(go('再练一次|再練一次|Repeat',()=>start([q],'test')))
 }
 const notation=make('div','eg-bar eg-line'),p=new Chess(q.fen);
 notation.append(button('↤',()=>seek(0),'button button-empty'));
 for(let i=0;i<(s.done?steps.length:s.ply);i++){
 const m=move(p,steps[i][0]);
 notation.append(button((m.color==='w'?Math.floor((i+(q.fen.split(' ')[1]==='b'?1:0))/2)+1+'. ':i===0?'1... ':'')+m.san,()=>seek(i+1),'button button-empty'+(at===i+1?' eg-current':'')))
 }
 panel.append(notation)
}
function view(){if(playing&&data().session)train();else menu()}
return {open,view,transform,move}
})();
