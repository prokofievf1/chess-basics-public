'use strict';
const GameSeminars=(()=>{
 const games=[
  [
    "1858",
    "1-0",
    "e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#"
  ],
  [
    "1889",
    "1-0",
    "f4 d5 e3 Nf6 b3 e6 Bb2 Be7 Bd3 b6 Nf3 Bb7 Nc3 Nbd7 O-O O-O Ne2 c5 Ng3 Qc7 Ne5 Nxe5 Bxe5 Qc6 Qe2 a6 Nh5 Nxh5 Bxh7+ Kxh7 Qxh5+ Kg8 Bxg7 Kxg7 Qg4+ Kh7 Rf3 e5 Rh3+ Qh6 Rxh6+ Kxh6 Qd7 Bf6 Qxb7 Kg7 Rf1 Rab8 Qd7 Rfd8 Qg4+ Kf8 fxe5 Bg7 e6 Rb7 Qg6 f6 Rxf6+ Bxf6 Qxf6+ Ke8 Qh8+ Ke7 Qg7+"
  ],
  [
    "1907",
    "0-1",
    "d4 d5 Nf3 e6 e3 c5 c4 Nc6 Nc3 Nf6 dxc5 Bxc5 a3 a6 b4 Bd6 Bb2 O-O Qd2 Qe7 Bd3 dxc4 Bxc4 b5 Bd3 Rd8 Qe2 Bb7 O-O Ne5 Nxe5 Bxe5 f4 Bc7 e4 Rac8 e5 Bb6+ Kh1 Ng4 Be4 Qh4 g3 Rxc3 gxh4 Rd2 Qxd2 Bxe4+ Qg2 Rh3 Qxe4 Rxh2#"
  ],
  [
    "1919",
    "0-1",
    "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O Bxc6 dxc6 d3 Bd6 Bg5 h6 Bh4 c5 Nd5 g5 Nxf6+ Qxf6 Bg3 Bg4 h3 Bxf3 Qxf3 Qxf3 gxf3 f6 Kg2 a5 a4 Kf7 Rh1 Ke6 h4 Rfb8 hxg5 hxg5 b3 c6 Ra2 b5 Rha1 c4 axb5 cxb3 cxb3 Rxb5 Ra4 Rxb3 d4 Rb5 Rc4 Rb4 Rxc6 Rxd4"
  ],
  [
    "1938",
    "1-0",
    "d4 Nf6 c4 e6 Nc3 Bb4 e3 d5 a3 Bxc3+ bxc3 c5 cxd5 exd5 Bd3 O-O Ne2 b6 O-O Ba6 Bxa6 Nxa6 Bb2 Qd7 a4 Rfe8 Qd3 c4 Qc2 Nb8 Rae1 Nc6 Ng3 Na5 f3 Nb3 e4 Qxa4 e5 Nd7 Qf2 g6 f4 f5 exf6 Nxf6 f5 Rxe1 Rxe1 Re8 Re6 Rxe6 fxe6 Kg7 Qf4 Qe8 Qe5 Qe7 Ba3 Qxa3 Nh5+ gxh5 Qg5+ Kf8 Qxf6+ Kg8 e7 Qc1+ Kf2 Qc2+ Kg3 Qd3+ Kh4 Qe4+ Kxh5 Qe2+ Kh4 Qe4+ g4 Qe1+ Kh5"
  ],
  [
    "1907",
    "0-1",
    "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Qe7 O-O d6 d4 Bb6 a4 a6 a5 Ba7 h3 Nf6 dxe5 Nxe5 Nxe5 Qxe5 Nd2 Bxh3 gxh3 Qg3+ Kh1 Qxh3+ Kg1 Ng4 Nf3 Qg3+ Kh1 Bxf2"
  ],
  [
    "1910",
    "1-0",
    "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+"
  ]
];
 const players=['Morphy – Brunswick & Isouard','Lasker – Bauer','Rotlewi – Rubinstein','Winter – Capablanca','Botvinnik – Capablanca','von Scheve – Teichmann','Réti – Tartakower'];
 const words={
 predict:'在棋盘上走出你认为实战选择的一步。|在棋盤上走出你認為實戰選擇的一步。|Play your prediction on the board.|Zahrajte na šachovnici svůj tip.|Siirrä nappulaa laudalla.|Сделайте ход на доске.|Wykonaj ruch na szachownicy.|Spiele deinen Zug auf dem Brett.|盤上で次の手を指してください。',
 game:'名局解读|名局解讀|Game study|Rozbor partie|Pelianalyysi|Разбор партии|Analiza partii|Partieanalyse|名局解説',
 lab:'计算练习|計算練習|Calculation lab|Výpočet variant|Laskuharjoitus|Расчёт вариантов|Liczenie wariantów|Variantenberechnung|読みの練習',
 ask:'比较候选着，猜猜实战走了哪一步。|比較候選著，猜猜實戰走了哪一步。|Compare the candidates. Which move was played?|Porovnejte tahy. Který se hrál?|Vertaa siirtoja. Mikä pelattiin?|Сравните ходы. Как сыграли в партии?|Porównaj ruchy. Co zagrano?|Welcher Kandidat wurde gespielt?|実戦ではどちらが指されたでしょうか。',
 count:'先用谁吃，交换后才能多一辆车？|先用誰吃，交換後才能多一輛車？|Which capture wins the rook after the exchanges?|Které braní získá věž?|Kumpi lyönti voittaa tornin?|Как выиграть ладью?|Jak zdobyć wieżę?|Welcher Schlag gewinnt den Turm?|どちらで取ればルークを得しますか。',
 chose:'你的选择|你的選擇|Your choice|Vaše volba|Valintasi|Ваш выбор|Twój wybór|Deine Wahl|選んだ手',
 actual:'实战|實戰|Played|V partii|Pelissä|В партии|W partii|Partie|実戦',
 analysis:'分析变化|分析變化|Analysis|Analýza|Analyysi|Анализ|Analiza|Analyse|分析手順',
 reset:'回到关键局面|回到關鍵局面|Key position|Klíčová pozice|Avainasema|Ключевая позиция|Kluczowa pozycja|Schlüsselstellung|重要局面',
 full:'全局棋谱|全局棋譜|Full game|Celá partie|Koko peli|Вся партия|Cała partia|Ganze Partie|全棋譜',
 show:'查看讲解|查看講解|Show explanation|Vysvětlení|Näytä selitys|Показать разбор|Pokaż wyjaśnienie|Erklärung anzeigen|解説を表示'
 };
 const tr=v=>v.split('|')[language];
 // Chapter, game, position before ply, alternative, final ply, topic, guiding question and explanation.
 const cases=[
 [3,0,14,'Qxb7',17,'developMixed',
 '吃兵还是出子？|吃兵還是出子？|A pawn or a tempo?|Pěšec, nebo tempo?|Sotilas vai tempo?|Пешка или темп?|Pion czy tempo?|Bauer oder Tempo?|ポーンか手得か',
 '白后能吃 b7，但此时白方还有哪两枚轻子没出动？|白后能吃 b7，但此時白方還有哪兩枚輕子沒出動？|The queen can take b7. Which two white minor pieces are still at home?',
 '8.Nc3 控制 d5 和 e4，也腾出了 b1。9.Bg5 让象离开 c1，白方随后就能长易位，把车直接送上 d 线。比较 8.Qxb7 Qb4+，黑方反而抢到了将军的机会。|8.Nc3 控制 d5 和 e4，也騰出了 b1。9.Bg5 讓象離開 c1，白方隨後就能長易位，把車直接送上 d 線。比較 8.Qxb7 Qb4+，黑方反而搶到了將軍的機會。|8.Nc3 covers d5 and e4 and clears b1. After 9.Bg5 clears c1, castling long will activate the rook on the d-file. Compare 8.Qxb7 Qb4+, when Black gains time with check.', ['Qxb7 Qb4+']],
 [8,-1,0,'Rxd7',3,'counting',
 '同样是两攻一守，先用谁吃？|同樣是兩攻一守，先用誰吃？|Two attackers, one defender|Dva útočníci, jeden obránce|Kaksi hyökkääjää, yksi puolustaja|Два нападающих, один защитник|Dwóch atakujących, jeden obrońca|Zwei Angreifer, ein Verteidiger|攻め２枚、守り１枚',
 '白象和白车都瞄准 d7。先分别算到黑象回吃，再比较剩下的棋子。|白象和白車都瞄準 d7。先分別算到黑象回吃，再比較剩下的棋子。|Both white pieces attack d7. Calculate the bishop recapture in each line and compare what remains.',
 '先用象吃，白方用一只象换到车和象。先用车吃，双方的车都消失，白方只多一只象。人数相同，交换顺序决定净收益。|先用象吃，白方用一隻象換到車和象。先用車吃，雙方的車都消失，白方只多一隻象。人數相同，交換順序決定淨收益。|Bishop first wins a rook and a bishop for a bishop. Rook first trades both rooks and wins only a bishop. The number of attackers is identical, but the cost of the first capture differs.', ['Rxd7 Bxd7 Bxd7']],
 [9,1,42,'Qe6+',45,'fork',
 '弃双象后的最后一笔|棄雙象後的最後一筆|The fork after the bishop sacrifices|Vidlička po obětech střelců|Haarukka lähettiuhrien jälkeen|Вилка после жертв слонов|Widełki po ofiarach gońców|Gabel nach den Läuferopfern|両ビショップを捨てた後の両取り',
 '先别急着继续将军。黑方两只象在同一横线上，白后能同时攻击它们吗？|先別急著繼續將軍。黑方兩隻象在同一橫線上，白后能同時攻擊它們嗎？|Before looking for another check, notice the bishops on the same rank. Where can the queen attack both?',
 '22.Qd7 从中间同时瞄准 b7 和 e7。黑方把 e7 的象撤到 f6，白后便吃掉 b7 的象。计算弃子时，要把这步不将军的捉双也算进去。|22.Qd7 從中間同時瞄準 b7 和 e7。黑方把 e7 的象撤到 f6，白后便吃掉 b7 的象。計算棄子時，要把這步不將軍的捉雙也算進去。|22.Qd7 attacks b7 and e7 from between the bishops. After the e7 bishop retreats to f6, the queen takes b7. Count this quiet fork before judging the earlier sacrifices.'],
 [10,0,18,'Bxb5',23,'pin',
 '钉住两匹马|釘住兩匹馬|Two pinned knights|Dva vázaní jezdci|Kaksi kiinnitettyä ratsua|Две связки коней|Dwa związane skoczki|Zwei gefesselte Springer|２頭のナイトのピン',
 '如果黑方用 c6 兵回吃，白方哪只象能带将军进入 b5？|如果黑方用 c6 兵回吃，白方哪隻象能帶將軍進入 b5？|If the c6 pawn recaptures, which bishop can reach b5 with check?',
 '10.Nxb5 cxb5 11.Bxb5+ 迫使黑方应将。11...Nbd7 后，d7 马挡在象和王之间，不能走开。f6 马身后是后，走开合法，却会暴露黑后。|10.Nxb5 cxb5 11.Bxb5+ 迫使黑方應將。11...Nbd7 後，d7 馬擋在象和王之間，不能走開。f6 馬身後是后，走開合法，卻會暴露黑后。|After 10.Nxb5 cxb5 11.Bxb5+ Nbd7 the d7 knight shields its king and cannot move. The f6 knight shields the queen. Moving it is legal but exposes the queen.'],
 [13,6,16,'Qxe4',19,'doubleCheck',
 '一着双将，两条杀路|一著雙將，兩條殺路|Double check and two mates|Dvojitý šach a dva maty|Kaksoisshakki ja kaksi mattia|Двойной шах и два мата|Podwójny szach i dwa maty|Doppelschach und zwei Mattwege|両王手と２通りの詰み',
 '白后和白象挡住了 d1 的车。怎样把黑王引到 d 线，再让车将军？|白后和白象擋住了 d1 的車。怎樣把黑王引到 d 線，再讓車將軍？|The queen and bishop block the d1 rook. How can White clear the file with tempo?',
 '9.Qd8+ 把王引到 d8。10.Bg5+ 让象和车同时将军，黑王必须亲自移动。实战到此结束。比较前两条变化中谁负责最后一将。|9.Qd8+ 把王引到 d8。10.Bg5+ 讓象和車同時將軍，黑王必須親自移動。實戰到此結束。比較前兩條變化中誰負責最後一將。|9.Qd8+ draws the king to d8. After 10.Bg5+ both bishop and rook give check, so the king must move. The game score stops here. Compare which piece delivers mate in each analysis line.', ['Kc7 Bd8#','Ke8 Rd8#'],19],
 [14,2,45,'Bxe4+',52,'removeGuard',
 '引开保护 e4 的后|引開保護 e4 的后|Deflecting the queen from e4|Odlákání dámy od e4|Daamin houkuttelu pois e4:stä|Отвлечение ферзя от e4|Odciągnięcie hetmana od e4|Die Dame von e4 ablenken|クイーンを e4 の守りから外す',
 '先找出 e4 白象的保护者，再考虑是否立刻将军。|先找出 e4 白象的保護者，再考慮是否立刻將軍。|Which piece guards the bishop on e4? Check that before playing an immediate check.',
 '23...Rd2 攻击 e2 白后。24.Qxd2 让后离开 e 线，黑象才在 e4 吃子将军。25...Rh3 把另一辆车调到 h 线，下一步就能在 h2 将杀。|23...Rd2 攻擊 e2 白后。24.Qxd2 讓后離開 e 線，黑象才在 e4 吃子將軍。25...Rh3 把另一輛車調到 h 線，下一步就能在 h2 將殺。|23...Rd2 attacks the queen on e2. After 24.Qxd2 the queen no longer guards e4, so the bishop captures with check. The other rook swings to h3 and mates on h2 in the game.'],

 [16,5,23,'Bxf2+',30,'defendKing',
 '王前的兵离开以后|王前的兵離開以後|Opening the king’s shelter|Odkrytí krále|Kuninkaan suojan avaaminen|Вскрытие укрытия короля|Rozbicie osłony króla|Den Königsschutz öffnen|キングの守りを崩す',
 '从黑方看，白兵 g2 遮住了哪条线？如果它吃到 h3，黑后能去哪里将军？|從黑方看，白兵 g2 遮住了哪條線？如果它吃到 h3，黑后能去哪裡將軍？|What file does the g2 pawn shield? If it captures on h3, where can the queen check?',
 '12...Bxh3 13.gxh3 使 g 线打开。黑后从 e5 到 g3，沿 g 线将军，再吃掉 h3 的兵。防守时，先把准备回吃的兵从脑中的棋盘上移走，检查王前的空隙。|12...Bxh3 13.gxh3 使 g 線打開。黑后從 e5 到 g3，沿 g 線將軍，再吃掉 h3 的兵。防守時，先把準備回吃的兵從腦中的棋盤上移走，檢查王前的空隙。|12...Bxh3 13.gxh3 opens the g-file. The queen checks from g3, then takes h3. Before recapturing, picture the pawn gone from g2 and inspect the newly opened file.'],
 [17,3,29,'a5',32,'trap',
 '一只困在己方兵后的象|一隻困在己方兵後的象|A bishop trapped behind its pawns|Střelec za vlastními pěšci|Lähetti omien sotilaiden takana|Слон за своими пешками|Goniec za własnymi pionami|Läufer hinter eigenen Bauern|味方のポーンに閉じ込められたビショップ',
 '白象在 g3。沿四条斜线看，它能从哪条路重返中心？|白象在 g3。沿四條斜線看，它能從哪條路重返中心？|Trace all four diagonals from g3. How can the bishop get back into play?',
 '15...f6 巩固 e5 和 g5。白兵 f2 堵住退路，e5 和 g5 的黑兵控制 f4，g5 兵也控制 h4。黑方随后在另一翼推进。困子也可以是让对方长期少一枚能用的棋子。|15...f6 鞏固 e5 和 g5。白兵 f2 堵住退路，e5 和 g5 的黑兵控制 f4，g5 兵也控制 h4。黑方隨後在另一翼推進。|15...f6 supports e5 and g5. The f2 pawn blocks the bishop, both black pawns control f4 and the g5 pawn controls h4. Black can play on the other wing while the bishop remains passive.'],
 [19,1,36,'Qh5+',42,'mateNets',
 '把车送上第三横线|把車送上第三橫線|A rook lift to the third rank|Převod věže po třetí řadě|Tornin siirto kolmannelle riville|Переброска ладьи по третьей горизонтали|Przerzut wieży po trzecim rzędzie|Turmschwenk über die dritte Reihe|３段目からのルークの参加',
 '白后能连续将军，但还缺一个攻击者。哪辆车能最快来到 h 线？|白后能連續將軍，但還缺一個攻擊者。哪輛車能最快來到 h 線？|The queen has checks but needs help. Which rook has the shortest route to the h-file?',
 '19.Rf3 准备 Rh3+。黑后在 h6 挡将，白车吃后，黑王回吃。现在先别停算，接着看第 9 课里白后如何捉双。|19.Rf3 準備 Rh3+。黑后在 h6 擋將，白車吃后，黑王回吃。現在先別停算，接著看第 9 課裡白后如何捉雙。|19.Rf3 prepares Rh3+. Black interposes the queen on h6 and White trades a rook for it. Keep calculating after the king recaptures. The queen fork from lesson 9 comes next.'],
 [20,0,30,'Qxe6+',33,'mateTwo',
 '引开底线的守马|引開底線的守馬|Deflect the back-rank knight|Odlákání jezdce|Ratsun houkuttelu pois|Отвлечение коня|Odciągnięcie skoczka|Den Springer ablenken|ナイトをそらす',
 '白车想走到 d8。哪匹马能在它到达之前挡住 d 线？|白車想走到 d8。哪匹馬能在它到達之前擋住 d 線？|White wants Rd8. Which knight is blocking the file?',
 '16.Qb8+ 迫使 d7 马吃后。d 线一空，17.Rd8#。g5 象沿斜线保护 d8，黑王不能吃车。|16.Qb8+ 迫使 d7 馬吃后。d 線一空，17.Rd8#。g5 象沿斜線保護 d8，黑王不能吃車。|16.Qb8+ forces the knight off d7. Now 17.Rd8# works because the bishop on g5 protects d8. The king cannot capture the rook.'],
 [25,4,58,'Nh5+',67,'endCombination',
 '先把黑后引离升变路线|先把黑后引離升變路線|Deflection before promotion|Odlákání před proměnou|Houkutus ennen korotusta|Отвлечение перед превращением|Odciągnięcie przed promocją|Ablenkung vor der Umwandlung|昇格前の誘導',
 'e6 兵还差两步。哪枚黑子占着 e7？先考虑一步不将军的威胁。|e6 兵還差兩步。哪枚黑子佔著 e7？先考慮一步不將軍的威脅。|The pawn on e6 is two steps away. What occupies e7? Consider a threat without check first.',
 '30.Ba3 沿 a3–e7 攻击黑后。黑后吃象后，31.Nh5+ 诱走 g6 兵，白后接连将军并吃掉 f6 马。34.e7 后仍要算黑后的反将，可在全局棋谱中接着看。|30.Ba3 沿 a3–e7 攻擊黑后。黑后吃象後，31.Nh5+ 誘走 g6 兵，白后接連將軍並吃掉 f6 馬。34.e7 後仍要算黑后的反將，可在全局棋譜中接著看。|30.Ba3 attacks the queen along a3–e7. After the queen takes, 31.Nh5+ draws the g6 pawn away. White checks twice and takes the knight on f6. After 34.e7, follow the full score to see how White escapes the counterchecks.']
 ];

 const concise={
 3:'Jezdec uvolní b1 a střelec c1 pro velkou rošádu. Po 8.Qxb7 přijde Qb4+.|Ratsu vapauttaa b1:n ja lähetti c1:n pitkää linnoitusta varten. 8.Qxb7 sallii shakin Qb4+.|Конь освобождает b1, а слон c1 для длинной рокировки. На 8.Qxb7 есть Qb4+.|Skoczek zwalnia b1, a goniec c1 do długiej roszady. Po 8.Qxb7 nastąpi Qb4+.|Springer und Läufer räumen b1 und c1 für die lange Rochade. Auf 8.Qxb7 folgt Qb4+.|ナイトとビショップを展開し、b1 と c1 を空けてロングキャスリングを準備します。8.Qxb7 には Qb4+ があります。',
 8:'Střelcem získáte věž, věží jen střelce.|Lähetillä aloittaen voitat tornin, tornilla vain lähetin.|Начав слоном, выигрываем ладью, а ладьёй — лишь слона.|Bicie gońcem wygrywa wieżę, a wieżą tylko gońca.|Wer zuerst mit dem Läufer schlägt, gewinnt einen Turm, sonst nur einen Läufer.|ビショップから取ればルーク得、ルークから取ればビショップ得です。',
 9:'Dáma napadne oba střelce na b7 a e7. Po Bf6 padne b7.|Daami uhkaa lähettejä b7 ja e7. Siirron Bf6 jälkeen b7 putoaa.|Ферзь нападает на слонов b7 и e7. После Bf6 теряется слон b7.|Hetman atakuje oba gońce na b7 i e7. Po Bf6 pada b7.|Die Dame greift beide Läufer auf b7 und e7 an. Nach Bf6 fällt b7.|クイーンが b7 と e7 の両取り。Bf6 の後で b7 を取ります。',
 10:'Jezdec d7 kryje krále, jezdec f6 dámu. Jen druhý smí táhnout.|Ratsu d7 suojaa kuningasta, f6 daamia. Vain jälkimmäinen saa siirtyä.|Конь d7 связан с королём, f6 — с ферзём. Уйти может только второй.|Skoczek d7 broni króla, f6 hetmana. Tylko drugi może odejść.|Der Springer d7 deckt den König, f6 die Dame. Nur der zweite darf ziehen.|d7 はキング、f6 はクイーンへのピンです。動けるのは後者だけです。',
 13:'Po Bg5+ dávají šach věž i střelec. Oba ústupy vedou k matu.|Siirron Bg5+ jälkeen torni ja lähetti shakkaavat. Molemmat pakoruudut johtavat mattiin.|После Bg5+ шах дают ладья и слон. Оба отхода ведут к мату.|Po Bg5+ szachują wieża i goniec. Oba odejścia prowadzą do mata.|Nach Bg5+ geben Turm und Läufer Schach. Beide Königszüge führen zum Matt.|Bg5+ はルークとビショップの両王手。どちらに逃げても次で詰みます。',
 14:'Po Qxd2 dáma přestane krýt e4. Střelec bere se šachem.|Siirron Qxd2 jälkeen daami ei suojaa e4:ää. Lähetti lyö shakaten.|После Qxd2 ферзь больше не защищает e4. Слон берёт с шахом.|Po Qxd2 hetman przestaje bronić e4. Goniec bije z szachem.|Nach Qxd2 deckt die Dame e4 nicht mehr. Der Läufer schlägt mit Schach.|Qxd2 で e4 の守りが外れ、ビショップがチェックしながら取れます。',
 16:'Po gxh3 se otevře sloupec g pro Qg3+.|Siirto gxh3 avaa g-linjan shakille Qg3+.|После gxh3 открывается линия g для Qg3+.|Po gxh3 otwiera się linia g dla Qg3+.|Nach gxh3 ist die g-Linie für Qg3+ offen.|gxh3 で g ファイルが開き、Qg3+ が可能になります。',
 17:'Tah f6 podporuje e5 a g5 a omezuje střelce g3.|Siirto f6 tukee e5:tä ja g5:tä ja rajoittaa g3-lähettiä.|Ход f6 укрепляет e5 и g5, ограничивая слона g3.|Ruch f6 umacnia e5 i g5, ograniczając gońca g3.|Der Zug f6 stützt e5 und g5 und sperrt den Läufer g3 ein.|f6 は e5 と g5 を支え、g3 のビショップを閉じ込めます。',
 19:'Věž přes f3 přejde na h3 a vynutí oběť dámy na h6.|Torni siirtyy f3:n kautta h3:een. Musta joutuu antamaan daamin h6:ssa.|Ладья через f3 выходит на h3. Чёрным приходится отдать ферзя на h6.|Wieża idzie przez f3 na h3. Czarne oddają hetmana na h6.|Der Turm gelangt über f3 nach h3. Schwarz muss die Dame auf h6 geben.|ルークが f3 経由で h3 に回り、黒は h6 でクイーンを失います。',
 20:'Jezdec opustí d7. Střelec g5 kryje věž na d8.|Ratsu poistuu d7:stä. Lähetti g5 suojaa tornia d8:ssa.|Конь покидает d7. Слон g5 защищает ладью d8.|Skoczek opuszcza d7. Goniec g5 chroni wieżę na d8.|Der Springer räumt d7. Der Läufer g5 schützt den Turm auf d8.|ナイトが d7 から離れ、g5 のビショップが d8 のルークを守ります。',
 25:'Střelec odláká dámu z e7. Po sérii šachů pěšec postupuje.|Lähetti houkuttelee daamin pois e7:stä. Shakkien jälkeen sotilas etenee.|Слон отвлекает ферзя с e7. После серии шахов пешка идёт вперёд.|Goniec odciąga hetmana z e7. Po serii szachów pion rusza naprzód.|Der Läufer lenkt die Dame von e7 ab. Nach mehreren Schachs rückt der Bauer vor.|ビショップがクイーンを e7 からそらし、連続チェックの後にポーンが進みます。'
 };
 const alternatives={
  9:['Qe6+ fxe6','只看将军容易漏掉 f7 兵。它可以直接吃掉白后。|只看將軍容易漏掉 f7 兵。它可以直接吃掉白后。|The f7 pawn can simply capture the checking queen.'],
  10:['Bxb5 cxb5 Qxb5+ Nbd7','改用象吃，白后也能将军，但 b5 的象不在了。对照实战，谁能继续压住 d7？|改用象吃，白后也能將軍，但 b5 的象不在了。對照實戰，誰能繼續壓住 d7？|The queen can also check on b5. Compare which piece now has to keep the d7 knight pinned.'],
  13:['Qxe4 Qxe4','吃马没有将军，黑后就有时间从 e5 吃回白后。|吃馬沒有將軍，黑后就有時間從 e5 吃回白后。|Taking the knight gives Black time to capture the white queen from e5.'],
  14:['Bxe4+ Qxe4','不先引后，白后就能沿 e 线吃回将军的象。|不先引后，白后就能沿 e 線吃回將軍的象。|Without the deflection, the queen simply takes the checking bishop.'],
  16:['Bxf2+ Rxf2','白车可以回吃，g2 兵仍然挡在黑后和白王之间。|白車可以回吃，g2 兵仍然擋在黑后和白王之間。|The rook can recapture while the g2 pawn still shields the king.'],
  17:['a5 Bxe5 Bxe5','如果先走 a5，白象能在 e5 换到一个兵，但 d6 的黑象仍能回吃。算完回吃再判断象是否真的脱困。|如果先走 a5，白象能在 e5 換到一個兵，但 d6 的黑象仍能回吃。算完回吃再判斷象是否真的脫困。|Even after a5, Bxe5 is not a free escape. The bishop on d6 can take back.'],
  19:['Qh5+ Kg8 Qg4+ Kh7','连续两次将军后，局面回到原点。白车仍在 f1。|連續兩次將軍後，局面回到原點。白車仍在 f1。|Two checks bring back the same position. The rook is still on f1.'],
  20:['Qxe6+ fxe6','白后吃到 e6 也能将军，但 f7 兵能回吃，d7 马仍然挡路。|白后吃到 e6 也能將軍，但 f7 兵能回吃，d7 馬仍然擋路。|The f7 pawn takes the queen while the d7 knight still blocks the rook.'],
  25:['Nh5+ gxh5 Qg5+ Kf8 Qxf6+ Qxf6','少了引后这一步，黑后仍在 e7，可以吃掉 f6 的白后。|少了引后這一步，黑后仍在 e7，可以吃掉 f6 的白后。|Without Ba3 the queen is still on e7 and can take the white queen on f6.']
 };
 for(const [chapter,theme,playersText,year,result,score,at,question,note,lines,root] of classicGames){
   const g=games.length;
   games.push([year,result,score]);players.push(playersText);
   cases.push([chapter,g,at,null,score.split(' ').length,theme,null,question,note,lines,root])
 }
 cases.sort((a,b)=>a[0]-b[0]);
 const shortTitle=c=>localized('themes.'+c[5]+'.0',courseLocales.themes[c[5]][0]);
 const identity=c=>c[1]<0?tr(words.lab):players[c[1]]+' · '+games[c[1]][0];
 const cache=new Map();
 function line(fen,moves){
   const b=new Chess(fen),states=[{fen:b.fen()}];
   for(const san of moves.split(' ')){
     const m=b.move(san);
     states.push({fen:b.fen(),m})
   }
   return states
 }
 function prepareCase(c){
   if(cache.has(c))return cache.get(c);
   const [,g,at,alternative,end,,,,,branches=[],root=at]=c;
   const main=g<0?line('4b1k1/3rn1p1/5p2/1B6/8/3R2P1/5P2/6K1 w - - 0 1','Bxd7 Bxd7 Rxd7'):line(undefined,games[g][2]);
   const options=alternative?[main[at+1].m.san,new Chess(main[at].fen).move(alternative).san]:[];
   if(c[0]%3===1||c[0]===9)options.reverse();
   const variations=branches.map(s=>line(main[root].fen,s));
   if(alternative&&alternatives[c[0]])variations.push(line(main[at].fen,alternatives[c[0]][0]));
   const data={main,options,variations};
   cache.set(c,data);return data
 }
 let current,ply,branch,shown,pick;
 function open(c){current=c;page=c[0]-1;mode='seminar';reset();render()}
 function reset(){ply=current[2];branch=-1;shown=false;pick=''}
 function insert(list,ids){
   const group=cases.filter(x=>x[0]===page+1);
   if(!group.length)return;
   const rows=list.querySelectorAll('.basic-topic');
   group.forEach((c,j)=>{
     const entry=button('',()=>open(c),'basic-study');
     entry.append(make('small','',tr(words[c[1]<0?'lab':'game'])),make('strong','',shortTitle(c)),make('span','',identity(c)+' · '+turnText(c[2]%2?'b':'w')));
     list.insertBefore(entry,rows[Math.floor((j+1)*ids.length/(group.length+1))]||null)
   });
   app.querySelector('.basic-tools').prepend(button(tr(words[group[0][1]<0?'lab':'game'])+' · '+group.length,()=>open(group[0]),'basic-next'))
 }
 function view(){
   const [chapter,g,at,,end,theme,title,ask,note,,root=at]=current;
   const {main,options,variations}=prepareCase(current);
   const heading=make('div','course-heading'),grid=make('div','course-grid'),boardBox=make('div','course-board-holder'),panel=make('section','course-panel study-panel');
   app.className='course-screen';
   heading.append(make('h1','',shortTitle(current)),button(t('back'),()=>menu(chapter-1),'button button-empty'));
   const rail=make('aside','reader-index'),items=make('div','reader-items'),layout=make('div','reader-layout');
   const stage=make('div','reader-stage'),nav=make('div','reader-nav');
   const toggle=button('☰',null,'reader-toggle');
   toggle.onclick=()=>{layout.classList.toggle('index-open');requestAnimationFrame(()=>{fitBoard();items.scrollTop=active.offsetTop-items.clientHeight*.35})};toggle.setAttribute('aria-label',basicLabel('chapters'));
   heading.prepend(toggle);
   const tabs=make('div','reader-tabs');
   tabs.append(button(basicLabel('learn'),()=>menu(page),'reader-tab'),button(tr(words.game)+' · '+games.length,()=>{items.scrollTop=active.offsetTop-items.clientHeight*.35},'reader-tab selected'));
   rail.append(tabs,items);
   let active;
   for(const c of cases){
     if(c===cases.find(y=>y[0]===c[0]))items.append(button(lessonTitle(c[0]-1),()=>menu(c[0]-1),'reader-chapter'));
     const link=button('',()=>open(c),'reader-link');
     link.append(make('strong','',shortTitle(c)),make('small','',identity(c)));
     if(c===current){link.setAttribute('aria-current','step');active=link}
     items.append(link)
   }
   requestAnimationFrame(()=>{if(active?.isConnected)items.scrollTop=active.offsetTop-items.clientHeight*.35});
   stage.append(boardBox,nav);grid.classList.add('reader-grid');grid.append(stage,panel);
   layout.append(rail,grid);app.append(heading,layout);
   const pos=cases.indexOf(current);
   const nextStudy=()=>cases[pos+1]?open(cases[pos+1]):menu(page);
   const tools=[
     ['|‹',()=>jump(0),t('startPosition')],['‹',()=>jump(ply-1,branch),basicLabel('previous')],
     ['›',()=>jump(ply+1,branch),basicLabel('forward')],['›|',()=>jump(state().length-1,branch),tr(words.full)],
     [t('next'),nextStudy,t('next')]
   ].map(([txt,fn,tip])=>{const el=button(txt,fn,'reader-control');el.title=tip;el.setAttribute('aria-label',tip);nav.append(el);return el});
   const puzzle=new Chess(main[at].fen);
   function reveal(san){pick=san;shown=true;ply=at+1;branch=-1;paintPanel()}
   function guess(from,to){
     if(shown||mode!=='seminar'||current!==cases[pos])return;
     const legal=puzzle.moves({verbose:true}).filter(m=>m.from===from&&m.to===to);
     const m=legal.find(m=>m.san===main[at+1].m.san)||legal[0];
     if(m)reveal(m.san)
   }
   const color=main[at].fen.split(' ')[1];
   const state=()=>branch===-1?main:variations[branch];
   ground=LocalChessground.Chessground(boardBox,{fen:state()[ply].fen,viewOnly:false,premovable:{enabled:false},autoCastle:false,movable:{free:false,events:{after:guess}},orientation:color==='w'?'white':'black',coordinates:saved.coordinates!=='hide',drawable:{enabled:false},animation:{enabled:true,duration:185}});
   function jump(index,which=-1){
     branch=which;ply=index;
     const {fen,m}=state()[ply],b=new Chess(fen);
     const canPlay=!shown&&ply===at&&branch===-1;
     const side=b.turn()==='w'?'white':'black';
     ground.set({turnColor:side,movable:{color:canPlay?side:undefined,free:false,dests:canPlay?legalDestinations(b):new Map()},draggable:{enabled:canPlay},selectable:{enabled:canPlay},fen,lastMove:m?[m.from,m.to]:[],check:b.isCheck()?(b.turn()==='w'?'white':'black'):false});
     for(const el of panel.querySelectorAll('[data-step]'))el.setAttribute('aria-current',el.dataset.step===branch+'/'+ply?'step':'false');
     tools[0].disabled=tools[1].disabled=ply===0;
     tools[2].disabled=tools[3].disabled=shown?ply===state().length-1:ply===at;
     if(!shown)tools[3].onclick=()=>jump(at);
     else tools[3].onclick=()=>jump(state().length-1,branch);
     if(!shown)for(const e of panel.querySelectorAll('.study-choices button'))e.disabled=ply!==at;
     const mark=panel.querySelector('.study-full [aria-current=step]');
     if(mark&&mark.closest('details').open)mark.scrollIntoView({block:'nearest'});
     const position=panel.querySelector('.study-position');
     if(position)position.textContent=m?m.before.split(' ')[5]+(m.color==='b'?'...':'.')+m.san:t('startPosition');
     const turn=panel.querySelector('.task-side');
     turn.textContent=turnText(b.turn());turn.className='task-side '+(b.turn()==='w'?'white-side':'black-side');turn.hidden=b.isGameOver()||(g>=0&&which===-1&&index===main.length-1)
   }
   function notation(seq,from,to,which){
     const bar=make('div','study-score');
     for(let i=from+1;i<=to;i++){
       const b=renderNotation(button('',()=>jump(i,which),'button button-empty'),seq[i].m,i-from-1);
       b.dataset.step=which+'/'+i;bar.append(b)
     }
     return bar
   }
   function paintPanel(){
     panel.replaceChildren();
     panel.append(make('h2','',identity(current)),make('p','task-side'));
     if(!shown){
       panel.append(make('p','',language<3?tr(ask):law(theme)));
       panel.append(make('strong','',tr(words[g<0?'count':options.length?'ask':'predict'])));
       const choices=make('div','study-choices');

       for(const san of options)choices.append(button(san,()=>reveal(san),'button'));
       panel.append(choices,button(tr(words.show),()=>reveal(''),'button button-empty'));if(!options.length)choices.remove()
     }else{
       panel.append(make('strong','study-position'));
       if(pick&&pick!==main[at+1].m.san)panel.append(make('small','study-pick',tr(words.chose)+' · '+pick));
       panel.append(make('h3','',tr(words[g<0?'lab':'actual'])),notation(main,at,end,-1),make('p','',language<3?tr(note):options.length?concise[chapter].split('|')[language-3]:coachingNote(theme,true)||law(theme)));
       if(variations.length){
         panel.append(make('h3','',tr(words.analysis)));
         variations.forEach((v,i)=>{
           panel.append(notation(v,0,v.length-1,i));
           if(options.length&&language<3&&i===variations.length-1&&alternatives[chapter])panel.append(make('p','',tr(alternatives[chapter][1])))
         })
       }
       if(g>=0){
         const full=make('details','study-full');
         full.append(make('summary','',tr(words.full)+' · '+games[g][1]),button(t('startPosition'),()=>jump(0),'button button-empty'),notation(main,0,main.length-1,-1));
         panel.append(full)
       }
       const dest=pages[page].filter(id=>themeFor(id)===theme);
       const id=dest.find(id=>saved.attempts[id])||dest.find(id=>!completed(id))||dest[0];
       const footer=make('div','study-choices');
       footer.append(button(tr(words.reset),()=>{reset();paintPanel()},'button button-empty'));
       if(id)footer.append(button(saved.attempts[id]?t('resume'):t('start'),()=>topic(id),'button'));
       panel.append(footer)
     }
     jump(ply,branch);panel.scrollTop=0
   }
   paintPanel()
 }
 function badge(chapter){
   const c=cases.find(x=>x[0]===chapter);
   if(!c)return null;
   const g=c[1];
   return tr(words[g<0?'lab':'game'])+' · '+cases.filter(x=>x[0]===chapter).length
 }
 return {insert,view,badge}
})();
