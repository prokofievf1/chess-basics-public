'use strict';
const StrategyCourse=(()=>{
 const text=v=>typeof studyLexicon==='undefined'?v[language]??v[2]:studyLexicon.label(...v);
 const parts=[
  ['观察局面','觀察局面','Read the position'],['比较候选着','比較候選著','Compare candidates'],
  ['换个角度','換個角度','A fresh perspective'],['选择计划','選擇計畫','Choose a plan'],
  ['重温关键格','重溫關鍵格','Revisit key squares'],['实战决策','實戰決策','Game decisions'],
  ['复盘计划','複盤計畫','Review the plan'],['独立判断','獨立判斷','Independent decisions']
 ];
 const testTitle=['章末测验','章末測驗','Chapter test','Test kapitoly','Luvun testi','Тест по главе','Test rozdziału','Kapiteltest','章末テスト'];
 const testLaw=['先找对方的威胁，再比较候选着。','先找對方的威脅，再比較候選著。','Identify the threat, then compare the candidates.','Určete hrozbu a porovnejte možné tahy.','Tunnista uhka ja vertaa ehdokassiirtoja.','Найдите угрозу и сравните ходы-кандидаты.','Znajdź groźbę i porównaj ruchy kandydackie.','Erkenne die Drohung und vergleiche die Kandidatenzüge.','相手の狙いを見抜き、候補手を比べます。'];
 const demos=new Map(),sets={},exam=new Set();
 function reflect(s,kind){
   return s.replace(/[a-h][1-8]/g,([file,rank])=>
     (kind&1?'hgfedcba'[file.charCodeAt(0)-97]:file)+(kind&2?9-Number(rank):rank))
 }
 function transform(q,kind){
   const [pieces,turn,rights,ep,h,n]=q.fen.split(' ');
   const swap=!!(kind&2),flip=!!(kind&1);
   if(flip&&rights!=='-')throw Error('Castling rights cannot be reflected sideways');
   const reverse=c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase();
   const map=s=>reflect(s,kind);
   const rows=pieces.split('/');
   if(swap)rows.reverse();
   const board=rows.map(row=>{
     if(swap)row=row.replace(/[a-z]/ig,reverse);
     return flip?[...row].reverse().join(''):row
   }).join('/');
   const flags=swap?[...'KQkq'].filter(c=>rights.includes(reverse(c))).join('')||'-':rights;
   const fen=[board,swap?(turn==='w'?'b':'w'):turn,flags,map(ep),h,n].join(' ');
   return {...q,fen,x:map(q.x),y:map(q.y),line:q.line.map(map),options:q.options.map(([u])=>[map(u)]).reverse(),mirror:kind}
 }
 function row(k,i,mixed=false,kind=0){
   const g=positionBook.topics[k].games[i],q=kind?transform(g,kind):g;
   return {fen:q.fen,goal:'strategy',moves:[q.line[0]],strategy:k,idx:i,mixed,mirror:kind};
 }
 function register(chapters){
   positionBook.books.forEach(({title,keys},ch)=>{
     const slug='posChapter'+ch,ids=[],page=chapters.length;
     courseLocales.wording[slug]=title;
     for(const k of keys){
       const topic='plan_'+k,d=positionBook.topics[k];
       courseLocales.themes[topic]=[d.title,d.lesson];
       const examples=[0,1,...(typeof modelPositions==='undefined'?[]:[modelPositions[k]])].map(i=>({...row(k,i),line:d.games[i].line}));
       const sequence=[0,1,0,2,1,3,2,3],visited=new Set();
       sequence.forEach((batch,index)=>{
         const id=topic+'~'+(index+1),review=visited.has(batch);
         visited.add(batch);
         sets[id]=Array.from({length:8},(_,j)=>{
           const i=2+batch*8+(review?(j*3+5)%8:j);
           const canFlip=d.games[i].fen.split(' ')[2]==='-';
           return {...row(k,i,false,review?(canFlip?1+i%3:2):0),part:index}
         });
         demos.set(id,examples);
         studyGroups[id]={topic,part:index+1};studyPages.set(id,page);ids.push(id)
       });
     }
     const id=slug+'Test';
     courseLocales.themes[id]=[testTitle,testLaw];
     sets[id]=[...keys.map(k=>row(k,34,true)),...keys.slice().reverse().map(k=>row(k,35,true))];
     studyPages.set(id,page);exam.add(id);ids.push(id);
     chapters.push([slug,ids])
   })
 }
 // Positions 0 and 1 belong to the lesson. A third annotated game can also
 // be a scored decision. Reveal it for study only after solving that decision.
 function availableExamples(id){
   const models=demos.get(id);
   if(!models||models.length<=2)return models;
   const model=models[2];
   for(let part=1;part<=8;part++){
     const setId='plan_'+model.strategy+'~'+part,rows=sets[setId];
     const index=rows.findIndex(q=>q.idx===model.idx&&!q.mirror);
     if(index<0)continue;
     const score=saved.reviewLog?.[reviewKey(setId,index,rows[index])]?.score??saved.attempts[setId]?.scores?.[index];
     if(score>0)return models
   }
   return models.slice(0,2)
 }
 function details(q){
   const d=positionBook.topics[q.strategy],g=d.games[q.idx];
   return q.mirror?transform(g,q.mirror):g
 }
 function format(q,key){
   const g=details(q);
   const fields={x:g.x,y:g.y,a:g.line[0].slice(0,2),z:g.line[0].slice(2,4)};
   return text(positionBook.topics[q.strategy][key]).replace(/\{([axyz])\}/g,(_,name)=>fields[name])
 }
 const gameNotes={
eKing_2:[
'马在 h2 堵住了通兵，却也不能轻易离开。王从 f4 走到 g3，一面保护马，一面威胁吃 h3。对方可以从两个方向将军，哪一个能保住兵？|馬在 h2 堵住了通兵，卻也被困在兵前。王從 f4 走到 g3，一面保護馬，一面威脅吃 h3。對方可以從兩個方向將軍，哪一個能保住兵？|The knight on h2 stops the passer but is tied to the blockade. The king comes from f4 to g3, defending the knight and threatening h3. Can either rook check save the pawn?|Jezdec h2 blokuje pěšce, ale nemůže odejít. Král z f4 přechází na g3, kryje jezdce a napadá h3. Zachrání některý ze dvou šachů věží pěšce?|Ratsu h2 pysäyttää sotilaan mutta on sidottu tehtäväänsä. Kuningas siirtyy ruudusta f4 ruutuun g3, suojaa ratsua ja uhkaa sotilasta h3. Pelastaako kumpikaan tornishakki sotilaan?|Конь h2 блокирует проходную, но сам связан этой задачей. Король с f4 идёт на g3, защищает коня и нападает на h3. Спасёт ли пешку один из двух шахов ладьёй?|Skoczek h2 blokuje wolnego pionka, ale jest związany tym zadaniem. Król idzie z f4 na g3, broni skoczka i atakuje h3. Czy któryś z dwóch szachów wieżą ratuje pionka?|Der Springer h2 ist an die Blockade gebunden. Der König zieht von f4 nach g3, deckt den Springer und greift h3 an. Rettet eines der beiden Turmschachs den Bauern?|h2のナイトはパスポーンを止めていますが、持ち場を離れられません。キングがf4からg3へ来てナイトを守り、h3を狙います。２通りのルークのチェックで兵は助かりますか？',
'实战的车从 g2 将军，王便直接吃掉 h3 兵，同时盯住 g2 的车。改从 d3 将军，王要先绕到 g4，才能再吃 h3。两种将军相差一步。|實戰的車從 g2 將軍，王便直接吃掉 h3 兵，同時盯住 g2 的車。改從 d3 將軍，王要先繞到 g4，才能再吃 h3。兩種將軍相差一步。|In the game the check from g2 lets the king take h3 at once, attacking the rook on g2. A check from d3 makes the king detour via g4 before taking h3. The difference is one tempo.|Po šachu z g2 král ihned bere na h3 a napadá věž g2. Po šachu z d3 musí nejprve přes g4 a teprve pak bere na h3. Rozdíl je jedno tempo.|Shakki ruudusta g2 sallii lyönnin h3 heti ja hyökkäyksen torniin g2. Shakki ruudusta d3 pakottaa kuninkaan kiertämään ruudun g4 kautta ennen lyöntiä h3. Ero on yksi tempo.|После шаха с g2 король сразу забирает на h3 и атакует ладью g2. Шах с d3 заставляет короля сначала обойти через g4 и лишь потом взять на h3. Разница в один темп.|Po szachu z g2 król od razu bije na h3 i atakuje wieżę g2. Szach z d3 zmusza króla do obejścia przez g4 przed biciem na h3. Różnica wynosi jedno tempo.|Auf das Schach von g2 schlägt der König sofort auf h3 und greift den Turm g2 an. Ein Schach von d3 erzwingt vor dem Schlag auf h3 den Umweg über g4. Das kostet ein Tempo.|実戦のg2からのチェックにはすぐh3で取り、g2のルークも攻撃できます。d3からのチェックには先にg4を経由してからh3で取ります。一手の差です。'
],
eTake_3:[
'王吃掉 f4 兵，车留在 g4 护住 h4。车吃也可考虑，区别在于谁来保护边兵。|王吃掉 f4 兵，車留在 g4 護住 h4。車吃也可考慮，區別在於誰來保護邊兵。|The king takes on f4, leaving the rook on g4 to protect h4. Compare a rook capture. Who would guard the flank pawn then?|Král bere na f4 a věž na g4 kryje h4. Kdo bude pěšce krýt, vezme-li na f4 věž?|Kuningas lyö ruutuun f4, ja torni g4 suojaa sotilasta h4. Kuka suojaisi sitä tornilla lyönnin jälkeen?|Король берёт на f4, оставляя ладью на g4 защищать h4. Кто прикроет крайнюю пешку при взятии ладьёй?|Król bije na f4, a wieża na g4 nadal broni h4. Kto obroni skrajnego pionka po biciu wieżą?|Der König schlägt auf f4, der Turm auf g4 deckt weiter h4. Wer sichert den Randbauern, wenn der Turm schlägt?|キングがf4で取り、g4のルークはh4を守り続けます。ルークで取ると端ポーンを誰が守りますか？',
'实战和棋。原注质疑王吃兵，但本地引擎仍看好有兵优势的一方。车入侵 d2 后，比较 a4 保住兵链和 c5 抢时间。|實戰和棋。原註質疑王吃兵，但本地引擎仍看好有兵優勢的一方。車入侵 d2 後，比較 a4 保住兵鏈和 c5 搶時間。|The game was drawn. The original annotator questioned the king capture, but local engine analysis still favours the side with extra pawns. After the rook reaches d2, compare preserving the chain with a4 and racing with c5.|Partie skončila remízou. Komentátor zpochybnil braní králem, ale motor dál upřednostňuje stranu s pěšci navíc. Po vniknutí na d2 porovnejte a4 a c5.|Peli päättyi tasan. Kommentaattori epäili kuninkaalla lyöntiä, mutta moottori suosii yhä sotilaita enemmän omistavaa puolta. Tornin päästyä ruutuun d2 vertaa siirtoja a4 ja c5.|В партии ничья. Автор критиковал взятие королём, но движок по-прежнему отдаёт преимущество стороне с лишними пешками. После вторжения на d2 сравните a4 и c5.|W partii padł remis. Komentator skrytykował bicie królem, ale silnik nadal daje przewagę stronie z dodatkowymi pionkami. Po wtargnięciu na d2 porównaj a4 z c5.|Die Partie endete remis. Der Kommentar kritisiert den Königszug, die Engine bevorzugt aber weiterhin die Seite mit den Mehrbauern. Vergleiche nach dem Turmeinbruch auf d2 die Züge a4 und c5.|実戦は引き分け。原注はキングで取る手を疑問視しましたが、エンジンは依然ポーンの多い側を有利と見ます。ルークがd2に侵入したらa4とc5を比較しましょう。'
],
ePass_14:[
'推进到 f4 虽接近升变，却占了己王的前进格。也可以先把王放在 f4，保留兵的腾挪余地。|推進到 f4 雖接近升變，卻佔了己王的前進格。也可以先把王放在 f4，保留兵的騰挪餘地。|The pawn gains a rank but takes f4 away from its own king. Consider putting the king on f4 first and keeping the pawn move in reserve.|Pěšec postoupil, ale vzal vlastnímu králi pole f4. Zvažte nejprve krále na f4 a tah pěšcem nechte v záloze.|Sotilas etenee, mutta vie omalta kuninkaalta ruudun f4. Harkitse ensin kuningasta ruutuun f4 ja säästä sotilassiirto.|Пешка продвинулась, но отняла у своего короля поле f4. Сравните с выходом короля на f4, оставляя ход пешкой в запасе.|Pion idzie naprzód, ale zabiera własnemu królowi pole f4. Rozważ najpierw wejście królem na f4, zachowując ruch pionkiem w zapasie.|Der Bauer rückt vor, nimmt aber dem eigenen König f4. Vergleiche den Königszug nach f4 mit dem Bauernzug in Reserve.|ポーンを進めると味方のキングがf4に入れません。先にキングをf4に進め、ポーンの手を残す案と比べましょう。',
'王到 e5 后立即威胁吃 f4。守王退到 g6 就失去了这只兵，计算时要把这次回吃算进去。|王到 e5 後立即威脅吃 f4。守王退到 g6 就失去了這隻兵，計算時要把這次回吃算進去。|The king on e5 attacks f4 at once. A retreat to g6 gives up the pawn. Include that capture in your calculation.|Král na e5 napadá f4. Ústup na g6 ztrácí pěšce. Započítejte i jeho dobrání.|Kuningas uhkaa ruudusta e5 sotilasta f4. Perääntyminen ruutuun g6 menettää sotilaan. Laske myös lyönti.|Король с e5 напал на f4. После отхода на g6 пешка теряется. Досчитайте до её взятия.|Król z e5 atakuje f4. Odwrót na g6 traci pionka. Uwzględnij to bicie.|Der König greift von e5 den Bauern f4 an. Nach dem Rückzug nach g6 fällt er. Rechne bis zum Schlagen weiter.|e5のキングがすぐf4を狙います。g6に退くとポーンが落ちるので、取るところまで読みましょう。'
],
eDeep_7:[
'车到 d8，故意让对手用马攻击它。先找己方马能带将跳到哪里，再考虑救车。|車到 d8，故意讓對手用馬攻擊它。先找己方馬能帶將跳到哪裡，再考慮救車。|The rook on d8 invites a knight attack. Before saving it, find a knight check of your own.|Věž na d8 láká jezdce k útoku. Než věž zachráníte, hledejte šach vlastním jezdcem.|Torni ruudussa d8 houkuttelee ratsun hyökkäämään. Etsi oma ratsushakki ennen tornin pelastamista.|Ладья на d8 провоцирует нападение коня. Прежде чем увести её, поищите шах своим конём.|Wieża na d8 prowokuje atak skoczka. Zanim ją wycofasz, poszukaj szacha własnym skoczkiem.|Der Turm auf d8 lockt den Springer zum Angriff. Suche vor dem Rückzug ein eigenes Springerschach.|d8のルークは相手のナイトの攻撃を誘っています。ルークを逃がす前に味方のナイトでチェックを探しましょう。',
'马到 c6 后，另一方的马跳 e8 将军，顺手攻击 c7 的车。随后吃车又是闪将，对手用马吃回 d8 的车来挡将。|馬到 c6 後，另一方的馬跳 e8 將軍，順手攻擊 c7 的車。隨後吃車又是閃將，對手用馬吃回 d8 的車來擋將。|After the knight reaches c6, the other knight checks from e8 and attacks the rook on c7. Taking on c7 then uncovers another check along the back rank. The knight takes on d8 to stop it.|Po skoku na c6 přijde šach jezdcem z e8 s útokem na věž c7. Braní na c7 odkryje další šach a jezdec bere na d8.|Kun ratsu tulee ruutuun c6, toinen ratsu shakkaa ruudusta e8 ja uhkaa tornia c7. Lyönti ruutuun c7 paljastaa uuden shakin, johon ratsu vastaa lyömällä ruutuun d8.|После прыжка на c6 другой конь с e8 даёт шах и атакует ладью c7. Взятие на c7 открывает новый шах, и конь забирает ладью d8.|Po skoku na c6 drugi skoczek z e8 szachuje i atakuje wieżę c7. Bicie na c7 odsłania kolejnego szacha. Skoczek bije na d8.|Nach dem Sprung nach c6 gibt der andere Springer auf e8 Schach und greift den Turm c7 an. Das Schlagen auf c7 gibt Abzugsschach. Der Springer schlägt auf d8.|ナイトがc6に来ると、もう一方のナイトがe8からチェックしつつc7のルークを狙います。c7で取ると開きチェックになり、相手はd8でルークを取って応じます。'
],
ePass_9:[
'推到 h2 后只差一步升变。另一边的 a7 兵也只差一步，先沿 f3 象通往 a8 的斜线看一遍。|推到 h2 後只差一步升變。另一邊的 a7 兵也只差一步。先沿 f3 象通往 a8 的斜線看一遍。|The pawn on h2 is one step away, just like its rival on a7. Trace the diagonal from the bishop on f3 to a8 before counting promotions.|Oba pěšci na h2 a a7 jsou krok od proměny. Nejdřív sledujte diagonálu střelce z f3 na a8.|Sotilaat h2 ja a7 ovat askeleen päässä korotuksesta. Tarkista ensin lähetin viisto f3–a8.|Пешкам h2 и a7 остался один ход. Прежде чем считать темпы, проследите диагональ слона f3–a8.|Pionkom h2 i a7 brakuje jednego kroku. Sprawdź najpierw przekątną gońca f3–a8.|Die Bauern h2 und a7 stehen kurz vor der Umwandlung. Beachte zuerst die Diagonale des Läufers von f3 nach a8.|h2とa7のポーンはどちらもあと一歩。まずf3のビショップからa8までの斜線を確認しましょう。',
'车在 d5 截断斜线。象吃车后，c4 兵吃回，a8 终于安全。双方升后，随后从 g8 不断将军争和。|車在 d5 截斷斜線。象吃車後，c4 兵吃回，a8 終於安全。雙方升后，隨後從 g8 不斷將軍爭和。|The rook cuts the diagonal on d5. When the bishop takes, the c4 pawn recaptures and a8 is safe. Both sides queen. Checks starting on g8 give the defender a way to draw.|Věž přeruší diagonálu na d5. Po braní střelcem dobere pěšec c4 a pole a8 je bezpečné. Oba získají dámu. Šachy z g8 zachrání remízu.|Torni katkaisee viiston ruudussa d5. Lähetin lyötyä sotilas c4 lyö takaisin ja a8 on vapaa. Molemmat saavat daamin. Ruudusta g8 alkavat shakit pelastavat tasapelin.|Ладья перекрывает диагональ на d5. После взятия слоном пешка c4 бьёт в ответ, и a8 в безопасности. Обе стороны ставят ферзей. Шахи с g8 дают ничью.|Wieża przecina przekątną na d5. Po biciu gońcem pion c4 odbija i pole a8 jest bezpieczne. Obie strony dorabiają hetmany. Szachy od g8 ratują remis.|Der Turm unterbricht auf d5 die Diagonale. Nach dem Läuferschlag nimmt der Bauer c4 zurück und a8 ist sicher. Beide Seiten holen eine Dame. Schachs ab g8 retten das Remis.|d5のルークが斜線を遮ります。ビショップで取ればc4のポーンで取り返してa8が安全に。双方がクイーンを作り、g8からの連続チェックで引き分けを狙えます。'
],
eSwap_22:[
'吃到 g5 后，新通兵比 e2 的马更紧迫。算一算对方用车吃马后，兵能否在车赶回前走到 g7。|吃到 g5 後，新通兵比 e2 的馬更緊迫。算一算對方用車吃馬後，兵能否在車趕回前走到 g7。|The new passer on g5 matters more than the knight on e2. If the rook takes the knight, can the pawn reach g7 before the rook gets back?|Nový volný pěšec g5 je důležitější než jezdec e2. Když věž jezdce vezme, stihne se vrátit před postupem na g7?|Vapaasotilas g5 on ratsua e2 tärkeämpi. Jos torni lyö ratsun, ehtiikö sotilas ruutuun g7 ennen tornin paluuta?|Проходная g5 важнее коня e2. Если ладья заберёт коня, успеет ли пешка на g7 до её возвращения?|Wolny pion g5 jest ważniejszy od skoczka e2. Jeśli wieża zbije skoczka, czy pion zdąży na g7 przed jej powrotem?|Der Freibauer g5 zählt mehr als der Springer e2. Erreicht er g7, bevor der Turm nach dem Springerschlag zurückkehrt?|g5のパスポーンはe2のナイトより重要です。ルークがナイトを取って戻る前にg7へ進めますか？',
'车吃马后，兵先到 g6。即使被从 b2 将军，也要留住 h7 的车。等象在 g7 吃兵，车正好吃回这只象。|車吃馬後，兵先到 g6。即使被從 b2 將軍，也要留住 h7 的車。等象在 g7 吃兵，車正好吃回這隻象。|After the rook takes the knight, push to g6. Even through a check from b2, keep the rook on h7 ready. When the bishop takes the pawn on g7, the rook wins it back.|Po ztrátě jezdce posuňte pěšce na g6. I po šachu z b2 nechte věž na h7. Na g7 pak sebere střelce, který zastavil pěšce.|Ratsun menetyksen jälkeen työnnä g6. Säilytä torni ruudussa h7 shakista b2 huolimatta. Se lyö sotilaan pysäyttäneen lähetin ruudusta g7.|После потери коня продвиньте пешку на g6. Даже после шаха с b2 оставьте ладью на h7. Она заберёт слона, остановившего пешку на g7.|Po stracie skoczka pchnij g6. Mimo szacha z b2 zostaw wieżę na h7. Odbije gońca, który zatrzyma pionka na g7.|Nach dem Springerverlust folgt g6. Lass den Turm trotz des Schachs von b2 auf h7. Er schlägt den Läufer, der den Bauern auf g7 stoppt.|ナイトを取られたらg6へ。b2からチェックされてもh7のルークは残します。g7でポーンを止めたビショップを取り返せます。'
],
eLever_8:[
'推 b4 的目的是调走 a5 兵。先算吃回后哪一路不再有敌兵拦截。|推 b4 的目的是調走 a5 兵。先算吃回後哪一路不再有敵兵攔截。|The push to b4 tempts the a5 pawn away. Which file will be clear after the recapture?|Tah na b4 láká pěšce a5 stranou. Který sloupec se po dobrání uvolní?|Siirto b4 houkuttelee sotilaan a5 sivuun. Mikä linja vapautuu takaisinlyönnin jälkeen?|Ход на b4 отвлекает пешку a5. Какая вертикаль освободится после ответного взятия?|Ruch b4 odciąga pionka a5. Która linia się otworzy po odbiciu?|Der Vorstoß nach b4 lenkt den Bauern a5 ab. Welche Linie wird nach dem Rückschlag frei?|b4への突き出しはa5のポーンを誘い出します。取り返すとどの筋が空きますか？',
'王在 b4 吃回后，a4 成为远方通兵。它不必马上升变，逼守王去边线就能让己王侵入。|王在 b4 吃回後，a4 成為遠方通兵。它不必馬上升變，逼守王去邊線就能讓己王侵入。|The king recaptures on b4, leaving an outside passer on a4. It need not queen. Drawing the defending king to the edge lets your king invade.|Král dobere na b4. Vzdálený volný pěšec a4 nemusí dojít do dámy. Stačí odlákat krále ke kraji a vniknout vlastním králem.|Kuningas lyö takaisin ruutuun b4. Vapaasotilaan a4 ei tarvitse korottua. Se vie vastustajan kuninkaan reunalle ja oma kuningas pääsee läpi.|Король бьёт на b4. Отдалённой проходной a4 необязательно стать ферзём. Уведите чужого короля на край и прорвитесь своим.|Król odbija na b4. Odległy wolny pion a4 nie musi się przemienić. Odciąga króla na skraj i otwiera drogę własnemu królowi.|Der König nimmt auf b4 zurück. Der entfernte Freibauer a4 muss nicht umwandeln. Er lockt den König an den Rand und ermöglicht dem eigenen König den Einbruch.|b4でキングが取り返すとa4に遠いパスポーンが残ります。昇格せずとも相手のキングを端に引きつければ、味方のキングが侵入できます。'
],
eCheck_13:[
'对方车盯上了 g4 兵。守兵会失去主动，先从 a7 将军，迫使对方用一步处理王的安全。|對方車盯上了 g4 兵。守兵會失去主動，先從 a7 將軍，迫使對方用一步處理王的安全。|The opposing rook is eyeing g4. Rather than spend a tempo defending the pawn, check from a7 and make the king move.|Soupeřova věž míří na g4. Místo obrany pěšce dejte šach z a7 a donuťte krále uhnout.|Vastustajan torni uhkaa sotilasta g4. Säästä puolustukseen kuluva tempo ja pakota kuningas liikkeelle shakilla ruudusta a7.|Ладья соперника нацелилась на g4. Вместо защиты пешки дайте шах с a7 и заставьте короля отступить.|Wieża przeciwnika atakuje g4. Zamiast bronić pionka, daj szacha z a7 i zmuś króla do ruchu.|Der gegnerische Turm zielt auf g4. Gib von a7 Schach und erzwinge einen Königszug, statt den Bauern zu decken.|相手のルークがg4を狙っています。兵を守る手を省き、a7からチェックしてキングを動かしましょう。',
'王退到 d8 就从 a8 将军，王回到 c7 又从 a7 将军。两格之间来回切换，对方始终腾不出手吃兵。|王退到 d8 就從 a8 將軍，王回到 c7 又從 a7 將軍。兩格之間來回切換，對方始終騰不出手吃兵。|Meet the retreat to d8 with a check from a8. When the king comes to c7, check again from a7. Alternating these two squares keeps the enemy rook from taking the pawn.|Po ústupu na d8 šachujte z a8. Na c7 přijde opět šach z a7. Střídání šachů nedá věži čas vzít pěšce.|Vastaa siirtoon d8 shakilla ruudusta a8. Kun kuningas palaa ruutuun c7, shakkaa taas ruudusta a7. Torni ei ehdi lyödä sotilasta.|На отход на d8 следует шах с a8. Король идёт на c7, и вновь шах с a7. Чередуя шахи, вы не даёте ладье времени забрать пешку.|Po odwrocie na d8 szachuj z a8. Na c7 znów daj szacha z a7. Wieża nie zdąży zbić pionka.|Auf den Rückzug nach d8 folgt das Schach von a8. Geht der König nach c7, gib wieder Schach von a7. So fehlt dem Turm die Zeit zum Schlagen.|d8にはa8からチェック。c7に来たら再びa7からチェックします。２つのマスを使い分けると相手のルークは兵を取る暇がありません。'
],
eDeep_6:[
'车到 g3 后，g4 兵成了目标。吃兵需要再花一步，先检查对方的车能否抓住这个空当连续将军。|車到 g3 後，g4 兵成了目標。吃兵需要再花一步，先檢查對方的車能否抓住這個空檔連續將軍。|The rook on g3 targets g4. Taking the pawn costs another move. Can the other rook use that tempo to start a series of checks?|Věž na g3 útočí na g4. Braní stojí další tah. Může soupeřova věž mezitím zahájit sérii šachů?|Torni g3 uhkaa sotilasta g4. Lyönti vaatii vielä siirron. Ehtiikö vastustajan torni aloittaa shakkisarjan?|Ладья с g3 нацелилась на g4. На взятие нужен ещё ход. Не успеет ли другая ладья начать серию шахов?|Wieża z g3 atakuje g4. Bicie wymaga jeszcze jednego tempa. Czy druga wieża zdąży rozpocząć serię szachów?|Der Turm auf g3 greift g4 an. Das Schlagen kostet einen weiteren Zug. Kann der andere Turm eine Schachserie beginnen?|g3のルークがg4を狙います。取るにはもう一手必要です。相手のルークはその間に連続チェックを始められますか？',
'从 a7 来的将军打断了计划。比较王退到 d8 和 e8，两种情况下都先算对方从 a8 再将军。|從 a7 來的將軍打斷了計畫。比較王退到 d8 和 e8，兩種情況下都先算對方從 a8 再將軍。|The check from a7 interrupts the plan. Compare the retreats to d8 and e8. In both cases, calculate another check from a8 first.|Šach z a7 naruší plán. Porovnejte ústupy na d8 a e8. V obou případech počítejte další šach z a8.|Shakki ruudusta a7 keskeyttää suunnitelman. Vertaa perääntymistä ruutuihin d8 ja e8. Laske molemmissa ensin shakki ruudusta a8.|Шах с a7 мешает плану. Сравните отходы на d8 и e8. В обоих случаях рассчитайте следующий шах с a8.|Szach z a7 krzyżuje plan. Porównaj odejścia na d8 i e8. W obu przypadkach policz szacha z a8.|Das Schach von a7 durchkreuzt den Plan. Vergleiche die Rückzüge nach d8 und e8. Berechne jeweils das nächste Schach von a8.|a7からのチェックで計画が止まります。d8とe8への退却を比べ、どちらもa8からの次のチェックを読みましょう。'
],
eLever_28:[
'推 e5 向 d6 兵发难。如果对方放任交换，e7 的兵一旦离开，a7 的车就能横扫到 f7。|推 e5 向 d6 兵發難。如果對方放任交換，e7 的兵一旦離開，a7 的車就能橫掃到 f7。|The advance to e5 challenges d6. If the exchange on d6 pulls the e7 pawn away, the rook on a7 has a clear path to f7.|Postup na e5 napadá d6. Odláká-li výměna na d6 pěšce e7, věž z a7 má volnou cestu na f7.|Siirto e5 uhkaa sotilasta d6. Jos vaihto ruudussa d6 houkuttelee sotilaan e7 pois, tornille a7 avautuu reitti ruutuun f7.|Ход e5 создаёт угрозу пешке d6. Если размен на d6 уведёт пешку e7, ладье a7 откроется путь на f7.|Ruch e5 atakuje d6. Jeżeli wymiana na d6 odciągnie pionka e7, wieża a7 uzyska dostęp do f7.|Der Vorstoß e5 greift d6 an. Lenkt ein Tausch auf d6 den Bauern e7 ab, hat der Turm auf a7 freie Bahn nach f7.|e5でd6を攻撃。d6での交換によってe7の兵が移動すると、a7のルークからf7への道が開きます。',
'对方先吃 e5，f4 兵吃回。现在 d5 和 e5 可以并肩推进，但对方也有 c5 通兵。算到它冲上 c3 再评估。|對方先吃 e5，f4 兵吃回。現在 d5 和 e5 可以並肩推進，但對方也有 c5 通兵。算到它衝上 c3 再評估。|After the capture on e5 the f4 pawn recaptures. The pawns on d5 and e5 stand together, but c5 is now a dangerous passer. Calculate its run to c3 before judging the position.|Po braní na e5 dobere pěšec f4. Pěšci d5 a e5 stojí vedle sebe, ale c5 je nebezpečný volný pěšec. Počítejte až k c3.|Sotilas f4 lyö takaisin ruutuun e5. Sotilaat d5 ja e5 ovat rinnakkain, mutta c5 on vaarallinen vapaasotilas. Laske eteneminen ruutuun c3 asti.|После взятия на e5 пешка f4 бьёт в ответ. Пешки d5 и e5 стоят рядом, но появилась опасная проходная c5. Досчитайте до её продвижения на c3.|Po biciu na e5 pion f4 odbija. Piony d5 i e5 stoją obok siebie, ale c5 to groźny wolny pion. Policz jego marsz do c3.|Nach dem Schlag auf e5 nimmt der Bauer f4 zurück. Die Bauern d5 und e5 stehen nebeneinander, aber c5 ist ein gefährlicher Freibauer. Rechne seinen Marsch bis c3 durch.|e5で取られたらf4の兵で取り返します。d5とe5が並びますが、相手にもc5のパスポーンがあります。c3まで進むところまで読みましょう。'
],
eEscort_7:[
'王离开 g1，给车让出底线。设想 e6 的车先退到 e1，再沿底线转到 h1，将军就能赶走对方的王。|王離開 g1，給車讓出底線。設想 e6 的車先退到 e1，再沿底線轉到 h1，將軍就能趕走對方的王。|The king vacates g1 to clear the back rank. Picture the rook on e6 dropping to e1 and swinging to h1 with check.|Král uvolnil g1. Představte si návrat věže z e6 na e1 a přechod na h1 se šachem.|Kuningas vapauttaa ruudun g1. Kuvittele tornin reitti e6–e1–h1 ja shakki.|Король освобождает g1. Представьте маршрут ладьи e6–e1–h1 с шахом.|Król zwalnia g1. Wyobraź sobie przerzut wieży e6–e1–h1 z szachem.|Der König räumt g1. Stell dir vor, wie der Turm von e6 nach e1 zurückkehrt und auf h1 Schach gibt.|キングがg1を空けました。e6のルークがe1へ戻り、h1からチェックする道筋を描きましょう。',
'王到 h6 后，车仍能按计划从 h1 将军。若先走车而王还在 g1，这条横线就走不通。|王到 h6 後，車仍能按計畫從 h1 將軍。若先走車而王還在 g1，這條橫線就走不通。|Even after the king moves to h6, the check from h1 works. Try the same manoeuvre with the friendly king still on g1 and the rook cannot get through.|I po ústupu na h6 funguje šach z h1. S vlastním králem na g1 by věž neprošla.|Shakki ruudusta h1 toimii myös kuninkaan siirryttyä ruutuun h6. Oma kuningas ruudussa g1 olisi tiellä.|И после ухода на h6 возможен шах с h1. Останься свой король на g1, он преградил бы ладье путь.|Nawet po ruchu króla na h6 działa szach z h1. Własny król na g1 zablokowałby drogę wieży.|Auch nach dem Königszug nach h6 funktioniert das Schach von h1. Auf g1 hätte der eigene König den Weg versperrt.|相手のキングがh6に移動してもh1からチェックできます。味方のキングがg1に残っていたらルークは通れません。'
],
eMinor_15:[
'象到 e5 后，既控制 d4 又盯住 h2。准备把车调走之前，先看对方的马能否将军换掉这只象。|象到 e5 後，既控制 d4 又盯住 h2。準備把車調走之前，先看對方的馬能否將軍換掉這隻象。|From e5 the bishop controls d4 and eyes h2. Before redeploying the rook, check whether a knight check can force an exchange of minor pieces.|Střelec na e5 kryje d4 a míří na h2. Před přesunem věže prověřte šach jezdcem s výměnou lehkých figur.|Lähetti e5 hallitsee ruutua d4 ja tähtää ruutuun h2. Voiko ratsushakki pakottaa kevyiden upseerien vaihtoon ennen tornin siirtoa?|Слон с e5 контролирует d4 и смотрит на h2. Прежде чем перебросить ладью, проверьте шах конём с разменом лёгких фигур.|Goniec z e5 kontroluje d4 i celuje w h2. Zanim przestawisz wieżę, sprawdź szacha skoczkiem z wymianą lekkich figur.|Der Läufer auf e5 kontrolliert d4 und zielt auf h2. Prüfe vor dem Turmschwenk, ob ein Springerschach den Leichtfigurentausch erzwingt.|e5のビショップはd4を押さえh2を狙います。ルークを動かす前に、ナイトのチェックで軽駒交換を迫られないか読みましょう。',
'马在 d4 将军。象吃马、王吃回之后，车可以从 d7 转到 g7，沿空线进入对方阵地。|馬在 d4 將軍。象吃馬、王吃回之後，車可以從 d7 轉到 g7，沿空線進入對方陣地。|The knight checks on d4. After the bishop takes and the king recaptures, the rook can switch from d7 to g7 and use the open file.|Jezdec šachuje na d4. Po výměně střelce za jezdce a dobrání králem může věž přejít z d7 na g7 a využít volný sloupec.|Ratsu shakkaa ruudusta d4. Lähetin lyötyä ja kuninkaan lyötyä takaisin torni voi siirtyä ruudusta d7 ruutuun g7 avoimelle linjalle.|Конь даёт шах на d4. После взятия слоном и ответного взятия королём ладья с d7 переходит на g7 на открытую линию.|Skoczek szachuje na d4. Po biciu gońcem i odbiciu królem wieża może przejść z d7 na g7 na otwartą linię.|Der Springer gibt auf d4 Schach. Nach dem Tausch auf d4 nimmt der König zurück. Nun kann der Turm von d7 nach g7 auf die offene Linie wechseln.|ナイトがd4からチェック。ビショップで取りキングで取り返されると、ルークをd7からg7へ移して開いた筋を使えます。'
],
eDeep_9:[
'车离开 a7，给 a5 兵腾出通道，同时从 c7 盯住 c4 的象。对手若去吃兵，先算谁升变更快。|車離開 a7，給 a5 兵騰出通道，同時從 c7 盯住 c4 的象。對手若去吃兵，先算誰升變更快。|The rook clears a7 for the pawn on a5 and attacks the bishop on c4 from c7. If the bishop goes pawn hunting, count the race to promotion.|Věž uvolní a7 pro pěšce a5 a z c7 napadne střelce c4. Pokud střelec vyrazí za pěšcem, spočítejte závod v proměně.|Torni vapauttaa ruudun a7 sotilaalle a5 ja uhkaa ruudusta c7 lähettiä c4. Laske korotuskilpa, jos lähetti lähtee jahtaamaan sotilaita.|Ладья освобождает a7 для пешки a5 и с c7 атакует слона c4. Если слон отправится за пешкой, подсчитайте темпы гонки.|Wieża zwalnia a7 dla pionka a5 i z c7 atakuje gońca c4. Jeśli goniec ruszy po pionka, policz wyścig do przemiany.|Der Turm räumt a7 für den Bauern a5 und greift von c7 den Läufer c4 an. Zähle die Tempi im Bauernrennen, falls der Läufer auf Bauernjagd geht.|ルークがa5の兵のためにa7を空け、c7からc4のビショップを狙います。ビショップが兵を取りに行った場合の昇格競争を読みましょう。',
'象吃 a2 后，a5 兵一路冲到 a8，升后还带将。守车吃后，g2 的象沿长斜线吃回车。|象吃 a2 後，a5 兵一路衝到 a8，升后還帶將。守車吃后，g2 的象沿長斜線吃回車。|After the bishop takes on a2, the pawn races from a5 to a8 and queens with check. When the rook takes the new queen, the bishop on g2 recaptures along the long diagonal.|Po braní na a2 pěšec doběhne z a5 na a8 do dámy se šachem. Věž vezme dámu a střelec z g2 dobere věž.|Lähetin lyötyä ruutuun a2 sotilas etenee ruudusta a5 ruutuun a8 ja korottuu shakilla. Torni lyö daamin, mutta lähetti g2 lyö tornin.|После взятия на a2 пешка с a5 проходит на a8 с шахом. Ладья берёт нового ферзя, а слон с g2 забирает ладью по большой диагонали.|Po biciu na a2 pionek rusza z a5 na a8 i dorabia hetmana z szachem. Wieża bije hetmana, a goniec z g2 odbija po długiej przekątnej.|Nach dem Schlag auf a2 läuft der Bauer von a5 nach a8 und wandelt mit Schach um. Schlägt der Turm die Dame, nimmt der Läufer von g2 auf der langen Diagonale zurück.|a2で取られるとa5の兵がa8まで走り、チェックで昇格します。ルークが新しいクイーンを取ってもg2のビショップが長い斜線で取り返します。'
],
eEscort_16:[
'王到 f4 后既护住 g4 兵，又逼近 g3 的马。先算马从哪些格子能将军脱身。|王到 f4 後既護住 g4 兵，又逼近 g3 的馬。先算馬從哪些格子能將軍脫身。|The king on f4 protects g4 and attacks the knight on g3. Which knight moves escape with check?|Král na f4 kryje g4 a napadá jezdce g3. Kam může jezdec ustoupit se šachem?|Kuningas f4 suojaa sotilasta g4 ja uhkaa ratsua g3. Minne ratsu voi väistää shakilla?|Король с f4 защищает g4 и нападает на коня g3. Куда конь может уйти с шахом?|Król z f4 broni g4 i atakuje skoczka g3. Dokąd skoczek może odejść z szachem?|Der König auf f4 deckt g4 und greift den Springer g3 an. Wohin kann der Springer mit Schach ausweichen?|f4のキングがg4を守り、g3のナイトを攻撃します。ナイトはどこへチェックしながら逃げられますか？',
'马从 h5 将军后，王到 g5 再攻马。马回 g3，看似回到了原处，王却已经换位，车此时能调到 e1。|馬從 h5 將軍後，王到 g5 再攻馬。馬回 g3，看似回到了原處，王卻已經換位，車此時能調到 e1。|After the check from h5 the king attacks the knight again from g5. The knight returns to g3, but the king has changed squares and the rook can now go to e1.|Po šachu z h5 napadne král jezdce z g5. Jezdec se vrátí na g3, ale král je jinde a věž může na e1.|Shakin h5 jälkeen kuningas hyökkää ratsuun ruudusta g5. Ratsu palaa ruutuun g3, mutta kuningas on siirtynyt ja torni pääsee ruutuun e1.|После шаха с h5 король снова атакует коня с g5. Конь возвращается на g3, но король уже сменил позицию и ладья идёт на e1.|Po szachu z h5 król ponownie atakuje skoczka z g5. Skoczek wraca na g3, ale król zmienił pozycję i wieża może wejść na e1.|Nach dem Schach von h5 greift der König den Springer von g5 erneut an. Der Springer kehrt nach g3 zurück, doch der König steht anders und der Turm kann nach e1.|h5のチェックにキングがg5へ移り、再びナイトを攻撃。ナイトはg3に戻りますがキングの位置は変わり、ルークはe1へ回れます。'
],
eSwap_11:[
'在 g4 交换会让双方都有通兵。别只数兵，先看 d5 的马吃掉 b6 后能给哪只兵让路。|在 g4 交換會讓雙方都有通兵。別只數兵，先看 d5 的馬吃掉 b6 後能給哪隻兵讓路。|The exchange on g4 leaves both sides with a passer. Look beyond the pawn count. Which pawn can advance when the knight on d5 takes on b6?|Po výměně na g4 budou mít obě strany volného pěšce. Kterému pěšci uvolní cestu jezdec z d5 braním na b6?|Vaihdon g4 jälkeen molemmille jää vapaasotilas. Minkä sotilaan tien ratsu d5 avaa lyömällä ruutuun b6?|После размена на g4 у обеих сторон будут проходные. Какой пешке откроет дорогу конь d5, взяв на b6?|Po wymianie na g4 obie strony mają wolnego pionka. Któremu pionkowi otworzy drogę skoczek z d5, bijąc na b6?|Der Tausch auf g4 bringt beiden Seiten einen Freibauern. Welchem Bauern macht der Springer d5 mit dem Schlag auf b6 Platz?|g4の交換で双方にパスポーンができます。d5のナイトがb6で取ると、どの兵の道が開きますか？',
'象在 g4 吃回后，马跳到 b6，既控制 d7，又腾出 d5。车侵入 f2 时，比较双方的反击速度。|象在 g4 吃回後，馬跳到 b6，既控制 d7，又騰出 d5。車侵入 f2 時，比較雙方的反擊速度。|After the bishop recaptures on g4 the knight jumps to b6, clearing d5 and controlling d7. Compare this advance with the invasion of the rook on f2.|Když střelec dobere na g4, jezdec skočí na b6, uvolní d5 a ovládne d7. Porovnejte postup pěšce s vniknutím věže na f2.|Lähetin lyötyä takaisin ruutuun g4 ratsu hyppää ruutuun b6 vapauttaen d5:n ja halliten d7:ää. Vertaa etenemistä tornin hyökkäykseen ruutuun f2.|После взятия слоном на g4 конь идёт на b6, освобождая d5 и контролируя d7. Сравните продвижение пешки со вторжением ладьи на f2.|Po odbiciu gońcem na g4 skoczek idzie na b6, zwalnia d5 i kontroluje d7. Porównaj marsz pionka z wtargnięciem wieży na f2.|Nach dem Rückschlag des Läufers auf g4 räumt der Springer mit dem Sprung nach b6 das Feld d5 und kontrolliert d7. Vergleiche den Vormarsch mit dem Turmeinbruch auf f2.|ビショップがg4で取り返すと、ナイトがb6に跳び、d5を空けつつd7を押さえます。相手のルークがf2へ侵入する速さと比較しましょう。'
],
eNear_18:[
'王从 e2 到 d3，仍在 d2 兵旁，却也让出了 e2。先检查守住 d1 的象有没有其他安全格。|王從 e2 到 d3，仍在 d2 兵旁，卻也讓出了 e2。先檢查守住 d1 的象有沒有其他安全格。|The king steps from e2 to d3 beside the pawn on d2. Can the bishop blockading d1 find another safe square?|Král přechází z e2 na d3 vedle pěšce d2. Má střelec blokující d1 bezpečný ústup?|Kuningas siirtyy ruudusta e2 ruutuun d3 sotilaan d2 viereen. Onko ruutua d1 tukkivalla lähetillä turvallista siirtoa?|Король идёт с e2 на d3 к пешке d2. Есть ли безопасный отход у слона, блокирующего поле d1?|Król przechodzi z e2 na d3 obok pionka d2. Czy goniec blokujący d1 ma bezpieczny odwrót?|Der König geht von e2 nach d3 neben den Bauern d2. Hat der blockierende Läufer auf d1 einen sicheren Rückzug?|キングがe2からd3へ進み、d2の兵に並びます。d1を塞ぐビショップに安全な移動先はありますか？',
'王绕到 b1，下一步就能从 c1 攻击 d1 的象。这个迂回让守方王不得不考虑退回 e2 保护象。|王繞到 b1，下一步就能從 c1 攻擊 d1 的象。這個迂迴讓守方王不得不考慮退回 e2 保護象。|The king detours to b1, threatening to attack the bishop on d1 from c1. The defending king now has to consider returning to e2 to protect it.|Král obchází přes b1 a z c1 napadne střelce d1. Bránící král musí zvážit návrat na e2 k jeho krytí.|Kuningas kiertää ruudun b1 kautta uhaten lähettiä d1 ruudusta c1. Puolustavan kuninkaan on harkittava paluuta ruutuun e2.|Король обходит через b1, чтобы с c1 напасть на слона d1. Защитнику приходится думать о возвращении короля на e2 для защиты слона.|Król obchodzi przez b1 i grozi atakiem z c1 na gońca d1. Drugi król musi rozważyć powrót na e2, by bronić gońca.|Der König nimmt den Umweg über b1, um von c1 den Läufer d1 anzugreifen. Der verteidigende König muss die Rückkehr nach e2 erwägen.|キングがb1を経由し、c1からd1のビショップを狙います。守る側はキングをe2に戻してビショップを守る必要があるか考えましょう。'
],
eLever_27:[
'车在 a8 挡着自己的通兵。推到 f5，借对方王旁的空间制造第二个威胁，而不是立即移开车。|車在 a8 擋著自己的通兵。推到 f5，利用對方王旁的空間製造第二個威脅。|The rook on a8 blocks its own passer. The advance to f5 creates a second threat near the enemy king before the rook moves away.|Věž a8 překáží vlastnímu pěšci. Postup na f5 vytvoří druhou hrozbu u soupeřova krále ještě před odchodem věže.|Torni a8 tukkii oman vapaasotilaan tien. Siirto f5 luo toisen uhkauksen vastustajan kuninkaan lähelle ennen tornin siirtoa.|Ладья a8 мешает своей проходной. Ход f5 создаёт вторую угрозу вблизи короля соперника ещё до отхода ладьи.|Wieża a8 blokuje własnego wolnego pionka. Ruch f5 stwarza drugą groźbę przy królu przeciwnika, zanim wieża odejdzie.|Der Turm auf a8 blockiert den eigenen Freibauern. Der Vorstoß f5 schafft eine zweite Drohung am gegnerischen König, bevor der Turm weicht.|a8のルークが自分のパスポーンを塞いでいます。ルークを動かす前にf5で相手のキングの近くに別の脅威を作ります。',
'王到 h7 后，兵再到 f6。车从 a8 转到 f8，虽然 a7 兵会丢，另一侧却能吃掉 h2 兵并保留深入的 f6 兵。|王到 h7 後，兵再到 f6。車從 a8 轉到 f8，雖然 a7 兵會丟，另一側卻能吃掉 h2 兵並保留深入的 f6 兵。|After the king goes to h7 the pawn reaches f6. The rook swings from a8 to f8. The a7 pawn falls, but the king takes on h2 and the advanced pawn on f6 survives.|Po přesunu krále na h7 dojde pěšec na f6. Věž přejde z a8 na f8. Pěšec a7 padne, ale král vezme na h2 a pěšec f6 zůstane.|Kun kuningas siirtyy ruutuun h7, sotilas pääsee ruutuun f6. Torni vaihtaa ruudusta a8 ruutuun f8. Sotilas a7 menetetään, mutta kuningas lyö ruutuun h2 ja sotilas f6 jää.|После ухода короля на h7 пешка идёт на f6. Ладья переходит с a8 на f8. Пешка a7 погибает, зато король забирает на h2 и сохраняется пешка f6.|Po odejściu króla na h7 pion dociera do f6. Wieża przechodzi z a8 na f8. Pion a7 ginie, ale król bije na h2 i zostaje wysunięty pion f6.|Nach dem Königszug nach h7 folgt f6. Der Turm wechselt von a8 nach f8. Der Bauer a7 fällt, aber der König schlägt auf h2 und der Bauer f6 bleibt erhalten.|キングがh7に移ると兵をf6へ。ルークをa8からf8へ回します。a7の兵は失いますが、キングでh2を取って前進したf6の兵を残せます。'
],
 };
 function insight(q,index){
   const note=gameNotes[q.strategy+'_'+q.idx]?.[index];
   if(!note)return '';
   const s=note.split('|')[language];
   return q.mirror?reflect(s,q.mirror):s
 }
 function explain(q){
   const note=insight(q,0);if(note)return note;
   const g=details(q),overview=!q.mirror&&typeof studyLexicon!=='undefined'&&studyLexicon.insight(q.strategy+'_'+q.idx);
   if(overview)return overview;
   if(g.comment?.[language]&&!q.mirror)return text(g.comment);
   return format(q,'why')+(q.idx===0||language>=3?' '+format(q,'model'):'')
 }
 function title(id){
   const q=sets[id][0];
   return exam.has(id)?text(testTitle):text(positionBook.topics[q.strategy].title)+' · '+text(parts[q.part])
 }
 function caption(q){
   const g=details(q);
   return (q.mirror?text(['改编自','改編自','Adapted from'])+' ':'')+g.game
 }
// Evaluate the stated goal on the actual board. Mirroring and swapping
// colours happen before this function, so ranks are relative to the mover.
 function meetsGoal(q,u){
   const g=details(q),b=new Chess(g.fen),us=b.turn(),them=us==='w'?'b':'w';
   const {x,y}=g,from=u.slice(0,2),to=u.slice(2,4);
   const file=s=>s.charCodeAt(0),gap=(a,b)=>Math.abs(file(a)-file(b));
   const rank=s=>us==='w'?+s[1]:9-s[1],distance=(a,b)=>Math.max(gap(a,b),Math.abs(rank(a)-rank(b)));
   const centre=s=>Math.max(0,Math.abs(file(s)-100.5)-.5,Math.abs(rank(s)-4.5)-.5);
   const hit=(a,z,side=us)=>b.attackers(z,side).includes(a);
   const mob=s=>Array.from({length:64},(_,i)=>'abcdefgh'[i%8]+(1+(i>>3))).filter(t=>hit(s,t)&&b.get(t)?.color!==us).length;
   const reach=['bishop','improve'].includes(q.strategy)?mob(from):0;
   const priorHit=x&&hit(from,x);
   const wasGuard=q.strategy==='guard'&&hit(to,x,them);
   const prior=q.strategy==='pCenter'&&['d4','e4','d5','e5'].some(s=>hit(from,s));
   const m=playUci(b,u),role=m.piece,quiet=!m.captured,rook=role==='r',pawn=role==='p',king=role==='k';
   const light=role==='b'||role==='n',own=s=>b.get(s)?.color===us;
   const pawns=c=>b.findPiece({color:c,type:'p'});
   const isolated=(s,c)=>pawns(c).every(z=>gap(z,s)!==1);
   const clear=s=>pawns(them).every(z=>gap(z,s)>1||rank(z)<=rank(s));
   const safe=s=>pawns(them).every(z=>gap(z,s)!==1||rank(z)<=rank(s));
   const emptyFile=s=>[...pawns(us),...pawns(them)].every(z=>gap(s,z));
   const supportedTarget=()=>!priorHit&&own(x)&&hit(to,x);
   const attack=()=>b.get(x)?.color===them&&hit(to,x);
   switch(q.strategy){
     case 'develop':return rank(from)===1&&light&&hit(to,x);
     case 'castle':return /^O-O/.test(m.san);
     case 'tempo':return quiet&&attack()&&b.get(x).type==='q';
     case 'duo':return pawn&&rank(to)===4&&'de'.includes(to[0])&&gap(x,to)===1&&rank(x)===4;
     case 'break':return pawn&&quiet&&attack();
     case 'space':return pawn&&quiet&&rank(to)>4&&attack()&&pawns(us).some(z=>hit(z,to));
     case 'hole':return role==='b'&&rank(to)>4&&safe(to);
     case 'guard':return light&&wasGuard&&['b','n'].includes(m.captured);
     case 'outpost':return role==='n'&&rank(to)>4&&safe(to)&&hit(x,to);
     case 'doublepawn':return pawn&&!quiet&&to!==x&&gap(to,x)===0&&pawns(us).every(z=>gap(z,from));
     case 'isolated':return pawn&&!quiet&&isolated(to,us);
     case 'target':return quiet&&attack()&&isolated(x,them);
     case 'chain':return pawn&&quiet&&hit(x,to)&&hit(to,y);
     case 'majority':{
       if(!pawn||'de'.includes(to[0]))return false;
       const count=c=>pawns(c).filter(s=>to[0]<'d'?s[0]<'d':s[0]>'e').length;
       return count(us)===3&&count(them)===2
     }
     case 'passer':return pawn&&quiet&&clear(to);
     case 'central':return role==='n'&&!centre(to)&&centre(from)>0;
     case 'route':return role==='n'&&hit(to,x);
     case 'block':return role==='n'&&!gap(x,to)&&rank(to)+1===rank(x);
     case 'fianchetto':return pawn&&from===x&&quiet&&b.findPiece({type:'b',color:us}).some(s=>hit(s,x));
     case 'bishop':return role==='b'&&quiet&&mob(to)>=reach+4;
     case 'pair':return m.captured==='b'&&b.findPiece({type:'b',color:us}).length===2;
     case 'open':case 'rOpen':return rook&&gap(to,from)>0&&emptyFile(to);
     case 'semi':case 'rSemi':return rook&&gap(to,from)>0&&!gap(x,to)&&pawns(us).every(z=>gap(z,to));
     case 'battery':return rook&&!gap(to,x)&&to!==x&&hit(x,to)&&hit(to,x)&&b.get(x)?.type==='r';
     case 'entry':return rook&&!gap(from,to)&&rank(to)>=6&&rank(to)>rank(from)&&emptyFile(to);
     case 'seventh':return rook&&rank(to)===7&&attack();
     case 'lift':{
       if(!rook||gap(from,to)||rank(from)!==1||rank(to)!==rank(x)||to===x)return false;
       // The reply can clear the rank. In Capablanca–Tarrasch the
       // bishop on c4 vacates the fourth rank only after Rd4.
       if(hit(to,x))return true;
       if(u!==g.line[0]||!g.line[1])return false;
       playUci(b,g.line[1]);return hit(to,x)
     }
     case 'prevent':return pawn&&!gap(from,to)&&'abhg'.includes(from[0])&&hit(to,x);
     case 'defend':return quiet&&supportedTarget();
     case 'luft':return pawn&&from===x&&quiet&&rank(to)===rank(from)+1&&!b.isAttacked(x,them);
     case 'pin':if(role!=='b'||!attack())return false;b.remove(x);return hit(to,y);
     case 'improve':return quiet&&reach<4&&mob(to)>=6;
     case 'switch':return (rook||role==='q')&&quiet&&gap(to,from)>=4&&attack();
     case 'queens':return role==='q'&&m.captured==='q';
     case 'trade':return role===m.captured;
     case 'king':return king&&quiet&&centre(to)<centre(from);
     case 'behind':return rook&&quiet&&!gap(to,x)&&rank(to)<rank(x)&&own(x)&&hit(to,x);
     case 'pCenter':return !prior&&hit(to,x);
     case 'pLink':return supportedTarget();
     case 'pGain':return attack();
     case 'pPush':return pawn&&attack();
     case 'pAnchor':return pawn&&supportedTarget();
     case 'pStorm':return pawn&&quiet&&gap(to,x)<=1&&rank(to)>=4;
     case 'rCenter':return rook&&gap(to,from)>0&&'de'.includes(to[0])&&rank(to)<=3;
     case 'rLink':case 'rCover':return rook&&supportedTarget();
     case 'rRaise':return rook&&rank(from)===1&&[3,4].includes(rank(to))&&!gap(from,to);
     case 'rSwing':return rook&&rank(to)>1&&gap(from,to)>=3;
     case 'rPawn':case 'rMinor':case 'eRaid':return rook&&attack();
     case 'rInvade':return rook&&rank(from)<6&&rank(to)>=6;
     case 'rSeventh':return rook&&rank(from)!==7&&rank(to)===7;
     case 'rCheck':case 'eCheck':return rook&&quiet&&b.isCheck();
     case 'eKing':return king&&quiet&&attack();
     case 'eEscort':return king&&quiet&&supportedTarget();
     case 'eNear':return king&&quiet&&distance(from,x)>distance(to,x);
     case 'eDeep':return rook&&quiet&&!b.isCheck()&&rank(to)>=6;
     case 'ePass':return pawn&&rank(to)>=5&&clear(to);
     case 'eLever':return pawn&&quiet&&attack();
     case 'eSwap':return pawn&&m.captured==='p'&&to===x;
     case 'eTrade':return rook&&m.captured==='r'&&to===x;
     case 'eTake':return king&&m.captured==='p'&&to===x;
     case 'eMinor':return light&&attack();
     default:return false
   }
 }
 function independent(q){return !!q.strategy&&(q.mixed||q.part===7)}
 function prediction(){
   return text(['实战中走了哪一步？','實戰中走了哪一步？','What move was played in the game?','Jaký tah se hrál v partii?','Mikä siirto pelissä tehtiin?','Какой ход был сделан в партии?','Co zagrano w partii?','Welcher Zug wurde in der Partie gespielt?','実戦で指された手は？'])
 }
 function clue(q){
   const choices=app.querySelector('.plan-options');
   if(!independent(q)||!choices)return false;
   if(choices.dataset.clue==='0'){
     choices.dataset.clue='1';
     $('task-prompt').textContent=format(q,'ask');
     return true
   }
   if(choices.dataset.clue==='1'){
     choices.dataset.clue='2';choices.hidden=false;choices.previousElementSibling.hidden=false;
     return true
   }
   return false
 }
 function showCandidate(panel,q){
   const g=details(q),pos=new Chess(q.fen);
   panel.classList.add('plan-play');
   const candidates=make('div','plan-options');
   const opts=g.options.slice();
   if(q.part===0||q.part===2)opts.splice(opts.findIndex(o=>o[0]!==g.line[0]),1);
   for(const [u] of opts){
     const m=playUci(pos,u);pos.undo();
     const choice=button(m.san,()=>{if(item===q&&!wrongMove&&!solved)move(m.from,m.to,m.promotion)},'button button-empty');
     choice.dataset.choice=u;choice.disabled=!!wrongMove||solved;candidates.append(choice)
   }
   panel.append(make('p','plan-source',caption(q)),make('small','plan-instruction',text(['比较候选着，找出符合计划的实战着法。','比較候選著，找出符合計畫的實戰著法。','Compare the candidates. Find the game move that fits the plan.'])),candidates)
   if(independent(q)){
     candidates.dataset.clue='0';candidates.hidden=true;candidates.previousElementSibling.hidden=true
   }
 }
 function alternatives(q){
   const data=typeof planAnalysis!=='undefined'&&planAnalysis[q.strategy+'_'+q.idx];
   if(!data)return [];
   const orient=s=>q.mirror?reflect(s,q.mirror):s;
   if(orient(data[0])!==q.moves[0])return [];
   return data.slice(2).map(([score,ok,path])=>({score,ok,path:orient(path).split(' '),original:data[1]}))
 }
 function accepts(q,u){
   if(q.moves[0]===u)return true;
   const candidate=alternatives(q).find(x=>x.path[0]===u);
   return !!candidate?.ok&&(independent(q)||meetsGoal(q,u))
 }
 function exerciseGoal(){
   return text(['你会怎么走？找出实战着法或有力的替代方案。','你會怎麼走？找出實戰著法或有力的替代方案。','What move was played, or what strong alternative would you choose?','Co se hrálo v partii? Najdete i jinou silnou možnost?','Mitä pelissä tehtiin? Löydätkö toisen vahvan siirron?','Как сыграли в партии? Можете предложить другую сильную линию?','Co zagrano w partii? Znajdziesz inny silny ruch?','Was wurde gespielt? Findest du eine starke Alternative?','実戦の手、または他の有力な手を指してください。'])
 }
 function alternateLine(q,played){
   if(!played||q.moves[0]===played)return;
   return alternatives(q).find(x=>x.ok&&x.path[0]===played)?.path
 }
 function roleReminder(){
   return text(['这步也有道理。请按题目要求再选一次，分数不变。','這步也有道理。請按題目要求再選一次，分數不變。','A reasonable move. Try the specific plan in the question. No points lost.','Rozumný tah. Zkuste plán ze zadání. Body neztrácíte.','Järkevä siirto. Kokeile tehtävän suunnitelmaa. Pisteet säilyvät.','Разумный ход. Попробуйте выполнить план из задания. Очки не сняты.','Rozsądny ruch. Spróbuj zrealizować plan z zadania. Bez utraty punktów.','Ein vernünftiger Zug. Versuche den gefragten Plan. Kein Punktabzug.','有力な手です。問題の狙いに沿ってもう一度。減点はありません。'])
 }
 function alternativeLabel(){
   return text(['另一种走法','另一種走法','Alternative move','Jiná možnost','Toinen siirto','Другой ход','Inny ruch','Andere Möglichkeit','別の手'])
 }
 function compareLines(q,panel,line,step,entry,played){
   const menu=make('div','plan-compare'),alt=make('div','plan-line plan-alternative');
   const b=new Chess(q.fen),path=[];
   for(const u of entry.path){
     if(path.length&&ModelLesson.protectedFen(b.fen()))break;
     path.push(playUci(b,u))
   }
   const actual=button(text(['实战','實戰','Game','Partie','Peli','Партия','Partia','Partie','実戦'])+' · '+line.children[1].textContent,()=>choose(false),'button button-empty');
   const other=button((played?t('playedLine'):alternativeLabel())+' · '+path[0].san,()=>choose(true),'button button-empty');
   function show(i){
     ++playback;
     const m=path[i],pos=new Chess(m.after),note=StudyCoach.details(m);
     $('feedback').textContent=note.text||m.san;
     paint(m.lan,undefined,[],pos);ground.setAutoShapes(note.arrows||[]);
     const side=$('task-side');side.hidden=false;
     side.textContent=turnText(pos.turn());side.className='task-side '+(pos.turn()==='w'?'white-side':'black-side');
     [...alt.children].forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
   }
   function choose(use){
     actual.setAttribute('aria-pressed',String(!use));other.setAttribute('aria-pressed',String(use));
     line.hidden=use;alt.hidden=!use;
     if(use)show(0);else{step(1);$('task-side').hidden=true}
   }
   menu.append(actual,other);
   path.forEach((m,j)=>alt.append(renderNotation(button('',()=>show(j),'button button-empty'),m,j)));
   line.before(menu);line.after(alt);choose(played)
 }
 function attempt(u){
   const btn=app.querySelector('[data-choice="'+u+'"]');
   const alternative=alternatives(item).find(x=>x.path[0]===u);
   const eligible=accepts(item,u);
   if(!eligible&&alternative?.ok){paint();status(roleReminder());return}
   if(!eligible&&!btn&&!independent(item)){
     paint();status(text(['这是合法着法。请在列出的候选着中比较，未扣分。','這是合法著法。請在列出的候選著中比較，未扣分。','Legal move. Compare the listed candidates. No penalty.']));return
   }
   if(!eligible){
     rejectMove(u,text(['实战另有选择。','實戰另有選擇。','A different move was played. '])+(independent(item)?exerciseGoal():format(item,'ask')));
     for(const el of app.querySelectorAll('[data-choice]'))el.disabled=true;
     return
   }
   playUci(board,u);takenLine.push(u);finish(true,undefined,u,explain(item));solution(item)
 }
 function solution(q){
   const options=app.querySelector('.plan-options');
   if(!options)return;
   const g=details(q),pos=new Chess(g.fen);
   const panel=options.parentElement;
   panel.classList.add('plan-solved');
   const line=make('div','plan-line');
   function step(index){
     ++playback;
     $('feedback').textContent=effect(q,index);
     const b=new Chess(g.fen);
     for(const m of g.line.slice(0,index))playUci(b,m);
     paint(g.line[index-1],undefined,[],b);if(index===1)annotate(q);
     for(const [i,el] of [...line.children].entries())el.setAttribute('aria-pressed',String(i===index));
     const side=$('task-side');
     side.textContent=turnText(b.turn());side.className='task-side '+(b.turn()==='w'?'white-side':'black-side')
   }
   const back=button('↤',()=>step(0),'button button-empty');
   back.setAttribute('aria-label',text(['初始局面','初始局面','Starting position']));line.append(back);
   g.line.forEach((u,i)=>{
     const num=pos.fen().split(' ')[5],white=pos.turn()==='w';
     const m=playUci(pos,u);
     const el=button((white?num+'.':i===0?num+'…':'')+m.san,()=>step(i+1),'button button-empty');
     el.setAttribute('aria-pressed',String(i===0));line.append(el)
   });
   options.previousElementSibling.hidden=false;
   options.previousElementSibling.textContent=text(['实战续着','實戰續著','Game continuation']);
   options.replaceWith(line);
   panel.insertBefore($('feedback'),line.previousElementSibling);
   panel.append(panel.querySelector('.plan-source'));
   panel.scrollTop=0;
   annotate(q);
   $('task-side').hidden=true;
   line.addEventListener('click',()=>{$('task-side').hidden=false});
   GameStudy.mount(panel,q);
   if(q.mixed)$('feedback').textContent=text(positionBook.topics[q.strategy].title)+' · '+explain(q);
   const chosen=takenLine[0],played=!!chosen&&chosen!==q.moves[0];
   const comparison=alternatives(q).find(x=>x.ok&&(played?x.path[0]===chosen:x.score>=x.original+80));
   if(comparison)compareLines(q,panel,line,step,comparison,played);
 }
 function groupRows(contents,ids){
   if(!sets[ids[0]])return;
   const active=ids.find(id=>saved.attempts[id])||ids.find(id=>!completed(id))||ids[0];
   let section;
   for(const id of ids){
     const q=sets[id][0];
     if(q.mixed)break;
     const row=contents.querySelector('[data-topic="'+id+'"]');
     if(!q.part){
       section=make('details','plan-unit');
       const group=ids.filter(k=>sets[k][0].strategy===q.strategy&&!sets[k][0].mixed);
       section.open=group.includes(active);
       const summary=make('summary'),count=group.reduce((n,k)=>n+sets[k].length,0);
       summary.append(make('strong','',text(positionBook.topics[q.strategy].title)),make('small','',group.filter(completed).length+' / '+group.length+' · '+count+text([' 题',' 題',' exercises'])));
       section.append(summary,make('p','study-theory',text(positionBook.topics[q.strategy].lesson)));
       const models=make('div','study-models');
       const linked=ModelLesson.links(id);
       for(const [j,link] of linked.entries()){
         link.className='study-example chapter-game';
         const exampleIndex=j-(linked.length-2);
         if(exampleIndex>=0)link.onclick=()=>previewLesson(id,exampleIndex);
         models.append(link)
       }
       availableExamples(id).forEach((eg,i)=>{
         if(i<2)return;
         const card=button('',()=>previewLesson(id,i),'study-example');
         card.append(make('span','',Studio.L('查看例局','查看例局','View game')+' '+(i+1)+' · '+caption(eg)));
         models.append(card)
       });
       for(const example of GameSeminars.examples(pageFor(id),id)){
         example.className='study-example seminar-decision';
         models.append(example)
       }
       section.append(models);contents.insertBefore(section,row)
     }
     row.querySelector('.course-topic').textContent=text(parts[q.part]);
     row.querySelector('.basic-preview')?.remove();
     if(!saved.attempts[id]&&!completed(id)){
       const solve=button(Studio.L('练习','練習','Solve')+' · '+sets[id].length,()=>{page=pageFor(id);key=id;start()},'button button-empty');
       row.querySelector('.topic-count')?.remove();row.append(solve)
     }
     section.append(row)
   }
 }
 function effect(q,index){
   const g=details(q),b=new Chess(q.fen);
   if(index===0)return format(q,'ask');
   if(index===1)return explain(q);
   if(index===2&&insight(q,1))return insight(q,1);
   let m;
   for(const u of g.line.slice(0,index))m=playUci(b,u);
   const answer=m.san+' · ';
   if(b.isCheckmate())return answer+basicLabel('mate');
   if(b.isCheck())return answer+basicLabel('replies')+' · '+b.moves().join(' / ');
   const targets=b.board().flat().filter(p=>p&&p.color!==m.color&&b.attackers(p.square,m.color).includes(m.to)).map(p=>p.square);
   if(targets.length)return answer+text(['现在从 ','現在從 ','From '])+m.to+text([' 攻击 ',' 攻擊 ',', the piece attacks '])+targets.join(' / ');
   if(m.captured)return answer+text(['交换后，谁还控制 ','交換後，誰還控制 ','After the capture, who still guards '])+m.to+text(['？','？','?']);
   const friends=b.board().flat().filter(p=>p&&p.color===m.color&&b.attackers(p.square,m.color).includes(m.to)).map(p=>p.square);
   if(friends.length)return answer+text(['从 ','從 ','From '])+m.to+text([' 支援 ',' 支援 ',', the piece supports '])+friends.join(' / ');
   return answer+text(['离开 ','離開 ','What changed when the piece left '])+m.from+text([' 后腾出了哪条线？',' 後騰出了哪條線？','?']);
 }
 function annotate(q){
   const {x,y,line}=details(q),z=line[0].slice(2,4),shapes=[];
   const arrow=(orig,dest,brush='green')=>shapes.push({orig,dest,brush});
   const ring=(orig,brush='blue')=>shapes.push({orig,brush});
   switch(q.strategy){
     case 'outpost':arrow(x,z);break;
     case 'chain':arrow(x,z);arrow(z,y,'red');break;
     case 'block':case 'doublepawn':case 'battery':case 'duo':case 'guard':case 'semi':case 'fianchetto':case 'luft':ring(x);break;
     case 'route':case 'lift':arrow(z,x,'blue');break;
     case 'pin':arrow(z,x,'red');arrow(x,y,'blue');break;
     case 'target':case 'tempo':case 'seventh':case 'space':case 'switch':case 'break':arrow(z,x,'red');break;
     case 'prevent':case 'develop':case 'defend':case 'behind':arrow(z,x);break;
     case 'central':{
       const p=new Chess(q.fen);playUci(p,line[0]);
       for(const sq of squares)if(p.attackers(sq,p.get(z).color).includes(z))ring(sq);
       break
     }
     case 'rPawn':case 'rMinor':case 'rCheck':case 'eCheck':case 'eKing':case 'eRaid':case 'eMinor':case 'eLever':case 'pPush':case 'pGain':arrow(z,x,'red');break;
     case 'rLink':case 'rCover':case 'pCenter':case 'pLink':case 'pAnchor':case 'eEscort':arrow(z,x);break;
     case 'eNear':case 'pStorm':case 'rSemi':ring(x);ring(z,'green');break;
     default:ring(z,'green')
   }
   ground.setAutoShapes(shapes)
 }
 return {partLabel:q=>text(parts[q.part]),alternatives,accepts,exerciseGoal,alternateLine,meetsGoal,independent,prediction,clue,insight,reflect,availableExamples,groupRows,effect,annotate,register,sets,demos,exam,title,format,details,explain,caption,attempt,solution,showCandidate}
})();
