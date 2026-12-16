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
 const alternateNotes={
 "9": "Pěšec f7 bere dámu.|Sotilas f7 lyö daamin.|Пешка f7 берёт ферзя.|Pion f7 bije hetmana.|Der Bauer f7 schlägt die Dame.|f7 のポーンがクイーンを取ります。",
 "10": "Jezdec d7 je nyní vázán dámou.|Nyt daami kiinnittää ratsun d7.|Теперь коня d7 связывает ферзь.|Teraz skoczka d7 wiąże hetman.|Jetzt fesselt die Dame den Springer d7.|今度はクイーンが d7 のナイトをピンします。",
 "13": "Bez šachu může dáma e5 ihned dobrat.|Ilman shakkia daami e5 voi lyödä takaisin.|Шаха нет, ферзь e5 сразу берёт в ответ.|Bez szacha hetman e5 może od razu odbić.|Ohne Schach kann die Dame e5 sofort zurückschlagen.|王手でないので e5 のクイーンが取り返せます。",
 "14": "Dáma stále kryje e4.|Daami suojaa yhä e4:ää.|Ферзь всё ещё защищает e4.|Hetman nadal broni e4.|Die Dame deckt noch e4.|クイーンがまだ e4 を守っています。",
 "16": "Pěšec g2 stále chrání krále.|Sotilas g2 suojaa yhä kuningasta.|Пешка g2 по-прежнему прикрывает короля.|Pion g2 nadal osłania króla.|Der Bauer g2 schützt weiter den König.|g2 のポーンがまだキングを守ります。",
 "17": "Střelec d6 může dobrat na e5.|Lähetti d6 voi lyödä takaisin e5:een.|Слон d6 берёт в ответ на e5.|Goniec d6 może odbić na e5.|Der Läufer d6 schlägt auf e5 zurück.|d6 のビショップが e5 で取り返せます。",
 "19": "Po dvou šachách stejná pozice. Věž zůstává na f1.|Kaksi shakkia palauttaa alkuaseman. Torni on yhä f1:ssä.|Два шаха повторяют позицию. Ладья осталась на f1.|Dwa szachy powtarzają pozycję. Wieża nadal stoi na f1.|Zwei Schachs wiederholen die Stellung. Der Turm bleibt auf f1.|2回王手しても元の局面で、ルークは f1 のままです。",
 "20": "Jezdec d7 stále blokuje věž.|Ratsu d7 estää edelleen tornin etenemisen.|Конь d7 всё ещё мешает ладье.|Skoczek d7 nadal blokuje wieżę.|Der Springer d7 blockiert weiter den Turm.|d7 のナイトがまだルークの道を塞ぎます。",
 "25": "Dáma e7 může dobrat na f6.|Daami e7 voi lyödä takaisin f6:een.|Ферзь e7 берёт в ответ на f6.|Hetman e7 może odbić na f6.|Die Dame e7 schlägt auf f6 zurück.|e7 のクイーンが f6 で取り返せます。"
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
 const shortTitle=c=>c.strategic?StrategyCourse.title(c.strategic).split(' · ')[0]:localized('themes.'+c[5]+'.0',courseLocales.themes[c[5]][0]);
 const identity=c=>c[1]<0?tr(words.lab):players[c[1]]+' · '+games[c[1]][0]+(c[1]===0||c.strategic?' · '+(Math.floor(c[2]/2)+1)+(c[2]%2?'…':'.'):'');
 const cache=new Map();
 function line(fen,moves){
   const b=new Chess(fen),states=[{fen:b.fen()}];
   for(const san of moves.split(' ')){
     const m=b.move(san);
     states.push({fen:b.fen(),m})
   }
   return states
 }
 const commentary=[
 "Po výměně na d1 tři pěšci přetíží věž.|Vaihto d1:ssä jättää tornin kolmea sotilasta vastaan.|После размена на d1 ладья не удержит три пешки.|Po wymianie na d1 wieża nie zatrzyma trzech pionów.|Nach dem Tausch auf d1 überfordern drei Bauern den Turm.|d1 で交換するとルークだけでは3つのポーンを止められません。",
 "Bd6 kryje e7 a e5 přeruší diagonálu dámy.|Bd6 hallitsee e7:ää ja e5 katkaisee daamin viistolinjan.|Bd6 берёт под контроль e7, а e5 перекрывает диагональ ферзя.|Bd6 kontroluje e7, a e5 zamyka przekątną hetmana.|Bd6 kontrolliert e7, e5 sperrt die Diagonale der Dame.|Bd6 で e7 を押さえ、e5 でクイーンの対角線を遮ります。",
 "Střelec šachuje a otvírá sloupec d pro věž.|Lähetti shakkaa ja avaa d-linjan tornille.|Слон даёт шах и открывает линию d для ладьи.|Goniec szachuje i otwiera wieży linię d.|Der Läufer gibt Schach und öffnet die d-Linie für den Turm.|ビショップが王手し、ルークの d 筋を開きます。",
 "Věž pronásleduje krále po sedmé řadě. Jezdec g5 kryje h7.|Torni ajaa kuningasta seitsemännellä rivillä. Ratsu g5 suojaa h7:ää.|Ладья гонит короля по седьмому ряду. Конь g5 защищает h7.|Wieża ściga króla po siódmej linii. Skoczek g5 broni h7.|Der Turm jagt den König auf der siebten Reihe. Der Springer g5 deckt h7.|ルークで7段目を追います。g5 のナイトが h7 を守ります。",
 "Dáma napadá c3. Po Qxb2 vnikne věž po sloupci d.|Daami uhkaa c3:a. Siirron Qxb2 jälkeen torni tunkeutuu d-linjaa pitkin.|Ферзь атакует c3. На Qxb2 ладья вторгается по линии d.|Hetman atakuje c3. Po Qxb2 wieża wdziera się linią d.|Die Dame greift c3 an. Nach Qxb2 dringt der Turm auf der d-Linie ein.|c3 を狙い、Qxb2 ならルークが d 筋から侵入します。",
 "Šachy na h2 a e8 ženou krále na diagonálu b5–d7.|Shakit h2:ssa ja e8:ssa ajavat kuninkaan viistolinjalle b5–d7.|Шахи на h2 и e8 загоняют короля на диагональ b5–d7.|Szachy na h2 i e8 kierują króla na przekątną b5–d7.|Schachs auf h2 und e8 treiben den König auf die Diagonale b5–d7.|h2 と e8 の王手でキングを b5–d7 の対角線に追います。",
 "a4 a Re4 získají dvě tempa útokem na dámu. Padne b7.|a4 ja Re4 voittavat kaksi tempoa uhkaamalla daamia. b7 putoaa.|a4 и Re4 дважды нападают на ферзя с темпом. Падает b7.|a4 i Re4 zyskują dwa tempa atakiem na hetmana. Pada b7.|a4 und Re4 greifen die Dame mit Tempo an. Dann fällt b7.|a4 と Re4 でクイーンを追い、b7 を取る時間を作ります。",
 "h6 předává tah. Střelec d3 a věž f2 svírají bílé figury.|h6 siirtää vuoron valkealle. Lähetti d3 ja torni f2 sitovat valkean nappulat.|h6 передаёт ход. Слон d3 и ладья f2 сковали белых.|h6 oddaje ruch. Goniec d3 i wieża f2 krępują białe figury.|h6 gibt den Zug ab. Läufer d3 und Turm f2 lähmen Weiß.|h6 で手番を渡します。d3 のビショップと f2 のルークが白の駒を縛ります。",
 "Po šachu střelec na e8 přeruší spojení d8–f8.|Shakin jälkeen lähetti e8 katkaisee yhteyden d8–f8.|После шаха слон на e8 перекрывает путь d8–f8.|Po szachu goniec na e8 odcina drogę d8–f8.|Nach dem Schach unterbricht der Läufer auf e8 die Verbindung d8–f8.|王手の後、ビショップを e8 に置き d8–f8 の連絡を断ちます。",
 "Střelec b7 kryje g2. Dáma míří přes b3 na f3.|Lähetti b7 suojaa g2:ta. Daami kiertää b3:n kautta f3:een.|Слон b7 защищает g2. Ферзь идёт через b3 на f3.|Goniec b7 broni g2. Hetman idzie przez b3 na f3.|Der Läufer b7 deckt g2. Die Dame gelangt über b3 nach f3.|b7 のビショップが g2 を守り、クイーンが b3 経由で f3 に向かいます。",
 "Oběť na g7 láká krále do šachu z f6. Bg6 bere f7.|Uhri g7:ssä houkuttelee kuninkaan shakkiin f6:sta. Bg6 peittää f7:n.|Жертва на g7 завлекает короля под шах с f6. Bg6 отнимает f7.|Ofiara na g7 wciąga króla pod szach z f6. Bg6 odbiera f7.|Das Opfer auf g7 lockt den König ins Schach von f6. Bg6 nimmt f7.|g7 で捨てて f6 から王手。Bg6 で f7 を封じます。",
 "Odchod jezdce z f7 otvírá šach po diagonále b3–g8.|Ratsu väistyy f7:stä ja avaa shakin viistolla b3–g8.|Конь уходит с f7 и открывает шах по диагонали b3–g8.|Skoczek opuszcza f7 i odsłania szach na przekątnej b3–g8.|Der Springer räumt f7 und öffnet das Schach auf b3–g8.|ナイトが f7 を空け、b3–g8 の対角線から開き王手です。",
 "d4 uvolní d5 pro šach střelcem z b7.|d4 vapauttaa d5:n lähetin shakille b7:stä.|d4 освобождает d5 для шаха слоном с b7.|d4 zwalnia d5 dla szacha gońcem z b7.|d4 räumt d5 für das Läuferschach von b7.|d4 で d5 を空け、b7 からビショップで王手します。",
 "Jezdec uvolní g6. Po blokádě zde střelec bere se šachem.|Ratsu vapauttaa g6:n. Lähetti lyö väliin tulleen sotilaan shakilla.|Конь освобождает g6. Слон берёт перекрывшую линию пешку с шахом.|Skoczek zwalnia g6. Goniec bije zasłaniającego piona z szachem.|Der Springer räumt g6. Der Läufer schlägt den dazwischengezogenen Bauern mit Schach.|ナイトが g6 を空け、合駒のポーンをビショップで取り王手を続けます。",
 "Qh4+ odláká krále z e1 před proměnou na f1.|Qh4+ ajaa kuninkaan pois e1:stä ennen korotusta f1:ssä.|Qh4+ прогоняет короля с e1 до превращения на f1.|Qh4+ wypędza króla z e1 przed promocją na f1.|Qh4+ vertreibt den König von e1 vor der Umwandlung auf f1.|f1 で昇格する前に Qh4+ でキングを e1 から追います。",
 "Věž h1 podporuje dámu po celém sloupci h.|Torni h1 tukee daamia koko h-linjalla.|Ладья h1 поддерживает ферзя по всей линии h.|Wieża h1 wspiera hetmana wzdłuż całej linii h.|Der Turm h1 stützt die Dame auf der ganzen h-Linie.|h1 のルークが h 筋の奥までクイーンを支えます。",
 "Po výměně věží obsadí d3 střelec krytý pěšcem c2.|Tornien vaihdon jälkeen lähetti tulee d3:een c2-sotilaan suojaan.|После размена ладей слон занимает d3 под защитой пешки c2.|Po wymianie wież goniec zajmuje d3 pod ochroną piona c2.|Nach dem Turmtausch besetzt der Läufer d3, gedeckt vom Bauern c2.|ルーク交換後、c2 のポーンが守る d3 にビショップを置きます。",
 "Po exf7 Kxf7 šachuje dáma z d7 po řadě.|Jatkon exf7 Kxf7 jälkeen daami shakkaa d7:stä vaakasuoraan.|После exf7 Kxf7 ферзь шахует с d7 по горизонтали.|Po exf7 Kxf7 hetman szachuje z d7 wzdłuż rzędu.|Nach exf7 Kxf7 gibt die Dame von d7 aus Schach auf der Reihe.|exf7 Kxf7 の後、d7 から横に王手します。",
 "Jezdec g4 kryje e3. Odtud střelec bere králi g1.|Ratsu g4 suojaa e3:a. Sieltä lähetti sulkee g1:n.|Конь g4 защищает e3. Оттуда слон отнимает g1.|Skoczek g4 broni e3. Stamtąd goniec odbiera g1.|Der Springer g4 deckt e3. Von dort nimmt der Läufer g1.|g4 のナイトが守る e3 からビショップが g1 を封じます。",
 "Jezdec na d5 šachuje a kryje matové pole c7.|Ratsu d5 shakkaa ja suojaa mattiruudun c7.|Конь d5 шахует и защищает поле мата c7.|Skoczek d5 szachuje i broni pola matowego c7.|Der Springer d5 gibt Schach und deckt das Mattfeld c7.|d5 のナイトは王手しながら詰みの地点 c7 を守ります。",
 "Vazba na dámu dovoluje Nxe5. Po Bxd1 přijde mat ve dvou.|Daamiin kiinnitetty ratsu voi siirtyä. Bxd1 sallii matin kahdella.|Связка с ферзём не запрещает Nxe5. На Bxd1 мат в два хода.|Związanie z hetmanem pozwala na Nxe5. Po Bxd1 mat w dwóch.|Die Fesselung an die Dame erlaubt Nxe5. Nach Bxd1 folgt Matt in zwei.|クイーンへのピンなので Nxe5 は合法。Bxd1 なら2手で詰みます。",
 "Šach jezdce na f3 nelze zakrýt.|Ratsun shakkia f3:sta ei voi torjua väliin siirtymällä.|От шаха конём с f3 нельзя закрыться.|Szacha skoczkiem z f3 nie można zasłonić.|Das Springerschach von f3 lässt sich nicht verstellen.|f3 からのナイトの王手は合駒で防げません。",
 "Věž opustí šestou řadu a nemůže vzít na g6.|Torni poistuu kuudennelta riviltä eikä voi lyödä g6:een.|Ладья уходит с шестого ряда и не может взять на g6.|Wieża opuszcza szósty rząd i nie może bić na g6.|Der Turm verlässt die sechste Reihe und kann auf g6 nicht schlagen.|ルークが6段目を離れると g6 で取れません。",
 "Pěšec c2 brání dámě v návratu na c1.|Sotilas c2 estää daamin paluun c1:een.|Пешка c2 мешает ферзю вернуться на c1.|Pion c2 blokuje powrót hetmana na c1.|Der Bauer c2 versperrt der Dame den Rückweg nach c1.|c2 のポーンがクイーンの c1 への帰路を塞ぎます。",
 "Střelec opustí g2 a přestane krýt f3.|Lähetti lähtee g2:sta eikä enää suojaa f3:a.|Слон покидает g2 и больше не защищает f3.|Goniec opuszcza g2 i przestaje bronić f3.|Der Läufer verlässt g2 und deckt f3 nicht mehr.|ビショップが g2 を離れ、f3 の守りが消えます。",
 "Pěšec e4 kryje dámu na d3.|Sotilas e4 suojaa daamia d3:ssa.|Пешка e4 защищает ферзя на d3.|Pion e4 broni hetmana na d3.|Der Bauer e4 deckt die Dame auf d3.|e4 のポーンが d3 のクイーンを守ります。",
 "Dvojí šach z f3 a e7. Král nemá ústup.|Kaksoisshakki f3:sta ja e7:stä. Kuningas ei pääse pakoon.|Двойной шах с f3 и e7. Королю некуда идти.|Podwójny szach z f3 i e7. Król nie ma ucieczki.|Doppelschach von f3 und e7. Der König hat kein Fluchtfeld.|f3 と e7 からの両王手。キングに逃げ場がありません。",
 "Po oběti dámy kryje pěšce f7 jezdec g5.|Daamiuhrin jälkeen ratsu g5 suojaa f7-sotilasta.|После жертвы ферзя конь g5 защищает пешку f7.|Po ofierze hetmana skoczek g5 broni piona f7.|Nach dem Damenopfer deckt der Springer g5 den Bauern f7.|クイーンを捨てた後、g5 のナイトが f7 のポーンを守ります。",
 "Pěšec uvolní diagonálu c8–g4. Matuje i d5.|Sotilas avaa viiston c8–g4. Myös d5 on matti.|Пешка открывает диагональ c8–g4. Ход d5 тоже ставит мат.|Pion otwiera przekątną c8–g4. Także d5 matuje.|Der Bauer öffnet die Diagonale c8–g4. Auch d5 setzt matt.|ポーンが c8–g4 を開きます。d5 でも詰みます。",
 "Střelec na b4 šachuje a otvírá šach dámy e8.|Lähetti b4 shakkaa ja avaa samalla daamin shakin e8:sta.|Слон b4 шахует и открывает шах ферзя e8.|Goniec b4 szachuje i odsłania szach hetmana e8.|Der Läufer b4 gibt Schach und öffnet das Schach der Dame e8.|b4 のビショップが王手し、同時に e8 のクイーンの王手を開きます。",
 "Jezdec c6 žene krále na d3, druhý matuje z c5.|Ratsu c6 ajaa kuninkaan d3:een, toinen matittaa c5:stä.|Конь c6 гонит короля на d3, второй матует с c5.|Skoczek c6 goni króla na d3, drugi matuje z c5.|Der Springer c6 treibt den König nach d3, der andere setzt von c5 matt.|c6 のナイトで d3 に追い、もう一方が c5 から詰めます。",
 "Jezdec c6 kryje e7 a d8. Druhý matuje z c7.|Ratsu c6 suojaa e7:n ja d8:n. Toinen matittaa c7:stä.|Конь c6 контролирует e7 и d8. Второй матует с c7.|Skoczek c6 kontroluje e7 i d8. Drugi matuje z c7.|Der Springer c6 kontrolliert e7 und d8. Der andere setzt von c7 matt.|c6 のナイトで e7 と d8 を押さえ、もう一方が c7 から詰めます。",
 "Dáma odlákána z b4 již nemůže vzít střelce c5.|Daami houkutellaan pois b4:stä, joten se ei voi lyödä lähettiä c5:ssä.|Ферзь отвлечён с b4 и не может взять слона c5.|Hetman odciągnięty z b4 nie może zbić gońca c5.|Die Dame wird von b4 abgelenkt und kann den Läufer c5 nicht schlagen.|クイーンを b4 からそらすと c5 のビショップを取れません。",
 "Oběť na h7 vyláká krále. Střelec f6 kryje h8.|Uhri h7:ssä houkuttelee kuninkaan esiin. Lähetti f6 suojaa h8:n.|Жертва на h7 выманивает короля. Слон f6 защищает h8.|Ofiara na h7 wyciąga króla. Goniec f6 broni h8.|Das Opfer auf h7 lockt den König heraus. Der Läufer f6 deckt h8.|h7 で捨ててキングを誘い出します。f6 のビショップが h8 を守ります。",
 "Po hxg5 bere střelec z c1. Lze i obrátit pořadí obětí.|Siirron hxg5 jälkeen lähetti lyö c1:stä. Myös päinvastainen järjestys toimii.|После hxg5 бьёт слон с c1. Можно поменять порядок жертв.|Po hxg5 bije goniec z c1. Można też odwrócić kolejność ofiar.|Nach hxg5 schlägt der Läufer von c1. Auch die umgekehrte Reihenfolge gewinnt.|hxg5 の後 c1 のビショップで取ります。逆の順でも詰みます。",
 "Pěšec g2 je odlákán na f3, které kryje jezdec e5.|Sotilas g2 houkutellaan f3:een, jota ratsu e5 suojaa.|Пешка g2 завлечена на f3 под удар коня e5.|Pion g2 trafia na f3 kontrolowane przez skoczka e5.|Der Bauer g2 wird nach f3 gelenkt, das der Springer e5 deckt.|g2 のポーンを e5 のナイトが利く f3 に誘います。",
 "Pěšec f2 bere e1 i g1. Střelec matuje z h3.|Sotilas f2 sulkee e1:n ja g1:n. Lähetti matittaa h3:sta.|Пешка f2 отнимает e1 и g1. Слон матует с h3.|Pion f2 odbiera e1 i g1. Goniec matuje z h3.|Der Bauer f2 nimmt e1 und g1. Der Läufer setzt von h3 matt.|f2 のポーンが e1 と g1 を封じ、h3 のビショップで詰めます。",
 "Po hxg6 se střelec dostane z d3 na g6 s matem.|Siirron hxg6 jälkeen lähetti matittaa d3:sta g6:een.|После hxg6 слон с d3 матует на g6.|Po hxg6 goniec z d3 matuje na g6.|Nach hxg6 setzt der Läufer von d3 auf g6 matt.|hxg6 の後 d3 のビショップが g6 で取って詰みます。",
 "Dvojí šach na g6 připraví braní věže na h8.|Kaksoisshakki g6:ssa valmistelee tornin lyöntiä h8:ssa.|Двойной шах с ходом на g6 готовит взятие ладьи h8.|Podwójny szach po Ng6 przygotowuje zbicie wieży h8.|Das Doppelschach nach Ng6 bereitet den Schlag auf h8 vor.|Ng6 の両王手で h8 のルークを取る準備をします。",
 "Dáma láká krále na e8. Jezdci šachují postupně z f6 a f7.|Daami houkuttelee kuninkaan e8:aan. Ratsut shakkaavat vuorotellen f6:sta ja f7:stä.|Ферзь завлекает короля на e8. Кони по очереди шахуют с f6 и f7.|Hetman wciąga króla na e8. Skoczki kolejno szachują z f6 i f7.|Die Dame lockt den König nach e8. Die Springer geben nacheinander Schach von f6 und f7.|クイーンで e8 に誘い、2頭のナイトが f6、f7 の順に王手します。",
 "Oběť na h7 odstraní obránce g6. Qf7 matuje ihned.|Uhri h7:ssä poistaa g6:n puolustajan. Qf7 matittaa heti.|Жертва на h7 устраняет защитника g6. Qf7 сразу ставит мат.|Ofiara na h7 usuwa obrońcę g6. Qf7 matuje od razu.|Das Opfer auf h7 beseitigt den Verteidiger von g6. Qf7 setzt sofort matt.|h7 で捨てて g6 の守りを外します。Qf7 なら即詰みです。",
 "Jezdec g3 šachuje a kryje h1 pro věž.|Ratsu g3 shakkaa ja suojaa h1:n tornille.|Конь g3 шахует и защищает h1 для ладьи.|Skoczek g3 szachuje i broni h1 dla wieży.|Der Springer g3 gibt Schach und deckt h1 für den Turm.|g3 のナイトが王手しながらルークの着地点 h1 を守ります。",
 "Po Nxe2 jezdec z c3 již nekryje e1.|Siirron Nxe2 jälkeen c3-ratsu ei enää suojaa e1:tä.|После Nxe2 конь с c3 уже не защищает e1.|Po Nxe2 skoczek z c3 nie broni już e1.|Nach Nxe2 deckt der Springer von c3 e1 nicht mehr.|Nxe2 で c3 のナイトが移動し、e1 の守りが消えます。"
];
 const comparisons={"27": "Be2 Nxf3+ Bxf3 Bxf3", "35": "d5#", "33": "gxf6 Qe2 Qb4+ c3", "36": "Qf7 Nxa8 Bd6 Be2", "45": "Nc6+", "48": "f5 Nh2 dxc5 g3", "15": "Qe6+ Kh8", "30": "Qxa1 Bxa1 Bxd2+ Kxd2", "39": "Nd5+ Ke8 Nxb4 Bxf3", "42": "Nxf3 Qxg3 Nxg1+ Ke1", "14": "a5 a3 Qd8 axb4", "17": "a3 Red8 Rxg7 Kxg7", "31": "Nxe5 d4 Nxf1 Bf4", "41": "Bg5+ hxg5 Qxg5#", "47": "Qf7#", "7": "Bh4", "16": "Rb2 Kf1 Rxg2 Qh7", "34": "e7 Qxe7 Bxe7 Bd7", "40": "Qh5 Rd8 Qh6 Nf5", "28": "d5 d3 Bg4 f3", "29": "exf4 g4 Bh4 Bg7", "32": "Qf6 Qxf6", "37": "Bxh4", "38": "O-O-O f5 Nc6+ Ke8", "43": "Bg4 h3 fxe2 Nxe2", "44": "Qxf3 Qa5+ Bd2 Qd5", "46": "Qf6 Qxe5 Qxe5 Rg8", "49": "Nf5 Bxf7+ Ke7 Qb4+"};
 const questions=[
 '哪一步可以腾出 @，让后面的棋子加入？|哪一步可以騰出 @，讓後面的棋子加入？|How can you clear @ to bring another piece into play?|Jak uvolnit @ a zapojit další figuru?|Miten vapautat ruudun @ toiselle nappulalle?|Как освободить @ и ввести в игру другую фигуру?|Jak zwolnić @ i włączyć do gry kolejną figurę?|Wie räumst du @, um eine weitere Figur ins Spiel zu bringen?|@ を空けて別の駒を働かせるには？',
 '谁在守 @？怎样引开它？|誰在守 @？怎樣引開它？|Who guards @? How could you draw that defender away?|Kdo kryje @? Jak ho odlákat?|Kuka suojaa ruutua @? Miten houkuttelet sen pois?|Кто защищает @? Как отвлечь защитника?|Kto broni @? Jak odciągnąć obrońcę?|Wer deckt @? Wie lenkst du den Verteidiger ab?|@ を守る駒はどれですか？どうそらしますか？',
 '如果王走到 @，下一将从哪里来？|如果王走到 @，下一將從哪裡來？|If the king reaches @, where can the next check come from?|Pokud král přijde na @, odkud přijde další šach?|Jos kuningas päätyy ruutuun @, mistä seuraava shakki tulee?|Если король попадёт на @, откуда дать следующий шах?|Jeśli król trafi na @, skąd dać następnego szacha?|Wenn der König nach @ gelangt, woher kommt das nächste Schach?|キングが @ に来たら、次はどこから王手しますか？',
 '哪枚棋子能支援 @ 上的进攻？|哪枚棋子能支援 @ 上的進攻？|Which piece can support the attack on @?|Která figura podpoří útok na @?|Mikä nappula voi tukea hyökkäystä ruutuun @?|Какая фигура поддержит атаку на @?|Która figura wesprze atak na @?|Welche Figur unterstützt den Angriff auf @?|@ への攻撃を支える駒はどれですか？',
 '比较 @ 的两种吃法。全部回吃后还剩什么？|比較 @ 的兩種吃法。全部回吃後還剩什麼？|Compare the captures on @. What remains after all recaptures?|Porovnejte braní na @. Co zůstane po výměnách?|Vertaa lyöntejä ruutuun @. Mitä vaihtojen jälkeen jää?|Сравните взятия на @. Что останется после разменов?|Porównaj bicia na @. Co zostanie po wymianach?|Vergleiche die Schlagzüge auf @. Was bleibt nach dem Abtausch?|@ での取り方を比較しましょう。交換の後に何が残りますか？',
 '怎样限制 @ 上棋子的活动？|怎樣限制 @ 上棋子的活動？|How can you restrict the piece on @?|Jak omezit figuru na @?|Miten rajoitat ruudun @ nappulaa?|Как ограничить фигуру на @?|Jak ograniczyć figurę na @?|Wie schränkst du die Figur auf @ ein?|@ の駒の動きをどう制限しますか？',
 '哪一步同时威胁 @？|哪一步同時威脅 @？|Which move threatens both @?|Který tah napadne současně @?|Mikä siirto uhkaa molempia ruutuja @?|Как одновременно напасть на @?|Jak jednocześnie zaatakować @?|Welcher Zug greift beide Ziele an (@)?|@ を同時に狙う手は？',
 '怎样让 @ 的兵更接近升变？|怎樣讓 @ 的兵更接近升變？|How can you bring the @ pawn closer to promotion?|Jak přiblížit pěšce @ k proměně?|Miten saat sotilaan @ lähemmäs korotusta?|Как приблизить пешку @ к превращению?|Jak zbliżyć piona @ do promocji?|Wie bringst du den Bauern @ näher an die Umwandlung?|@ のポーンを昇格に近づけるには？'
 ];
 const cues='0b1 4d7 6b7/e7 4b5 0f3 0d5 0d7 2d8 0d3 0f7 0g6 0e5 0e7 0e5 3h1 1e4 3c3 3f8 3c1 1c5 3f3 0g2 5g3 5b5 5h1 2g7 1f3 3g5 1g6 7e4 7g3 7e6 3h3 3h7 2e6 3g2 3h7 3e3 2e7 3f7 2h7 1d8 3f3 1g6 2e2 2d3 2e8 3h3 3g6 2e8 1e7 3e7 3d3 1e1'.split(' ');
 const winter=[
 [
  "bishop",
  17,
  "c5 Nd5 g5",
  "白方想用 d4 打开中心。让哪一枚兵再控制一次 d4，同时给 d5 留一个看似诱人的落点？|白方想用 d4 打開中心。讓哪一枚兵再控制一次 d4，同時給 d5 留一個看似誘人的落點？|White wants to open the centre with d4. Which pawn can add control of d4 while leaving d5 inviting for the knight?|Bílý chce otevřít centrum tahem d4. Který pěšec posílí kontrolu d4 a přitom nechá jezdci lákavé d5?|Valkea haluaa avata keskustan siirrolla d4. Mikä sotilas vahvistaa d4:n hallintaa ja jättää ratsulle houkuttelevan d5:n?|Белые хотят вскрыть центр ходом d4. Какой пешкой усилить контроль над d4 и оставить коню заманчивое поле d5?|Białe chcą otworzyć centrum ruchem d4. Który pion wzmocni kontrolę d4 i zostawi skoczkowi kuszące d5?|Weiß will mit d4 das Zentrum öffnen. Welcher Bauer verstärkt die Kontrolle über d4 und lässt dem Springer das verlockende Feld d5?|白は d4 で中央を開こうとしています。d4 の支配を強め、ナイトには魅力的な d5 を残すポーンの手は何ですか。",
  "9…c5 后，c5 与 e5 两兵一起控制 d4。白马若跳到 d5 会攻击 f6，但先算黑方能否赶走 h4 的象。|9…c5 後，c5 與 e5 兩兵一起控制 d4。白馬若跳到 d5 會攻擊 f6，但先算黑方能否趕走 h4 的象。|After 9…c5 the pawns on c5 and e5 both cover d4. A knight on d5 would attack f6. Before jumping, check whether Black can drive off the h4 bishop.|Po 9…c5 kryjí d4 pěšci c5 a e5. Jezdec z d5 napadne f6, ale může černý předtím zahnat střelce h4?|Siirron 9…c5 jälkeen c5 ja e5 hallitsevat d4:ää. Ratsu hyökkäisi d5:stä f6:een. Tarkista ensin, voiko musta häätää lähetin h4:stä.|После 9…c5 пешки c5 и e5 контролируют d4. Конь с d5 нападёт на f6, но сначала проверьте, может ли соперник прогнать слона h4.|Po 9…c5 piony c5 i e5 kontrolują d4. Skoczek z d5 zaatakuje f6. Sprawdź najpierw, czy czarne mogą przegonić gońca h4.|Nach 9…c5 decken c5 und e5 das Feld d4. Von d5 aus greift der Springer f6 an. Prüfe vorher, ob Schwarz den Läufer h4 vertreiben kann.|9…c5 の後は c5 と e5 のポーンが d4 を押さえます。ナイトは d5 から f6 を狙えますが、その前に黒が h4 のビショップを追えるか読みましょう。"
 ],
 [
  "bishop",
  19,
  "g5 Nxg5 Nxd5 exd5 hxg5 Bxg5 Qxg5",
  "白马已到 d5。用兵切断 h4 象的牵制。若另一匹马吃兵，黑方能吃掉哪枚白子？|白馬已到 d5。用兵切斷 h4 象的牽制。若另一匹馬吃兵，黑方能吃掉哪枚白子？|The knight has arrived on d5. Break the h4 bishop’s pin with a pawn. If White takes with the other knight, what can Black capture?|Jezdec už je na d5. Zrušte pěšcem vazbu střelce h4. Co může černý vzít po braní druhým jezdcem?|Ratsu on nyt d5:ssä. Katkaise h4-lähetin kiinnitys sotilaalla. Jos toinen ratsu lyö, mitä musta voi ottaa?|Конь уже на d5. Перекройте пешкой связку слона h4. Что возьмут чёрные, если второй конь заберёт пешку?|Skoczek jest na d5. Przerwij pionem związanie przez gońca h4. Co czarne mogą zbić po biciu drugim skoczkiem?|Der Springer steht auf d5. Unterbrich die Fesselung des Läufers h4 mit einem Bauern. Was kann Schwarz nach dem Schlagen mit dem anderen Springer nehmen?|ナイトが d5 に来ました。ポーンで h4 のビショップのピンを断ちましょう。白がもう一方のナイトで取れば、黒は何を取れますか。",
  "10…g5 挡住象，f6 马恢复自由。11.Nxg5 Nxd5 后，黑方还威胁吃 g5 马。实战白方先在 f6 交换，再把象撤到 g3。|10…g5 擋住象，f6 馬恢復自由。11.Nxg5 Nxd5 後，黑方還威脅吃 g5 馬。實戰白方先在 f6 交換，再把象撤到 g3。|10…g5 cuts off the bishop and frees the f6 knight. After 11.Nxg5 Nxd5 the knight on g5 is still attacked. White traded on f6 before retreating the bishop to g3.|10…g5 přeruší diagonálu a uvolní jezdce f6. Po 11.Nxg5 Nxd5 je jezdec g5 stále napaden. Bílý vyměnil na f6 a ustoupil střelcem na g3.|10…g5 katkaisee lähetin linjan ja vapauttaa f6-ratsun. Jatkon 11.Nxg5 Nxd5 jälkeen ratsu g5 on yhä uhattuna. Pelissä valkea vaihtoi f6:ssa ja perääntyi lähetillä g3:een.|10…g5 перекрывает диагональ и освобождает коня f6. После 11.Nxg5 Nxd5 конь g5 под ударом. В партии белые разменялись на f6 и отвели слона на g3.|10…g5 zasłania gońca i uwalnia skoczka f6. Po 11.Nxg5 Nxd5 skoczek g5 nadal jest atakowany. W partii białe wymieniły na f6 i cofnęły gońca na g3.|10…g5 unterbricht die Diagonale und befreit den Springer f6. Nach 11.Nxg5 Nxd5 hängt der Springer g5. Weiß tauschte auf f6 und zog den Läufer nach g3 zurück.|10…g5 で対角線を遮り f6 のナイトが自由になります。11.Nxg5 Nxd5 でも g5 のナイトは攻撃されています。実戦では白は f6 で交換し、ビショップを g3 に引きました。"
 ],
 [
  "bishop",
  23,
  "Bg4 h3 Bxf3 Qxf3 Qxf3 gxf3",
  "白象在 g3，哪一枚黑子能牵制 f3 马，再通过交换让白兵堵住象的退路？|白象在 g3，哪一枚黑子能牽制 f3 馬，再透過交換讓白兵堵住象的退路？|The bishop is on g3. Pin the f3 knight, then calculate how exchanges can make White’s own pawns block the bishop’s way out.|Střelec stojí na g3. Svažte jezdce f3 a spočítejte, jak výměny zablokují střelce vlastními pěšci.|Lähetti on g3:ssa. Kiinnitä ratsu f3 ja laske, miten vaihdot tukkivat lähetin reitin valkean omilla sotilailla.|Слон стоит на g3. Свяжите коня f3 и рассчитайте, как после разменов свои же пешки помешают слону выйти.|Goniec stoi na g3. Zwiąż skoczka f3 i oblicz, jak po wymianach własne piony ograniczą gońca.|Der Läufer steht auf g3. Fessle den Springer f3 und berechne, wie nach dem Tausch weiße Bauern dem Läufer den Ausweg versperren.|ビショップは g3 にいます。f3 のナイトをピンし、交換で白自身のポーンがビショップの道をふさぐ手順を読みましょう。",
  "12…Bg4 把马钉在后前面。交换到 15.gxf3，f2 兵挡着白象。白方若想让它走 f4，还得解决 e5 和 g5 两兵的控制。|12…Bg4 把馬釘在后前面。交換到 15.gxf3，f2 兵擋著白象。白方若想讓它走 f4，還得解決 e5 和 g5 兩兵的控制。|12…Bg4 pins the knight to the queen. After the exchanges ending in 15.gxf3, the f2 pawn obstructs the bishop. The e5 and g5 pawns make f4 unsafe.|12…Bg4 váže jezdce k dámě. Po výměnách až do 15.gxf3 překáží střelci pěšec f2. Pole f4 hlídají pěšci e5 a g5.|12…Bg4 kiinnittää ratsun daamiin. Vaihtojen jälkeen 15.gxf3 jättää f2-sotilaan lähetin tielle. Sotilaat e5 ja g5 hallitsevat f4:ää.|12…Bg4 связывает коня с ферзём. После разменов и 15.gxf3 слону мешает пешка f2. Поле f4 контролируют пешки e5 и g5.|12…Bg4 wiąże skoczka z hetmanem. Po wymianach i 15.gxf3 pion f2 blokuje gońca. Pole f4 kontrolują piony e5 i g5.|12…Bg4 fesselt den Springer an die Dame. Nach den Abtäuschen bis 15.gxf3 blockiert der Bauer f2 den Läufer. Die Bauern e5 und g5 decken f4.|12…Bg4 はナイトをクイーンに対してピンします。交換後の 15.gxf3 で f2 のポーンがビショップの道をふさぎます。f4 は e5 と g5 のポーンが押さえます。"
 ],
 [
  "eMinor",
  37,
  "Rfb8 hxg5 hxg5",
  "白方推 h4，要打开 h 线。若 h 兵交换后白象仍被困住，怎样让两辆黑车分别在 a、b 线支持突破？|白方推 h4，要打開 h 線。若 h 兵交換後白象仍被困住，怎樣讓兩輛黑車分別在 a、b 線支持突破？|White threatens to open the h-file. If the exchange leaves the bishop stranded, how can the rooks support a break from the a- and b-files?|Bílý chce otevřít sloupec h. Pokud střelec po výměně zůstane uvězněný, jak postavíte věže na sloupce a a b k průlomu?|Valkea uhkaa avata h-linjan. Jos lähetti jää vaihtojen jälkeenkin loukkuun, miten tornit tukevat läpimurtoa a- ja b-linjoilta?|Белые хотят вскрыть линию h. Если размен не освободит слона, как расставить ладьи на линиях a и b для прорыва?|Białe chcą otworzyć linię h. Jeśli wymiana nie uwolni gońca, jak ustawić wieże na liniach a i b, by wesprzeć przełom?|Weiß will die h-Linie öffnen. Wenn der Läufer nach dem Tausch eingesperrt bleibt, wie unterstützen beide Türme den Durchbruch von der a- und b-Linie aus?|白は h ファイルを開こうとしています。交換してもビショップが働けないなら、黒はルークを a、b ファイルにどう配置して突破を支えますか。",
  "19…Rfb8 留下 a8 车，准备 …b5。20.hxg5 hxg5 后，新的 g5 兵仍控制 h4 和 f4。白方打开了线，却没有解放象。|19…Rfb8 留下 a8 車，準備 …b5。20.hxg5 hxg5 後，新的 g5 兵仍控制 h4 和 f4。白方打開了線，卻沒有解放象。|19…Rfb8 keeps the a8 rook in place and prepares …b5. After 20.hxg5 hxg5 a new pawn on g5 still covers h4 and f4. The file opens but the bishop stays trapped.|19…Rfb8 nechá věž a8 na místě a připraví …b5. Po 20.hxg5 hxg5 nový pěšec g5 stále kryje h4 a f4. Sloupec se otevřel, střelec ne.|19…Rfb8 jättää a8-tornin paikalleen ja valmistelee siirtoa …b5. Jatkon 20.hxg5 hxg5 jälkeen uusi g5-sotilas hallitsee h4:ää ja f4:ää. Linja aukesi, lähetti jäi loukkuun.|19…Rfb8 оставляет ладью a8 на месте и готовит …b5. После 20.hxg5 hxg5 новая пешка g5 держит h4 и f4. Линия открылась, но слон не вышел.|19…Rfb8 pozostawia wieżę a8 na miejscu i przygotowuje …b5. Po 20.hxg5 hxg5 nowy pion g5 nadal kontroluje h4 i f4. Linia się otworzyła, lecz goniec pozostał uwięziony.|19…Rfb8 lässt den Turm a8 stehen und bereitet …b5 vor. Nach 20.hxg5 hxg5 deckt ein neuer Bauer g5 weiterhin h4 und f4. Die Linie ist offen, der Läufer bleibt eingesperrt.|19…Rfb8 で a8 のルークを残し …b5 を準備します。20.hxg5 hxg5 の後も新たな g5 のポーンが h4 と f4 を守ります。ファイルは開いてもビショップは動けません。"
 ],
 [
  "eMinor",
  45,
  "c4 bxc4 bxc4 dxc4 Rb4",
  "白车在 a 线叠好。怎样同时攻击 b3 和 d3，诱使白兵让出 b 线？|白車在 a 線疊好。怎樣同時攻擊 b3 和 d3，誘使白兵讓出 b 線？|The white rooks are doubled on the a-file. Attack b3 and d3 at once to tempt a pawn off the b-file.|Bílé věže stojí za sebou na sloupci a. Napadněte b3 a d3 zároveň a vylákejte pěšce ze sloupce b.|Valkean tornit ovat peräkkäin a-linjalla. Hyökkää yhtä aikaa ruutuihin b3 ja d3 houkutellaksesi sotilaan pois b-linjalta.|Белые сдвоили ладьи по линии a. Нападите сразу на b3 и d3, чтобы выманить пешку с линии b.|Białe zdwoiły wieże na linii a. Zaatakuj jednocześnie b3 i d3, by odciągnąć piona z linii b.|Die weißen Türme stehen auf der a-Linie hintereinander. Greife b3 und d3 zugleich an, um den b-Bauern von seiner Linie wegzulocken.|白のルークは a ファイルに重なっています。b3 と d3 を同時に狙い、b ファイルのポーンを誘い出しましょう。",
  "23…c4! 24.bxc4 bxc4 25.dxc4 Rb4 同时攻击 a4 和 c4。实战 24.axb5 cxb3，黑车随后沿 b 线侵入。白象还在 g3。|23…c4! 24.bxc4 bxc4 25.dxc4 Rb4 同時攻擊 a4 和 c4。實戰 24.axb5 cxb3，黑車隨後沿 b 線侵入。白象還在 g3。|23…c4! 24.bxc4 bxc4 25.dxc4 Rb4 hits both a4 and c4. In the game 24.axb5 cxb3 let the rook invade down the b-file. The bishop was still on g3.|Po 23…c4! 24.bxc4 bxc4 25.dxc4 Rb4 visí a4 i c4. V partii po 24.axb5 cxb3 pronikla věž po sloupci b. Střelec byl stále na g3.|23…c4! 24.bxc4 bxc4 25.dxc4 Rb4 uhkaa sekä a4:ää että c4:ää. Pelissä 24.axb5 cxb3 päästi tornin b-linjalle. Lähetti oli yhä g3:ssa.|После 23…c4! 24.bxc4 bxc4 25.dxc4 Rb4 под ударом a4 и c4. В партии после 24.axb5 cxb3 ладья вторглась по линии b. Слон всё ещё стоял на g3.|Po 23…c4! 24.bxc4 bxc4 25.dxc4 Rb4 atakuje a4 i c4. W partii po 24.axb5 cxb3 wieża wdarła się po linii b. Goniec nadal stał na g3.|Nach 23…c4! 24.bxc4 bxc4 25.dxc4 Rb4 hängen a4 und c4. In der Partie drang der Turm nach 24.axb5 cxb3 über die b-Linie ein. Der Läufer stand immer noch auf g3.|23…c4! 24.bxc4 bxc4 25.dxc4 Rb4 で a4 と c4 を狙います。実戦では 24.axb5 cxb3 の後、ルークが b ファイルから侵入しました。ビショップはまだ g3 にいます。"
 ]
];
 function connect(lookup){
   for(const [theme,p,branch,ask,note] of winter){
     const id='plan_'+theme+'~1',chapter=lookup(id)+1;
     if(!chapter||cases.some(c=>c[1]===3&&c[2]===p))continue;
     const c=[chapter,3,p,null,p+1,id,null,ask,note,[branch]];
     c.decision=true;c.strategic=id;cases.push(c)
   }
 }
 const cueRows=new Map(cases.map((c,i)=>[c,cues[i]]));
 const decisionsByGame=[
 [
  3,
  7,
  "dxe5 Qxd8+ Kxd8 Nxe5",
  "黑方若立即用兵回吃，白后能否先换后，解除对马的牵制？怎样保住子力？|黑方若立即用兵回吃，白后能否先換后，解除對馬的牽制？怎樣保住子力？|If Black recaptures with the pawn, can White trade queens to unpin the knight? Keep material level.|Po dobrání pěšcem může bílý vyměnit dámy a zrušit vazbu jezdce. Jak udržet materiální rovnováhu?|Jos otat sotilaalla takaisin, voiko valkea vaihtaa daamit ja vapauttaa ratsun kiinnityksestä? Säilytä materiaalitasapaino.|После взятия пешкой белые могут разменять ферзей и развязать коня. Как сохранить материальное равенство?|Po odbiciu pionem białe mogą wymienić hetmany i uwolnić skoczka. Jak zachować równowagę materialną?|Kann Weiß nach dem Schlagen mit dem Bauern die Damen tauschen und den Springer entfesseln? Halte das Material im Gleichgewicht.|ポーンで取り返すと、クイーン交換でナイトのピンが外れます。どうすれば駒損を防げますか。",
  "4…Bxf3 先换掉能吃 e5 的马。5.Qxf3 后黑兵才回吃。若先吃 e5，白后沿 d 线将军，换后再吃兵。|4…Bxf3 先換掉能吃 e5 的馬。5.Qxf3 後黑兵才回吃。若先吃 e5，白后沿 d 線將軍，換后再吃兵。|4…Bxf3 removes the knight that could take e5. After 5.Qxf3 Black recaptures. Taking on e5 first allows a queen trade with check and costs a pawn.|4…Bxf3 odstraní jezdce, který by vzal na e5. Po 5.Qxf3 černý dobere. Okamžité braní na e5 dovolí výměnu dam se šachem a ztratí pěšce.|4…Bxf3 poistaa e5:tä uhkaavan ratsun. Siirron 5.Qxf3 jälkeen musta ottaa takaisin. Heti e5:een lyöminen sallii daamien vaihdon shakilla ja maksaa sotilaan.|4…Bxf3 устраняет коня, готового взять на e5. После 5.Qxf3 чёрные отыгрывают пешку. Если сразу взять на e5, белые разменяют ферзей с шахом и выиграют пешку.|4…Bxf3 usuwa skoczka atakującego e5. Po 5.Qxf3 czarne odbijają. Natychmiastowe bicie na e5 pozwala wymienić hetmany z szachem i kosztuje piona.|4…Bxf3 beseitigt den Springer, der auf e5 schlagen könnte. Nach 5.Qxf3 nimmt Schwarz zurück. Sofortiges Schlagen auf e5 erlaubt den Damentausch mit Schach und kostet einen Bauern.|4…Bxf3 で e5 を狙うナイトを先に取ります。5.Qxf3 の後にポーンを取り返せます。先に e5 で取ると、チェックでクイーンを交換され、ポーンを失います。"
 ],
 [
  3,
  10,
  "Nc3 Nf6",
  "白后已对准 f7。怎样出动一枚轻子，直接威胁下一步将杀？|白后已對準 f7。怎樣出動一枚輕子，直接威脅下一步將殺？|The queen already eyes f7. Develop a minor piece to threaten mate in one.|Dáma míří na f7. Vyviňte lehkou figuru s hrozbou matu jedním tahem.|Daami tähtää jo f7:ään. Kehitä kevyt upseeri ja uhkaa mattia yhdellä siirrolla.|Ферзь уже смотрит на f7. Развейте лёгкую фигуру с угрозой мата в один ход.|Hetman celuje w f7. Rozwiń lekką figurę z groźbą mata w jednym ruchu.|Die Dame zielt schon auf f7. Entwickle eine Leichtfigur mit Mattdrohung in einem Zug.|クイーンはすでに f7 を狙っています。小駒を展開して次の一手でメイトを狙いましょう。",
  "6.Bc4 保护后在 f7 的落点。黑方不能忽略 Qxf7#。6.Nc3 也能出子，却给了黑方自由选择的机会。|6.Bc4 保護后在 f7 的落點。黑方不能忽略 Qxf7#。6.Nc3 也能出子，卻給了黑方自由選擇的機會。|6.Bc4 guards the queen’s landing square on f7. Black must address Qxf7#. Developing with 6.Nc3 gives Black a free choice.|6.Bc4 kryje dámě pole f7. Černý musí zabránit Qxf7#. Po 6.Nc3 má volnější výběr.|6.Bc4 suojaa daamin tuloruudun f7. Mustan on torjuttava Qxf7#. Kehityssiirto 6.Nc3 antaa mustalle vapaat kädet.|6.Bc4 защищает поле вторжения ферзя f7. Чёрным надо предотвратить Qxf7#. После 6.Nc3 у них больше свободы.|6.Bc4 chroni pole f7 dla hetmana. Czarne muszą zapobiec Qxf7#. Po 6.Nc3 mają większą swobodę.|6.Bc4 deckt das Feld f7 für die Dame. Schwarz muss Qxf7# verhindern. Nach 6.Nc3 hat Schwarz freie Wahl.|6.Bc4 はクイーンの行き先 f7 を守ります。黒は Qxf7# を防ぐ必要があります。6.Nc3 も展開ですが、黒は自由に指せます。"
 ],
 [
  3,
  13,
  "b6 Bxf7+ Kd7 Qe6#",
  "白后同时瞄准 b7 和 f7。先保住要害，若白后再吃兵，还能到 b4 将军。|白后同時瞄準 b7 和 f7。先保住要害，若白后再吃兵，還能到 b4 將軍。|The queen attacks b7 and f7. Cover the vital pawn and keep a check on b4 in reserve if White takes the other.|Dáma napadá b7 i f7. Kryjte důležitějšího pěšce a připravte šach na b4, pokud bílý vezme druhého.|Daami uhkaa b7:ää ja f7:ää. Suojaa tärkeämpi sotilas ja varaudu shakkaamaan b4:stä, jos valkea ottaa toisen.|Ферзь атакует b7 и f7. Защитите важнейшую пешку и приготовьте шах с b4 на взятие другой.|Hetman atakuje b7 i f7. Osłoń ważniejszego piona i przygotuj szacha z b4, jeśli białe zabiorą drugiego.|Die Dame greift b7 und f7 an. Decke den wichtigeren Bauern und halte ein Schach auf b4 bereit, falls Weiß den anderen nimmt.|クイーンが b7 と f7 を狙っています。大切な方を守り、もう一方を取られたら b4 からチェックできるようにしましょう。",
  "7…Qe7 让白象无法在 f7 安全将军。若只顾后翼，7…b6 8.Bxf7+ 迫使王离开底线，9.Qe6#。|7…Qe7 讓白象無法在 f7 安全將軍。若只顧后翼，7…b6 8.Bxf7+ 迫使王離開底線，9.Qe6#。|7…Qe7 covers f7. Saving the queenside pawn with 7…b6 lets 8.Bxf7+ drive the king off the back rank for 9.Qe6#.|7…Qe7 kryje f7. Po 7…b6 vyžene 8.Bxf7+ krále ze zadní řady a přijde 9.Qe6#.|7…Qe7 suojaa f7:n. Jos musta pelastaa sotilaan siirrolla 7…b6, 8.Bxf7+ häätää kuninkaan takariviltä ja 9.Qe6# ratkaisee.|7…Qe7 защищает f7. После 7…b6 ход 8.Bxf7+ выгоняет короля с последней горизонтали и следует 9.Qe6#.|7…Qe7 broni f7. Po 7…b6 ruch 8.Bxf7+ wypędza króla z ostatniej linii i następuje 9.Qe6#.|7…Qe7 deckt f7. Nach 7…b6 vertreibt 8.Bxf7+ den König von der Grundreihe und 9.Qe6# beendet die Partie.|7…Qe7 は f7 を守ります。7…b6 でポーンを逃がすと 8.Bxf7+ でキングが最下段から追われ、9.Qe6# です。"
 ],
 [
  10,
  23,
  "a6 Bxd7+",
  "白方长易位后，d7 的马又受到一辆车的攻击。调哪辆车增援？|白方長易位後，d7 的馬又受到一輛車的攻擊。調哪輛車增援？|White castled long and added a rook to the attack on d7. Which rook can you bring to the knight’s aid?|Po velké rošádě útočí na d7 také bílá věž. Která věž může pomoci jezdci?|Valkean pitkän linnoituksen jälkeen myös torni painostaa d7:ää. Kumpi torni voi auttaa ratsua?|После длинной рокировки белых на d7 напала и ладья. Какой ладьёй можно поддержать коня?|Po długiej roszadzie białych skoczka d7 atakuje też wieża. Którą wieżą możesz go wesprzeć?|Nach der langen Rochade greift auch ein weißer Turm d7 an. Welcher Turm kann dem Springer helfen?|白のクイーンサイドキャスリングでルークも d7 を狙いました。どちらのルークでナイトを支えられますか。",
  "12…Rd8 从背后守住 d7。若用 12…a6 赶象，象反而能在 d7 吃马将军。f8 的象还堵着另一辆车。|12…Rd8 從背後守住 d7。若用 12…a6 趕象，象反而能在 d7 吃馬將軍。f8 的象還堵著另一輛車。|12…Rd8 guards d7 from behind. Trying to chase the bishop with 12…a6 lets it take the knight with check. The bishop on f8 still hems in the other rook.|12…Rd8 kryje d7 zezadu. Po 12…a6 střelec vezme jezdce se šachem. Druhou věž stále blokuje střelec f8.|12…Rd8 suojaa d7:ää takaa. Siirtoon 12…a6 lähetti vastaa lyömällä ratsun shakilla. Lähetti f8 tukkii yhä toisen tornin tien.|12…Rd8 защищает d7 с тыла. На 12…a6 слон заберёт коня с шахом. Слон f8 по-прежнему мешает другой ладье.|12…Rd8 broni d7 od tyłu. Po 12…a6 goniec zbije skoczka z szachem. Goniec f8 wciąż blokuje drugą wieżę.|12…Rd8 deckt d7 von hinten. Auf 12…a6 schlägt der Läufer den Springer mit Schach. Der Läufer f8 sperrt den anderen Turm ein.|12…Rd8 で後ろから d7 を守ります。12…a6 でビショップを追うとチェックでナイトを取られます。もう一方のルークは f8 のビショップに阻まれています。"
 ],
 [
  20,
  24,
  "Bxd7+ Rxd7",
  "白方有两种吃 d7 马的办法。哪种能让 b5 的象继续牵制回吃的棋子？|白方有兩種吃 d7 馬的辦法。哪種能讓 b5 的象繼續牽制回吃的棋子？|Two pieces can take the d7 knight. Which capture keeps the b5 bishop pinning the piece that recaptures?|Dvě figury mohou vzít jezdce d7. Po kterém braní bude střelec b5 dál vázat dobírající figuru?|Kaksi nappulaa voi lyödä d7:n ratsun. Kumman lyönnin jälkeen b5:n lähetti kiinnittää takaisin lyövän nappulan?|Коня d7 можно взять двумя фигурами. При каком взятии слон b5 свяжет фигуру, которая возьмёт в ответ?|Dwie figury mogą zbić skoczka d7. Po którym biciu goniec b5 zwiąże figurę odbijającą?|Zwei Figuren können den Springer d7 schlagen. Wie behält der Läufer b5 die Fesselung der zurückschlagenden Figur bei?|d7 のナイトを取れる駒は二つ。どちらで取れば b5 のビショップは取り返した駒をピンできますか。",
  "13.Rxd7! Rxd7 后，d7 的黑车挡在象和王之间，不能横走。若先用象吃，白方就失去了制造这道牵制的棋子。|13.Rxd7! Rxd7 後，d7 的黑車擋在象和王之間，不能橫走。若先用象吃，白方就失去了製造這道牽制的棋子。|After 13.Rxd7! Rxd7 the rook stands between bishop and king. It cannot move sideways. Taking with the bishop first gives up the very piece that maintains the pin.|Po 13.Rxd7! Rxd7 stojí věž mezi střelcem a králem. Nesmí uhnout do strany. Vzetím střelcem by bílý ztratil právě figuru, která vazbu vytváří.|Jatkon 13.Rxd7! Rxd7 jälkeen torni jää lähetin ja kuninkaan väliin. Se ei voi siirtyä sivuun. Jos lähetti lyö ensin, kiinnittäjä katoaa.|После 13.Rxd7! Rxd7 ладья стоит между слоном и королём и не может уйти в сторону. Взяв сначала слоном, белые лишились бы связующей фигуры.|Po 13.Rxd7! Rxd7 wieża stoi między gońcem a królem i nie może odejść w bok. Bicie gońcem pozbawia białe figury tworzącej związanie.|Nach 13.Rxd7! Rxd7 steht der Turm zwischen Läufer und König. Seitlich darf er nicht ziehen. Wer zuerst mit dem Läufer schlägt, gibt die fesselnde Figur auf.|13.Rxd7! Rxd7 で黒ルークはビショップとキングの間に残り、横に動けません。先にビショップで取るとピンする駒を失います。"
 ],
 [
  20,
  26,
  "Bxd7+ Nxd7",
  "保留牵制。哪枚白子还在起始格，能立即增加对 d7 的压力？|保留牽制。哪枚白子還在起始格，能立即增加對 d7 的壓力？|Keep the pin. Which white piece is still on its starting square and can immediately add pressure on d7?|Udržte vazbu. Která bílá figura ještě stojí na výchozím poli a může ihned zvýšit tlak na d7?|Säilytä kiinnitys. Mikä valkean nappula on vielä lähtöruudussaan ja voi heti lisätä painetta d7:ään?|Сохраните связку. Какая белая фигура ещё на начальной позиции и может сразу усилить давление на d7?|Utrzymaj związanie. Która biała figura nadal stoi na polu wyjściowym i może od razu zwiększyć nacisk na d7?|Halte die Fesselung aufrecht. Welche weiße Figur steht noch auf ihrem Ausgangsfeld und kann sofort den Druck auf d7 erhöhen?|ピンを保ちましょう。まだ初期位置にいる白の駒のうち、すぐ d7 への圧力を強められるのはどれですか。",
  "14.Rd1 调来 h1 的车。白方虽少一辆车，所有重子都在进攻。黑方多出的 h8 车被挡住，无法守 d7。|14.Rd1 調來 h1 的車。白方雖少一輛車，所有重子都在進攻。黑方多出的 h8 車被擋住，無法守 d7。|14.Rd1 brings the h1 rook into play. White is a rook down but both remaining heavy pieces are active. Black’s extra rook is trapped on h8 and cannot help on d7.|14.Rd1 zapojí věž h1. Bílému chybí věž, ale obě zbývající těžké figury hrají. Černá věž h8 nemůže pomoci na d7.|14.Rd1 tuo h1-tornin peliin. Valkealla on torni vähemmän, mutta molemmat raskaat upseerit toimivat. Mustan torni h8 ei voi auttaa d7:ssä.|14.Rd1 вводит ладью h1 в игру. У белых на ладью меньше, но обе тяжёлые фигуры активны. Ладья h8 не может помочь на d7.|14.Rd1 włącza do gry wieżę h1. Białe mają wieżę mniej, ale obie ciężkie figury są aktywne. Wieża h8 nie może pomóc na d7.|14.Rd1 bringt den Turm h1 ins Spiel. Weiß hat einen Turm weniger, aber beide Schwerfiguren spielen mit. Der Turm h8 kann auf d7 nicht helfen.|14.Rd1 で h1 のルークも参加します。白はルーク一枚損ですが、残った大駒が両方とも働きます。黒の h8 のルークは d7 を守れません。"
 ]
];
 for(const [chapter,ply,branch,prompt,explanation] of decisionsByGame){
   const parent=cases.findIndex(c=>c[0]===chapter&&c[1]===0&&!c.decision);
   const c=[chapter,0,ply,null,ply+1,cases[parent][5],null,prompt,explanation,[branch]];
   c.decision=true;cases.splice(parent+Number(ply>cases[parent][2]),0,c)
 }
 function askAt(i){
   if(cases[i].decision)return tr(cases[i][7]);
   const [kind,...sq]=cueRows.get(cases[i]);return tr(questions[kind]).replace('@',sq.join(''))}
 function prepareCase(c){
   if(cache.has(c))return cache.get(c);
   const [,g,at,alternative,end,,,,,branches=[],root=at]=c;
   const main=g<0?line('4b1k1/3rn1p1/5p2/1B6/8/3R2P1/5P2/6K1 w - - 0 1','Bxd7 Bxd7 Rxd7'):line(undefined,games[g][2]);
   const options=alternative?[main[at+1].m.san,new Chess(main[at].fen).move(alternative).san]:[];
   if(c[0]%3===1||c[0]===9)options.reverse();
   const variations=branches.map(s=>line(main[root].fen,s));
   if(alternative&&alternatives[c[0]])variations.push(line(main[at].fen,alternatives[c[0]][0]));
   if(!variations.length&&comparisons[g])variations.push(line(main[at].fen,comparisons[g]));
   const data={main,options,variations};
   cache.set(c,data);return data
 }
 // Keep independent records for each decision, including repeated appearances of one game.
 const key=(c,p)=>[c[1],c[2],p].join('-');
 const decisions=c=>Array.from({length:Math.ceil((c[4]-c[2])/2)},(_,i)=>c[2]+2*i);
 const pending=c=>decisions(c).filter(p=>saved.seminarMoves?.[key(c,p)]?.pending);
 const matingLines={
   41:{'Bg5+':['Bg5+ hxg5 Qxg5#','象先到 g5，h6 兵只能吃象。白后再到 g5 将杀。实战是后先到，象后到，两种顺序都成立。|象先到 g5，h6 兵只能吃象。白后再到 g5 將殺。實戰是后先到，象後到，兩種順序都成立。|The bishop goes first. The h6 pawn has to take it, so the queen mates on g5. In the game the queen went first. Both orders work.|Nejprve jde na g5 střelec. Pěšec h6 ho musí vzít a dáma matuje na g5. V partii šla první dáma. Obojí funguje.|Lähetti menee ensin g5:een. Sotilaan h6 on lyötävä se, ja daami tekee matin g5:ssä. Pelissä daami meni ensin. Molemmat järjestykset toimivat.|Сначала слон идёт на g5. Пешка h6 вынуждена его взять, и ферзь ставит мат на g5. В партии первым пошёл ферзь. Годятся оба порядка.|Najpierw na g5 idzie goniec. Pion h6 musi go zbić, a hetman matuje na g5. W partii pierwszy ruszył hetman. Obie kolejności działają.|Zuerst kommt der Läufer nach g5. Der Bauer h6 muss ihn schlagen, dann setzt die Dame auf g5 matt. In der Partie zog die Dame zuerst. Beides geht.|先にビショップが g5 に出ると h6 のポーンは取るしかなく、クイーンが g5 でメイトします。実戦ではクイーンが先でしたが、どちらの順でも決まります。']},
   47:{'Nxd5+':['Nxd5+ exd5 Qf7#','马将军后，黑方可以走王，也能用 c 兵或 e 兵吃马。三种应对都挡不住 Qf7#，因为 d6 马始终保护 f7。直接走 Qf7# 还快一步。|馬將軍後，黑方可以走王，也能用 c 兵或 e 兵吃馬。三種應對都擋不住 Qf7#，因為 d6 馬始終保護 f7。直接走 Qf7# 還快一步。|Black can move the king or take the knight with either the c- or e-pawn. In all three cases the d6 knight still guards f7. Qf7# was also possible immediately.|Král může ustoupit nebo pěšec c či e vzít jezdce. Ve všech třech případech jezdec d6 stále kryje f7. Qf7# bylo možné hned.|Musta voi siirtää kuningasta tai lyödä ratsun c- tai e-sotilaalla. Kaikissa kolmessa tapauksessa ratsu d6 suojaa yhä f7:ää. Qf7# kävi myös heti.|Можно отойти королём или взять коня пешкой c или e. Во всех трёх случаях конь d6 по-прежнему защищает f7. Можно было сразу сыграть Qf7#.|Czarne mogą odejść królem albo zbić skoczka pionem c lub e. W każdym przypadku skoczek d6 nadal broni f7. Można było od razu zagrać Qf7#.|Schwarz kann den König ziehen oder den Springer mit dem c- oder e-Bauern nehmen. In allen drei Fällen deckt der Springer d6 weiterhin f7. Qf7# ging auch sofort.|黒はキングを逃がすか、c または e ポーンでナイトを取れます。どの場合も d6 のナイトが f7 を守ります。最初から Qf7# と指すこともできました。']}
 };
 let route='';
 function choiceLine(c,move,actual){
   const variant=matingLines[c[1]]?.[move];
   return variant?[...actual.slice(0,c[2]),...line(actual[c[2]].fen,variant[0])]:actual
 }
 const mateNotes={
   '35:d5#':'d5 和 d6 都腾出 d7。c8 的象沿 d7、e6、f5 将军，f6 的后控制 f4 和 g5。|d5 和 d6 都騰出 d7。c8 的象沿 d7、e6、f5 將軍，f6 的后控制 f4 和 g5。|Both d5 and d6 clear d7. The bishop checks along c8–d7–e6–f5, and the queen on f6 covers f4 and g5.|d5 i d6 uvolňují d7. Střelec šachuje po diagonále c8–d7–e6–f5 a dáma z f6 kryje f4 a g5.|Sekä d5 että d6 vapauttavat d7:n. Lähetti shakkaa viistolla c8–d7–e6–f5 ja daami f6:sta hallitsee ruutuja f4 ja g5.|И d5, и d6 освобождают d7. Слон даёт шах по диагонали c8–d7–e6–f5, а ферзь с f6 держит f4 и g5.|Zarówno d5, jak i d6 zwalnia d7. Goniec szachuje po przekątnej c8–d7–e6–f5, a hetman z f6 kontroluje f4 i g5.|d5 und d6 räumen beide d7. Der Läufer gibt über c8–d7–e6–f5 Schach, die Dame auf f6 deckt f4 und g5.|d5 も d6 も d7 を空けます。ビショップは c8–d7–e6–f5 の対角線でチェックし、f6 のクイーンが f4 と g5 を押さえます。',
   '47:Qf7#':'马在 d6 保护 f7，后贴着王将军，无法垫子。实战绕道 h7，白方其实可以直接将杀。|馬在 d6 保護 f7，后貼著王將軍，無法墊子。實戰繞道 h7，白方其實可以直接將殺。|The d6 knight guards f7. The queen checks at point-blank range, so nothing can interpose. The game went via h7, but White can mate immediately.|Jezdec d6 kryje f7. Šach dámou zblízka nelze přikrýt. V partii se hrálo přes h7, ale bílý může matovat hned.|Ratsu d6 suojaa f7:ää. Daami shakkaa viereisestä ruudusta, joten väliin ei pääse. Pelissä edettiin h7:n kautta, mutta valkea voi tehdä matin heti.|Конь d6 защищает f7. Ферзь шахует вплотную, закрыться нельзя. В партии белые пошли через h7, но можно сразу поставить мат.|Skoczek d6 broni f7. Hetman szachuje z sąsiedniego pola, więc nie da się zasłonić. W partii białe zagrały przez h7, ale mogły matować od razu.|Der Springer d6 deckt f7. Gegen das Schach der Dame aus nächster Nähe kann Schwarz nichts dazwischenziehen. In der Partie nahm Weiß den Umweg über h7.|d6 のナイトが f7 を守ります。隣からのチェックには合駒ができません。実戦では h7 を経由しましたが、すぐにメイトできます。',
   '26:Qe6#':'后在 e6 由 g8 的象保护，在 c7 则由 d5 的马保护。两个落点都能将杀。|后在 e6 由 g8 的象保護，在 c7 則由 d5 的馬保護。兩個落點都能將殺。|The g8 bishop protects the queen on e6. On c7 the d5 knight protects her instead. Both moves are mate.|Na e6 dámu kryje střelec g8, na c7 jezdec d5. Oba tahy dávají mat.|Ruudussa e6 daamia suojaa lähetti g8, ruudussa c7 ratsu d5. Molemmat siirrot tekevät matin.|На e6 ферзя защищает слон g8, а на c7 — конь d5. Оба хода дают мат.|Na e6 hetmana broni goniec g8, a na c7 skoczek d5. Oba ruchy dają mata.|Auf e6 deckt der Läufer g8 die Dame, auf c7 der Springer d5. Beide Züge setzen matt.|e6 では g8 のビショップが、c7 では d5 のナイトがクイーンを守ります。どちらもメイトです。'
 };
 function commentaryFor(c){
   const [chapter,g]=c;
   return c.decision||language<3?tr(c[8]):(g<7?concise[chapter]:commentary[g-7]).split('|')[language-3]
 }
 function rememberDecision(c,p,choices){
   const [chapter,g,start]=c;
   const source=choiceLine(c,route,prepareCase(c).main);
   const id=key(c,p),fen=source[p].fen,first=source[p+1].m;
   const context=p===start?'':route;
   const ids=pages[chapter-1],topic=c.strategic||ids.find(k=>themeFor(k)===c[5])||ids[0];
   const moves=new Set([first.lan]);
   for(const move of new Chess(fen).moves({verbose:true})){
     if(move.san.endsWith('#')||p===start&&matingLines[g]?.[move.san])moves.add(move.lan)
   }
   Mistakes.seminarCard(topic,id,fen,[...moves],identity(c),choices,context)
 }
 function recallText(card,san){
   const c=cases.find(x=>decisions(x).some(p=>key(x,p)===card.seminar));
   if(!c)return card.label;
   const p=decisions(c).find(p=>key(c,p)===card.seminar);
   if(!san){
     const intro=p===c[2]?(language<3?tr(c[7]):askAt(cases.indexOf(c))):StudyCoach.t('next').replace('@',choiceLine(c,card.route,prepareCase(c).main)[p].m.san);
     return identity(c)+' · '+intro
   }
   const explanation=mateNotes[c[1]+':'+san]||matingLines[c[1]]?.[card.route||san]?.[1];
   if(explanation)return tr(explanation);
   if(p===c[2])return commentaryFor(c);
   return StudyCoach.details(new Chess(card.fen).move(san)).text
 }
 function recordDecision(p,solved,mate='',attempt=''){
   const records=saved.seminarMoves??={},id=key(current,p),old=records[id]||{};
   const choices=p===current[2]||old.route===route?[...(old.choices||[])]:[];
   if(attempt){
     const u=prepareCase(current),b=new Chess(choiceLine(current,route,u.main)[p].fen);
     const lan=b.move(attempt).lan;
     if(!choices.includes(lan)&&choices.length<5)choices.push(lan)
   }
   if(solved&&old.pending)rememberDecision(current,p,choices);
   records[id]={route,choices,mate:mate||old.mate||'',pending:!solved,last:Date.now(),solved:(old.solved||0)+Number(solved),misses:(old.misses||0)+Number(!solved)};
   remember()
 }
 function status(c){
   const n=pending(c).length;
   if(n)return ' · ↻ '+n;
   for(const p of decisions(c)){
     const step=saved.seminarMoves?.[key(c,p)];
     if(!step?.solved)return '';
     if(step.mate)break
   }
   return ' · ✓'
 }
 let results=new Map(),blindReplay=false;
 let current,ply,branch,shown,pick,checkpoint,testing,hinted,assistedStep,retrying;
 let direct=false,bookmark=null;
 function practiceKey(c){return key(c,c[2])}
 function savePractice(){
   if(!direct)return;
   const byGame=saved.seminarPractice??={};
   byGame[practiceKey(current)]={at:checkpoint,route,first:[...results],updated:Date.now(),retrying,assisted:!shown&&assistedStep,hinted:!shown&&hinted,done:shown&&!!pick&&!pending(current).length&&(retrying||checkpoint+2>=current[4]||pick.endsWith('#'))};
   remember()
 }
 function open(c,learn=false){
   current=c;page=c[0]-1;mode='seminar';reset();
   direct=learn;
   if(learn){
     testing=true;shown=false;blindReplay=true;
     const last=saved.seminarPractice?.[practiceKey(c)];
     if(last&&!last.done&&decisions(c).includes(last.at)){
       results=new Map((last.first||[]).filter(pair=>Array.isArray(pair)&&decisions(c).includes(pair[0])&&typeof pair[1]==='boolean'));
       retrying=!!last.retrying;assistedStep=!!last.assisted;hinted=!!last.hinted;
       route=matingLines[c[1]]?.[last.route]?last.route:'';checkpoint=ply=last.at
     }
   }
   render()
 }
 function continuation(ids,after=0){
   const cutoff=Math.max(after,saved.location?.updated||0);
   let selected,latest=cutoff;
   for(const c of cases){
     const record=saved.seminarPractice?.[practiceKey(c)];
     if(!record||record.done||record.updated<=latest||!ids.includes(pages[c[0]-1]?.[0]))continue;
     if(!decisions(c).includes(record.at))continue;
     latest=record.updated;selected=c
   }
   if(selected)return ()=>open(selected,true)
 }
 function examples(p,id){
   const group=cases.filter(c=>c[0]===p+1&&(!id||c.strategic===id));
   return group.map(c=>{
     const last=saved.seminarPractice?.[practiceKey(c)];
     const partial=last&&!last.done&&decisions(c).includes(last.at);
     const row=button('',()=>{if(!busy)open(c,true)},'seminar-example');
     const label=c[1]<0?shortTitle(c):identity(c);
     row.append(make('strong','',label),make('small','',tr(words[c[1]<0?'lab':'game'])+(partial?' · '+(decisions(c).indexOf(last.at)+1)+' / '+decisions(c).length:status(c))));
     return row
   })
 }
 function reset(){route='';bookmark=null;direct=false;results.clear();blindReplay=false;retrying=false;assistedStep=false;hinted=false;ply=current[2];branch=-1;shown=true;testing=false;checkpoint=ply;pick=''}
 function insert(list,ids){
   const group=cases.filter(x=>x[0]===page+1);
   if(!group.length||group[0].strategic)return;
   const rows=list.querySelectorAll('.basic-topic');
   group.forEach((c,j)=>{
     const entry=button('',()=>open(c),'basic-study');
     entry.append(make('small','',tr(words[c[1]<0?'lab':'game'])),make('strong','',shortTitle(c)+status(c)),make('span','',identity(c)+' · '+turnText(c[2]%2?'b':'w')));
     list.insertBefore(entry,rows[Math.floor((j+1)*ids.length/(group.length+1))]||null)
   });
   app.querySelector('.basic-tools').prepend(button(tr(words[group[0][1]<0?'lab':'game'])+' · '+group.length,()=>open(group[0]),'basic-next'))
 }
 function view(){
   const [chapter,g,at,,end,theme,title,ask,note,,root=at]=current;
   const {main:actual,options,variations}=prepareCase(current);
   let main=choiceLine(current,route,actual);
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
     const link=button('',()=>open(c,direct),'reader-link');
     link.append(make('strong','',shortTitle(c)+status(c)),make('small','',identity(c)));
     if(c===current){link.setAttribute('aria-current','step');active=link}
     items.append(link)
   }
   requestAnimationFrame(()=>{if(active?.isConnected)items.scrollTop=active.offsetTop-items.clientHeight*.35});
   stage.append(boardBox,nav);grid.classList.add('reader-grid');grid.append(stage,panel);
   layout.append(rail,grid);app.append(heading,layout);
   const pos=cases.indexOf(current);
   const nextStudy=()=>cases[pos+1]?open(cases[pos+1],direct):menu(page);
   const tools=[
     ['|‹',()=>jump(0,branch),t('startPosition')],['‹',()=>jump(ply-1,branch),basicLabel('previous')],
     ['›',()=>jump(ply+1,branch),basicLabel('forward')],['›|',()=>jump(state().length-1,branch),tr(words.full)],
     [t('next'),nextStudy,t('next')]
   ].map(([txt,fn,tip])=>{const el=button(txt,fn,'reader-control');el.title=tip;el.setAttribute('aria-label',tip);nav.append(el);return el});
   const word=StudyCoach.t;
   const why=commentaryFor(current);
   const roots=variations.map(v=>actual.findIndex(a=>a.fen===v[0].fen));
   function quiz(p,retry=false,replay=false){
     if(p===at)route='';
     else if(retry)route=saved.seminarMoves?.[key(current,p)]?.route||'';
     bookmark=null;blindReplay=direct||replay;retrying=retry;assistedStep=false;hinted=false;testing=true;checkpoint=ply=p;branch=-1;shown=false;pick='';paintPanel()}
   function puzzle(){return new Chess(main[checkpoint].fen)}
   function markAssisted(attempt=''){
     if(!results.has(checkpoint))results.set(checkpoint,false);
     if(!assistedStep||attempt)recordDecision(checkpoint,false,'',attempt);
     assistedStep=true;savePractice()
   }
   function reveal(san){
     if(shown||branch!==-1||ply!==checkpoint)return;
     pick=san;
     if(checkpoint===at&&matingLines[g]?.[san]){
       route=san;main=choiceLine(current,route,actual)
     }
     const different=san!==main[checkpoint+1].m.san;
     const mate=different&&san.endsWith('#')&&new Chess(puzzle().move(san).after).isCheckmate();
     if(different&&!mate)markAssisted(san);
     else if(!assistedStep){
       if(!results.has(checkpoint))results.set(checkpoint,true);
       recordDecision(checkpoint,true,mate?san:'')
     }
     if(san&&different&&!mate){paintPanel();return}
     shown=true;ply=checkpoint+1;branch=-1;
     if(direct&&san&&!mate&&!retrying&&checkpoint+2<end){
       quiz(checkpoint+2);savePractice();return
     }
     savePractice();paintPanel()}
   function guess(from,to){
     if(shown||branch!==-1||ply!==checkpoint||mode!=='seminar'||current!==cases[pos])return;
     const legal=puzzle().moves({verbose:true}).filter(m=>m.from===from&&m.to===to);
     if(legal.length===1)return reveal(legal[0].san);
     const dlg=$('promotion');
     dlg.replaceChildren(...legal.map(m=>button(m.san,()=>{dlg.close();reveal(m.san)},'button')));
     dlg.oncancel=()=>jump(checkpoint);dlg.showModal()
   }
   const color=main[at].fen.split(' ')[1];
   const mating=()=>testing&&shown&&pick.endsWith('#')&&pick!==main[checkpoint+1].m.san;
   const state=()=>{
     if(branch!==-1)return variations[branch];
     if(!mating())return main;
     const m=puzzle().move(pick);
     return [...main.slice(0,checkpoint+1),{m,fen:m.after}]
   };
   ground=LocalChessground.Chessground(boardBox,{fen:state()[ply].fen,viewOnly:false,premovable:{enabled:false},autoCastle:false,movable:{free:false,events:{after:guess}},orientation:color==='w'?'white':'black',coordinates:saved.coordinates!=='hide',drawable:{enabled:false},animation:{enabled:true,duration:185}});
   function jump(index,which=-1){
     branch=which;
     const limit=testing&&branch===-1?checkpoint+Number(shown):state().length-1;
     ply=Math.min(Math.max(0,index),limit);
     const {fen,m}=state()[ply],b=new Chess(fen);
     const canPlay=!shown&&ply===checkpoint&&branch===-1;
     const side=b.turn()==='w'?'white':'black';
     ground.set({turnColor:side,movable:{color:canPlay?side:undefined,free:false,dests:canPlay?legalDestinations(b):new Map()},draggable:{enabled:canPlay},selectable:{enabled:canPlay},fen,lastMove:m?[m.from,m.to]:[],check:b.isCheck()?(b.turn()==='w'?'white':'black'):false});
     for(const el of panel.querySelectorAll('[data-step]'))el.setAttribute('aria-current',el.dataset.step===branch+'/'+ply?'step':'false');
     tools[0].disabled=tools[1].disabled=ply===0;

     tools[2].disabled=tools[3].disabled=ply>=limit;
     tools[3].onclick=()=>jump(limit,branch);
     const detail=shown||branch>=0?StudyCoach.details(m):null;
     ground.setAutoShapes(canPlay&&hinted?[{orig:main[checkpoint+1].m.from,brush:'blue'}]:detail?.arrows||[]);
     if(!shown)for(const e of grid.querySelectorAll('.study-choices button,.recall-help'))e.disabled=!canPlay;
     const info=panel.querySelector('.ply-info');
     if(info)info.textContent=detail?.text||'';
     const back=panel.querySelector('.branch-return');
     if(back)back.hidden=branch<0;
     const activeStep=panel.querySelector('[aria-current=step]');
     if(activeStep&&(!activeStep.closest('details')||activeStep.closest('.reply-line[open]')))activeStep.scrollIntoView({block:'nearest'});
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
       const b=renderNotation(button('',()=>jump(i,which),'button button-empty'),seq[i].m,i-1);
       b.dataset.step=which+'/'+i;bar.append(b)
     }
     return bar
   }
   function toggleScore(){
     if(!panel.isConnected)return;
     if(!bookmark){
       // The score is a temporary view. Keep the question and its first attempt.
       bookmark={checkpoint,shown,pick,hinted,assistedStep,retrying,blindReplay};
       testing=false;shown=true;ply=checkpoint+Number(bookmark.shown&&!bookmark.pick.endsWith('#'));branch=-1;
       checkpoint=at;pick='';
     }else{
       ({checkpoint,shown,pick,hinted,assistedStep,retrying,blindReplay}=bookmark);
       bookmark=null;testing=true;branch=-1;ply=checkpoint+Number(shown)
     }
     paintPanel()
   }
   function paintPanel(){
     main=testing?choiceLine(current,route,actual):actual;
     panel.replaceChildren();
     tools[4].hidden=direct&&!shown;
     panel.classList.toggle('seminar-quiz',direct&&!shown);
     nav.querySelector('.recall-help')?.remove();
     const header=make('h2','seminar-head'),turn=make('p','task-side');
     header.append(make('span','',identity(current)));
     panel.append(header,turn);

     const modeBar=make('div','lesson-switch');
     modeBar.append(button(word('read'),()=>{reset();paintPanel()},testing?'button button-empty':'button'),
        button(word('recall'),()=>{results.clear();quiz(at)},testing?'button':'button button-empty'));
     const unresolved=pending(current);
     active.querySelector('strong').textContent=shortTitle(current)+status(current);
     if(!direct&&!testing&&unresolved.length)modeBar.append(button(word('retryMoves')+' · '+unresolved.length,()=>quiz(unresolved[0],true),'button button-empty retry-moves'));
     if(direct){
       modeBar.replaceChildren(Courses.bookControl(!!bookmark,toggleScore));
       header.append(modeBar)
     }else panel.append(modeBar);
     if(testing){
       const steps=decisions(current);
       panel.append(make('small','study-round',retrying&&unresolved.length?word('retryMoves')+' · '+unresolved.length:(steps.indexOf(checkpoint)+1)+' / '+steps.length))
     }
     const focus=mating()?state()[checkpoint+1].m:main[checkpoint+1].m;
     const question=checkpoint!==at?word('next').replace('@',main[checkpoint].m.san):
       language<3?tr(ask):askAt(pos);
     if(direct&&checkpoint>at&&!retrying){
       const recap=make('div','study-score previous-decision');
       for(const i of [checkpoint-1,checkpoint])recap.append(renderNotation(make('span',''),main[i].m,i-checkpoint+1));
       panel.append(recap)
     }
     if(direct&&!shown){
       const meta=make('div','seminar-meta'),round=panel.querySelector('.study-round');
       meta.append(make('strong','',word('recall')),round,turn);
       if(checkpoint!==at&&!retrying&&!route)panel.prepend(header,make('p','study-lead',language<3?tr(ask):askAt(pos)));
       panel.append(make('p','study-question',question),meta)
     }else panel.append(make('p','study-question',question));
     if(!shown){
       if(!direct)panel.append(make('strong','',tr(words[blindReplay?'predict':g<0&&!retrying?'count':!retrying&&checkpoint===at&&options.length?'ask':'predict'])));
       if(pick){
         const msg=make('div','study-pick');
         msg.append(make('p','',pick+' · '+word('other')));
         // Only the learner's own branch may be inspected during recall.
         const found=variations.findIndex(v=>v[0].fen===main[checkpoint].fen&&v.length>=3&&v[1].m.san===pick);
         if(found!==-1){
           const v=variations[found],box=make('details','lesson-alt reply-line');
           const label=make('summary','',word('compare')+' · '+pick);
           const close=()=>{box.open=false;jump(checkpoint)};
           box.append(label,notation(v,0,v.length-1,found),make('p','ply-info'),button(t('retryMove'),close,'button button-empty'));
           box.ontoggle=()=>{
             if(!box.isConnected)return;
             if(box.open)jump(2,found);
             else if(branch===found)jump(checkpoint)
           };
           msg.append(box)
         }
         panel.insertBefore(msg,panel.querySelector('.seminar-meta'))
       }
       if(!blindReplay&&!retrying&&checkpoint===at&&options.length){
         const choices=make('div','study-choices');
         for(const san of options)choices.append(button(san,()=>reveal(san),'button'));
         panel.append(choices)
       }
       const help=button(hinted?tr(words.show):t('hint'),()=>{
         if(branch!==-1||ply!==checkpoint)return;
         if(hinted)return reveal('');
         hinted=true;markAssisted();paintPanel()
       },'button button-empty recall-help');
       if(direct)nav.prepend(help);
       else panel.append(help)
     }else{
       const back=button(word('back'),()=>jump(roots[branch]),'branch-return button button-empty');
       panel.append(make('strong','study-position'),make('p','ply-info'),back);
       if(testing){
         panel.append(make('h3','',(pick?'✓ ':'')+focus.san));
         if(!pick){
           panel.append(button(word('tryAgain'),()=>quiz(checkpoint,retrying,true),'button recall-again'));
         }else if(!mating()&&!retrying&&checkpoint+2<end){
           const reply=main[checkpoint+2].m;
           panel.append(make('p','lesson-reason',reply.san+' · '+StudyCoach.details(reply).text));
           panel.append(button(t('next'),()=>quiz(checkpoint+2),'button'))
         }else{
           if(mating()){
             const detail=mateNotes[g+':'+pick];
             if(detail)panel.append(make('p','lesson-reason mate-note',tr(detail)))
            }else if(route&&pick.endsWith('#')){
             panel.append(make('p','lesson-reason mate-note',tr(matingLines[g][route][1])))
           }else if(!retrying||(!unresolved.length&&decisions(current).every(p=>saved.seminarMoves?.[key(current,p)]?.solved)))panel.append(make('p','lesson-reason',why));
           if(unresolved.length){
             const restart=unresolved.find(p=>p>checkpoint)??unresolved[0];
             panel.append(button(word('retryMoves')+' · '+unresolved.length,()=>{quiz(restart,true);savePractice()},'button retry-moves'))
           }else{
             const correct=[...results.values()].filter(Boolean).length;
             panel.append(make('strong','study-clean','✓ '+word('recalled')));
             if(results.size)panel.append(make('p','first-score',word('firstPass')+' · '+correct+' / '+results.size+' · '+Math.round(correct*100/results.size)+'%'))
           }
           panel.append(button(word('read'),()=>{if(direct)return toggleScore();const p=checkpoint+1;reset();paintPanel();jump(p)},'button button-empty'))
         }
         jump(ply,branch);panel.scrollTop=0;return
       }
       panel.append(make('h3','',tr(words[g<0?'lab':'actual'])));
       const first=Math.min(at,...roots);
       for(let p=first;p<=end;p++){
         if(p>first)panel.append(notation(main,p-1,p,-1));
         if(p>at)panel.append(make('p','lesson-reason',StudyCoach.details(main[p].m).text));
         if(p>at&&p<end&&((p-at)%2===0))panel.append(make('p','lesson-reason',word('next').replace('@',main[p].m.san)));
         if(p===end&&!current.strategic)panel.append(make('p','lesson-reason study-summary',why));
         variations.forEach((v,i)=>{
           if(roots[i]!==p)return;
           const group=make('details','lesson-alt');
           group.open=branch===i||!!current.strategic;
           group.append(make('summary','',word('compare')+' · '+v[1].m.san),notation(v,0,v.length-1,i));
           if(current.strategic)group.append(make('p','study-summary',why));
           else if(options.length&&i===variations.length-1&&alternatives[chapter])group.append(make('p','',language<3?tr(alternatives[chapter][1]):alternateNotes[chapter].split('|')[language-3]));
           else group.append(make('p','',v.at(-1).m.san+' · '+StudyCoach.details(v.at(-1).m).text));
           group.append(button(word('back'),()=>{group.open=false;jump(p)},'button button-empty'));
           panel.append(group)
         });
       }
       if(g>=0){
         const full=make('details','study-full');
         full.append(make('summary','',tr(words.full)+' · '+games[g][1]),button(t('startPosition'),()=>jump(0),'button button-empty'),notation(main,0,main.length-1,-1));
         panel.append(full)
       }
       const dest=pages[page].filter(id=>themeFor(id)===theme);
       const id=dest.find(id=>saved.attempts[id])||dest.find(id=>!completed(id))||dest[0];
       const footer=make('div','study-choices');
       footer.append(bookmark?button(t('resume'),toggleScore,'button button-empty'):button(tr(words.reset),()=>{reset();paintPanel()},'button button-empty'));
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
 return {insert,view,badge,examples,continuation,connect,recallText}
})();
