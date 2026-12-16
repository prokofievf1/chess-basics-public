'use strict';
const Courses=(()=>{
 const L=studyLexicon.label;
 const names=[
 ['从零开始','從零開始','From scratch'],
 ['计算与战术','計算與戰術','Calculation and tactics'],
 ['局面与战略','局面與戰略','Positional play and strategy'],
 ['必备残局理论','必備殘局理論','Essential theory'],
 ['实战残局','實戰殘局','Practical endgames'],
 ['高阶残局理论','高階殘局理論','Advanced theory']
 ];
 const descriptions=[
 ['棋子走法、特殊规则、一步杀和基本杀王。','棋子走法、特殊規則、一步殺和基本殺王。','Rules, special moves, mate in one and basic mates.'],
 ['寻找候选着，计算对手的反击，在实战中发现战术。','尋找候選著，計算對手的反擊，在實戰中發現戰術。','Find candidates, calculate the reply and spot tactical patterns.'],
 ['评估局面，识别优势，选择计划并检验对手的反制。','評估局面，識別優勢，選擇計畫並檢驗對手的反制。','Assess strengths, choose a plan and test it against counterplay.'],
 ['关键格、对王、后与轻子对兵、车兵对车。','關鍵格、對王、后與輕子對兵、車兵對車。','Key squares, opposition, stopping pawns and rook endings.'],
 ['从大师对局学习王的路线、车的活跃性和兵的竞速。','從大師對局學習王的路線、車的活躍性和兵的競速。','Study king routes, rook activity and pawn races in master games.'],
 ['复杂兵形、堡垒、异种子力和精确的攻守次序。','複雜兵形、堡壘、異種子力和精確的攻守次序。','Complex pawn structures, fortresses, imbalances and precise defence.']
 ];
 const guide=[
 [['先判断王是否安全','先判斷王是否安全','Check king safety first'],['每走一步都要保证自己的王安全。被将军时，依次检查能否吃掉将军的棋子、挡住攻击线或移王。找一步杀时，把这三种办法替对手各试一次。若王没被将军却无棋可走，就是逼和。','每走一步都要保證自己的王安全。被將軍時，依次檢查能否吃掉將軍的棋子、擋住攻擊線或移王。找一步殺時，把這三種辦法替對手各試一次。若王沒被將軍卻無棋可走，就是逼和。','When in check, try capturing the checking piece, blocking the line or moving the king. To verify a mate, try all three for the defender. No legal moves without check means stalemate.']],
 [['从一步杀到计算变化','從一步殺到計算變化','From one move to a variation'],['先问对手上一步离开了哪条线，哪枚棋子失去了保护。列出将军、吃子和直接威胁。对每个候选着，先替对手找最强的将军和反吃。比如马将军同时捉车，若对方能直接吃马，捉双就不成立。算到双方都没有强制手段，再比较子力和王的安全。','先問對手上一步離開了哪條線，哪枚棋子失去了保護。列出將軍、吃子和直接威脅。對每個候選著，先替對手找最強的將軍和反吃。例如馬將軍同時捉車，若對方能直接吃馬，捉雙就不成立。算到雙方都沒有強制手段，再比較子力和王的安全。','Which line opened on the last move? Which piece lost a defender? List checks, captures and direct threats. For each candidate look for the strongest countercheck or recapture. A knight fork on king and rook fails if the knight can be taken. Compare material and king safety when the forcing moves end.']],
 [['从判断到计划','從判斷到計畫','From evaluation to a plan'],['先排除直接威胁。比较子力、王的安全、兵形、空间和最差的棋子。多兵和弱格能持续一段时间，出子领先和开放线的先手却可能转瞬即逝。把优势说成一个具体目标，例如侵入第七横线。再从目标倒推，哪一格能进去，谁守着它，能否先交换守子？最后替对手找一步破坏计划的反击。','先排除直接威脅。比較子力、王的安全、兵形、空間和最差的棋子。多兵和弱格能持續一段時間，出子領先和開放線的先手卻可能轉瞬即逝。把優勢說成一個具體目標，例如侵入第七橫線。再從目標倒推，哪一格能進去，誰守著它，能否先交換守子？最後替對手找一步破壞計畫的反擊。','Rule out immediate threats. Compare material, king safety, structure, space and the least active piece. A weak square may last. A lead in development can vanish in a move. Work backwards from a goal such as reaching the seventh rank. Which entry square is available? Can you trade its defender? Test your plan against an active reply.']],
 [['先看升变格','先看升變格','Start at the promotion square'],['先看两王离升变格多远，再判断谁走棋。车兵对车时，强方王若已在兵前，考虑架桥挡将。守方王占住兵前的格子时，可先用车沿第三横线限制敌王，等兵推进失去掩护再从后方将军。','先看兩王離升變格多遠，再判斷誰走棋。車兵對車時，強方王若已在兵前，考慮架橋擋將。守方王佔住兵前的格子時，可先用車沿第三橫線限制敵王，等兵推進失去掩護再從後方將軍。','Count king moves to promotion and check whose turn it is. With the stronger king in front, consider building a bridge against checks. If the defending king blocks the pawn, the rook can guard its third rank until the pawn advances, then check from behind.']],
 [['实战中怎样选择','實戰中怎樣選擇','Making a practical choice'],['先假想双方的车都被换掉，数清两王到关键格的步数，别漏掉兵首步走两格和升变带将。如果兵残局不利，就要保留活跃的车。每次吃兵前都比较另一条路线，对手能不能趁机用将军抢先，或者在另一翼制造更快的通路兵？','先假想雙方的車都被換掉，數清兩王到關鍵格的步數，別漏掉兵首步走兩格和升變帶將。如果兵殘局不利，就要保留活躍的車。每次吃兵前都比較另一條路線，對手能不能趁機用將軍搶先，或者在另一翼製造更快的通路兵？','Imagine trading the rooks. Count king moves to key squares, double pawn steps and promotions with check. Keep an active rook if the pawn ending is lost. Before taking a pawn, compare the time your opponent gains for checks or for creating a distant passer.']],
 [['排除防守资源','排除防守資源','Test defensive resources'],['先确定守方想守住的阵形，再倒推如何逼它离开。把每个等着算进去，尤其检查换边将军、弃子逼和和错误颜色的象。若强行推进只会封死入口，尝试换一个进入方向，或让对手先动兵。','先確定守方想守住的陣形，再倒推如何逼它離開。把每個等著算進去，尤其檢查換邊將軍、棄子逼和和錯誤顏色的象。若強行推進只會封死入口，嘗試換一個進入方向，或讓對手先動兵。','Identify the defensive formation and work backwards to dislodge it. Count spare tempi. Check for switches of checking distance, stalemate sacrifices and wrong-coloured bishops. If pushing closes your entry point, switch wings or force the defender to move a pawn first.']]
 ];
 const label=i=>L(i<3?'新手课程 ':'残局课程 ',i<3?'新手課程 ':'殘局課程 ',i<3?'Beginner course ':'Endgame course ')+(i%3+1);
 const name=i=>label(i)+' · '+L(...names[i]);
 const level=p=>p<7?0:p<pages.length-positionBook.books.length?1:positionBook.books[p-pages.length+positionBook.books.length]?.practical?4:2;
 const list=i=>pages.map((_,p)=>p).filter(p=>level(p)===i).sort((a,b)=>order(a)-order(b));
 const order=p=>{
   if(p>=28&&p<pages.length-positionBook.books.length)return 16+(p-27)/100;
   const topics=positionBook.books,first=pages.length-topics.length,k=topics[p-first]?.keys[0];
   const before={pCenter:'develop',pLink:'develop',pStorm:'hole',pPush:'chain',rOpen:'entry',rLink:'entry',rPawn:'entry',rInvade:'prevent'};
   return before[k]?first+topics.findIndex(b=>b.keys.includes(before[k]))-0.5:p
 };
 function intro(i){
   const box=make('details','course-intro');box.open=true;
   box.append(make('summary','',L(...guide[i][0])),make('p','',L(...guide[i][1])));
   if(i===1)box.append(button(coachText('guide')+' →',openCalculationGuide,'button button-empty'));return box
 }
 function shelf(end){
   app.className='eg-menu course-shelf';
   const head=make('div','course-heading'),grid=make('div','course-trio');
   head.append(make('h1','',hubLabels[language][end?2:0]),button('← '+Studio.home(),showHub,'button button-empty'));
   app.append(head,grid);
   for(const i of end?[3,4,5]:[0,1,2]){
     const ids=list(i).flatMap(p=>pages[p]);
     const [done,total]=ids.length?[ids.filter(completed).length,ids.length]:Endgames.open.stats(i);
     const card=button('',()=>enter(i),'course-volume');
     const bar=make('progress');bar.max=total;bar.value=done;
     const unit=ids.length?L('组','組','sets','sady','sarjat','группы','zestawy','Gruppen','セット'):L('条路线','條路線','lines','varianty','muunnelmat','варианты','warianty','Varianten','手順');
     card.append(make('small','',label(i)),make('strong','',L(...names[i])),make('small','',done+' / '+total+' '+unit+' · '+Math.floor(100*done/total)+'%'),bar);
     const item=make('article','learn-card'),actions=make('div','learn-actions');
     item.append(card,actions);grid.append(item);
     if(!ids.length){Endgames.open.actions(i,actions);continue}
     lessonButtons(i,ids,actions)
   }
 }
 function lessonButtons(i,ids,actions){
     const pending=ids.filter(id=>!completed(id)),source=i===4?1:0;
     const due=Mistakes.due(source).filter(c=>ids.includes(c.topic));
     const resumeGame=GameSeminars.continuation(ids);
     const learn=button(resumeGame?t('resume'):basicLabel('learn'),()=>{
       if(resumeGame)return resumeGame();
       const last=saved.location?.key;
       chapterStart(pending.includes(last)&&(saved.attempts[last]||['rules','model'].includes(saved.location.screen))?last:pending.find(id=>saved.attempts[id])||pending[0])
     },'eg-learn');
     const review=button(L('复习','複習','Review','Opakování','Kertaus','Повторение','Powtórka','Wiederholen','復習')+(due.length?' · '+due.length:''),()=>Mistakes.begin(source,ids),'eg-review');
     learn.disabled=!pending.length&&!resumeGame;review.disabled=!due.length;
     actions.append(learn,review)
 }
 function quickStart(end,box){
   if(end){
     const ids=list(4).flatMap(p=>pages[p]),last=saved.location;
     const practical=ids.includes(last?.key)&&['play','rules','model'].includes(last.screen)&&!completed(last.key)&&(last.updated||0)>(saved.endgames?.session?.updated||0);
     Endgames.hub(box,ids,practical?last.key:null);
     const game=GameSeminars.continuation(ids,saved.endgames?.session?.updated||0);
     if(game){
       const learn=box.querySelector('.eg-learn');
       learn.disabled=false;learn.onclick=game;learn.textContent=t('resume')
     }
     return
   }
   lessonButtons(0,[0,1,2].flatMap(i=>list(i).flatMap(p=>pages[p])),box)
 }
 function enter(i){
   if(i===3||i===5)return Endgames.open.level(i);
   page=list(i)[0];Studio.go('volume')
 }
 function theory(i,g,fallback){
   const extra={
     rookPawn:i===3?L('先判断守王能否站到兵前，再选架桥或从后将军。回看时把车的横线位置与兵的位置一起记。','先判斷守王能否站到兵前，再選架橋或從後將軍。回看時把車的橫線位置與兵的位置一起記。','Check whether the defending king can get in front. Relate the rook’s rank to the pawn before choosing a bridge or rear checks.'):L('先找守车从长边将军的距离，再看攻王能否借兵躲将。遇到边兵时重算短边空间，不能照搬中兵的架桥路线。','先找守車從長邊將軍的距離，再看攻王能否借兵躲將。遇到邊兵時重算短邊空間，不能照搬中兵的架橋路線。','Count checking distance on the long side. Can the king shelter behind its pawn? With a rook pawn the missing file changes the usual bridge.'),
     pawns:i===3?L('双方各数一次升变步数。先判断敌王能否赶到，再考虑兵的接触。','雙方各數一次升變步數。先判斷敵王能否趕到，再考慮兵的接觸。','Count both promotion races and check whether either king can catch the pawn.'):L('逐一排除对方拒绝吃兵的变化。算到升变后第一次将军结束，再判断哪方能留下新后。','逐一排除對方拒絕吃兵的變化。算到升變後第一次將軍結束，再判斷哪方能留下新后。','Include lines where the capture is declined. Calculate beyond promotion to the first check and see which queen survives.'),
     block:i===3?L('先查象能否控制升变格，马需要几跳才能到。再看王能否保护封锁子。','先查象能否控制升變格，馬需要幾跳才能到。再看王能否保護封鎖子。','Check the bishop’s colour or count the knight jumps to promotion. Can the king protect the blockader?'):L('从升变格反推轻子的必经点。逐一计算赶子、封路和弃子后只剩双王的例外。','從升變格反推輕子的必經點。逐一計算趕子、封路和棄子後只剩雙王的例外。','Trace the blockader’s route backwards from promotion. Test deflections, interference and sacrifices leaving bare kings.')
   };
   return extra[g]||fallback
 }
 function chapter(i,g,base){
   if(i!==5)return base;
   const titles={
     rookPawn:['车兵对车的侧将与防守距离','車兵對車的側將與防守距離','Rook and pawn versus rook: checking distance'],
     block:['轻子封锁与精确的弃子时机','輕子封鎖與精確的棄子時機','Blockades and timed sacrifices'],
     race:['车与通路兵的极限竞速','車與通路兵的極限競速','Rook versus passers: critical tempi'],
     pawns:['兵残局的复杂突破与反突破','兵殘局的複雜突破與反突破','Pawn breaks and counterbreaks'],
     one:['王兵残局的精确走法次序','王兵殘局的精確走法次序','King and pawn: precise move orders'],
     queen:['后对兵的连续将军与逼和资源','后對兵的連續將軍與逼和資源','Queen versus pawns: checks and stalemate'],
     pair:['多兵对王的精确推进次序','多兵對王的精確推進次序','Multiple pawns: timing the advances']
   };
   return titles[g]&&language<3?L(...titles[g]):base
 }
 const overviewLabel=()=>L('本章导读','本章導讀','Introduction','Úvod','Johdanto','Введение','Wprowadzenie','Einführung','はじめに');
 function chapterStart(id){
   if(!id)return;
   const group=pages[pageFor(id)];
   if(saved.attempts[id]||group.some(k=>completed(k)||saved.attempts[k])||
     (['rules','model'].includes(saved.location?.screen)&&saved.location.key===id))return topic(id);
   readChapter(pageFor(id))
 }
 const reportTitle=()=>L('本章成绩','本章成績','Chapter results','Výsledky kapitoly','Luvun tulokset','Итоги главы','Wyniki rozdziału','Kapitelergebnisse','章の成績');
 function openReport(p){
   if(busy)return;
   page=p;key=pages[p].find(id=>saved.attempts[id])||pages[p].find(id=>!completed(id))||pages[p][0];
   mode='chapterReport';render()
 }
 function report(){
   app.className='course-screen chapter-reader';
   const header=make('div','course-heading'),grid=make('div','course-grid'),left=make('section','course-board-side');
   const holder=make('div','course-board-holder'),panel=make('section','course-panel chapter-report');
   holder.id='course-board';
   header.append(make('h1','',lessonTitle(page)),button(t('back'),()=>menu(page),'button button-empty'));
   const group=pages[page],source=level(page)===4?1:0;
   const due=Mistakes.due(source).filter(card=>group.includes(card.topic));
   const records=[],summary=make('div','set-grade'),table=make('div','report-table');
   const tally={correct:0,help:0,skip:0,n:0,total:0};
   const marks=[10,6,0],labels=[t('efficient'),t('corrected'),t('skipped')];
   panel.append(make('h2','',reportTitle()),summary,table);
   for(const id of group){
     const rows=rounds(id),answers=[],grades=saved.attempts[id]?.scores;
     for(const [index,q] of rows.entries()){
       const entry=recordForScore(id,index,grades?.[index],q);
       const score=entry?.score;
       if(!marks.includes(score))continue;
       tally.total+=score;tally.n++;tally[score===10?'correct':score===6?'help':'skip']++;
       records.push(entry);answers.push(entry)
     }
     const row=make('details','report-row'),head=make('summary');
     head.append(make('span','',sectionName(id)),make('strong','',answers.length+' / '+rows.length));
     const bar=make('div','chapter-marks');
     for(const entry of answers){
       const el=button(String(entry.index+1),()=>{
         historySelection=records;historyCursor=records.indexOf(entry);
         openRecordedQuestion(entry,'chapterReport')
       },'chapter-mark');
       el.dataset.score=entry.score;
       const label=reviewQuestionLabel(entry)+' · '+labels[marks.indexOf(entry.score)]+' · '+entry.score+'/10';
       el.title=label;el.setAttribute('aria-label',label);
       el.append(make('small','',entry.score+'/10'));bar.append(el)
     }
     bar.append(button(saved.attempts[id]?t('resume'):completed(id)?t('reviewTopic'):basicLabel('learn'),()=>topic(id),'button button-empty'));
     row.append(head,bar);table.append(row)
   }
   const totals=[tally.correct,tally.help,tally.skip];
   summary.append(make('strong','score-total',tally.n?tally.total+' / '+tally.n*10:'—'),make('span','',tally.n+' / '+group.reduce((n,id)=>n+rounds(id).length,0)+' · '+coachText('allQuestions')));
   labels.forEach((s,i)=>summary.append(make('small','',s+' · '+totals[i])));
   const previous=records.slice().sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
   const fen=previous?.question.fen||new Chess().fen();
   const actions=make('div','study-result-tools eg-finish-actions');
   const next=group.find(id=>saved.attempts[id])||group.find(id=>!completed(id));
   if(due.length)actions.append(button(L('复习','複習','Review','Opakování','Kertaus','Повторение','Powtórka','Wiederholen','復習')+' · '+due.length,()=>Mistakes.begin(source,group),'button eg-review'));
   if(next)actions.append(button(basicLabel('learn'),()=>topic(next),'button eg-advance'));
   else actions.append(button(basicLabel('chapters'),()=>enter(level(page)),'button'));
   left.append(holder,actions);grid.append(left,panel);app.append(header,grid);attachQueue(header,grid);
   ground=LocalChessground.Chessground(holder,{fen,orientation:fen.split(' ')[1]==='b'?'black':'white',viewOnly:true,coordinates:saved.coordinates!=='hide',drawable:{enabled:false}});
   if(previous){
     const last=button(reviewTopic(previous)+' · '+reviewQuestionLabel(previous),()=>{
       historySelection=records;historyCursor=records.indexOf(previous);
       openRecordedQuestion(previous,'chapterReport')
     },'button button-empty last-studied');
     summary.after(last)
   }
 }
 function readChapter(p){
   if(busy)return;
   page=p;
   key=pages[p].find(id=>saved.attempts[id]&&!completed(id))||pages[p].find(id=>!completed(id))||pages[p][0];
   mode='chapter';render()
 }
 const guidingQuestions={
   develop:["谁能先打开中心？把易位和调动最后一枚轻子的时间都算进去。","誰能先打開中心？把易位和調動最後一枚輕子的時間都算進去。","Who can open the centre first? Count the time needed to castle and bring the last minor piece into play.","Kdo může dřív otevřít centrum? Započítejte rošádu i vývin poslední lehké figury.","Kumpi voi avata keskustan ensin? Laske mukaan linnoitus ja viimeisen kevyen upseerin kehitys.","Кто первым вскроет центр? Учтите время на рокировку и вывод последней лёгкой фигуры.","Kto pierwszy otworzy centrum? Uwzględnij roszadę i rozwój ostatniej lekkiej figury.","Wer kann zuerst das Zentrum öffnen? Zähle Rochade und Entwicklung der letzten Leichtfigur mit.","先に中央を開けるのはどちらですか。キャスリングと最後の小駒の展開に必要な手数も数えましょう。"],
   duo:["中心兵并排时，先替对方找一次兵的反击，再决定推进还是维持张力。","中心兵並排時，先替對方找一次兵的反擊，再決定推進還是維持張力。","Before advancing either central pawn, find the opponent’s pawn break. Is it better to keep the tension?","Než posunete jednoho z centrálních pěšců, najděte soupeřův průlom. Není lepší udržet napětí?","Etsi vastustajan sotilasmurto ennen kuin siirrät keskustan sotilasta. Kannattaako säilyttää jännite?","Прежде чем двинуть центральную пешку, найдите подрыв соперника. Стоит ли сохранить напряжение?","Zanim ruszysz pionkiem centralnym, znajdź podważenie rywala. Czy lepiej utrzymać napięcie?","Suche den gegnerischen Bauernhebel, bevor du im Zentrum vorstößt. Lohnt es sich, die Spannung zu halten?","中央のポーンを進める前に相手の反撃を探しましょう。緊張を保つ方がよいでしょうか。"],
   hole:["先找敌兵赶不走你的格子。再问谁能到达、谁能换掉它、站稳后攻什么。","先找敵兵趕不走你的格子。再問誰能到達、誰能換掉它、站穩後攻什麼。","Find a square safe from pawn attacks. Who can get there, who can trade that piece off, and what will it attack?","Najděte pole bezpečné před pěšci. Kdo tam dojde, kdo jej může vyměnit a co odtud napadne?","Etsi ruutu, johon sotilaat eivät yllä. Kuka sinne pääsee, kuka voi vaihtaa tulijan ja mitä se uhkaa?","Найдите поле вне досягаемости пешек. Кто его займёт, кто может разменять эту фигуру и на что она нападёт?","Znajdź pole bezpieczne przed pionkami. Kto tam dotrze, kto go wymieni i co będzie atakował?","Finde ein vor Bauern sicheres Feld. Wer erreicht es, wer kann die Figur tauschen und was greift sie dort an?","相手のポーンに追われないマスを探し、そこに行ける駒、交換できる相手の駒、そこから狙う標的を確認します。"],
   doublepawn:["交换后兵形变差，哪辆车却有了路？比较攻弱兵需要的步数与新开放线带来的先手。","交換後兵形變差，哪輛車卻有了路？比較攻弱兵需要的步數與新開放線帶來的先手。","If a recapture damages the pawns, which rook gains a route? Compare its head start with the time needed to attack the weakness.","Které věži otevře dobrání cestu za cenu slabých pěšců? Kolik temp potřebuje soupeř k útoku na slabinu?","Mille tornille takaisinlyönti avaa tien sotilasrakenteen hinnalla? Kuinka pian heikkoutta voi uhata?","Какой ладье откроет дорогу взятие, портящее пешки? Сколько темпов нужно для атаки слабости?","Która wieża zyska drogę kosztem struktury pionków? Ile temp zajmie atak na słabość?","Welcher Turm bekommt durch das Rückschlagen eine Linie? Wie lange braucht der Gegner, um die Bauernschwäche anzugreifen?","取り返してポーンの形が崩れると、どのルークに道が開きますか。弱点を攻めるまでの手数と比べましょう。"],
   chain:["从兵链的根部和尖端各算一次交换。哪一种能在多数兵一翼造出通路兵？","從兵鏈的根部和尖端各算一次交換。哪一種能在多數兵一翼造出通路兵？","Calculate a trade at the base of the chain and another at its tip. Which creates a passer on the wing with the majority?","Spočítejte výměnu u základny i na hrotu řetězu. Která vytvoří volného pěšce na křídle s převahou?","Laske vaihto ketjun juuressa ja kärjessä. Kumpi luo vapaasotilaan enemmistösivustalle?","Рассчитайте размен у основания и на вершине цепи. Как получить проходную на фланге с большинством?","Oblicz wymianę u podstawy i na szczycie łańcucha. Która da wolnego pionka na skrzydle z przewagą?","Berechne den Tausch an Basis und Spitze der Kette. Wie entsteht am Flügel mit der Mehrheit ein Freibauer?","ポーンチェーンの根元と先端で交換した場合を比べます。多数のある側にパスポーンを作れるのはどちらですか。"],
   central:["先定马要封锁的格子，再倒推两跳路线。对方能抢在马到达之前推进吗？","先定馬要封鎖的格子，再倒推兩跳路線。對方能搶在馬到達之前推進嗎？","Choose a blockading square and work back two knight moves. Can the pawn escape before the knight arrives?","Zvolte pole blokády a naplánujte zpětně dva skoky jezdce. Stihne pěšec uniknout?","Valitse saartoruutu ja suunnittele kaksi ratsun hyppyä takaperin. Ehtiikö sotilas karata?","Наметьте поле блокады и восстановите путь коня в два хода. Успеет ли пешка уйти?","Wybierz pole blokady i odtwórz dwa skoki skoczka od końca. Czy pionek zdąży uciec?","Bestimme das Blockadefeld und plane zwei Springersprünge rückwärts. Kann der Bauer vorher entkommen?","封鎖するマスからナイトの二手を逆算します。到着する前にポーンは逃げられますか。"],
   fianchetto:["沿象的斜线找到第一个障碍。算一算打开斜线后，哪方的王更怕换掉这只象。","沿象的斜線找到第一個障礙。算一算打開斜線後，哪方的王更怕換掉這隻象。","Locate the first blocker on the bishop’s diagonal. Once it clears, whose king would suffer more from a bishop trade?","Najděte první překážku na diagonále střelce. Kterému králi po otevření víc uškodí výměna střelců?","Etsi ensimmäinen este lähetin viistolla. Kumman kuningas kärsii enemmän lähettien vaihdosta viiston avauduttua?","Найдите первое препятствие на диагонали слона. Чей король больше пострадает от размена слонов после её вскрытия?","Znajdź pierwszą przeszkodę na przekątnej gońca. Któremu królowi bardziej zaszkodzi wymiana gońców po jej otwarciu?","Finde das erste Hindernis auf der Diagonale. Welcher König leidet nach der Öffnung stärker unter dem Läufertausch?","ビショップの斜線を最初に遮る駒を探します。開いた後でビショップを交換すると、どちらのキングが危険でしょうか。"],
   open:["先找车能落脚的入侵格，再决定单车占线还是双车叠在一列。","先找車能落腳的入侵格，再決定單車佔線還是雙車疊在一列。","Find an entry square the rook can hold. Will one rook suffice, or must you double on the file?","Najděte pole, kde se věž udrží. Stačí jedna věž, nebo je nutné zdvojení?","Etsi tunkeutumisruutu, jolla torni pysyy. Riittääkö yksi torni vai tarvitaanko kaksi samalle linjalle?","Найдите поле вторжения, где ладья удержится. Достаточно одной ладьи или нужно сдвоение?","Znajdź pole wtargnięcia, na którym wieża się utrzyma. Wystarczy jedna czy trzeba zdwoić wieże?","Finde ein Einbruchsfeld, das der Turm halten kann. Reicht ein Turm oder musst du verdoppeln?","ルークが居座れる侵入地点を探します。一枚で足りますか。それとも同じ筋に二枚重ねますか。"],
   entry:["车从哪一横线转翼最快？在第七横线攻兵之前，先找对方能封住的退路。","車從哪一橫線轉翼最快？在第七橫線攻兵之前，先找對方能封住的退路。","Which rank offers the quickest rook swing? Before attacking pawns on the seventh, check whether the rook can get out.","Která řada umožní nejrychlejší převod věže? Před útokem na sedmé řadě ověřte ústup.","Miltä riviltä torni vaihtaa sivustaa nopeimmin? Tarkista pakotie ennen tunkeutumista seitsemännelle.","По какой горизонтали ладья быстрее сменит фланг? Перед вторжением на седьмую проверьте путь назад.","Którą linią wieża najszybciej zmieni skrzydło? Zanim wejdziesz na siódmą, sprawdź drogę odwrotu.","Auf welcher Reihe wechselt der Turm am schnellsten den Flügel? Prüfe vor dem Angriff auf der siebten den Rückweg.","ルークは何段目から最短で逆側に回れるでしょうか。敵陣二段目を攻める前に退路を確認します。"],
   prevent:["假如轮到对方走，最难应付的是哪一步？试着在消除威胁的同时改善自己的局面。","假如輪到對方走，最難應付的是哪一步？試著在消除威脅的同時改善自己的局面。","If the opponent could move now, what would hurt most? Look for a move that improves your position while stopping that threat.","Kdyby byl soupeř na tahu, co by bylo nejhorší? Zkuste hrozbu odvrátit a zároveň zlepšit svou pozici.","Jos vastustaja olisi siirtovuorossa, mikä olisi pahinta? Torju uhka ja paranna samalla asemaasi.","Если бы ходил соперник, что было бы опаснее всего? Предупредите угрозу, одновременно усилив позицию.","Gdyby ruch miał przeciwnik, co byłoby najgroźniejsze? Zapobiegnij temu, poprawiając swoją pozycję.","Was wäre am gefährlichsten, wenn der Gegner am Zug wäre? Verbessere deine Stellung und verhindere zugleich die Drohung.","今相手の手番なら何が一番怖いでしょうか。その狙いを防ぎながら自分の形も良くする手を探します。"],
   improve:["找出最闲的一枚子。若对手把所有子都调来防守第一处弱点，谁能先赶到另一翼？","找出最閒的一枚子。若對手把所有子都調來防守第一處弱點，誰能先趕到另一翼？","Find your least active piece. If all the defenders gather around one weakness, who gets to the other wing first?","Najděte nejméně aktivní figuru. Když se obránci shromáždí u jedné slabiny, kdo bude dřív na druhém křídle?","Etsi passiivisin nappulasi. Kun puolustajat kerääntyvät yhden heikkouden luo, kumpi ehtii ensin toiselle sivustalle?","Найдите самую пассивную фигуру. Если защитники собрались у одной слабости, кто раньше попадёт на другой фланг?","Znajdź najmniej aktywną figurę. Jeśli obrońcy skupią się przy jednej słabości, kto szybciej dotrze na drugie skrzydło?","Finde die passivste Figur. Wenn alle Verteidiger eine Schwäche decken, wer erreicht zuerst den anderen Flügel?","一番働いていない駒を探します。相手の守備が一つの弱点に集まったら、反対側に先着するのはどちらですか。"],
   trade:["多一兵时，把最后一对车从棋盘上拿掉再判断。兵残局能赢吗？哪一方的王先到目标？","多一兵時，把最後一對車從棋盤上拿掉再判斷。兵殘局能贏嗎？哪一方的王先到目標？","A pawn up, imagine the last rooks gone. Can you win the pawn ending? Which king reaches the target first?","S pěšcem navíc si odmyslete poslední věže. Je pěšcová koncovka vyhraná? Který král bude u cíle první?","Kun olet sotilaan edellä, kuvittele viimeinen tornipari pois. Voitatko sotilasloppupelin? Kumpi kuningas ehtii ensin?","При лишней пешке мысленно уберите последние ладьи. Выиграно ли пешечное окончание? Чей король успеет первым?","Mając pionka więcej, usuń w myślach ostatnie wieże. Czy pionkówka jest wygrana? Który król zdąży pierwszy?","Stell dir mit einem Mehrbauern die letzten Türme weg. Ist das Bauernendspiel gewonnen? Welcher König kommt zuerst ans Ziel?","一歩得の局面で最後のルーク同士を盤から消して考えます。ポーン終盤は勝てますか。どちらのキングが先に着きますか。"],
   pCenter:["数完中心的攻守子，再去掉被牵制或另有防守任务的棋子。结论变了吗？","數完中心的攻守子，再去掉被牽制或另有防守任務的棋子。結論變了嗎？","Count attackers and defenders in the centre. Discount pinned pieces and those tied to another duty. Does the verdict change?","Spočítejte síly v centru. Vynechte vázané figury a ty, které brání jinde. Změní se závěr?","Laske keskustan hyökkääjät ja puolustajat. Jätä sidotut ja muualla tarvittavat nappulat pois. Muuttuuko arvio?","Сосчитайте силы в центре. Исключите связанные фигуры и тех, кто занят защитой других полей. Изменится ли оценка?","Policz siły w centrum. Pomiń figury związane lub zajęte inną obroną. Czy ocena się zmienia?","Zähle Angreifer und Verteidiger im Zentrum. Ziehe gefesselte und anderweitig gebundene Figuren ab. Ändert sich das Urteil?","中央の攻め駒と守り駒を数えます。ピンされた駒や他の守備に必要な駒を除くと、評価は変わりますか。"],
   pPush:["兵赶子之前，先帮对方选最好的退路。原来由这枚兵守着的格子以后由谁看管？","兵趕子之前，先幫對方選最好的退路。原來由這枚兵守著的格子以後由誰看管？","Before chasing a piece with a pawn, choose its best retreat. Who will cover the squares the pawn gives up?","Než zaženete figuru pěšcem, najděte její nejlepší ústup. Kdo pak pokryje opuštěná pole?","Etsi vastustajan paras vetäytymisruutu ennen sotilaalla häätämistä. Kuka valvoo sotilaan jättämiä ruutuja?","Прежде чем гнать фигуру пешкой, найдите лучший отход. Кто будет держать оставленные пешкой поля?","Zanim przegonisz figurę pionkiem, wybierz jej najlepszy odwrót. Kto dopilnuje opuszczonych pól?","Suche den besten Rückzug, bevor du die Figur mit einem Bauern vertreibst. Wer deckt die aufgegebenen Felder?","ポーンで駒を追う前に、相手の最善の逃げ場を選びます。ポーンが守らなくなるマスを誰が守りますか。"],
   rOpen:["比较三条纵线。哪条有入口，哪条有攻兵目标，哪条会在中心交换后才打开？","比較三條縱線。哪條有入口，哪條有攻兵目標，哪條會在中心交換後才打開？","Compare three files. Which has an entry point, which has a pawn to attack, and which might open after a central trade?","Porovnejte tři sloupce. Kde lze vniknout, kde napadnout pěšce a který sloupec se otevře po výměně v centru?","Vertaa kolmea linjaa. Millä voi tunkeutua, millä uhata sotilasta ja mikä avautuu keskustan vaihdon jälkeen?","Сравните три вертикали. Где можно вторгнуться, где атаковать пешку, а какая линия откроется после размена в центре?","Porównaj trzy linie. Którą można wtargnąć, na której zaatakować pionka, a która otworzy się po wymianie w centrum?","Vergleiche drei Linien. Wo kannst du eindringen, wo einen Bauern angreifen und welche Linie öffnet ein Tausch im Zentrum?","三つの筋を比べます。侵入できる筋、ポーンを狙える筋、中央で交換すると開く筋はどれですか。"],
   rLink:["一辆车准备转翼时，另一辆车还守得住底线吗？沿途检查每个中转格会不会被赶。","一輛車準備轉翼時，另一輛車還守得住底線嗎？沿途檢查每個中轉格會不會被趕。","If one rook swings across, can the other hold the back rank? Check each staging square for a tempo attack.","Pohlídá druhá věž první řadu, když první přejde na křídlo? Kde ji může soupeř napadnout s tempem?","Kun torni siirtyy sivustalle, pystyykö toinen turvaamaan takarivin? Voiko vastustaja uhata tornia väliruudulla?","Удержит ли вторая ладья последнюю горизонталь, пока первая меняет фланг? Где на неё нападут с темпом?","Czy druga wieża utrzyma ostatnią linię, gdy pierwsza zmieni skrzydło? Gdzie rywal zaatakuje z tempem?","Hält der zweite Turm die Grundreihe, wenn der erste den Flügel wechselt? Wo droht ein Angriff mit Tempo?","ルークが横に回るとき、もう一枚で最下段を守れますか。中継地点で相手に先手を取られないか調べます。"],
   rPawn:["车一旦攻击弱兵，对方哪枚子就不能离开？再看它能否带先手脱身。","車一旦攻擊弱兵，對方哪枚子就不能離開？再看它能否帶先手脫身。","Which defender is tied down when the rook attacks a pawn? Can it break free with tempo?","Který obránce je po útoku věží na pěšce vázán obranou? Může se uvolnit s tempem?","Mikä puolustaja sitoutuu, kun torni uhkaa sotilasta? Voiko se vapautua tempolla?","Кто прикован к защите пешки после нападения ладьи? Может ли защитник освободиться с темпом?","Która figura musi pilnować pionka po ataku wieży? Czy może się uwolnić z tempem?","Welcher Verteidiger ist nach dem Turmangriff auf den Bauern gebunden? Kann er sich mit Tempo befreien?","ルークでポーンを狙うと、どの守備駒が動けなくなりますか。先手で逃げられますか。"],
   rInvade:["深入敌阵前，先找出车能攻击的两个目标。检查将军是否反而把敌王赶到好位置。","深入敵陣前，先找出車能攻擊的兩個目標。檢查將軍是否反而把敵王趕到好位置。","Find two targets before invading. Would a rook check drive the king to a better square?","Před vpádem najděte dva cíle. Nezažene šach věží krále na lepší pole?","Etsi kaksi kohdetta ennen tunkeutumista. Ajaisiko tornishakki kuninkaan parempaan ruutuun?","До вторжения найдите две цели. Не уйдёт ли король после шаха ладьёй на более выгодное поле?","Znajdź dwa cele przed wtargnięciem. Czy szach wieżą nie skieruje króla na lepsze pole?","Finde vor dem Eindringen zwei Ziele. Treibt ein Turmschach den König auf ein besseres Feld?","侵入する前に二つの標的を探します。ルークのチェックで相手キングがかえって良いマスに移れませんか。"],
   eKing:["王去吃兵、为兵护航、挡住敌王，三条路各要几步？每条都替对方算一次最快的反击。","王去吃兵、為兵護航、擋住敵王，三條路各要幾步？每條都替對方算一次最快的反擊。","Count the king moves to take a pawn, escort a passer, or shoulder the other king aside. Test each route against the fastest counterplay.","Spočítejte kroky krále k pěšci, k doprovodu volného pěšce i k vytlačení krále. Vždy ověřte nejrychlejší protihru.","Laske kuninkaan matka sotilaan lyöntiin, vapaasotilaan tueksi tai vastustajan kuninkaan tielle. Tarkista nopein vastapeli.","Сосчитайте ходы короля для взятия, сопровождения проходной и оттеснения короля. Каждый путь проверьте на быструю контригру.","Policz kroki króla do bicia, eskorty wolnego pionka i odcięcia króla. Sprawdź najszybszą kontrgrę na każdej trasie.","Zähle die Königszüge zum Schlagen, Begleiten und Abdrängen. Prüfe jede Route gegen das schnellste Gegenspiel.","兵を取る、パスポーンを守る、敵キングの進路をふさぐ。それぞれに必要な手数を数え、相手の最速の反撃と比べます。"],
   eCheck:["同一局面分别考虑将军、攻兵、深入敌阵。哪一步让敌王离自己的目标更远？","同一局面分別考慮將軍、攻兵、深入敵陣。哪一步讓敵王離自己的目標更遠？","Compare a check, a pawn attack and an invasion. Which keeps the opposing king farthest from its goal?","Porovnejte šach, útok na pěšce a vpád. Co udrží soupeřova krále nejdál od cíle?","Vertaa shakkia, hyökkäystä sotilaaseen ja tunkeutumista. Mikä pitää kuninkaan kauimpana tavoitteestaan?","Сравните шах, атаку на пешку и вторжение. Что удержит чужого короля дальше всего от его цели?","Porównaj szacha, atak na pionka i wtargnięcie. Co zatrzyma obcego króla najdalej od celu?","Vergleiche Schach, Bauernangriff und Einbruch. Was hält den gegnerischen König am weitesten von seinem Ziel entfernt?","チェック、ポーンへの攻撃、敵陣への侵入を比べます。相手キングを目的地から最も遠ざける手はどれですか。"],
   ePass:["双方的兵各要几步升变？对方如果拒绝吃兵，或升变带将，结果会改变吗？","雙方的兵各要幾步升變？對方如果拒絕吃兵，或升變帶將，結果會改變嗎？","Count both races to promotion. What changes if the opponent declines a capture or promotes with check?","Spočítejte oba závody do proměny. Co když soupeř odmítne brát nebo promění se šachem?","Laske molempien sotilaiden matka korotukseen. Mitä jos vastustaja jättää lyömättä tai korottaa shakilla?","Посчитайте ходы до превращения обеих пешек. Что если соперник откажется от взятия или превратит пешку с шахом?","Policz ruchy do przemiany obu pionków. Co jeśli rywal odmówi bicia albo dorobi hetmana z szachem?","Zähle beide Wege zur Umwandlung. Was ändert sich, wenn der Gegner nicht schlägt oder mit Schach umwandelt?","双方の昇格までの手数を数えます。相手が取らなかったら、あるいはチェック付きで昇格したらどう変わりますか。"],
   eTrade:["先找出最后一个有希望升变的兵。把车兑掉后，谁回吃、轮到谁走、还能走几步等待着法？","先找出最後一個有希望升變的兵。把車兌掉後，誰回吃、輪到誰走、還能走幾步等待著法？","Find the last realistic promotion chance. After the rooks come off, who recaptures, whose turn is it, and how many waiting moves remain?","Který pěšec se ještě může proměnit? Kdo po výměně věží dobere, kdo bude na tahu a kolik zbude vyčkávacích tahů?","Mikä sotilas voi vielä korottua? Kuka lyö takaisin tornien vaihdossa, kuka on siirtovuorossa ja montako odotussiirtoa jää?","Какая пешка ещё может пройти? После размена ладей кто возьмёт, чей будет ход и сколько останется запасных темпов?","Który pionek ma jeszcze szansę na przemianę? Kto odbije przy wymianie wież, czyj będzie ruch i ile zostanie zapasowych temp?","Welcher Bauer kann noch durchlaufen? Wer nimmt beim Turmtausch wieder, wer ist dann am Zug und wie viele Wartezüge bleiben?","最後に昇格できそうなポーンを探します。ルーク交換でどの駒が取り返し、次はどちらの手番で、待ち手はいくつ残りますか。"],
 };
 function chapterReader(){
   app.className='course-screen chapter-reader';
   const heading=make('div','course-heading'),grid=make('div','course-grid'),left=make('section','course-board-side');
   const holder=make('div','course-board-holder'),panel=make('section','course-panel');
   holder.id='course-board';
   heading.append(make('h1','',lessonTitle(page)),button(t('back'),()=>menu(page),'button button-empty'));
   const unique=new Map();
   for(const id of pages[page]){
     const theme=themeFor(id);
     if(!unique.has(theme))unique.set(theme,id)
   }
   const topics=make('div','chapter-contents');
   const guide=guidingQuestions[StrategyCourse.sets[pages[page][0]]?.[0]?.strategy];
   panel.append(make('h2','',overviewLabel()));
   if(guide)panel.append(make('p','chapter-question',guide[language]));
   panel.append(topics);
   const covered=new Set();
   for(const [theme,id] of unique){
     const label=localized('themes.'+theme+'.0',courseLocales.themes[theme][0]);
     const link=button(label,()=>topic(id),'chapter-jump');
     topics.append(link);
     const text=law(id),note=coachingNote(id,false);
     if(!guide&&covered.has(text))continue;
     const section=make('section','chapter-point');
     section.append(make('h3','',label));
     if(!covered.has(text))section.append(make('p','',text));
     covered.add(text);
     if(note&&note!==text&&!covered.has(note)){section.append(make('p','',note));covered.add(note)}
     if(guide){
       const examples=ModelLesson.links(id);
       for(const example of examples)example.className='chapter-game';
       section.append(...examples)
     }
     panel.append(section)
   }
   panel.append(...GameSeminars.examples(page));
   if(level(page)===1)panel.append(button(coachText('guide'),openCalculationGuide,'button button-empty'));
   const next=button(L('继续','繼續','Continue','Pokračovat','Jatka','Продолжить','Dalej','Weiter','続ける'),()=>{
     const first=panel.querySelector('.chapter-game');
     if(first&&key===pages[page][0]&&!saved.attempts[key]&&!completed(key)&&!first.querySelector('i')?.textContent.includes('✓'))first.click();
     else topic(key)
   },'button eg-advance');
   left.append(holder,next);grid.append(left,panel);app.append(heading,grid);
   attachQueue(heading,grid);
   ground=LocalChessground.Chessground(holder,{fen:new Chess().fen(),viewOnly:true,coordinates:saved.coordinates!=='hide',drawable:{enabled:false},animation:{enabled:false}})
 }
 let readIndex=0;
 function bookControl(reading,action){
   const label=reading?Studio.L('回到练习','回到練習','Return to exercise','Zpět ke cvičení','Palaa tehtävään','К упражнению','Wróć do ćwiczenia','Zurück zur Aufgabe','練習に戻る'):Studio.L('阅读棋谱','閱讀棋譜','Read the line','Přehrát variantu','Tutki muunnelmaa','Разобрать вариант','Przejrzyj wariant','Variante ansehen','棋譜を読む');
   const book=button('',action,'eg-book-switch');
   book.title=label;book.setAttribute('aria-label',label);book.setAttribute('aria-pressed',String(reading));
   book.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/></svg>';
   return book
 }
 function readable(q){return q&&!q.drill&&(q.strategy||q.line?.length&&!q.targets&&!q.setup&&!q.illegal&&!q.answer&&q.count===undefined)}
 function readQuestion(index){
   if(busy||!readable(rounds(key)[index]))return;
   readIndex=index;mode='lineRead';render()
 }
 function openBook(heading){
   if(mode!=='play'||solved||!readable(item))return;
   const control=bookControl(false,()=>{
     if(control.isConnected&&mode==='play'&&!wrongPreview&&!solved&&!app.querySelector('.is-paused'))readQuestion(number)
   });
   heading.insertBefore(control,heading.lastElementChild)
 }
 function viewBook(heading,grid,left,holder){
   const lines=rounds(key),q=lines[readIndex];
   const leave=()=>{mode='play';if(readIndex===number)render();else jumpQuestion(readIndex)};
   heading.insertBefore(bookControl(true,leave),heading.lastElementChild);
   const panel=make('section','course-panel line-reader course-book');
   const title=make('h2','',t('question',readIndex+1,lines.length));
   panel.append(title);
   if(q.strategy)panel.append(make('p','plan-source',StrategyCourse.caption(q)));
   const nav=make('div','study-result-tools eg-finish-actions');
   const skip=(delta,txt)=>{
     const index=readIndex+delta;
     if(!readable(lines[index]))return;
     nav.append(button(txt,()=>readQuestion(index),delta>0?'button eg-read-next':'button button-empty'))
   };
   skip(-1,'‹ '+basicLabel('previous'));
   skip(1,Studio.L('下一题','下一題','Next exercise','Další úloha','Seuraava tehtävä','Следующая задача','Następne zadanie','Nächste Aufgabe','次の問題')+' ›');
   left.append(nav);grid.append(left,panel);app.append(heading,grid);
   attachQueue(heading,grid);
   const side=q.fen.split(' ')[1];
   ground=LocalChessground.Chessground(holder,{fen:q.fen,viewOnly:true,orientation:side==='b'?'black':'white',coordinates:saved.coordinates!=='hide',drawable:{enabled:false},animation:{enabled:false}});
   if(q.strategy)GameStudy.mount(panel,q,true);
   if(panel.querySelector('.game-reader'))return;
   const line=q.strategy?StrategyCourse.details(q).line:q.line;
   const b=new Chess(q.fen),history=line.map(u=>playUci(b,u));
   const notation=make('div','reader-notation'),controls=make('div','reader-tools'),article=make('article','reader-explanation');
   const box=make('section','game-reader');box.append(controls,notation,article);panel.append(box);
   const start=button('↤',()=>show(0),'button button-empty');start.title=t('startPosition');notation.append(start);
   history.forEach((m,i)=>notation.append(renderNotation(button('',()=>show(i+1),'button button-empty'),m,i)));
   function show(i){
     if(!box.isConnected)return;
     const m=history[i-1],pos=new Chess(m?.after||q.fen),color=pos.turn()==='w'?'white':'black';
     const detail=m?StudyCoach.details(m):null;
     ground.set({fen:pos.fen(),lastMove:m?[m.from,m.to]:[],turnColor:color,check:pos.isCheck()?color:false});
     ground.setAutoShapes(detail?.arrows||[]);
     if(q.strategy&&i===1)StrategyCourse.annotate(q);
     const prev=button('‹ '+basicLabel('previous'),()=>show(i-1),'button button-empty');
     const next=button(basicLabel('forward')+' ›',()=>show(i+1),'button button-empty');
     prev.disabled=i===0;next.disabled=i===history.length;
     controls.replaceChildren(prev,next);
     const text=q.strategy?StrategyCourse.effect(q,i):m?detail.text:questionText(q);
     article.replaceChildren(make('strong','',pos.isCheckmate()?basicLabel('mate'):turnText(pos.turn())),make('p','',text));
     for(const [j,el] of [...notation.children].entries()){
       if(i===j)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')
     }
     const active=notation.children[i];
     notation.scrollTop+=active.getBoundingClientRect().top-notation.getBoundingClientRect().top-12;
     notation.scrollLeft+=active.getBoundingClientRect().left-notation.getBoundingClientRect().left-(notation.clientWidth-active.offsetWidth)/2
   }
   panel.captureView=()=>({index:Array.from(notation.children).findIndex(n=>n.hasAttribute('aria-current'))});
   panel.restoreView=state=>show(Math.max(0,Math.min(state.index,history.length)));
   show(readIndex===number?Math.min(puzzlePly,history.length):0)
 }
 if(typeof document!=='undefined')document.addEventListener('keydown',e=>{
   if(e.defaultPrevented||mode!=='lineRead'||e.altKey||e.ctrlKey||e.metaKey||e.repeat||app.querySelector('.course-grid')?.inert||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return;
   let target;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')target=app.querySelectorAll('.line-reader .reader-tools button')[e.key==='ArrowLeft'?0:1];
   if(e.key==='Home')target=app.querySelector('.line-reader .reader-notation button');
   if(e.key==='End')target=app.querySelector('.line-reader .reader-notation button:last-child');
   if(e.key==='Escape')target=app.querySelector('.eg-book-switch');
   if(e.key.toLowerCase()==='n'||e.code==='Space'&&!e.target.closest('button'))target=app.querySelector('.eg-read-next');
   if(target){e.preventDefault();target.click()}
 });
 let collapsed=false;
 function attachQueue(heading,layout){
   const tier=level(page),chapters=list(tier),ids=new Set(chapters.flatMap(i=>pages[i]));
   if(!ids.has(key))return;
   const source=tier===4?1:0;
   const rail=make('aside','learn-rail'),tabs=make('div','learn-actions'),rows=make('div','rail-list');
   const media=matchMedia('(max-width: 1030px), (max-width: 1200px) and (orientation: portrait)');
   const toggle=button('☰',()=>expand(toggle.getAttribute('aria-expanded')!=='true'),'learn-toggle');
   const shade=button('',()=>expand(false),'rail-shade');
   toggle.setAttribute('aria-label',name(tier));shade.setAttribute('aria-label',t('back'));
   rail.append(tabs,button(name(tier),()=>enter(tier),'rail-title'),rows);
   app.classList.add('learn-workspace','learn-basic');
   app.append(rail,shade);heading.prepend(toggle);
   const due=Mistakes.due(source).filter(card=>ids.has(card.topic));
   let current;
   function center(){
     if(current?.isConnected)rows.scrollTop+=current.getBoundingClientRect().top-rows.getBoundingClientRect().top-rows.clientHeight*.42;
   }
   function expand(shown){
     if(!media.matches)collapsed=!shown;
     toggle.setAttribute('aria-expanded',String(shown));
     app.classList.toggle('rail-hidden',!shown);
     shade.hidden=!(media.matches&&shown);
     layout.inert=!shade.hidden;
     for(const child of heading.children)if(child!==toggle)child.inert=layout.inert;
     if(!rail.hasChildNodes()||!rail.isConnected)return;
     if(shown&&!rows.childElementCount)show(false);
     requestAnimationFrame(()=>{if(rail.isConnected){fitBoard();center()}})
   }
   rail.onkeydown=toggle.onkeydown=e=>{
     if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){e.preventDefault();expand(false);toggle.focus({preventScroll:true})}
   };
   function show(review){
     rows.replaceChildren();rows.scrollTop=0;current=null;
     tabs.firstChild.setAttribute('aria-pressed',String(!review));
     tabs.lastChild.setAttribute('aria-pressed',String(review));
     if(review){
       const counts=new Map();
       for(const c of due)counts.set(c.topic,(counts.get(c.topic)||0)+1);
       for(const [id,n] of counts){
         const row=button('',()=>Mistakes.begin(source,[id]),'rail-item');
         row.append(make('span','',sectionName(id)),make('i','',String(n)));rows.append(row)
       }
       if(!counts.size)rows.append(make('p','rail-empty',L('暂无到期复习','暫無到期複習','No reviews due','Žádné opakování','Ei kerrattavaa','Повторений пока нет','Brak powtórek','Keine Wiederholungen fällig','復習はまだありません')));
       return
     }
     chapters.forEach((p,index)=>{
       const block=make('details'),head=make('summary'),group=pages[p];
       const text=(index+1)+'. '+t(pageTitles[p]);
       head.title=text;
       head.append(make('strong','',text),make('small','',Math.floor(100*group.filter(completed).length/group.length)+'%'));
       block.open=p===page;block.append(head);rows.append(block);
       function populate(){
         if(block.childElementCount>1)return;
         const introRow=button(overviewLabel(),()=>readChapter(p),'rail-item rail-intro');
         if(mode==='chapter'&&p===page){current=introRow;introRow.setAttribute('aria-current','step')}
         block.append(introRow,...GameSeminars.examples(p));
         for(const id of group){
           const row=button('',()=>{
             if(busy)return;
             if(mode==='model'&&id===key){if(!resume(key))start();return}
             if(!['chapter','chapterReport'].includes(mode)&&id===key){if(media.matches)expand(false);return}
             if(completed(id)&&!quizFirst(id))previewLesson(id);
             else topic(id)
           },'rail-item');
           row.title=sectionName(id);
           const plan=StrategyCourse.sets[id]?.[0];
           const short=plan&&!plan.mixed?sectionName(id).split(' — ')[0]+'  '+StrategyCourse.partLabel(plan):row.title;
           row.append(make('span','',short),make('i','',completed(id)?'✓':saved.attempts[id]?'◐':'○'));
           if(plan?.part===0)block.append(make('strong','rail-theme',StrategyCourse.title(id).split(' · ')[0]));
           for(const link of ModelLesson.links(id)){
             block.append(link);if(link.hasAttribute('aria-current'))current=link
           }
           if(!['chapter','chapterReport','model'].includes(mode)&&id===key){current=row;row.setAttribute('aria-current','step')}
           block.append(row)
           if(id===key&&['play','solution','lineRead'].includes(mode)&&readable(item)){
             const selected=mode==='lineRead'?readIndex:number;
             const lines=rounds(id),nav=make('div','rail-questions');
             lines.forEach((q,i)=>{
               const done=Number.isInteger(scores[i])||previouslyDone.has(i);
               const parked=!!pendingCheckpoints[i];
               const step=button(String(i+1),()=>{
                 if(i===selected){if(media.matches)expand(false);return}
                 if(mode==='lineRead')readQuestion(i);else jumpQuestion(i)
               },done?'answered':parked?'parked':'');
               const text=t('question',i+1,lines.length)+' · '+turnText(q.fen.split(' ')[1])+(done?' · '+coachText('reviewQuestion'):'');
               step.title=text;step.setAttribute('aria-label',text);
               if(i===selected)step.setAttribute('aria-current','step');
               nav.append(step)
             });
             block.append(nav);
             if(plan&&mode==='play')block.append(button(t('review'),()=>requestRestart(id),'rail-item rail-reset'))
           }
         }
         const reportLink=button(reportTitle(),()=>openReport(p),'rail-item rail-report');
         if(mode==='chapterReport'&&p===page){current=reportLink;reportLink.setAttribute('aria-current','step')}
         block.append(reportLink);
       }
       if(block.open)populate();
       block.ontoggle=()=>{if(block.open)populate()}
     });
     requestAnimationFrame(center)
   }
   tabs.append(button(basicLabel('learn'),()=>show(false),'eg-learn'),button(L('复习','複習','Review','Opakování','Kertaus','Повторение','Powtórka','Wiederholen','復習')+(due.length?' · '+due.length:''),()=>show(true),'eg-review'));
   let narrow=media.matches;
   const observer=new ResizeObserver(()=>{
     if(!rail.isConnected){observer.disconnect();return}
     if(narrow!==media.matches){narrow=media.matches;expand(!narrow&&!collapsed)}
   });
   observer.observe(layout);
   expand(!narrow&&!collapsed)
 }
 return {report,openReport,reportTitle,chapterStart,chapterReader,attachQueue,bookControl,openBook,viewBook,level,list,enter,quickStart,shelf,intro,name,theory,chapter}
})();
