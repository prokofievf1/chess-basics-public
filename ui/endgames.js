const Endgames=(()=>{
const lessons={
Q:'单后杀王|單后殺王|Queen mate|Mat dámou|Matti daamilla|Мат ферзём|Mat hetmanem|Matt mit der Dame|クイーンでのメイト|用后缩小敌王的活动区，再靠王将杀。留给敌王一个合法格，避免逼和。|用后縮小敵王的活動區，再靠王將殺。給敵王留一格，避免逼和。|Fence the king in with the queen. Leave a flight square while your king approaches.|Dámou omezte soupeřova krále. Nechte mu únikové pole, než přijde váš král.|Rajaa kuninkaan tila daamilla. Jätä pakoruutu, kunnes oma kuningas ehtii avuksi.|Ограничьте короля ферзём. Пока свой король подходит, оставьте сопернику поле для хода.|Ogranicz króla hetmanem. Zostaw mu pole ucieczki, zanim podejdzie twój król.|Enge den König mit der Dame ein. Lass ihm ein Feld, bis dein König herangekommen ist.|クイーンで相手のキングを追い詰めます。自分のキングを近づける間は逃げ道を一つ残しましょう。',
R:'单车杀王|單車殺王|Rook mate|Mat věží|Matti tornilla|Мат ладьёй|Mat wieżą|Matt mit dem Turm|ルークでのメイト|用车封锁一行或一列。两王相对时，横向将军把敌王再逼退一行。|用車封鎖一行或一列。兩王相對時，橫向將軍把敵王再逼退一行。|Cut off a rank or file. When the kings face each other, check from the side to push the king back.|Věží uzavřete řadu. Když králové stojí proti sobě, zažeňte soupeře šachem ze strany.|Sulje rivi tornilla. Kun kuninkaat ovat vastakkain, pakota vastustaja perääntymään sivushakilla.|Отрежьте горизонталь ладьёй. Когда короли встанут друг напротив друга, дайте шах сбоку.|Odetnij rząd wieżą. Gdy króle staną naprzeciw siebie, daj szacha z boku.|Sperre eine Reihe mit dem Turm. Stehen sich die Könige gegenüber, gib von der Seite Schach.|ルークで横一列を押さえます。キング同士が向かい合ったら横からチェックしましょう。',
RR:'双车杀王|雙車殺王|Two rooks|Dvě věže|Kaksi tornia|Две ладьи|Dwie wieże|Zwei Türme|ルーク2枚|一车封路，另一车将军。敌王靠近时先把受攻的车调到远端。|一車封路，另一車將軍。敵王靠近時先把受攻的車調到遠端。|One rook bars the way while the other checks. Shift a threatened rook to the far side.|Jedna věž brání úniku, druhá šachuje. Napadenou věž přesuňte na opačný kraj.|Toinen torni sulkee pakotien, toinen shakkaa. Vie uhattu torni vastakkaiselle laidalle.|Одна ладья отрезает путь, другая шахует. Уведите атакованную ладью на дальний край.|Jedna wieża odcina drogę, druga szachuje. Przenieś zagrożoną wieżę na drugi brzeg.|Ein Turm sperrt den Weg, der andere gibt Schach. Ziehe einen bedrohten Turm an den anderen Rand.|一方のルークで退路を断ち、もう一方でチェックします。狙われたルークは反対側の端へ逃がします。',
BB:'双象杀王|雙象殺王|Two bishops|Dva střelci|Kaksi lähettiä|Два слона|Dwa gońce|Zwei Läufer|ビショップ2枚|双象控制相邻斜线，王补上缺口，逐步把敌王赶向角落。|雙象控制相鄰斜線，王補上缺口，逐步把敵王趕向角落。|Cover adjacent diagonals and bring the king up to close the gap.|Ovládněte sousední diagonály a králem uzavřete mezeru.|Hallitse viereisiä viistoja ja sulje aukko kuninkaalla.|Перекройте соседние диагонали и закройте проход королём.|Kontroluj sąsiednie przekątne i zamknij przejście królem.|Kontrolliere benachbarte Diagonalen und schließe die Lücke mit dem König.|隣り合う斜線をビショップで押さえ、隙間をキングでふさぎます。',
one:'王兵对王的关键格与对王|王兵對王的關鍵格與對王|Key squares and opposition|Král a pěšec|Kuningas ja sotilas|Король и пешка|Król i pion|König und Bauer|キングとポーン|先看兵的升变格，再看谁能占住兵前的关键格。两王相隔一格时，轮到谁走往往决定胜和。|先看兵的升變格，再看誰能佔住兵前的關鍵格。兩王相隔一格時，輪到誰走往往決定勝和。|Locate the promotion square and the key squares ahead of the pawn. With one square between the kings, check who must move.|Najděte pole proměny a klíčová pole před pěšcem. Dělí-li krále jedno pole, kdo je na tahu?|Etsi korotusruutu ja avainruudut sotilaan edestä. Jos kuninkaiden välissä on yksi ruutu, kumman vuoro on?|Найдите поле превращения и ключевые поля перед пешкой. Если между королями одно поле, чей ход?|Znajdź pole przemiany i pola kluczowe przed pionem. Gdy króle dzieli jedno pole, kto jest na ruchu?|Finde das Umwandlungsfeld und die Schlüsselfelder vor dem Bauern. Wer ist am Zug, wenn nur ein Feld zwischen den Königen liegt?|昇格マスとポーンの前の重要なマスを確認します。キングの間が一マスなら、どちらの手番でしょうか。',
pair:'多兵对单王的推进技巧|多兵對單王的推進技巧|Connected and separated pawns vs a lone king|Spojení a vzdálení pěšci|Vierekkäiset ja erilliset sotilaat|Связанные и разобщённые пешки|Piony połączone i rozdzielone|Verbundene und getrennte Bauern|連結したポーンと離れたポーン|计算敌王吃掉一个兵之后，还能否赶上另一个兵。|計算敵王吃掉一個兵之後，還能否趕上另一個兵。|After the king captures one pawn, count whether it can catch the other.|Stihne král po sebrání jednoho pěšce dostihnout druhého?|Ehtiikö kuningas ensimmäisen sotilaan lyötyään tavoittaa toisen?|Успеет ли король догнать вторую пешку, если съест первую?|Czy po zbiciu jednego piona król dogoni drugiego?|Holt der König nach dem Schlagen des ersten Bauern den zweiten noch ein?|キングが一つ目のポーンを取った後、もう一つに追いつけるか数えましょう。',
pawns:'兵残局中的突破与竞速|兵殘局中的突破與競速|Pawn breakthroughs and promotion races|Pěšcové koncovky|Sotilasloppupelit|Пешечные окончания|Końcówki pionowe|Bauernendspiele|ポーンエンディング|分别数双方升变所需的步数，注意升变是否带将。保留兵步可以迫使敌王先让路。|分別數雙方升變所需的步數，注意升變是否帶將。保留兵步可以迫使敵王先讓路。|Count both promotion races, including checks. A spare pawn move can force the opposing king to give way.|Spočítejte tahy do proměny na obou stranách. Přijde proměna se šachem? Tah pěšcem v záloze může donutit krále ustoupit.|Laske molempien siirrot korotukseen. Tuleeko samalla shakki? Varasiirto sotilaalla voi pakottaa kuninkaan väistymään.|Посчитайте ходы до превращения с обеих сторон. Будет ли оно с шахом? Запасной ход пешкой может вынудить короля отступить.|Policz ruchy do przemiany obu stron. Czy przemiana da szacha? Zapasowy ruch pionem może zmusić króla do odwrotu.|Zähle die Züge beider Seiten bis zur Umwandlung. Erfolgt sie mit Schach? Ein Reservebauernzug kann den König zum Weichen zwingen.|双方の昇格までの手数と、昇格がチェックになるかを確認します。ポーンの待ち手で相手のキングを動かせることがあります。',
block:'轻子与兵的封锁和突破|輕子與兵的封鎖和突破|Minor pieces and pawn blockades|Lehké figury a pěšci|Kevyet upseerit ja sotilaat|Лёгкие фигуры и пешки|Lekkie figury i piony|Leichtfiguren und Bauern|軽駒とポーン|找出能封锁通路兵的格子，再看敌王能否赶走封锁子。|找出能封鎖通路兵的格子，再看敵王能否趕走封鎖子。|Find a blockade square and check whether the king can drive the blockader away.|Najděte pole pro blokádu volného pěšce. Může král blokující figuru vyhnat?|Etsi vapaasotilaan saartoruutu. Voiko kuningas häätää saartavan nappulan?|Найдите поле блокады проходной. Может ли король прогнать блокирующую фигуру?|Znajdź pole blokady wolnego piona. Czy król może przegonić blokującą figurę?|Finde ein Blockadefeld vor dem Freibauern. Kann der König die blockierende Figur vertreiben?|パスポーンを止めるマスを探します。相手のキングはそこにいる駒を追い払えるでしょうか。',
race:'车与通路兵的较量|車與通路兵的較量|Rooks against passed pawns|Věže a pěšci|Tornit ja sotilaat|Ладьи и пешки|Wieże i piony|Türme und Bauern|ルークとポーン|先数兵到升变还差几步，再找能迫使王离开兵的将军。|先數兵到升變還差幾步，再找能迫使王離開兵的將軍。|Count moves to promotion. Look for checks that separate the king from its pawn.|Spočítejte tahy do proměny. Hledejte šachy, které oddělí krále od pěšce.|Laske siirrot korotukseen. Etsi shakkeja, jotka erottavat kuninkaan sotilaasta.|Посчитайте ходы до превращения. Ищите шахи, отгоняющие короля от пешки.|Policz ruchy do przemiany. Szukaj szachów oddzielających króla od piona.|Zähle die Züge bis zur Umwandlung. Suche Schachs, die den König vom Bauern trennen.|昇格までの手数を数え、キングをポーンから引き離すチェックを探します。',
queen:'后对兵的将军与封锁|后對兵的將軍與封鎖|Queen against advancing pawns|Dámy a pěšci|Daamit ja sotilaat|Ферзи и пешки|Hetmany i piony|Damen und Bauern|クイーンとポーン|检查连续将军能否争取时间。兵到第七行时，特别留意角落的逼和。|檢查連續將軍能否爭取時間。兵到第七行時，特別留意角落的逼和。|Can checks buy time? With a pawn one step from promotion, watch for stalemate in the corner.|Získáte šachy čas? Pěšci krok od proměny mohou v rohu přinést pat.|Voitko voittaa aikaa shakeilla? Kun sotilas on korottumassa, varo pattia kulmassa.|Можно ли выиграть время шахами? Когда пешка в шаге от превращения, следите за патом в углу.|Czy szachy zyskają czas? Gdy pion jest o krok od przemiany, uważaj na pata w rogu.|Gewinnst du durch Schachs Zeit? Steht der Bauer kurz vor der Umwandlung, achte auf Patt in der Ecke.|チェックで時間を稼げますか。昇格まであと一歩なら、隅でのステイルメイトに注意しましょう。',
rookPawn:'车兵对车的进攻与防守|車兵對車的進攻與防守|Rook and pawn vs rook: winning and drawing methods|Věž a pěšec proti věži|Torni ja sotilas vastaan torni|Ладья и пешка против ладьи|Wieża i pion przeciwko wieży|Turm und Bauer gegen Turm|ルークとポーン対ルーク|看守方的王能否挡在兵前。若王被切断，检查侧面将军的距离和进攻方能否用车挡将。|看守方的王能否擋在兵前。若王被切斷，檢查側面將軍的距離和進攻方能否用車擋將。|Can the defending king get in front? If cut off, measure the distance for side checks and look for a rook shield.|Dostane se bránící král před pěšce? Pokud ne, ověřte vzdálenost pro boční šachy a možnost krýt krále věží.|Pääseekö puolustava kuningas sotilaan eteen? Ellei, arvioi sivushakkien etäisyys ja tornin käyttö suojana.|Успевает ли король встать перед пешкой? Если нет, оцените дистанцию для боковых шахов и возможность укрыться за ладьёй.|Czy broniący król zdąży przed piona? Jeśli nie, oceń odległość do szachów z boku i możliwość zasłony wieżą.|Kommt der verteidigende König vor den Bauern? Falls nicht, prüfe den Abstand für Seitenschachs und ob der Turm den König abschirmen kann.|守る側のキングはポーンの前に出られますか。無理なら横からチェックする距離と、ルークで遮れるかを確認します。',
bishops:'象兵对象的斜线争夺|象兵對象的斜線爭奪|Bishop and pawn vs bishop: control of diagonals|Střelec a pěšec proti střelci|Lähetti ja sotilas vastaan lähetti|Слон и пешка против слона|Goniec i pion przeciwko gońcowi|Läufer und Bauer gegen Läufer|ビショップとポーン対ビショップ|看双象是否同色，再找守方象控制升变格的斜线。|看雙象是否同色，再找守方象控制升變格的斜線。|Compare bishop colors and trace the defensive diagonal to promotion.|Po jakých barvách chodí střelci? Najděte obrannou diagonálu k poli proměny.|Tarkista lähettien ruutuvärit. Etsi korotusruutuun johtava puolustusviisto.|Сравните цвет полей слонов. Найдите защитную диагональ, ведущую к полю превращения.|Sprawdź kolory pól gońców. Znajdź przekątną, z której można bronić pola przemiany.|Vergleiche die Feldfarben der Läufer. Suche die Verteidigungsdiagonale zum Umwandlungsfeld.|両ビショップのマスの色を比べ、昇格マスを守る斜線を探しましょう。',
minor:'象对马与单兵的作用|象對馬與單兵的作用|Bishop vs knight with a pawn|Střelec proti jezdci|Lähetti vastaan ratsu|Слон против коня|Goniec przeciwko skoczkowi|Läufer gegen Springer|ビショップ対ナイト|计算马需要几步才能封锁兵，同时检查象能否控制马的中转格。|計算馬需要幾步才能封鎖兵，同時檢查象能否控制馬的中轉格。|Count knight jumps to the blockade and see which landing squares the bishop covers.|Kolik skoků potřebuje jezdec k blokádě? Která pole na cestě kryje střelec?|Montako hyppyä ratsu tarvitsee saartoon? Mitä väliruutuja lähetti hallitsee?|Сколько ходов нужно коню для блокады? Какие промежуточные поля контролирует слон?|Ile skoków potrzeba do blokady? Które pola po drodze kontroluje goniec?|Wie viele Sprünge braucht der Springer zur Blockade? Welche Zwischenfelder kontrolliert der Läufer?|ナイトがポーンを止めるまでの手数を数え、途中のマスをビショップが押さえているか調べます。',
BN:'象马杀王的封锁与赶王|象馬殺王的封鎖與趕王|Bishop and knight mate: barriers and corners|Mat střelcem a jezdcem|Matti lähetillä ja ratsulla|Мат слоном и конём|Mat gońcem i skoczkiem|Matt mit Läufer und Springer|ビショップとナイトでのメイト|目标是与象同色的角。王负责封路，马控制象无法控制的逃格。|目標是與象同色的角。王負責封路，馬控制象無法控制的逃格。|Aim for a corner of the bishop’s color. Use the king to cut off escape and the knight to cover the other color.|Miřte do rohu barvy střelce. Králem uzavřete cestu a jezdcem pokryjte pole druhé barvy.|Aja kuningas lähetin väriseen kulmaan. Sulje pakotie kuninkaalla ja hallitse toista väriä ratsulla.|Гоните короля в угол цвета слона. Своим королём перекройте путь, конём контролируйте поля другого цвета.|Goń króla do rogu w kolorze gońca. Odetnij drogę królem, a skoczkiem kontroluj pola drugiego koloru.|Treibe den König in eine Ecke der Läuferfarbe. Sperre mit dem König den Weg und decke mit dem Springer die andere Feldfarbe.|ビショップと同じ色の隅を目指します。キングで退路を断ち、反対色のマスをナイトで押さえます。',
rb:'车象对车的攻守技巧|車象對車的攻守技巧|Rook and bishop vs rook: attack and defence|Věž a střelec proti věži|Torni ja lähetti vastaan torni|Ладья и слон против ладьи|Wieża i goniec przeciwko wieży|Turm und Läufer gegen Turm|ルークとビショップ対ルーク|留意底线将杀与串击。守方要找连续将军或安全兑车的机会。|留意底線將殺與串擊。守方要找連續將軍或安全兌車的機會。|Watch for back-rank mates and skewers. Look for defensive checks or a safe rook trade.|Pozor na mat na poslední řadě a napíchnutí. V obraně hledejte šachy nebo bezpečnou výměnu věží.|Varo takarivin mattia ja varrasta. Etsi puolustavia shakkeja tai turvallista torninvaihtoa.|Следите за матом по последней горизонтали и сквозным ударом. В защите ищите шахи или безопасный размен ладей.|Uważaj na mata na ostatniej linii i szpilę. W obronie szukaj szachów lub bezpiecznej wymiany wież.|Achte auf Grundreihenmatt und Spieße. Suche in der Verteidigung nach Schachs oder einem sicheren Turmtausch.|最下段のメイトと串刺しに注意します。守る側はチェックや安全なルーク交換を探します。',
heavy:'后与车的攻守|后與車的攻守|Queen and rook endings|Těžké figury|Raskaat upseerit|Тяжёлые фигуры|Ciężkie figury|Schwerfiguren|重駒の終盤|将军之前先找对方最强的反将，注意王和重子是否在同一条线上。|將軍之前先找對方最強的反將，注意王和重子是否在同一條線上。|Before checking, find the strongest countercheck. Watch for the king lining up with a heavy piece.|Před šachem prověřte protišachy. Nestojí král a těžká figura v jedné linii?|Tarkista vastashakit ennen shakkaamista. Ovatko kuningas ja raskas upseeri samalla linjalla?|Перед шахом проверьте ответные шахи. Не стоят ли король и тяжёлая фигура на одной линии?|Przed szachem sprawdź kontrszachy. Czy król i ciężka figura stoją na jednej linii?|Prüfe vor jedem Schach mögliche Gegenschachs. Stehen König und Schwerfigur auf einer Linie?|チェックする前に相手の逆チェックを確認します。キングと重駒が一直線に並んでいませんか。',
mix:'不同子力组合的攻守|不同子力組合的攻守|Unequal material and piece coordination|Různé koncovky|Erilaiset loppupelit|Разные окончания|Różne końcówki|Gemischte Endspiele|総合練習|先判断兑子后的胜和，再决定是否简化。|先判斷兌子後的勝和，再決定是否簡化。|Evaluate the resulting ending before choosing an exchange.|Než vyměníte figury, zhodnoťte vzniklou koncovku.|Arvioi syntyvä loppupeli ennen vaihtoa.|До размена оцените получающееся окончание.|Przed wymianą oceń powstałą końcówkę.|Bewerte vor dem Abtausch das entstehende Endspiel.|駒を交換する前に、交換後の局面で勝てるか、引き分けになるかを読みましょう。'
};
const tr=(s,i=0)=>s.split('|')[i+language], title=g=>tr(lessons[g]);
const concepts={
lucena:"卢塞纳局面与架桥|盧塞納局面與架橋|Lucena and the bridge|Lucena a stavba mostu|Lucena ja sillan rakentaminen|Позиция Лусены и мост|Pozycja Luceny i budowa mostu|Lucena und Brückenbau|ルセナと橋渡し",
philidor:"菲利多尔的第三横线|菲利多爾的第三橫線|Philidor’s third rank|Philidorova třetí řada|Philidorin kolmas rivi|Третья горизонталь Филидора|Trzecia linia Philidora|Philidors dritte Reihe|フィリドールの第三段",
vancura:"Vančura 防守 · 车从侧面攻兵|Vančura 防守 · 車從側面攻兵|Vančura and lateral attacks|Vančurova obrana|Vančuran sivuhyökkäys|Боковая атака Ванчуры|Obrona Vančury|Vančuras Seitenangriff|ヴァンチュラの側面攻撃",
triangle:"三角迂回与让先|三角迂迴與讓先|Triangulation to lose a tempo|Trojúhelník a ztráta tempa|Kolmiointi ja tempon menetys|Треугольник и передача хода|Trójkąt i oddanie ruchu|Dreiecksmanöver und Tempoverlust|三角運動で手番を渡す",
mined:"地雷格与互相迫走|地雷格與互相迫走|Mined squares and mutual zugzwang|Minová pole a vzájemná nevýhoda tahu|Miinoitetut ruudut ja siirtopakko|Минированные поля и взаимный цугцванг|Pola minowe i wzajemny zugzwang|Verminte Felder und beidseitiger Zugzwang|地雷マスと相互ツークツワンク",
fortress:"堡垒的入口|堡壘的入口|Entry points in a fortress|Vstup do pevnosti|Linnoituksen sisäänkäynnit|Пути в крепость|Wejścia do twierdzy|Zugänge zur Festung|要塞への侵入口",
opposition:"对王与绕行|對王與繞行|Opposition and outflanking|Opozice a obchvat|Oppositio ja kierto|Оппозиция и обход|Opozycja i obejście|Opposition und Umgehung|オポジションと迂回",
shortside:"王走短边，车留长边|王走短邊，車留長邊|King on the short side|Král na krátké straně|Kuningas lyhyellä puolella|Король на короткой стороне|Król po krótkiej stronie|König auf der kurzen Seite|キングは短い側へ",
centurini:"切恩图里尼与两条斜线|切恩圖里尼與兩條斜線|Centurini’s two diagonals|Centuriniho diagonály|Centurinin kaksi viistoa|Две диагонали Чентурини|Dwie przekątne Centuriniego|Centurinis Diagonalen|チェントゥリーニの二本の斜線",

rear:'兵后对王与换线防守|兵後對王與換線防守|Rear opposition and switching diagonals|Opozice za pěšcem|Oppositio sotilaan takana|Оппозиция позади пешки|Opozycja za pionem|Opposition hinter dem Bauern|ポーンの後ろでの対立',
short:'短斜线上的驱赶|短斜線上的驅趕|Driving the bishop off the short diagonal|Vytlačení z krátké diagonály|Lyhyeltä viistolta karkottaminen|Вытеснение с короткой диагонали|Wyparcie z krótkiej przekątnej|Vertreibung von der kurzen Diagonale|短い斜線から追い出す',
front:'正面封锁升变格|正面封鎖升變格|Frontal blockade|Čelní blokáda|Saarto edestä|Фронтальная блокада|Blokada od frontu|Frontale Blockade|正面からの封鎖',
edge:'边兵与升变角|邊兵與升變角|Rook pawn and promotion corner|Věžový pěšec a roh|Tornisotilas ja kulma|Крайняя пешка и угол|Skrajny pion i narożnik|Randbauer und Eckfeld|端のポーンと昇格の隅',
one:'争夺关键格|爭奪關鍵格|The fight for key squares|Boj o klíčová pole|Kamppailu avainruuduista|Борьба за ключевые поля|Walka o pola kluczowe|Kampf um Schlüsselfelder|重要なマスの争い',
pair:'牵制敌王的通路兵|牽制敵王的通路兵|Passed pawns tying down the king|Volní pěšci proti králi|Vapaasotilaat sitovat kuninkaan|Проходные отвлекают короля|Wolne piony wiążą króla|Freibauern binden den König|パスポーンでキングを縛る',
pawns:'兵步与升变速度|兵步與升變速度|Counting tempi in the pawn race|Počítání temp|Sotilaskilvan tempot|Подсчёт темпов|Liczenie temp|Tempi im Bauernrennen|昇格競争の手数',
block:'封锁与突破|封鎖與突破|Blockade and breakthrough|Blokáda a průlom|Saarto ja läpimurto|Блокада и прорыв|Blokada i przełom|Blockade und Durchbruch|封鎖と突破',
race:'车与通路兵的竞速|車與通路兵的競速|Rook against the advancing pawn|Věž proti postupujícímu pěšci|Torni vastaan etenevä sotilas|Ладья против проходной|Wieża przeciwko wolnemu pionowi|Turm gegen Freibauer|ルークとパスポーンの競争',
queen:'将军与升变时机|將軍與升變時機|Checks and promotion timing|Šachy a proměna|Shakit ja korotus|Шахи и превращение|Szachy i przemiana|Schachs und Umwandlung|チェックと昇格のタイミング',
rookPawn:'车的距离与王的位置|車的距離與王的位置|Checking distance and king placement|Vzdálenost věže a postavení krále|Tornin etäisyys ja kuninkaan asema|Дистанция для шахов и позиция короля|Odległość wieży i pozycja króla|Schachdistanz und Königsstellung|ルークの距離とキングの位置',
bishops:'争夺封锁斜线|爭奪封鎖斜線|Control of the blocking diagonal|Kontrola diagonály|Saartoviiston hallinta|Борьба за диагональ|Kontrola przekątnej|Kontrolle der Sperrdiagonale|封鎖する斜線の支配',
minor:'马的路线与象的控制|馬的路線與象的控制|Knight routes under bishop control|Trasa jezdce pod kontrolou střelce|Ratsun reitti ja lähetti|Маршрут коня и контроль слона|Droga skoczka i kontrola gońca|Springerweg und Läuferkontrolle|ナイトの経路とビショップの利き',
BN:'赶往同色角|趕往同色角|Steering toward the right corner|Cesta do správného rohu|Kohti oikeaa kulmaa|В нужный угол|Do właściwego rogu|In die richtige Ecke|正しい隅へ追う',
RR:'双车交替封线|雙車交替封線|The rook ladder|Schody dvěma věžemi|Tornien porrasmatti|Линейный мат|Mat schodkowy|Treppenmatt|階段メイト',
rb:'底线与侧面将军|底線與側面將軍|Back rank and side checks|Poslední řada a boční šachy|Takarivi ja sivushakit|Последняя горизонталь и боковые шахи|Ostatnia linia i szachy z boku|Grundreihe und Seitenschachs|最下段と横からのチェック',
heavy:'王的安全与反将|王的安全與反將|King safety and counterchecks|Bezpečí krále a protišachy|Kuninkaan turva ja vastashakit|Безопасность короля и контршах|Bezpieczeństwo króla i kontrszach|Königssicherheit und Gegenschach|キングの安全と逆チェック',
mix:'兑子后的胜和|兌子後的勝和|Evaluating exchanges|Hodnocení výměn|Vaihtojen arviointi|Оценка разменов|Ocena wymian|Abtausch beurteilen|交換後の形勢判断'
};
const themes={"1de175f33219":"opposition","daed168ff662":"opposition","5f32da725d15":"opposition","f6db425e5eaf":"opposition","78d3b9a21936":"mined","715999a3c2f5":"triangle","b8a19d65a69b":"triangle","9b847fa268bf":"centurini","10f137df526c":"lucena","0cfd20457b6f":"philidor","3cf39807d792":"lucena","e2dccf1ab1d7":"lucena","e5f36e4413f3":"vancura","0166ed06a281":"vancura","44161a47b7b2":"philidor","46ae4285a715":"philidor","2b9fb03cefb5":"opposition","faa6bef933f9":"opposition","18c9ffdea602":"opposition","a1e9297dd131":"opposition","24ed50fd100e":"opposition","8997b4625bcd":"philidor","5f617d5fba05":"lucena","37078c702e33":"vancura","234d5613fada":"opposition","98b912e888ea":"centurini","7f52255876f7":"vancura","5c6e6e0212c3":"lucena","95adca781c9d":"philidor","18f3cfadd8c5":"opposition","25336a4c032a":"opposition","cab11a701911":"opposition","55b91cab3321":"philidor","b877c156fa76":"opposition","644e339af9b6":"mined","77fe0b040fba":"fortress","7d8a953a0cb8":"fortress","8d94356a75fd":"fortress","39e1af88d917":"fortress","85c7997fa4c5":"fortress","2164f9fc635f":"fortress","a3551c27d904":"fortress","c46924fdbfa0":"fortress","d786af34c44d":"fortress","1b1c81e22ccf":"philidor","42118447189a":"philidor","a87630295886":"philidor","f73f6b34b58b":"philidor","eec423447eb4":"opposition","3d8fcb843d5c":"opposition","b1bf951f3195":"opposition","05f153c52a24":"opposition","b119e39daf25":"opposition","0504ad8a28b1":"opposition","110f30ac743f":"opposition","9be90fbdde0e":"opposition","7495e386af19":"opposition","665fd81d5a06":"opposition","01625018c279":"opposition","e0784c3e2100":"opposition","47bcba1c5df2":"opposition","62f6c8b31c1d":"opposition","70cdec99b1ec":"opposition","5cc717b2d45f":"opposition","5e9c1ee11d1c":"opposition","645faa88d9dd":"opposition","401a34d9db7e":"opposition","f8e6b2dea3a2":"opposition","4f029fcce754":"triangle","33b21e4773bf":"opposition","81814743e72a":"opposition","38d715f367e7":"opposition","81a471b8f5c9":"triangle","512e7e5a7de6":"triangle","ee8e6dde8368":"fortress","9a2b9b4b3f03":"fortress","29c52f89830a":"centurini","e4d18c2bf261":"centurini","8ca4041c998e":"centurini","7b18e5073edb":"philidor","29e9f8848b9c":"philidor","a695b02c4638":"philidor","0f704acc615a":"philidor","42ccac3f878b":"lucena","9465d6d1281f":"lucena","6c4f6bc57db8":"lucena","55a4fdbadbfe":"lucena","2dbac83358a7":"lucena","7666468e6fda":"vancura","f0bc6f15722e":"shortside","cf37305e316a":"centurini","e67c8049bfa0":"opposition","3002e91fe93b":"mined","28f93e72f6e4":"vancura","a3efdf6d9a66":"vancura","91925e8af740":"opposition","aaa5396f99b7":"philidor","ccbd969ed2cd":"lucena","aa9337f4a99e":"lucena","bbe138ba7222":"lucena","8d24b8e9de52":"lucena","f74bfe666533":"lucena","3ab9eebdacfc":"philidor","e041cd58f4c2":"shortside","8ed18bf03231":"shortside","e8a7a3a6195d":"vancura","426f061cff2a":"vancura","0b214a4be447":"vancura","1fdf96af4c51":"vancura","d9e4f072ef8f":"vancura","0e81efb1f14e":"vancura","9dca796243d3":"vancura","751a8983b2a4":"vancura","aae375684f72":"vancura","2bc7052544fc":"vancura","63d0681664f1":"vancura","063e0820f17d":"vancura","b3cc96d5ee13":"philidor","f6d586666ee7":"philidor","f9bbd502b450":"philidor","f32ee577dfb6":"philidor","3030ca02d40d":"lucena","9a4f4f02b929":"vancura"};
const focus={'2370ea12fe69':'rear','bf01c7f1516c':'short','8aa0621067c3':'front'};
const groupOrder=['one','pair','pawns','block','bishops','minor','race','queen','rookPawn','rb','heavy','mix','BN'];
// Pair identical boards with opposite turns. Keep both records independent.
const twinBoards=new Map(),partners=new Map();
for(const q of EndgameData.filter(q=>q.group==='one')){
 const placement=q.fen.split(' ')[0],other=twinBoards.get(placement);
 if(other&&other.fen.split(' ')[1]!==q.fen.split(' ')[1]){
   partners.set(other.id,q);partners.set(q.id,other)
 }else twinBoards.set(placement,q)
}
function pairedOrder(list){
 const seen=new Set(),out=[];
 for(const q of list){
  if(seen.has(q.id))continue;
  const twin=partners.get(q.id);
  out.push(q);seen.add(q.id);
  if(twin){out.push(twin);seen.add(twin.id)}
 }
 return out
}
function pawnDiagram(position){
 const pawn=position.board().flat().find(p=>p?.type==='p');
 if(!pawn)return null;
 const file=pawn.square.charCodeAt(0)-97,white=pawn.color==='w',rank=white?+pawn.square[1]:9-Number(pawn.square[1]);
 const promotion=pawn.square[0]+(white?'8':'1');
 if(file===0||file===7||rank===7)return {pawn: pawn.square,targets:[promotion],promotion};
 const rows=rank<=4?[rank+2]:[rank+1,rank+2];
 const targets=rows.flatMap(r=>[file-1,file,file+1].map(f=>String.fromCharCode(97+f)+(white?r:9-r)));
 return {pawn:pawn.square,targets,promotion}
}
function diagramNote(d){
 if(!d)return '';
 const lead=d.targets.length===1?tr('升变格|升變格|Promotion square|Pole proměny|Korotusruutu|Поле превращения|Pole przemiany|Umwandlungsfeld|昇格マス'):
 tr('关键格|關鍵格|Key squares|Klíčová pole|Avainruudut|Ключевые поля|Pola kluczowe|Schlüsselfelder|重要なマス');
 return lead+' · '+d.targets.join(' / ')
}
function keySquareContext(q,b){
 if(q.group!=='one'||b.isGameOver())return [];
 const d=pawnDiagram(b);
 if(!d)return [];
 const pawn=b.get(d.pawn);
 const guard=b.board().flat().find(p=>p?.type==='k'&&p.color!==pawn.color);
 return d.targets.map(orig=>({orig,brush:Math.abs(orig.charCodeAt(0)-guard.square.charCodeAt(0))<=1&&Math.abs(orig[1]-guard.square[1])<=1?'red':'blue'}))
}
function sideLineNote(q,b,m){
 if(q.group==='rookPawn'){const note=rookExplanation(q,b);if(note)return note}
 if(b.isStalemate())return tr('逼和|逼和|Stalemate|Pat|Patti|Пат|Pat|Patt|ステイルメイト');
 if(q.group==='queen'){const note=queenExplanation(b);if(note)return note}
 if(q.group==='one'&&pawnDiagram(b)){
   const d=pawnDiagram(b);
   const attacker=b.board().flat().find(p=>p?.type==='k'&&p.color===b.get(d.pawn).color);
   if(d.targets.length>1&&d.targets.includes(attacker.square)){
     return tr('攻王已进入关键格 {s}。守方最后的机会是直接吃兵。|攻王已進入關鍵格 {s}。守方最後的機會是直接吃兵。|The attacking king has reached the key square {s}. Check whether the defender can still take the pawn.|Útočící král obsadil klíčové pole {s}. Může obránce ještě vzít pěšce?|Hyökkäävä kuningas pääsi avainruutuun {s}. Voiko puolustaja vielä lyödä sotilaan?|Король занял ключевое поле {s}. Может ли защищающийся ещё забрать пешку?|Król zajął pole kluczowe {s}. Czy obrońca może jeszcze zbić pionka?|Der König hat das Schlüsselfeld {s} erreicht. Kann der Verteidiger den Bauern noch schlagen?|攻撃側のキングが重要なマス{s}に入りました。まだポーンを取れるか確認しましょう。').replace('{s}',attacker.square)
   }
   return pawnExplanation(q,b)
 }
 if(m&&!b.isGameOver()&&(m.captured||b.isCheck()||m.promotion))return StudyCoach.details(m).text;
 return ''
}
function pawnExplanation(q,b){
 const diagram=pawnDiagram(b);
 if(!diagram){
   if(b.isStalemate())return tr('逼和|逼和|Stalemate|Pat|Patti|Пат|Pat|Patt|ステイルメイト');
   if(b.isInsufficientMaterial())return tr('只剩双王，和棋。|只剩雙王，和棋。|Only the kings remain. Draw.|Zbyli jen králové. Remíza.|Vain kuninkaat ovat jäljellä. Tasapeli.|Остались только короли. Ничья.|Pozostały tylko króle. Remis.|Nur die Könige sind übrig. Remis.|キングだけが残り、引き分けです。');
   return tr('兵已升变。|兵已升變。|The pawn has promoted.|Pěšec se proměnil.|Sotilas korottui.|Пешка превратилась.|Pion awansował.|Der Bauer hat sich umgewandelt.|ポーンが昇格しました。')
 }
 if(b.isStalemate())return tr('逼和|逼和|Stalemate|Pat|Patti|Пат|Pat|Patt|ステイルメイト');
 if(diagram.targets.length===1&&diagram.promotion[0]!=='a'&&diagram.promotion[0]!=='h'&&q.id!=='894356b510ef'){
   return diagramNote(diagram)+' · '+tr('推兵前，检查对方能否吃掉升变的棋子，或被逼和。|推兵前，檢查對方能否吃掉升變的棋子，或被逼和。|Before promoting, check for a recapture or stalemate.|Před proměnou ověřte, zda soupeř může brát nebo zda nevznikne pat.|Tarkista ennen korotusta, voiko vastustaja lyödä tai jäädä pattiin.|Перед превращением проверьте, нет ли взятия или пата.|Przed przemianą sprawdź, czy grozi zbicie lub pat.|Prüfe vor der Umwandlung, ob die neue Figur geschlagen wird oder Patt entsteht.|昇格の前に、取り返しやステイルメイトがないか確認しましょう。')
 }
 return pawnPlan({...q,fen:b.fen()}).text
}
function defensiveKeys(pos,diagram,pawn,attack,guard){
 const near=(a,b)=>Math.max(Math.abs(a.charCodeAt(0)-b.charCodeAt(0)),Math.abs(a[1]-b[1]))<=1;
 const held=diagram.targets.filter(t=>near(t,guard.square));
 const free=diagram.targets.filter(t=>t!==attack.square&&!near(t,guard.square)&&near(t,attack.square));
 const danger=pos.turn()===attack.color&&free.length;
 const capture=pos.turn()===guard.color&&near(guard.square,pawn.square)&&!near(attack.square,pawn.square);
 if(capture)return tr('守王能直接吃掉 {p} 兵。攻王在 {a}，保护不到它，吃掉后只剩双王。|守王能直接吃掉 {p} 兵。攻王在 {a}，保護不到它，吃掉後只剩雙王。|The defending king can take the pawn on {p}. The king on {a} cannot protect it. Only the kings will remain.|Bránící král může vzít pěšce na {p}. Král na {a} ho nekryje. Zbudou jen králové.|Puolustava kuningas voi lyödä sotilaan ruudusta {p}. Kuningas ruudussa {a} ei suojaa sitä. Laudalle jäävät vain kuninkaat.|Можно забрать пешку на {p}. Король на {a} её не защищает. Останутся два короля.|Król może zbić pionka na {p}. Król na {a} go nie broni. Zostaną same króle.|Der verteidigende König kann den Bauern auf {p} schlagen. Der König auf {a} deckt ihn nicht. Nur die Könige bleiben übrig.|{a}のキングは{p}のポーンを守れません。守備側のキングで取れば、キングだけが残ります。').replace('{p}',pawn.square).replace('{a}',attack.square);
 const note=held.length?tr('守王在 {k}，封住了 {h}。|守王在 {k}，封住了 {h}。|From {k}, the defending king denies access to {h}.|Král na {k} brání vstupu na {h}.|Kuningas ruudussa {k} estää pääsyn ruutuihin {h}.|Король на {k} не пускает соперника на {h}.|Król na {k} nie pozwala wejść na {h}.|Von {k} aus versperrt der König den Zugang zu {h}.|{k}のキングが{h}への侵入を防いでいます。').replace('{k}',guard.square).replace('{h}',held.join(' / ')):diagramNote(diagram);
 const plan=danger?tr('攻王可以走到 {f}。先算能否及时吃兵。|攻王可以走到 {f}。先算能否及時吃兵。|The attacking king can reach {f}. Can you take the pawn in time?|Útočící král může na {f}. Stihnete vzít pěšce?|Vastustajan kuningas pääsee ruutuun {f}. Ehditkö lyödä sotilaan?|Король соперника может пойти на {f}. Успеете забрать пешку?|Król przeciwnika może wejść na {f}. Czy zdążysz zbić pionka?|Der gegnerische König kann nach {f}. Kannst du den Bauern rechtzeitig schlagen?|相手のキングは{f}に進めます。先にポーンを取れますか？').replace('{f}',free[0]):
 held.length===diagram.targets.length?tr('攻王暂时进不来。如果对方推兵，重新找出关键格。|攻王暫時進不來。如果對方推兵，重新找出關鍵格。|The attacking king cannot enter yet. If the pawn advances, find its new key squares.|Útočící král zatím nemůže dovnitř. Po postupu pěšce najděte nová klíčová pole.|Vastustajan kuningas ei vielä pääse läpi. Etsi uudet avainruudut sotilaan edettyä.|Король соперника пока не пройдёт. После хода пешки заново определите ключевые поля.|Król przeciwnika jeszcze nie przejdzie. Po ruchu pionka znajdź nowe pola kluczowe.|Der gegnerische König kommt noch nicht durch. Bestimme nach einem Bauernzug die neuen Schlüsselfelder.|相手のキングはまだ侵入できません。ポーンが進んだら新しい重要なマスを確認しましょう。'):
 tr('先算攻王从 {a} 能走哪一侧。守王要挡住它接近关键格的路线。|先算攻王從 {a} 能走哪一側。守王要擋住它接近關鍵格的路線。|Which way can the attacking king approach from {a}? Block its route to the key squares.|Kudy přijde král z {a}? Zablokujte mu cestu ke klíčovým polím.|Mitä reittiä kuningas pääsee ruudusta {a} lähemmäs? Sulje tie avainruutuihin.|С какой стороны подойдёт король с {a}? Закройте ему путь к ключевым полям.|Którędy podejdzie król z {a}? Odetnij mu drogę do pól kluczowych.|Auf welcher Seite kann der König von {a} aus vorrücken? Versperre ihm den Weg zu den Schlüsselfeldern.|相手のキングは{a}からどちらに進めますか？重要なマスへの道をふさぎましょう。').replace('{a}',attack.square);
 return note+' '+plan
}
function pawnPlan(q){
 const pos=new Chess(q.fen),pieces=pos.board().flat().filter(Boolean);
 const pawn=pieces.find(p=>p.type==='p'),attack=pieces.find(p=>p.type==='k'&&p.color===pawn.color),guard=pieces.find(p=>p.type==='k'&&p.color!==pawn.color);
 const x=p=>p.square.charCodeAt(0)-97,y=p=>pawn.color==='w'?Number(p.square[1]):9-Number(p.square[1]);
 const file=x(pawn),rank=y(pawn),sq=(c,r)=>String.fromCharCode(97+c)+(pawn.color==='w'?r:9-r);
 const promotion=sq(file,8),edge=file===0||file===7;
 const tempo=pos.turn()===pawn.color,steps=8-rank-(rank===2?1:0);
 const distance=Math.max(Math.abs(file-x(guard)),8-y(guard));
 const adjacent=Math.abs(x(attack)-file)===1;
 const sixth=!edge&&rank===6&&adjacent&&y(attack)===6&&guard.square===promotion;
 const opposed=x(attack)===x(guard)&&y(guard)-y(attack)===2;
 const diagram=pawnDiagram(pos),keys=diagram.targets.join(' / ');
 const squareRace=Math.abs(file-x(guard))>=3&&Math.abs(file-x(attack))>=2;
 const title=sixth?tr(tempo?'第六横线 · 兵方先行|第六橫線 · 兵方先行|Sixth rank · pawn side moves|Šestá řada · začíná silnější|Kuudes rivi · sotilaspuoli aloittaa|Шестая горизонталь · ход сильнейшей стороны|Szósta linia · ruch strony z pionem|Sechste Reihe · Bauernseite am Zug|第六段・ポーン側の手番':'第六横线 · 守方先行|第六橫線 · 守方先行|Sixth rank · defender moves|Šestá řada · bránící začíná|Kuudes rivi · puolustaja aloittaa|Шестая горизонталь · ход защиты|Szósta linia · ruch obrońcy|Sechste Reihe · Verteidiger am Zug|第六段・守る側の手番'):
 squareRace?tr('正方形法则|正方形法則|The square rule|Pravidlo čtverce|Neliösääntö|Правило квадрата|Reguła kwadratu|Quadratregel|正方形の法則'):
 tr(concepts[edge?'edge':opposed?'opposition':themes[q.id]||'one']);
 const side=tempo?tr('兵方先行|兵方先行|Pawn side first|Začíná strana s pěšcem|Sotilaspuoli aloittaa|Ход стороны с пешкой|Ruch strony z pionem|Bauernseite am Zug|ポーン側の手番'):tr('守方先行|守方先行|Defender first|Začíná obránce|Puolustaja aloittaa|Ход защиты|Ruch obrońcy|Verteidiger am Zug|守る側の手番');
 if(q.id==='894356b510ef'){
  const label=tr('升车避开逼和|升車避開逼和|Promoting to a rook to avoid stalemate|Proměna ve věž místo patu|Tornikorotus välttää patin|Превращение в ладью против пата|Promocja na wieżę zamiast pata|Turmumwandlung gegen Patt|ルークへの昇格でステイルメイトを回避')+' · '+promotion;
  const escape=sq(1+(file===2?0:5),7);
  const text=tr('升后会封住守王最后的斜向逃格，守王没有被将军，却已无路可走。升车仍能封住底线，同时留下逃格。|升后會封住守王最後的斜向逃格，守王沒有被將軍，卻已無路可走。升車仍能封住底線，同時留下逃格。|A queen covers the last escape square diagonally. The king is not in check, so that is stalemate. A rook still seals the back rank while leaving a way out.|Dáma kryje poslední únikové pole po diagonále a způsobí pat. Věž uzavře poslední řadu, ale nechá králi východ.|Daami peittää viimeisen pakoruudun viistosti ja aiheuttaa patin. Torni sulkee takarivin mutta jättää pakoruudun.|Ферзь перекроет по диагонали последнее поле отхода и даст пат. Ладья отрежет последнюю горизонталь, оставив королю ход.|Hetman zabiera po przekątnej ostatnie pole ucieczki i daje pata. Wieża odcina ostatnią linię, pozostawiając królowi ruch.|Die Dame nimmt diagonal das letzte Fluchtfeld und setzt patt. Der Turm sperrt die Grundreihe, lässt aber ein Feld frei.|クイーンは斜めに最後の逃げ場をふさぎ、ステイルメイトになります。ルークなら最終段を押さえつつ逃げ場を残せます。')+' · '+escape;
  return {label,text}
 }
 const label=title+' · '+pawn.square+(partners.has(q.id)&&!sixth?' · '+side:'');
 let text;
 if(sixth){
 const seventh=sq(file,7),shoulder=sq(x(attack),8),escort=sq(x(attack),7);
 text=tempo?tr('兵向前一步并不将军，守方王必须让开升变格。随后王跟上护兵并控制升变格。|兵向前一步並不將軍，守方王必須讓開升變格。隨後王跟上護兵並控制升變格。|The pawn advances without check. The defending king must leave the promotion square. Bring the king up to protect both pawn and promotion square.|Pěšec postoupí bez šachu. Král musí opustit pole proměny. Přibližte krále, aby kryl pěšce i pole proměny.|Sotilas etenee ilman shakkia. Puolustaja väistyy korotusruudusta. Tuo kuningas suojaamaan sotilasta ja korotusruutua.|Пешка идёт без шаха. Король обязан покинуть поле превращения. Подведите своего короля для защиты пешки и поля превращения.|Pion idzie bez szacha. Król musi opuścić pole przemiany. Podejdź królem, by osłonić piona i pole przemiany.|Der Bauer zieht ohne Schach. Der König muss das Umwandlungsfeld räumen. Decke mit dem König den Bauern und das Umwandlungsfeld.|ポーンを進めてもチェックにはなりません。守るキングが昇格マスを離れたら、自分のキングでポーンと昇格マスを守ります。')+' '+pawn.square+' → '+seventh+' · '+attack.square+' → '+escort:
 tr('先走到对方王正前方。兵推进时带将，守王便能回到升变格。若对方王贴上来护兵，检查守方是否还有合法走法。|先走到對方王正前方。兵推進時帶將，守王便能回到升變格。若對方王貼上來護兵，檢查守方是否還有合法走法。|Face the enemy king. The pawn advance now gives check, letting you return to the promotion square. If the king comes up to protect the pawn, check for stalemate.|Postavte se proti králi. Pěšec postoupí se šachem, takže se můžete vrátit na pole proměny. Po přiblížení krále zkontrolujte pat.|Asetu vastapäätä kuningasta. Sotilaan shakki antaa paluutien korotusruutuun. Tarkista patti, jos kuningas tulee suojaamaan sotilasta.|Встаньте напротив короля. Пешка пойдёт с шахом, и вы вернётесь на поле превращения. При подходе короля проверьте пат.|Stań naprzeciw króla. Pion da szacha i pozwoli wrócić na pole przemiany. Po podejściu króla sprawdź pata.|Stelle dich dem König gegenüber. Der Bauer gibt Schach und erlaubt die Rückkehr aufs Umwandlungsfeld. Prüfe bei Annäherung des Königs auf Patt.|相手のキングと向かい合います。ポーンのチェックに対して昇格マスへ戻れます。キングがポーンを守りに来たらステイルメイトを確認しましょう。')+' '+guard.square+' → '+shoulder+' → '+promotion
 }else if(squareRace){
 text=tr('先忽略其他棋子的阻挡。兵到升变格至少需要 {s} 步，守王从 {k} 到 {p} 最少走 {d} 步。守方先走时多一次追赶机会。最后检查攻王是否封住最短路线。|先忽略其他棋子的阻擋。兵到升變格至少需要 {s} 步，守王從 {k} 到 {p} 最少走 {d} 步。守方先走時多一次追趕機會。最後檢查攻王是否封住最短路線。|Ignoring obstacles, the pawn needs {s} moves to promote. The king needs {d} from {k} to {p}. Give the defender an extra move if on turn. Check whether the attacking king blocks the shortest path.|Bez překážek potřebuje pěšec {s} tahů a král z {k} na {p} nejméně {d}. Obránce na tahu má tah navíc. Zkontrolujte překážky na trase.|Sotilas tarvitsee vähintään {s} siirtoa, kuningas ruudusta {k} ruutuun {p} vähintään {d}. Puolustaja saa lisäsiirron aloittaessaan. Tarkista reitin esteet.|Без препятствий пешке нужно {s} ходов, королю от {k} до {p} — {d}. Если ход защиты, добавьте ей темп. Проверьте, не перекрыт ли путь.|Bez przeszkód pion potrzebuje {s} ruchów, król z {k} do {p} co najmniej {d}. Jeśli obrońca zaczyna, ma dodatkowy ruch. Sprawdź, czy droga jest wolna.|Ohne Hindernisse braucht der Bauer {s} Züge, der König von {k} nach {p} mindestens {d}. Zieht der Verteidiger zuerst, hat er ein Tempo mehr. Ist der Weg frei?|障害物がなければ昇格まで最短{s}手、キングは{k}から{p}まで最短{d}手です。守る側が先なら一手多く使えます。相手のキングが道をふさがないか確認します。').replace('{s}',steps).replace('{d}',distance).replace('{k}',guard.square).replace('{p}',promotion)
 }else if(edge&&guard.square===promotion){
 text=tr('守王已占住升变角。攻王无法从棋盘外侧绕过去。兵若封死最后的退路而没有将军，结果就是逼和。|守王已佔住升變角。攻王無法從棋盤外側繞過去。兵若封死最後的退路而沒有將軍，結果就是逼和。|The defending king holds the promotion corner. The attacking king cannot pass on the outside. If the pawn closes the last exit without giving check, it is stalemate.|Bránící král drží roh proměny. Útočící král ho nemůže obejít zvenčí. Zablokuje-li pěšec poslední únik bez šachu, je pat.|Puolustava kuningas pitää korotuskulman. Hyökkäävä kuningas ei pääse kiertämään laudan ulkopuolelta. Jos sotilas sulkee viimeisen pakoruudun ilman shakkia, syntyy patti.|Король занял угол превращения. Атакующий король не обойдёт его со стороны края доски. Если пешка закроет последний выход без шаха, получится пат.|Król broni pola przemiany w rogu. Atakujący król nie ominie go od strony krawędzi. Gdy pion zamknie ostatnią drogę ucieczki bez szacha, powstanie pat.|Der verteidigende König besetzt die Umwandlungsecke. Der Angreifer kann ihn außen nicht umgehen. Nimmt der Bauer das letzte Fluchtfeld ohne Schach, ist es Patt.|守りのキングが昇格マスの隅を押さえています。攻めのキングは盤の外側から回り込めません。ポーンがチェックせずに最後の逃げ道を塞ぐとステイルメイトです。')
 }else if(edge){
 text=tr('边兵外侧没有格子，攻王不能从两侧绕行。先看守王能否占住升变角，再检查攻王会不会被困在兵前。|邊兵外側沒有格子，攻王不能從兩側繞行。先看守王能否佔住升變角，再檢查攻王會不會被困在兵前。|There is no file outside a rook pawn. Can the defender reach the corner? Can the attacking king escape from in front of its pawn?|Za krajním pěšcem chybí boční prostor. Dostane se obránce do rohu? Může král ustoupit z cesty pěšci?|Reunasotilaan ulkopuolella ei ole tilaa. Ehtiikö puolustaja kulmaan? Pääseekö oma kuningas pois sotilaan tieltä?|Крайнюю пешку нельзя обойти с двух сторон. Успеет ли король в угол? Не застрянет ли другой король перед пешкой?|Skrajnego piona nie da się obejść z obu stron. Czy obrońca zdąży do rogu? Czy król wyjdzie sprzed piona?|Beim Randbauern fehlt eine Seite zum Umgehen. Erreicht der Verteidiger die Ecke? Kommt der angreifende König vor dem Bauern heraus?|端のポーンの外側には回り込めません。守るキングは隅に間に合うか、攻めるキングがポーンの前に閉じ込められないかを確認します。')+' '+guard.square+' → '+promotion
 }else if(q.side===guard.color){
 text=defensiveKeys(pos,diagram,pawn,attack,guard)
 }else{
 text=tr('关键格|關鍵格|Key squares|Klíčová pole|Avainruudut|Ключевые поля|Pola kluczowe|Schlüsselfelder|重要なマス')+' · '+keys+' · '+tr('比较两王到这些格子的路线。兵没有被吃的危险时，先用王抢占关键格。兵一动，关键格也会改变。|比較雙王到這些格子的路線。兵沒有被吃的危險時，先用王搶佔關鍵格。兵一動，關鍵格也會改變。|Compare the kings’ routes. If the pawn is safe, aim for a key square with the king. Recalculate the squares after a pawn move.|Porovnejte trasy králů. Je-li pěšec v bezpečí, miřte králem na klíčové pole. Po tahu pěšcem se pole mění.|Vertaa kuninkaiden reittejä. Jos sotilas on turvassa, tähtää kuninkaalla avainruutuun. Tarkista ruudut uudelleen sotilassiirron jälkeen.|Сравните пути королей. Если пешка в безопасности, стремитесь королём на ключевое поле. После хода пешки поля меняются.|Porównaj drogi królów. Jeśli pion jest bezpieczny, zajmij królem pole kluczowe. Po ruchu pionem sprawdź pola ponownie.|Vergleiche die Königswege. Ist der Bauer sicher, strebe mit dem König ein Schlüsselfeld an. Nach einem Bauernzug ändern sich die Felder.|両キングの経路を比べます。ポーンが安全ならキングで重要なマスを目指し、ポーンを動かしたら改めて確認します。')
 }
 return {label,text}
}

let orderedCatalog;
const catalog=()=>orderedCatalog??=pairedOrder(EndgameData.filter(q=>groupOrder.includes(q.group))).sort((a,b)=>(Object.keys(focus).indexOf(a.id)+4)%4-(Object.keys(focus).indexOf(b.id)+4)%4);
const bnUnits=[
['象的等着与逼和|象的等著與逼和|A bishop tempo to avoid stalemate|Tempo střelcem|Lähetin odotussiirto|Выжидание слоном|Tempo gońcem|Wartezug mit dem Läufer|ビショップの待ち手',
'直接跳马到 h6 会逼和。先把象移到 e7，留出 g8。等王到了 g8，马再跳 h6 就是将军，随后象在 f6 将杀。|直接跳馬到 h6 會逼和。先走象到 e7，留出 g8。等王到了 g8，馬再跳 h6 就是將軍，隨後象在 f6 將殺。|Nh6 would stalemate. Be7 leaves g8 open. Once the king moves there, Nh6 comes with check and Bf6 mates.|Nh6 je pat. Po Be7 musí král na g8. Pak Nh6+ a Bf6#.|Nh6 johtaisi pattiin. Be7 jättää g8:n vapaaksi. Sitten Nh6+ ja Bf6#.|Nh6 ведёт к пату. После Be7 король идёт на g8. Теперь Nh6+ и Bf6#.|Nh6 daje pata. Be7 zostawia g8. Potem Nh6+ i Bf6#.|Nh6 wäre patt. Be7 lässt g8 frei. Dann folgen Nh6+ und Bf6#.|すぐに Nh6 はステイルメイト。Be7 で g8 を空け、Nh6+ と Bf6# で仕留めます。'],
['把马调到将军的位置|把馬調到將軍的位置|Reroute the knight|Přeskupení jezdce|Ratsun reitti|Маршрут коня|Droga skoczka|Springerroute|ナイトの配置換え',
'王守住 g7 和 h7，象封住 f8。马从 g7 退到 f5，准备从 h6 将军。先看敌王停在哪一格，再决定是否要等一步。|王守住 g7 和 h7，象封住 f8。馬從 g7 退到 f5，準備從 h6 將軍。先看敵王停在哪一格，再決定是否要等一步。|The king guards g7 and h7, the bishop f8. Route the knight via f5 to h6. Check where the king stands before the last jump.|Král kryje g7 a h7, střelec f8. Jezdec míří přes f5 na h6 se šachem.|Kuningas vartioi g7:ää ja h7:ää, lähetti f8:aa. Ratsu kulkee f5:n kautta shakkiin h6:een.|Король держит g7 и h7, слон — f8. Конь через f5 идёт на h6 с шахом.|Król pilnuje g7 i h7, goniec f8. Skoczek idzie przez f5 na h6 z szachem.|Der König deckt g7 und h7, der Läufer f8. Über f5 soll der Springer auf h6 Schach geben.|キングが g7 と h7、ビショップが f8 を押さえます。ナイトは f5 経由で h6 からチェックを狙います。'],
['封住异色角的退路|封住異色角的退路|Seal off the wrong corner|Uzavření špatného rohu|Sulje väärä kulma|Отрезать неверный угол|Odetnij zły narożnik|Den falschen Winkel sperren|逆色の隅を封じる',
'象走 a7 封住 b8，迫使敌王离开 a8 一侧。马从 c7 退到 d5 控制 e7，王再跟到 d6。目标是与象同色的 h8。|象走 a7 封住 b8，迫使敵王離開 a8 一側。馬從 c7 退到 d5 控制 e7，王再跟到 d6。目標是與象同色的 h8。|Ba7 cuts off b8. The knight drops to d5 to cover e7, so the king can follow to d6. Aim for h8, the bishop’s corner.|Ba7 kryje b8. Jezdec z d5 hlídá e7 a král jde na d6. Cíl je h8.|Ba7 sulkee b8:n. Ratsu valvoo d5:stä e7:ää, kuningas seuraa d6:een. Tavoite on h8.|Ba7 отнимает b8. Конь с d5 держит e7, король идёт на d6. Цель — h8.|Ba7 odcina b8. Skoczek z d5 pilnuje e7, król idzie na d6. Cel to h8.|Ba7 sperrt b8. Von d5 deckt der Springer e7. Der König folgt nach d6. Ziel ist h8.|Ba7 で b8 を封じます。ナイトは d5 から e7 を守り、キングは d6 へ。目標は h8 です。'],
['堵住向中心突围的王|堵住向中心突圍的王|Stop the breakout|Zastavte průnik|Estä läpimurto|Пресечь побег|Zatrzymaj ucieczkę|Den Ausbruch stoppen|中央への脱出を防ぐ',
'马到 e7 同时控制 f5 和 g6。敌王冲到 f6 时，象必须补到 e3，封住 g5。检查剩下的退路。|馬到 e7 控制 f5 和 g6。敵王衝到 f6 時，象到 e3 封住 g5。檢查剩下的退路。|Ne7 covers f5 and g6. When the king runs to f6, Be3 shuts the exit on g5. Trace the remaining escape squares.|Ne7 kryje f5 a g6. Po Kf6 střelec z e3 uzavře g5.|Ne7 peittää f5:n ja g6:n. Siirron Kf6 jälkeen Be3 sulkee g5:n.|Ne7 держит f5 и g6. На Kf6 следует Be3, закрывая g5.|Ne7 kontroluje f5 i g6. Po Kf6 ruch Be3 zamyka g5.|Ne7 deckt f5 und g6. Nach Kf6 sperrt Be3 das Feld g5.|Ne7 で f5 と g6 を守り、Kf6 には Be3 で g5 を封じます。'],
['用象把王赶回底线|用象把王趕回底線|Drive the king back to the edge|Zpět na okraj|Takaisin reunaan|Возврат на край|Powrót na skraj|Zurück an den Rand|端へ追い返す',
'象到 d4，沿长斜线封住 f6 和 g7。王跟到 e6 后，象从 b6 将军，让敌王离开 d8。|象到 d4，沿長斜線封住 f6 和 g7。王跟到 e6 後，象從 b6 將軍，讓敵王離開 d8。|Bd4 takes away f6 and g7. Bring the king to e6 before checking from b6 to dislodge the king on d8.|Bd4 bere f6 a g7. Král na e6 umožní Bb6+ proti králi na d8.|Bd4 sulkee f6:n ja g7:n. Tuo kuningas e6:een ennen shakkia b6:sta.|Bd4 отнимает f6 и g7. Подведите короля на e6, затем Bb6+.|Bd4 odbiera f6 i g7. Najpierw król na e6, potem Bb6+.|Bd4 nimmt f6 und g7. Erst den König nach e6 bringen, dann Bb6+.|Bd4 で f6 と g7 を封鎖。キングを e6 に進めてから Bb6+。'],
['走完马的 W 路线|走完馬的 W 路線|Complete the W manoeuvre|Dokončení W|Ratsun W-liike|Манёвр W|Manewr W|Das W-Manöver|W 字の仕上げ',
'马的路线是 c7–d5–e7–f5–g7。象先到 c7 控制 d8，防止敌王折返。马到 f5 后再跳 g7 将军。|馬的路線是 c7–d5–e7–f5–g7。象先到 c7 控制 d8，防止敵王折返。馬到 f5 後再跳 g7 將軍。|Trace c7–d5–e7–f5–g7. First let the bishop guard d8 from c7. Then finish the W via f5 with check on g7.|Trasa c7–d5–e7–f5–g7. Střelec z c7 hlídá d8 před závěrečným skokem se šachem.|Reitti on c7–d5–e7–f5–g7. Lähetti turvaa ensin c7:stä ruudun d8.|Путь коня c7–d5–e7–f5–g7. Сначала слон с c7 закрывает d8.|Trasa c7–d5–e7–f5–g7. Najpierw goniec z c7 zamyka d8.|Route c7–d5–e7–f5–g7. Zuerst sperrt der Läufer von c7 aus d8.|経路は c7–d5–e7–f5–g7。先に c7 のビショップで d8 を封じます。'],
['王接管封锁线|王接管封鎖線|The king takes over|Král přebírá blokádu|Kuningas sulkee tien|Король берёт блокаду на себя|Król przejmuje blokadę|Der König übernimmt|キングの壁',
'马在 g7 控制 e8。王经 f6 到 g6，封住 f7、g7 和 h7。象再从 d6 将军，截断 f8。|馬在 g7 控制 e8。王經 f6 到 g6，封住 f7、g7 和 h7。象再從 d6 將軍，截斷 f8。|The knight guards e8. Walk via f6 to g6 to cover f7, g7 and h7. Bd6+ then cuts off f8.|Jezdec kryje e8. Král přes f6 na g6 ovládne f7, g7 a h7. Pak Bd6+.|Ratsu vartioi e8:aa. Kuningas kulkee f6:n kautta g6:een ja sulkee f7:n, g7:n ja h7:n. Sitten Bd6+.|Конь держит e8. Король через f6 идёт на g6, закрывает f7, g7 и h7. Затем Bd6+.|Skoczek kryje e8. Król przez f6 na g6 odbiera f7, g7 i h7. Potem Bd6+.|Der Springer deckt e8. Über f6 nach g6 sperrt der König f7, g7 und h7. Dann Bd6+.|ナイトが e8 を守ります。キングは f6 から g6 に進み、f7、g7、h7 を封じて Bd6+。'],
['先把王带到中心|先把王帶到中心|Centralize the king|Král do centra|Kuningas keskustaan|Короля в центр|Król do centrum|König ins Zentrum|キングを中央へ',
'先走王到 e2。象到 e3 后限制敌王，王就能靠到 d3。马最后到 c3，控制 d5 和 e4，准备缩小包围圈。|先走王到 e2。象到 e3 後限制敵王，王就能靠到 d3。馬最後到 c3，控制 d5 和 e4，準備縮小包圍圈。|Start with Ke2. Be3 lets the king approach d3. Bring the knight to c3 last to take d5 and e4 away.|Nejprve Ke2 a Be3, potom Kd3. Jezdec z c3 kryje d5 a e4.|Ensin Ke2 ja Be3, sitten Kd3. Ratsu hallitsee c3:sta d5:tä ja e4:ää.|Сначала Ke2 и Be3, затем Kd3. Конь с c3 держит d5 и e4.|Najpierw Ke2 i Be3, potem Kd3. Skoczek z c3 kryje d5 i e4.|Erst Ke2 und Be3, dann Kd3. Von c3 deckt der Springer d5 und e4.|Ke2 と Be3 の後に Kd3。ナイトが c3 から d5 と e4 を押さえます。'],
['王象马逐步收网|王象馬逐步收網|Tighten the net|Zmenšení prostoru|Kiristä verkkoa|Сузить сеть|Zacieśnij sieć|Das Netz enger ziehen|包囲を狭める',
'象到 f4 控制 e5，王向 d5 迈进。等王站稳，马再到 e4 控制 d6 和 f6，象去 d6 阻止敌王回到 e7。|象到 f4 控制 e5，王向 d5 邁進。等王站穩，馬再到 e4 控制 d6 和 f6，象去 d6 阻止敵王回到 e7。|Bf4 guards e5. Advance to d5, then Ne4 covers d6 and f6. The bishop can now use d6 to deny e7.|Bf4 kryje e5. Po Kd5 a Ne4 může střelec na d6 ovládnout e7.|Bf4 vartioi e5:tä. Siirtojen Kd5 ja Ne4 jälkeen Bd6 sulkee e7:n.|Bf4 держит e5. После Kd5 и Ne4 слон с d6 закрывает e7.|Bf4 kryje e5. Po Kd5 i Ne4 goniec z d6 odbiera e7.|Bf4 deckt e5. Nach Kd5 und Ne4 sperrt Bd6 das Feld e7.|Bf4 で e5 を守ります。Kd5 と Ne4 の後に Bd6 で e7 を封じます。'],
['在底线架起屏障|在底線架起屏障|Build the barrier|Vytvoření bariéry|Rakenna este|Создать барьер|Utwórz barierę|Die Sperre aufbauen|壁を作る',
'王到 c6 后限制第七横线。马经 f6、d5 到 c7 控制 a8 和 e8。象再从 c5 调到 d4，准备封住 b8。|王到 c6 後限制第七橫線。馬經 f6、d5 到 c7 控制 a8 和 e8。象再從 c5 調到 d4，準備封住 b8。|Kc6 controls the nearby seventh rank. Route the knight via f6 and d5 to c7, covering a8 and e8. The bishop regroups via c5 and d4.|Po Kc6 jde jezdec přes f6 a d5 na c7. Kryje a8 a e8.|Siirron Kc6 jälkeen ratsu kulkee f6:n ja d5:n kautta c7:ään vartioimaan a8:aa ja e8:aa.|После Kc6 конь через f6 и d5 идёт на c7, контролируя a8 и e8.|Po Kc6 skoczek przez f6 i d5 idzie na c7, skąd kryje a8 i e8.|Nach Kc6 zieht der Springer über f6 und d5 nach c7 und deckt a8 und e8.|Kc6 の後、ナイトは f6、d5 を経て c7 で a8 と e8 を押さえます。']
];
const bnTests=[
'马在角边将杀|馬在角邊將殺|Knight mate by the corner|Mat jezdcem|Ratsumatti|Мат конём|Mat skoczkiem|Springermatt|ナイトでメイト',
'象在长斜线将杀|象在長斜線將殺|Long diagonal mate|Mat po diagonále|Viistolinjan matti|Мат по диагонали|Mat na przekątnej|Diagonalmatt|対角線のメイト',
'沿底线换角|沿底線換角|Switch corners along the edge|Změna rohu|Kulman vaihto|Смена угла|Zmiana rogu|Eckenwechsel|隅の切り替え',
'突围后的另一条杀法|突圍後的另一條殺法|Alternative finish after a breakout|Jiný závěr|Vaihtoehtoinen lopetus|Другой финал|Inne zakończenie|Alternativer Abschluss|別の決め方',
'完整 W 路线|完整 W 路線|The full W manoeuvre|Celé W|Koko W-liike|Полный манёвр W|Pełny manewr W|Vollständiges W|完全な W 字',
'从中心到边线|從中心到邊線|From centre to edge|Z centra na okraj|Keskeltä reunaan|Из центра на край|Od centrum do brzegu|Vom Zentrum zum Rand|中央から端へ',
'全程实战演练|全程實戰演練|Full conversion|Celý postup|Koko tekniikka|Полная техника|Pełna realizacja|Gesamtablauf|総合練習'
];
const bnIndex=q=>['95f4028f5e0e','4d448793cc04','559d39668f3c','bad9444f2f72','21ccedc153ec','5c447c2be891','09770867d433'].indexOf(q.id);
function bnNote(q,at,k){
 const i=bnIndex(q);
 const unit=q.unit??(i===4?[2,3,4,5,6,1,0][[6,10,16,22,28,30,Infinity].findIndex(x=>at<x)]:i===5&&at<30?7+Math.floor(at/10):null);
 if(unit==null)return tr(lessons.BN,9);
 return tr(bnUnits[unit][1]).replace(/[a-h][1-8]/g,x=>sq(x,k));
}
// Use catalogue order, never the filtered list or the current review orientation.
const positionNumbers=new Map(),levels=new WeakMap(),captions=new WeakMap();
for(const tier of [3,5]){
 const rows=catalog().filter(q=>levelFor(q)===tier);
 let chapter=0;
 for(const g of groupOrder){
   const lines=rows.filter(q=>q.group===g);
   if(lines.length)chapter++;
   lines.forEach((q,i)=>positionNumbers.set(q.id,chapter+'.'+(i+1)))
 }
}
const motifs={
 doubled:'叠兵的推进|疊兵的推進|Advancing doubled pawns|Postup dvojpěšce|Kaksoissotilaiden eteneminen|Продвижение сдвоенных пешек|Marsz zdwojonych pionów|Vormarsch der Doppelbauern|ダブルポーンの前進',
 blocked:'兵相互封锁时的王路|兵相互封鎖時的王路|King routes around locked pawns|Cesta krále kolem blokovaných pěšců|Kuninkaan reitti lukittujen sotilaiden ohi|Обход заблокированных пешек королём|Droga króla wokół zablokowanych pionów|Königswege bei blockierten Bauern|固定されたポーンとキングの経路',
 connected:'相连兵如何相互掩护|相連兵如何相互掩護|Mutual support between connected pawns|Vzájemná podpora spojených pěšců|Yhdistettyjen sotilaiden yhteistyö|Взаимная поддержка связанных пешек|Współpraca połączonych pionów|Zusammenspiel verbundener Bauern|連結ポーンの支え合い',
 distant:'分离兵牵制守王|分離兵牽制守王|Stretching the king with separated pawns|Oddělení pěšci proti králi|Erilliset sotilaat kuningasta vastaan|Разобщённые пешки против короля|Rozdzielone piony przeciw królowi|Getrennte Bauern gegen den König|離れたポーンでキングを引き付ける',
 bishop:'象与兵的升变格|象與兵的升變格|The bishop and the promotion square|Střelec a pole proměny|Lähetti ja korotusruutu|Слон и поле превращения|Goniec i pole przemiany|Läufer und Umwandlungsfeld|ビショップと昇格マス',
 knight:'马与兵的竞速|馬與兵的競速|Knight versus advancing pawns|Jezdec proti postupujícím pěšcům|Ratsu eteneviä sotilaita vastaan|Конь против проходных пешек|Skoczek przeciw maszerującym pionom|Springer gegen vorrückende Bauern|ナイトとポーンの競走',
 flank:'边兵与角落的逼和机会|邊兵與角落的逼和機會|Rook pawns and stalemate in the corner|Krajní pěšec a pat v rohu|Reunasotilas ja patti nurkassa|Крайняя пешка и пат в углу|Skrajny pion i pat w rogu|Randbauer und Patt in der Ecke|端ポーンと隅のステイルメイト',
 two:'两兵对一兵的升变竞赛|兩兵對一兵的升變競賽|Promotion race with two pawns against one|Závod dvou pěšců proti jednomu|Kahden sotilaan kilpailu yhtä vastaan|Пешечная гонка два против одного|Wyścig dwóch pionów przeciw jednemu|Bauernrennen zwei gegen einen|２対１のポーンレース',
 rook:'车对后的防守|車對后的防守|Defending a rook against a queen|Obrana věží proti dámě|Torni puolustaa daamia vastaan|Защита ладьёй против ферзя|Obrona wieżą przeciw hetmanowi|Turmverteidigung gegen die Dame|クイーンに対するルークの守り'
};
// Classify the displayed board, independently of the original curriculum level.
const rookTopics={
 corner:'边兵与困在角落的王|邊兵與困在角落的王|Releasing the king in the corner|Krajní pěšec a král v rohu|Reunasotilas ja kuningas kulmassa|Крайняя пешка и король в углу|Skrajny pion i król w rogu|Randbauer und König in der Ecke|端ポーンと隅のキング',
 cut:'车切断守王|車切斷守王|Cutting off the defending king|Odříznutí bránícího krále|Puolustavan kuninkaan katkaisu|Отсечение короля|Odcięcie króla|Den König abschneiden|守備側のキングを遮る',
 side:'侧面将军的距离|側面將軍的距離|Distance for side checks|Vzdálenost při šachu z boku|Sivushakkien etäisyys|Дистанция боковых шахов|Odległość przy bocznych szachach|Abstand beim Seitenschach|横からのチェックの距離',
 back:'兵后将军|兵後將軍|Checks from behind|Šachy zezadu|Shakit takaa|Шахи с тыла|Szachy od tyłu|Schachs von hinten|後方からのチェック',
 front:'正面防守|正面防守|Frontal defence|Čelní obrana|Puolustus edestä|Фронтальная защита|Obrona frontalna|Frontalverteidigung|正面からの守り',
 edge:'边兵的升变路线|邊兵的升變路線|The rook pawn’s path|Cesta krajního pěšce|Reunasotilaan reitti|Путь крайней пешки|Droga skrajnego pionka|Der Weg des Randbauern|端ポーンの進路',
 target:'进攻孤兵|進攻孤兵|Attacking the lone pawn|Útok na jediného pěšce|Hyökkäys ainoaan sotilaaseen|Атака на пешку|Atak na jedynego pionka|Angriff auf den letzten Bauern|残ったポーンを狙う',
 escort:'王车协同推进|王車協同推進|King and rook coordination|Souhra krále a věže|Kuninkaan ja tornin yhteistyö|Взаимодействие короля и ладьи|Współpraca króla i wieży|Zusammenspiel von König und Turm|キングとルークの連携'
};
function rookGeometry(b){
 const pieces=b.board().flat().filter(Boolean),pawn=pieces.find(p=>p.type==='p');
 if(!pawn||pieces.length!==5)return null;
 const find=(type,own)=>pieces.find(p=>p.type===type&&(p.color===pawn.color)===own)?.square;
 const a=find('k',true),d=find('k',false),r=find('r',true),v=find('r',false);
 if(!a||!d||!r||!v)return null;
 const p=pawn.square,x=s=>s.charCodeAt(0)-97,y=s=>pawn.color==='w'?+s[1]:9-s[1];
 const edge=x(p)===0||x(p)===7;
 const to=p[0]+(pawn.color==='w'?'8':'1');
 const between=(n,u,w)=>Math.min(u,w)<n&&n<Math.max(u,w);
 const ray=(from,t)=>from[0]===t[0]? !pieces.some(z=>z.square[0]===t[0]&&between(y(z.square),y(from),y(t))):
 from[1]===t[1]&&!pieces.some(z=>z.square[1]===t[1]&&between(x(z.square),x(from),x(t)));
 const side=ray(v,a)&&v[1]===a[1];
 const rear=ray(v,a)&&y(v)<y(a);
 const cut=between(x(r),x(p),x(d))&&ray(r,r[0]+d[1]);
 const under=ray(v,p);
 const space=Math.max(Math.abs(x(v)-x(a)),Math.abs(y(v)-y(a)))-1;
 const front=under&&y(v)>y(p);
 const corner=edge&&a===to;
 const rank=y(p),kingRank=y(a);
 return {a,d,r,v,p,to,space,rank,kingRank,edge,corner,side,rear,cut,under,front,
  exit:(p[0]==='a'?'b':'g')+to[1],
  theme:side?'side':rear?'back':corner?'corner':front?'front':under?'target':cut?'cut':edge?'edge':'escort'}
}
function rookSubject(q){
 const g=rookGeometry(new Chess(q.fen)),tag=conceptFor(q);
 if(!g)return tr(concepts.rookPawn);
 if(tag==='philidor'||tag==='shortside'||tag==='vancura'&&g.edge||tag==='lucena'&&!g.edge&&g.rank===7&&g.a===g.to)return tr(concepts[tag]);
 return tr(rookTopics[g.theme])
}
const rookNotes={
 corner:'兵在 {p}，自己的王占着 {to}。先看守车能否封住 {exit} 这一侧。攻车若要赶走它，守王从 {d} 赶来要几步？|兵在 {p}，自己的王佔著 {to}。先看守車能否封住 {exit} 這一側。攻車若要趕走它，守王從 {d} 趕來要幾步？|The king blocks its own pawn on {p}. Can the defending rook seal the exit on the {exit} side? Count how fast the king on {d} can arrive while the attacking rook tries to free {to}.|Král překáží pěšci {p}. Může věž uzavřít únik přes {exit}? Kolik času má král z {d}, než se uvolní {to}?|Kuningas on sotilaan {p} tiellä. Voiko torni sulkea tien ruudun {exit} kautta? Ehtiikö kuningas ruudusta {d} ajoissa ennen kuin {to} vapautuu?|Король мешает своей пешке {p}. Сможет ли ладья перекрыть выход через {exit}? Успеет ли король с {d} подойти, пока соперник освобождает {to}?|Król blokuje własnego pionka {p}. Czy wieża zamknie wyjście przez {exit}? Ile czasu ma król z {d}, zanim zwolni się {to}?|Der König blockiert den eigenen Bauern {p}. Kann der Turm den Ausgang über {exit} sperren? Wie schnell kommt der König von {d} heran, während der Gegner {to} räumt?|キングが味方の{p}のポーンを塞いでいます。守備側のルークは{exit}側の出口を封じられますか？{to}が空くまでに{d}のキングが間に合うか数えましょう。',
 side:'{v} 的车从侧面将军，和 {a} 的王之间有 {space} 个空格。王若迎着车走，车能否继续将军而不被吃？再检查王能否躲到兵后。|{v} 的車從側面將軍，和 {a} 的王之間有 {space} 個空格。王若迎著車走，車能否繼續將軍而不被吃？再檢查王能否躲到兵後。|The rook on {v} checks from the side. Empty squares to the king on {a} — {space}. Can it keep checking safely if the king approaches? Look for shelter behind the pawn.|Věž na {v} šachuje z boku. Počet volných polí ke králi na {a} je {space}. Lze dál šachovat, když se král přiblíží? Hledejte úkryt za pěšcem.|Torni ruudussa {v} shakkaa sivulta. Tyhjiä ruutuja kuninkaaseen {a} on {space}. Voiko shakittamista jatkaa kuninkaan lähestyessä? Etsi suojaa sotilaan takaa.|Ладья с {v} даёт шах сбоку. Пустых полей до короля {a} — {space}. Можно ли безопасно продолжать шахи при сближении? Проверьте укрытие за пешкой.|Wieża z {v} szachuje z boku. Liczba wolnych pól do króla na {a} to {space}. Czy można dalej bezpiecznie szachować, gdy król się zbliży? Poszukaj osłony za pionkiem.|Der Turm auf {v} gibt seitlich Schach. Freie Felder zum König auf {a} — {space}. Kann der Turm bei Annäherung weiter sicher Schach geben? Prüfe den Schutz hinter dem Bauern.|{v}のルークが横からチェック。{a}のキングとの間は{space}マスです。キングが近づいても安全にチェックを続けられますか？ポーンの陰も確認しましょう。',
 back:'守车从 {v} 在后方将军。攻王往兵旁靠时，检查 {r} 的车能否插到将军线上挡住下一将。|守車從 {v} 在後方將軍。攻王往兵旁靠時，檢查 {r} 的車能否插到將軍線上擋住下一將。|The rook checks from behind on {v}. As the king approaches its pawn, can the rook on {r} interpose against the next check?|Věž z {v} šachuje zezadu. Může věž z {r} při návratu krále k pěšci krýt další šach?|Torni shakkaa takaa ruudusta {v}. Voiko torni ruudusta {r} estää seuraavan shakin kuninkaan lähestyessä sotilasta?|Ладья с {v} шахует с тыла. Когда король подойдёт к пешке, сможет ли ладья с {r} закрыться от следующего шаха?|Wieża z {v} szachuje od tyłu. Czy wieża z {r} zasłoni kolejnego szacha, gdy król zbliży się do pionka?|Der Turm gibt von {v} aus Schach von hinten. Kann der Turm auf {r} den nächsten Schachstrahl unterbrechen, wenn der König zum Bauern geht?|{v}から後方チェック。キングがポーンに近づくとき、{r}のルークは次のチェックに合駒できますか？',
 cut:'{r} 的车隔在守王 {d} 和兵 {p} 之间。调车之前，先算守王能否趁机靠近升变格 {to}。|{r} 的車隔在守王 {d} 和兵 {p} 之間。調車之前，先算守王能否趁機靠近升變格 {to}。|The rook on {r} separates the king on {d} from the pawn on {p}. Before moving the rook, check whether this lets the king approach {to}.|Věž {r} odděluje krále {d} od pěšce {p}. Než věží uhnete, ověřte, zda se král nedostane blíž k {to}.|Torni {r} erottaa kuninkaan {d} sotilaasta {p}. Pääseekö kuningas lähemmäs ruutua {to}, jos torni siirtyy?|Ладья с {r} отрезает короля {d} от пешки {p}. Не позволит ли ход ладьёй королю приблизиться к {to}?|Wieża {r} odcina króla {d} od pionka {p}. Czy po jej odejściu król zbliży się do {to}?|Der Turm auf {r} schneidet den König auf {d} vom Bauern {p} ab. Kann der König näher an {to} heran, wenn der Turm zieht?|{r}のルークが{d}のキングを{p}のポーンから切り離しています。ルークを動かすとキングは{to}に近づけますか？',
 target:'守车在 {v} 瞄准 {p} 兵。先找出谁在护兵，再算护兵的棋子若离开，对方吃兵后会不会丢车。|守車在 {v} 瞄準 {p} 兵。先找出誰在護兵，再算護兵的棋子若離開，對方吃兵後會不會丟車。|The rook on {v} attacks the pawn on {p}. Who protects it? If the defender moves away, can the rook take the pawn without being lost in return?|Věž na {v} napadá pěšce na {p}. Kdo ho kryje? Lze po odchodu ochránce pěšce sebrat bez ztráty věže?|Torni {v} uhkaa sotilasta {p}. Kuka sitä suojaa? Voiko sotilaan lyödä turvallisesti suojauksen poistuttua?|Ладья с {v} атакует пешку {p}. Кто её защищает? Если эта фигура уйдёт, можно ли взять пешку без потери ладьи?|Wieża z {v} atakuje pionka na {p}. Kto go broni? Czy po odejściu obrońcy można zbić pionka bez straty wieży?|Der Turm auf {v} greift den Bauern auf {p} an. Wer deckt ihn? Kann der Turm nach dem Wegzug des Verteidigers gefahrlos schlagen?|{v}のルークが{p}のポーンを狙います。誰が守っていますか？守りの駒が動いたら、ルークを失わずに取れますか？',
 front:'守车从 {v} 正面盯住 {p} 兵。攻王靠近时，检查守车还能后退多远，能否转到侧面将军。|守車從 {v} 正面盯住 {p} 兵。攻王靠近時，檢查守車還能後退多遠，能否轉到側面將軍。|The rook on {v} faces the pawn on {p}. As the attacking king approaches, how far can the rook retreat? Can it switch to side checks?|Věž z {v} stojí proti pěšci {p}. Kam může ustoupit při příchodu krále? Může přejít k šachům z boku?|Torni {v} on sotilaan {p} edessä. Kuinka kauas torni pääsee perääntymään kuninkaan lähestyessä? Voiko se shakata sivulta?|Ладья с {v} стоит перед пешкой {p}. Как далеко она может отступить при приближении короля? Возможен ли переход к боковым шахам?|Wieża z {v} stoi przed pionkiem {p}. Jak daleko może się cofnąć, gdy podejdzie król? Czy może szachować z boku?|Der Turm auf {v} steht vor dem Bauern {p}. Wie weit kann er vor dem König zurückweichen? Kann er zum Seitenschach übergehen?|{v}のルークが{p}のポーンの正面にいます。相手のキングが近づいたら、どこまで下がれますか？横からのチェックに切り替えられますか？',
 escort:'兵要到 {to}。先看守车从 {v} 能在哪里将军，再找攻王从 {a} 靠近兵的安全路线。|兵要到 {to}。先看守車從 {v} 能在哪裡將軍，再找攻王從 {a} 靠近兵的安全路線。|The pawn is heading for {to}. Where can the rook on {v} give check? Find a safe route from {a} to support the pawn.|Pěšec míří na {to}. Odkud může věž z {v} šachovat? Najděte bezpečnou cestu z {a} k pěšci.|Sotilas pyrkii ruutuun {to}. Mistä torni {v} voi shakata? Etsi turvallinen reitti ruudusta {a} sotilaan tueksi.|Пешка идёт на {to}. Откуда может шаховать ладья с {v}? Найдите безопасный путь от {a} к пешке.|Pion zmierza na {to}. Skąd może szachować wieża z {v}? Znajdź bezpieczną drogę z {a} do pionka.|Der Bauer will nach {to}. Wo kann der Turm von {v} aus Schach geben? Finde einen sicheren Weg von {a} zum Bauern.|ポーンの目標は{to}。{v}のルークはどこからチェックできますか？{a}からポーンを支える安全な道を探しましょう。'
};
// When a line ends in a check, show why taking the pawn did not necessarily draw.
function rookExit(b){
 const pieces=b.board().flat().filter(Boolean);
 const pawn=pieces.find(p=>p.type==='p'),rooks=pieces.filter(p=>p.type==='r');
 const u=m=>m.from+m.to+(m.promotion||'');
 if(!pawn&&rooks.length===1&&pieces.length===3){
   const take=b.moves({verbose:true}).find(m=>m.captured==='r');
   if(take)return {lines:[[u(take)]],note:tr('王可以吃掉最后一辆车。只剩两王，和棋。|王可以吃掉最後一輛車。只剩兩王，和棋。|The king can take the last rook. With only kings left, the game is drawn.|Král může vzít poslední věž. Zůstanou jen králové a partie končí remízou.|Kuningas voi lyödä viimeisen tornin. Jäljelle jää vain kaksi kuningasta, joten peli päättyy tasan.|Король забирает последнюю ладью. Остаются два короля, ничья.|Król może zbić ostatnią wieżę. Zostaną same króle i partia zakończy się remisem.|Der König kann den letzten Turm schlagen. Mit zwei Königen endet die Partie remis.|キングで最後のルークを取れます。キングだけになり引き分けです。')};
 }
 if(pawn||rooks.length!==2||pieces.length!==4||!b.isCheck())return null;
 const lines=[],pos=new Chess(b.fen());
 for(const reply of pos.moves({verbose:true})){
   move(pos,u(reply));
   const capture=pos.moves({verbose:true}).find(m=>{
     if(m.captured!=='r')return false;
     const after=new Chess(m.after);
     return !after.isDraw()&&!after.moves({verbose:true}).some(x=>x.captured==='r')
   });
   if(!capture)return null;
   lines.push([u(reply),u(capture)]);pos.undo()
 }
 if(!lines.length)return null;
 const target=rooks.find(p=>p.color===b.turn()).square;
 return {lines,note:tr('兵虽然没了，守方却正被将军。逐一检查应将着法，每一种都丢掉 {r} 的车。|兵雖然沒了，守方卻正被將軍。逐一檢查應將著法，每一種都丟掉 {r} 的車。|The pawn is gone, but the king is in check. Try each reply. Every one loses the rook on {r}.|Pěšec zmizel, ale král je v šachu. Zkuste každou odpověď. Po každé padne věž na {r}.|Sotilas on poissa, mutta kuningas on shakissa. Kokeile kaikkia vastauksia. Torni ruudulla {r} menetetään aina.|Пешки уже нет, но королю шах. Проверьте все ответы. В каждом случае теряется ладья на {r}.|Pionka już nie ma, ale król jest szachowany. Sprawdź wszystkie odpowiedzi. Każda traci wieżę na {r}.|Der Bauer ist weg, aber der König steht im Schach. Prüfe jede Antwort. In allen Fällen geht der Turm auf {r} verloren.|ポーンは消えましたが、キングにチェックがかかっています。すべての応手を試しましょう。どれも{r}のルークを失います。').replace('{r}',target)}
}
function rookTransition(q,b){
 const pieces=b.board().flat().filter(Boolean);
 const pawn=pieces.find(p=>p.type==='p'),rooks=pieces.filter(p=>p.type==='r');
 if(pawn&&pieces.length===3)return pawnExplanation(q,b);
 if(b.isInsufficientMaterial())return tr('和棋|和棋|Draw|Remíza|Tasapeli|Ничья|Remis|Remis|引き分け');
 const end=rookExit(b);
 if(end)return end.note;
 if(!pawn&&rooks.length===2&&pieces.length===4)return tr('双方各剩一车。先排除将军抽车和串击，再考虑兑车进入双王和棋。|雙方各剩一車。先排除將軍抽車和串擊，再考慮兌車進入雙王和棋。|One rook each. Check for forks and skewers before looking for a rook trade to leave bare kings.|Každý má jednu věž. Prověřte vidličky a napíchnutí, pak zvažte výměnu věží.|Kummallakin on torni. Tarkista haarukat ja läpivalaisut ennen tornien vaihtoa.|По ладье у каждой стороны. Проверьте вилки и линейные удары, затем рассмотрите размен ладей.|Każdy ma jedną wieżę. Sprawdź widełki i szpile, potem rozważ wymianę wież.|Jede Seite hat einen Turm. Prüfe Gabeln und Spieße, bevor du den Turmtausch anstrebst.|両者ルークが１枚ずつです。フォークや串刺しがないか確認してからルーク交換を考えましょう。');
 if(rooks.length===1&&pieces.length===3)return tr('单车对王。让车封住一条横线或直线，再用王把对方逼向边线。|單車對王。讓車封住一條橫線或直線，再用王把對方逼向邊線。|Rook against king. Cut off a rank or file with the rook, then bring the king up to force the opponent to the edge.|Věží odřízněte řadu nebo sloupec a vlastním králem zatlačte soupeře na okraj.|Rajaa tornilla rivi tai linja ja aja vastustaja reunaan kuninkaan avulla.|Отрежьте ладьёй вертикаль или горизонталь и своим королём тесните соперника к краю.|Odetnij wieżą linię lub rząd i z pomocą króla zepchnij przeciwnika na brzeg.|Schneide mit dem Turm eine Reihe oder Linie ab und dränge den Gegner mit dem König an den Rand.|ルークで縦か横のラインを封じ、味方のキングで相手を端に追いましょう。');
 if(pieces.some(p=>p.type==='q')&&rooks.length===1)return tr('后对车。找连续将军的机会，把王和车分开，再用双攻击赢车。|后對車。找連續將軍的機會，把王和車分開，再用雙攻擊贏車。|Queen against rook. Look for checks that separate king and rook, then try to fork them.|Dáma proti věži. Zkuste šachy oddělit krále od věže a pak je napadnout současně.|Daami vastaan torni. Erota kuningas ja torni shakeilla ja etsi haarukkaa.|Ферзь против ладьи. Шахами отделите ладью от короля и ищите двойной удар.|Hetman przeciw wieży. Szachami oddziel króla od wieży i szukaj podwójnego ataku.|Dame gegen Turm. Trenne König und Turm durch Schachs und suche eine Gabel.|クイーン対ルーク。チェックで相手のキングとルークを引き離し、両取りを狙います。');
 return null
}
function rookExplanation(q,b){
 if(b.isCheckmate())return StudyCoach.t('mate');
 if(b.isStalemate())return tr('逼和|逼和|Stalemate|Pat|Patti|Пат|Pat|Patt|ステイルメイト');
 const g=rookGeometry(b);
 if(!g)return rookTransition(q,b);
 const tag=conceptFor(q);
 const lead=tr(rookNotes[g.theme]||rookNotes.escort).replace(/\{(\w+)\}/g,(_,k)=>g[k]);
 if(g.corner||g.side||g.rear)return lead;
 if(tag==='philidor'&&g.rank<=6&&g.kingRank<=5)return lead+' '+tr(notes.philidor);
 if(tag==='lucena'&&!g.edge&&g.rank===7&&g.a===g.to&&g.cut)return lead+' '+tr(notes.lucena);
 if(tag==='vancura'&&g.edge&&g.rank===6&&g.under&&g.p[1]===g.v[1])return lead+' '+tr(notes.vancura);
 return lead
}
const queenTopics={
 bishopPawn:'象线兵的逼和手段|象線兵的逼和手段|Stalemate with a bishop pawn|Pat se střelcovým pěšcem|Lähettisotilas ja patti|Пат со слоновой пешкой|Pat z pionkiem gońcowym|Patt mit dem Läuferbauern|ビショップポーンとステイルメイト',
 tempo:'逼王挡兵，争取一步|逼王擋兵，爭取一步|Gaining a tempo by blocking the pawn|Zisk tempa blokádou pěšce|Tempon voitto tukkimalla sotilaan tie|Выигрыш темпа блокадой пешки|Zysk tempa przez blokadę pionka|Tempogewinn durch Blockade|ポーンを塞いで一手稼ぐ',
 pair:'后对双兵|后對雙兵|Queen against two pawns|Dáma proti dvěma pěšcům|Daami kahta sotilasta vastaan|Ферзь против двух пешек|Hetman przeciw dwóm pionkom|Dame gegen zwei Bauern|クイーン対２ポーン'
};
function queenTrap(b){
 const pieces=b.board().flat().filter(Boolean);
 if(!pieces.some(p=>p.type==='q'&&p.color===b.turn())||!pieces.some(p=>p.type==='p'))return;
 const legal=b.moves({verbose:true});
 for(const m of legal.filter(m=>m.captured==='p').concat(legal.filter(m=>m.piece==='k'&&!m.captured))){
   if(!m.san.includes('+')&&new Chess(m.after).isStalemate())return m
 }
}
const queenNotes={
 take:'{m} 会逼和。吃掉兵以后，{d} 的王没有被将军，但周围每一格都受控制。|{m} 會逼和。吃掉兵以後，{d} 的王沒有被將軍，但周圍每一格都受控制。|{m} is stalemate. After the capture, the king on {d} is not in check, but every exit is covered.|Po {m} je pat. Král na {d} není v šachu, ale všechna úniková pole jsou krytá.|{m} johtaa pattiin. Kuningas ruudussa {d} ei ole shakissa, mutta kaikki pakoruudut ovat uhattuina.|После {m} пат. Король на {d} не под шахом, но все поля для отступления перекрыты.|Po {m} jest pat. Król na {d} nie jest szachowany, ale wszystkie pola ucieczki są atakowane.|{m} führt zum Patt. Der König auf {d} steht nicht im Schach, aber alle Fluchtfelder sind gedeckt.|{m}はステイルメイト。取った後、{d}のキングにはチェックがかかっていませんが、逃げ道がありません。',
 wait:'王若走 {m} 就逼和。先看 {d} 的王还剩哪个出口，再看兵能否前进。|王若走 {m} 就逼和。先看 {d} 的王還剩哪個出口，再看兵能否前進。|The quiet king move {m} would stalemate. Check the exits for the king on {d}, then see if a pawn can move.|Po tahu králem {m} je pat. Zkontrolujte úniky krále {d} a možnost tahu pěšcem.|Kuninkaan siirto {m} johtaisi pattiin. Tarkista kuninkaan {d} pakoruudut ja sotilassiirrot.|После хода короля {m} пат. Проверьте поля для короля на {d} и возможность хода пешкой.|Ruch królem {m} daje pata. Sprawdź pola króla na {d} i możliwość ruchu pionkiem.|Der Königszug {m} setzt patt. Prüfe die Fluchtfelder des Königs auf {d} und mögliche Bauernzüge.|キングが{m}と動けばステイルメイトです。{d}のキングの逃げ場とポーンが進めるかを確認しましょう。',
 blocked:'{d} 的王挡住了自己的兵。有后的一方可以考虑把王从 {a} 调近，但要给守王留一步合法着法。|{d} 的王擋住了自己的兵。有后的一方可以考慮把王從 {a} 調近，但要給守王留一步合法著法。|The king on {d} blocks its own pawn. Can the king on {a} come closer without leaving the defender stalemated?|Král {d} brání svému pěšci. Může se král z {a} přiblížit bez patu?|Kuningas {d} tukkii oman sotilaansa tien. Voiko kuningas {a} lähestyä aiheuttamatta pattia?|Король на {d} мешает своей пешке. Может ли король с {a} подойти, не поставив пат?|Król na {d} blokuje własnego pionka. Czy król z {a} może podejść bez pata?|Der König auf {d} blockiert seinen Bauern. Kann der König von {a} näher kommen, ohne pattzusetzen?|{d}のキングが味方のポーンを塞いでいます。{a}のキングはステイルメイトにせずに近づけますか？',
 check:'{d} 的王正在被将军。比较应将后的两件事，王是否挡住自己的兵，后能否带将吃兵。|{d} 的王正在被將軍。比較應將後的兩件事，王是否擋住自己的兵，后能否帶將吃兵。|The king on {d} is in check. Compare the replies. Does the king block its own pawn? Can the queen take a pawn with check?|Král na {d} je v šachu. Zablokuje svým ústupem pěšce? Může dáma vzít pěšce se šachem?|Kuningas {d} on shakissa. Estääkö väistö oman sotilaan etenemisen? Voiko daami lyödä sotilaan shakilla?|Король на {d} под шахом. Не помешает ли он своей пешке после отхода? Может ли ферзь взять пешку с шахом?|Król na {d} jest szachowany. Czy po odejściu zablokuje pionka? Czy hetman może zbić pionka z szachem?|Der König auf {d} steht im Schach. Blockiert er nach dem Ausweichen den eigenen Bauern? Kann die Dame mit Schach schlagen?|{d}のキングにチェック。逃げた後で味方のポーンを塞ぎませんか？クイーンはチェックしながらポーンを取れますか？',
 pair:'两兵分别要到 {s}。先算哪一个能带将升变，再看后能否从 {q} 将军同时控制另一个升变格。|兩兵分別要到 {s}。先算哪一個能帶將升變，再看后能否從 {q} 將軍同時控制另一個升變格。|The promotion squares are {s}. Which pawn can promote with check? Can the queen from {q} give check while covering the other square?|Pole proměny jsou {s}. Který pěšec se může proměnit se šachem? Může dáma z {q} šachovat a současně krýt druhé pole?|Korotusruudut ovat {s}. Kumpi sotilas voi korottua shakilla? Voiko daami ruudusta {q} shakata ja samalla valvoa toista ruutua?|Поля превращения — {s}. Какая пешка может пройти с шахом? Может ли ферзь с {q} дать шах и прикрыть другое поле?|Pola przemiany to {s}. Który pion może przemienić się z szachem? Czy hetman z {q} może szachować i kontrolować drugie pole?|Die Umwandlungsfelder sind {s}. Welcher Bauer kann mit Schach umwandeln? Kann die Dame von {q} Schach geben und das andere Feld decken?|昇格マスは{s}。どちらがチェックしながら昇格できますか？{q}のクイーンはもう一方を押さえながらチェックできますか？',
 tempo:'兵要到 {s}。找一串将军把 {d} 的王赶到兵前，再判断 {a} 的王能否靠近。|兵要到 {s}。找一串將軍把 {d} 的王趕到兵前，再判斷 {a} 的王能否靠近。|The pawn is heading for {s}. Can a series of checks force the king on {d} in front of it and buy time for the king on {a}?|Pěšec míří na {s}. Lze šachy zatlačit krále z {d} před pěšce a získat čas pro krále na {a}?|Sotilas pyrkii ruutuun {s}. Voiko shakeilla pakottaa kuninkaan {d} sotilaan eteen ja voittaa aikaa kuninkaalle {a}?|Пешка идёт на {s}. Можно ли шахами загнать короля с {d} под свою пешку и выиграть время для короля на {a}?|Pionek zmierza na {s}. Czy serią szachów można zmusić króla z {d} do blokady pionka i zyskać czas dla króla z {a}?|Der Bauer will nach {s}. Kann eine Schachserie den König von {d} vor seinen Bauern zwingen und Zeit für den König auf {a} gewinnen?|ポーンの目標は{s}。連続チェックで{d}のキングをポーンの前に追い、{a}のキングが近づく時間を作れますか？'
};
function queenExplanation(b){
 const pieces=b.board().flat().filter(Boolean),ps=pieces.filter(p=>p.type==='p'),queen=pieces.find(p=>p.type==='q');
 if(!queen||!ps.length||b.isGameOver())return '';
 const a=pieces.find(p=>p.type==='k'&&p.color===queen.color).square;
 const d=pieces.find(p=>p.type==='k'&&p.color!==queen.color).square;
 const s=ps.map(p=>p.square[0]+(p.color==='w'?'8':'1'));
 const trap=queenTrap(b);
 const key=trap?trap.captured?'take':'wait':b.isCheck()&&b.turn()!==queen.color?'check':ps.length>1?'pair':s.includes(d)?'blocked':'tempo';
 const values={d,a,s:s.join(' / '),q:queen.square,m:trap?.san};
 return tr(queenNotes[key]).replace(/\{(\w+)\}/g,(_,k)=>values[k])
}
function subject(q){
 if(q.group==='rookPawn')return rookSubject(q);
 if(q.group==='BN')return tr(q.unit!=null?bnUnits[q.unit][0]:bnTests[bnIndex(q)]);
 if(q.group==='one')return pawnPlan(q).label.replace(/ · [a-h][1-8](?= · |$)/,'');
 const key=conceptFor(q);
 if(key)return tr(concepts[key]);
 const pieces=new Chess(q.fen).board().flat().filter(Boolean);
 const pawns=pieces.filter(p=>p.type==='p');
 const files=pawns.map(p=>p.square.charCodeAt(0));
 const has=t=>pieces.some(p=>p.type===t);
 const adjacent=pawns.some((p,i)=>pawns.some((r,j)=>r.color===p.color&&Math.abs(files[i]-files[j])===1));
 const doubled=pawns.some((p,i)=>pawns.some((r,j)=>i!==j&&r.color===p.color&&files[i]===files[j]));
 if(q.group==='pair'||q.group==='pawns'){
   if(pawns.some(p=>p.color==='w'&&pawns.some(r=>r.color==='b'&&p.square[0]===r.square[0]&&+p.square[1]+1===+r.square[1])))return tr(motifs.blocked);
   if(doubled)return tr(motifs.doubled);
   if(q.group==='pair')return tr(adjacent?motifs.connected:motifs.distant);
   if(pawns.length===3)return tr(motifs.two)
 }
 if(q.group==='block'&&has('b')&&!has('n'))return tr(motifs.bishop);
 if(q.group==='block'&&has('n')&&pawns.some(p=>pieces.some(r=>r.type==='n'&&r.color!==p.color)))return tr(motifs.knight);
 if(q.group==='queen'&&pawns.length===1&&/^[ah]/.test(pawns[0].square))return tr(motifs.flank);
 if(q.group==='queen'&&pawns.length)return tr(queenTopics[pawns.length>1?'pair':/^[cf]/.test(pawns[0].square)?'bishopPawn':'tempo']);
 if(q.group==='heavy'&&pieces.length===4&&has('q')&&has('r')&&pieces.find(p=>p.type==='q').color!==pieces.find(p=>p.type==='r').color)return tr(motifs.rook);
 return tr(concepts[q.group])
}
function positionTitle(q){
 return tr('局面|局面|Position|Pozice|Asema|Позиция|Pozycja|Stellung|局面')+' '+positionNumbers.get(q.id)
}
function caption(q){
 let labels=captions.get(q);
 if(!labels){labels=[];captions.set(q,labels)}
 return labels[language]??=positionTitle(q)+' — '+subject(q)
}
function blind(s){
 return !s.done&&(s.study==='solve'||(s.kind==='review'||s.kind==='test')&&preferences().study==='solve')
}
function migrate(d){
 if(d.theoryVersion===2)return;
 const flipped=new Set(EndgameData.filter(q=>q.defense).map(q=>q.id));
 for(const id of flipped){
 const r=d.records[id];if(r?.errors?.length)r.errors=[...new Set(r.errors.map(i=>Math.max(1,i-1)))];
 }
 for(const s of [d.session,...Object.values(d.paused||{})]){
 if(!s||!flipped.has(s.id)||s.done)continue;
 s.ply=Math.max(1,s.ply-1);s.errors=(s.errors||[]).map(i=>Math.max(1,i-1))
 }
 d.theoryVersion=2;remember()
}
const notes={
lucena:"先看守方王是否已被车切断。兵前的王要让出升变格，却会遭到底线连续将军。提前把车调到第四横线，等王带着将军走到兵旁，再用车挡住攻击线。若能直接升变，就不必架桥。|先看守方王是否已被車切斷。兵前的王要讓出升變格，卻會遭到底線連續將軍。提前把車調到第四橫線，等王走到兵旁，再用車擋將。若能直接升變，就不必架橋。|Check whether the defending king is cut off. As your king leaves the promotion square, expect checks from behind. Prepare the rook on the fourth rank and interpose once the king reaches shelter near its pawn. Promote directly if you can.|Ověřte odříznutí krále. Proti šachům zezadu připravte věž na čtvrté řadě a zakryjte krále, jakmile ustoupí od pole proměny.|Tarkista, onko kuningas suljettu pois. Valmistele torni neljännelle riville torjumaan takashakit, kun kuningas väistyy korotusruudusta.|Проверьте, отрезан ли король соперника. Подготовьте ладью на четвёртой горизонтали, чтобы укрыть короля от шахов сзади, когда он освободит поле превращения.|Sprawdź, czy król jest odcięty. Przygotuj wieżę na czwartej linii, by zasłonić króla przed szachami od tyłu po zejściu z pola przemiany.|Ist der gegnerische König abgeschnitten? Stelle den Turm auf die vierte Reihe, um Schachs von hinten abzufangen, wenn der König das Umwandlungsfeld räumt.|相手のキングが遮断されているか確かめます。昇格マスを空けたキングが後ろからチェックされたら、四段目に用意したルークで遮ります。",
philidor:"守方王站在兵前，车沿己方第三横线挡住敌王。等兵推进到这条线，敌王便少了躲将的掩体，车才转到底线从后方将军。提前撤车会给敌王留下钻到兵前的机会。|守方王站在兵前，車沿己方第三橫線擋住敵王。等兵推到這條線，敵王少了掩體，車才轉到底線從後方將軍。提前撤車會讓敵王鑽到兵前。|Keep the defending king in front. The rook bars the enemy king from the defender’s third rank. Once the pawn itself reaches that rank, its king loses shelter. Only then switch to checks from behind.|Král stojí před pěšcem. Věž drží třetí řadu, dokud na ni pěšec nevstoupí. Pak šachuje zezadu, protože král už nemá úkryt.|Pidä kuningas sotilaan edessä. Torni sulkee kolmannen rivin, kunnes sotilas astuu sille. Shakkaa sitten takaa, kun suoja on kadonnut.|Король стоит перед пешкой. Ладья держит третью горизонталь до выхода на неё пешки. Теперь королю негде укрыться от шахов сзади.|Król stoi przed pionem. Wieża trzyma trzecią linię do wejścia na nią piona. Teraz szachuj od tyłu, bo król stracił osłonę.|Der König steht vor dem Bauern. Halte mit dem Turm die dritte Reihe, bis der Bauer sie betritt. Dann fehlt seinem König der Schutz vor Schachs von hinten.|守るキングをポーンの前に置き、ルークで自陣三段目を守ります。ポーンがそこに来たら相手のキングは隠れられないので後ろからチェックします。",
vancura:"盯住边兵的侧面，让攻方车无法离开护兵位置。敌王靠近就从侧面连续将军，保持足够距离。兵推进后，重新检查能否转到兵后封锁。|盯住邊兵的側面，讓攻方車無法離開護兵位置。敵王靠近就從側面連續將軍，保持足夠距離。兵推進後，重新檢查能否轉到兵後封鎖。|Attack the rook pawn from the side to tie down its rook. Keep enough distance to check the approaching king laterally. If the pawn advances, see whether the rook can get behind it.|Napadněte krajního pěšce z boku a připoutejte věž k jeho obraně. Udržujte odstup pro boční šachy.|Sido torni reunasotilaan puolustukseen sivulta. Säilytä etäisyys sivushakkeihin.|Атакуйте крайнюю пешку сбоку, связывая ладью её защитой. Сохраняйте дистанцию для боковых шахов.|Atakuj skrajnego piona z boku, wiążąc wieżę z jego obroną. Zachowaj dystans do szachów z boku.|Greife den Randbauern seitlich an und binde den Turm an seine Deckung. Halte Abstand für Seitenschachs.|端のポーンを横から攻めてルークを守備に縛り、横からチェックできる距離を保ちます。",
triangle:"先记住双方王的位置和轮到谁走。自己的王能绕三步回来，对方只能往返两步。恢复原形时手番交换，必须先让路的一方就变了。|先記住雙王位置和輪到誰走。己王繞三步回來，對方只能往返兩步。恢復原形時手番交換，必須先讓路的一方就變了。|Note the kings and the side to move. A three-step circuit against a two-step shuttle restores the position with the turn reversed. Which square must the defender abandon now?|Král obejde trojúhelník třemi tahy, soupeř má jen dva. Stejná pozice se vrátí s opačným právem tahu.|Kierrä kolmessa siirrossa, kun vastustaja palaa kahdessa. Sama asema syntyy vastustajan siirtovuorolla.|Ваш король идёт по треугольнику за три хода, противник возвращается за два. В той же позиции ход уже у соперника.|Wróć królem w trzech ruchach, gdy rywal wraca w dwóch. Pozycja jest ta sama, lecz ruch ma przeciwnik.|Dein König kehrt in drei Zügen zurück, der Gegner in zwei. In derselben Stellung ist nun der Gegner am Zug.|自分は三手、相手は二手で元の位置に戻ると、同じ局面で手番だけが入れ替わります。",
mined:"找出一对互相对应的格子。双王都站上去时，谁先动谁就得放弃护兵。别急着抢格，先逼对方踏上他的地雷格，再占对应格。|找出一對互相對應的格子。雙王都站上去時，誰先動誰就得放棄護兵。先逼對方踏上地雷格，再佔對應格。|Identify the two corresponding squares. With both kings there, the side to move must give way. Make the opponent step onto the mined square first, then occupy its partner.|Na dvojici odpovídajících polí musí ustoupit ten, kdo je na tahu. Přinuťte soupeře vstoupit první.|Vastaavilla ruuduilla siirtovuorossa oleva väistyy. Pakota vastustaja astumaan omalle ruudulleen ensin.|На паре полей уступает тот, чей ход. Вынудите соперника первым вступить на своё поле.|Na parze pól ustępuje strona na ruchu. Zmuś przeciwnika, by wszedł pierwszy.|Auf den Gegenfeldern muss die Seite am Zug weichen. Zwinge den Gegner, sein Feld zuerst zu betreten.|対応する二つのマスでは手番の側が退きます。相手を先にそのマスへ誘いましょう。",

rear:'先看守方的王。它在兵后与攻方王相对，限制对方从侧面护兵。攻方想用象邀兑，却得先占住自己的兵要走的格子。趁兵被挡住，守方象先退到安全格，再换到另一条斜线，重新瞄准兵前一格。|先看守方的王。它在兵後與攻方王相對，限制對方從側面護兵。攻方想用象邀兌，卻得先佔住自己的兵要走的格子。趁兵被擋住，守方象先退到安全格，再換到另一條斜線，重新瞄準兵前一格。|The defending king faces its rival from behind the pawn. To offer a bishop trade the attacker must block the pawn. Use this tempo to retreat and switch diagonals, aiming at the square immediately ahead of the pawn again.|Bránící král stojí za pěšcem v opozici. Soupeř musí při nabídce výměny střelců zablokovat vlastního pěšce. Využijte tempo k přechodu na druhou diagonálu a znovu kryjte pole před pěšcem.|Puolustava kuningas pitää opposition sotilaan takana. Lähettien vaihtoa tarjotessaan hyökkääjä tukkii oman sotilaansa tien. Käytä tempo viiston vaihtoon ja hallitse taas sotilaan edessä olevaa ruutua.|Король защищающейся стороны держит оппозицию позади пешки. Предлагая размен слонов, соперник перекрывает путь своей пешке. За это время переведите слона на другую диагональ и снова возьмите под контроль поле перед пешкой.|Król obrońcy utrzymuje opozycję za pionem. Proponując wymianę gońców, przeciwnik blokuje własnego piona. Wykorzystaj tempo, by zmienić przekątną i ponownie kontrolować pole przed pionem.|Der verteidigende König hält hinter dem Bauern die Opposition. Beim Tauschangebot blockiert der Angreifer seinen eigenen Bauern. Nutze das Tempo zum Diagonalwechsel und kontrolliere erneut das Feld vor dem Bauern.|守る側のキングはポーンの後ろで相手のキングと向かい合います。相手はビショップ交換を持ちかけると自分のポーンをふさぎます。その一手を使って別の斜線に移り、再びポーンの前を押さえましょう。',
short:'从兵前一格向两边画斜线。一条通向远处，另一条连同交点只有三格。先用象逼守方离开长斜线，再控制它退到短斜线后的落脚点。此时即使守方王占住兵后的位置，象也缺少安全的等着。|從兵前一格向兩邊畫斜線。一條通向遠處，另一條連同交點只有三格。先用象逼守方離開長斜線，再控制它退到短斜線後的落腳點。此時即使守方王佔住兵後的位置，象也缺少安全的等著。|Trace both diagonals through the square ahead of the pawn. One is just three squares long. Drive the bishop off the long diagonal, then cover its retreat squares on the short one. Even with the king behind the pawn, the bishop runs out of waiting moves.|Jedna z diagonál přes pole před pěšcem má jen tři pole. Vyžeňte střelce z dlouhé diagonály a pokryjte ústupová pole na krátké. Ani král za pěšcem pak nezajistí střelci vyčkávací tah.|Toinen sotilaan edessä kulkevista viistoista on vain kolme ruutua pitkä. Aja lähetti pois pitkältä viistolta ja peitä sen vetäytymisruudut lyhyellä. Lähetiltä loppuvat odotussiirrot.|Одна из диагоналей через поле перед пешкой имеет всего три поля. Вытесните слона с длинной диагонали и перекройте пути отхода на короткой. Даже при короле позади пешки слону не останется выжидательных ходов.|Jedna z przekątnych przez pole przed pionem ma tylko trzy pola. Wypędź gońca z długiej przekątnej i odbierz mu pola odwrotu na krótkiej. Zabraknie mu ruchów wyczekujących.|Eine Diagonale durch das Feld vor dem Bauern ist nur drei Felder lang. Vertreibe den Läufer von der langen Diagonale und nimm ihm die Rückzugsfelder auf der kurzen. Dann fehlen ihm Wartezüge.|ポーンの一つ前を通る斜線の一方はわずか三マスです。長い斜線からビショップを追い払い、短い斜線の逃げ場を押さえると、相手は待ち手を失います。',
front:'守方王要从正面赶到升变格旁。象暂时看住兵的推进路线，给王争取时间。逐步比较两王到目标格的距离，尤其要检查兵进入第七横线前能否形成正面对王。|守方王要從正面趕到升變格旁。象暫時看住兵的推進路線，給王爭取時間。逐步比較兩王到目標格的距離，尤其要檢查兵進入第七橫線前能否形成正面對王。|Bring the king next to the promotion square while the bishop slows the pawn. Count whether you can take frontal opposition before the pawn reaches its seventh rank.|Střelec zdržuje pěšce. Stihne král zaujmout čelní opozici u pole proměny, než pěšec dojde na sedmou řadu?|Lähetti hidastaa sotilasta. Ehtiikö kuningas ottaa opposition korotusruudun vieressä ennen sotilaan seitsemättä riviä?|Пока слон задерживает пешку, ведите короля к полю превращения. Успеет ли он занять оппозицию до выхода пешки на седьмую горизонталь?|Goniec opóźnia marsz piona. Czy król zdąży zająć opozycję przy polu przemiany, zanim pion dojdzie na siódmą linię?|Der Läufer bremst den Bauern. Erreicht der König die Opposition neben dem Umwandlungsfeld, bevor der Bauer die siebte Reihe erreicht?|ビショップでポーンを遅らせ、キングを昇格マスの隣へ向かわせます。ポーンが七段目に進む前に正面から向かい合えるか数えましょう。'
};

const sq=(s,k)=>String.fromCharCode(k&1?201-s.charCodeAt(0):s.charCodeAt(0))+(k&2?9-Number(s[1]):s[1]);
function transform(q,k){
 const f=q.fen.split(' '),flip=c=>c==='w'?'b':'w',move=m=>sq(m,k)+sq(m.slice(2),k)+m.slice(4);
 let rows=f[0].split('/');
 if(k&1)rows=rows.map(r=>[...r].reverse().join(''));
 if(k&2){rows.reverse();rows=rows.map(r=>r.replace(/[a-z]/gi,c=>c===c.toLowerCase()?c.toUpperCase():c.toLowerCase()));f[1]=flip(f[1])}
 f[0]=rows.join('/');if(f[3]!=='-')f[3]=sq(f[3],k);
 const alternatives={};
 for(const [index,choices] of Object.entries(q.alternatives||{})){
  alternatives[index]=Object.fromEntries(Object.entries(choices).map(([m,[reply,answers]])=>
    [move(m),[move(reply),answers.map(move)]]));
 }
 return {...q,...(q.alternatives?{alternatives}:{}),...(q.contrast?{contrast:[q.contrast[0],q.contrast[1].map(move)]}:{}),fen:f.join(' '),side:k&2?flip(q.side):q.side,steps:q.steps.map(([m,a])=>a?[move(m),a.map(move)]:[move(m)])}
}
const data=()=>saved.endgames??={records:{}}, rec=q=>data().records[q.id]||{};
const due=q=>rec(q).due<=Date.now(), missed=q=>!!rec(q).errors?.length;
const goal=q=>q.finish==='technique'?tr('练习指定路线|練習指定路線|Practise the model line|Procvičte vzorovou variantu|Harjoittele mallilinjaa|Повторите вариант|Przećwicz wariant|Musterfolge üben|手順を練習する'):q.finish==='mate'?tr('完成将杀|完成將殺|Deliver mate|Dejte mat|Tee matti|Поставьте мат|Daj mata|Setze matt|メイトする'):q.finish==='promote'?tr('升变并保持胜势|升變並保持勝勢|Promote and keep the win|Proměňte pěšce a udržte výhru|Korota ja säilytä voitto|Превратите пешку и сохраните выигрыш|Promuj piona i utrzymaj wygraną|Wandle um und behalte den Gewinn|昇格して勝ちを保つ'):tr(q.win?'走棋取胜|走棋取勝|Play to win|Vyhrajte|Pelaa voitosta|Добейтесь победы|Wygraj|Gewinne die Partie|勝ちを目指す':'守住和棋|守住和棋|Hold the draw|Udržte remízu|Pidä tasapeli|Удержите ничью|Utrzymaj remis|Halte remis|引き分けを守る');
const go=(s,fn)=>button(tr(s),fn,'button button-empty');
let replay=null,group=null,playing=false,hint=0,msg='',cursor=null;
const clocks=new WeakMap(),viewedLines=new WeakMap();
let activeClock;
function stopClock(){activeClock?.stop();activeClock=null}
function mountClock(s,left,holder,panel,help){
 let clock=clocks.get(s);
 if(!clock){
   clock=createStudyClock();
   clock.reset(s.elapsed);
   clocks.set(s,clock)
 }
 activeClock=clock;
 clock.mount(left,holder,panel,help,()=>{if(!replay)saveSession()})
}
function saveSession(){
 const s=data().session,clock=clocks.get(s);
 if(clock)s.elapsed=Math.round(clock.time());
 s.updated=Date.now();remember()
}
function update(){if(!replay)saveSession();render()}
let level=3;
function conceptFor(q){
 const tag=focus[q.id]||themes[q.id];
 return ['lucena','philidor','vancura'].includes(tag)&&q.group!=='rookPawn'?null:tag
}
function levelFor(q){
 if(!levels.has(q))levels.set(q,computeLevel(q));
 return levels.get(q)
}
function computeLevel(q){
 const tag=conceptFor(q);
 if(['lucena','philidor','opposition'].includes(tag))return 3;
 if(['vancura','short','mined','centurini','fortress','triangle'].includes(tag)||['BN','rb'].includes(q.group))return 5;
 const decisions=q.steps.filter(t=>t[1]),narrow=decisions.filter(t=>t[1].length===1).length;
 const material=q.fen.split(' ')[0].replace(/[^a-z]/ig,'').length;
 const difficulty=decisions.length+narrow+Number(!!q.alternatives)*2+Math.max(0,material-5);
 return difficulty>=({one:14,pair:13,block:12,queen:13,race:11,rookPawn:10,pawns:10,minor:8,bishops:8,heavy:8,mix:8}[q.group]??10)?5:3
}
function open(){compactOpen=false;replay=null;migrate(data());mode='end-shelf';group=null;playing=false;render()}
open.level=i=>{level=i;mode='endgames';group=null;playing=false;replay=null;filter='all';render()};
open.stats=i=>{const set=catalog().filter(q=>levelFor(q)===i);return [set.filter(q=>rec(q).due).length,set.length]};

function resume(){replay=null;playing=true;hint=0;msg='';cursor=null;if(!data().session.updated)saveSession();else remember();render()}
const slot=s=>s.id+'-'+s.kind;
const suspended=q=>!!data().suspended?.[q.id];
const eligible=(q,kind)=>q&&!suspended(q)&&(kind==='review'?due(q):kind==='errors'?missed(q):kind==='learn'?!rec(q).due:true);
const label=s=>tr(({learn:'学习|學習|Learn|Učit se|Opiskele|Изучить|Nauka|Lernen|学習',test:'再练一次|再練一次|Repeat|Zopakovat|Toista|Повторить|Powtórz|Wiederholen|もう一度',review:'复习|複習|Review|Opakování|Kertaus|Повторение|Powtórka|Wiederholen|復習',errors:'错步|錯步|Mistakes|Chyby|Virheet|Ошибки|Błędy|Fehler|ミス'})[s.kind]);
function retryPosition(s,q){
 const r=rec(q),index=r.errors?.[0];
 delete s.branch;
 s.ply=index;
 const card=typeof Mistakes!=='undefined'&&Mistakes.due(1).find(c=>c.endgameId===q.id&&c.endgamePly===index&&!c.streak&&c.endgameK!=null);
 s.k=card?.endgameK??r.lastK??1;
 if(!card?.endgameFirst)return;
 const raw=EndgameData.find(x=>x.id===q.id),line=transform(raw,s.k^1);
 if(line.alternatives?.[index]?.[card.endgameFirst]?.[1]?.length){
   s.branch={index,first:card.endgameFirst};
   s.ply=index+2
 }
}
function resumable(s){
 if(!s||s.done)return false;
 if(s.kind!=='review')return true;
 const r=rec(s);
 // Another device may already have finished this cycle. An old correction
 // must not reopen when the line becomes due again several days later.
 if(s.reviewCycle!=null)return s.reviewCycle===(r.reviewed||0);
 return !s.updated||!r.reviewed||s.updated>=r.reviewed
}
function start(list,kind,keepQueue=false,fromHub=false){
 if(!list.length)return;
 const q=list[0],d=data();
 if(suspended(q)||kind==='review'&&!due(q)||kind==='errors'&&!missed(q))return;
 const prior=d.session;
 d.paused??={};
 for(const [key,value] of Object.entries(d.paused)){
  if(key!==slot(value)){d.paused[slot(value)]=value;delete d.paused[key]}
 }
 if(resumable(prior))d.paused[slot(prior)]=prior;
 const key=slot({id:q.id,kind});
 if(d.paused[key]&&!resumable(d.paused[key]))delete d.paused[key];
 if(d.paused[key]){
 d.session=d.paused[key];delete d.paused[key];
 if(!keepQueue){
   d.session.queue=list.slice(1).map(x=>x.id);
   d.session.fromHub=fromHub
 }
 if(kind==='errors')retryPosition(d.session,q);
 resume();return
 }
 d.session={id:q.id,queue:list.slice(1).map(x=>x.id),kind,k:kind==='review'?1+((rec(q).lastK??1)%3):kind==='errors'?(rec(q).lastK??1):1,round:kind==='learn'?1:3,ply:kind==='errors'?rec(q).errors[0]:q.steps.findIndex(s=>s[1]),errors:[]};
 d.session.fromHub=fromHub;
 if(kind==='errors')retryPosition(d.session,q);
 if(kind==='learn'){
   d.session.study=preferences().study??'key';
   if(d.session.study!=='solve')d.session.preview='intro';
   d.session.rounds=preferences().rounds??3
 }
 if(kind==='review'){d.session.reviewCycle=rec(q).reviewed||0;d.session.rounds=preferences().rounds??3;d.session.pending=readyMoves(q,rec(q),Date.now());if(preferences().order==='moves')shuffle(d.session.pending);d.session.ply=d.session.pending[0]}
 resume()
}
const intervals=[4,24,72,168,336,720,2160,4320];
const plies=q=>q.steps.flatMap((step,i)=>step[1]?[i]:[]);
const readyMoves=(q,r,now)=>plies(q).filter(i=>(r.moves?.[i]?.due??r.due)<=now);
function nextCorrection(s){
 const run=s.correction;
 if(++run.index===s.corrections.length){
   run.index=0;
   run.round++;
 }
 if(run.round>(s.rounds??3))return false;
 const item=s.corrections[run.index];
 s.branch=item.branch?{...item.branch}:null;
 s.ply=item.ply;
 return true
}
function attempted(s,i){
 if(s.covered)return s.covered.includes(i);
 if(!s.branch)return true;
 return s.pending?s.pending.indexOf(i)<=s.pending.indexOf(s.branch.index):i<=s.branch.index
}
function validIntervals(values){
 return Array.isArray(values)&&values.length===intervals.length&&values.every((v,i)=>Number.isInteger(v)&&v>0&&v<=24*3650&&(!i||v>values[i-1]))
}
function studyIntervals(){
 const custom=preferences().intervals;
 return validIntervals(custom)?custom:intervals
}
function schedule(q,r,s,now){
 const delays=studyIntervals();
 const moves={...r.moves};
 for(const i of plies(q)){
   const old=moves[i]||{stage:r.stage??0,due:r.due};
   if(old.due>now||s.pending&&!s.pending.includes(i)){moves[i]=old;continue}
   // A winning deviation can end a line before the remaining decisions.
   if(!attempted(s,i)&&old.due){moves[i]=old;continue}
   const stage=!old.due||s.errors.includes(i)?0:Math.min(intervals.length-1,(old.stage??0)+1);
   moves[i]={stage,due:now+delays[stage]*3600000}
 }
 const first=plies(q).map(i=>moves[i]).sort((a,b)=>a.due-b.due)[0];
 return {...first,moves}
}
const nextTime=ms=>tr('下次复习|下次複習|Next review|Další opakování|Seuraava kertaus|Следующий повтор|Następna powtórka|Nächste Wiederholung|次の復習')+' · '+new Date(ms).toLocaleString(['zh-CN','zh-TW','en','cs','fi','ru','pl','de','ja'][language],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const wake=new Map();
const preferences=()=>data().preferences||{};
function reviewForecast(items,now){
 const active=items.filter(q=>!suspended(q)&&rec(q).due);
 return [0,1,4,24,72,168].map(h=>{
   const limit=now+h*3600000;
   let lines=0,moves=0;
   for(const q of active){
     if(rec(q).due>limit)continue;
     const n=readyMoves(q,rec(q),limit).length;
     if(n){lines++;moves+=n}
   }
   return {lines,moves}
 })
}
function plan(items){
 const box=make('details','eg-settings eg-plan');
 box.append(make('summary','',tr('复习计划|複習計畫|Review forecast|Plán opakování|Kertaussuunnitelma|План повторений|Plan powtórek|Wiederholungsplan|復習予定')));
 const grid=make('div','eg-forecast');
 const locale=['zh-CN','zh-TW','en','cs','fi','ru','pl','de','ja'][language];
 const names=[tr('现在|現在|Now|Nyní|Nyt|Сейчас|Teraz|Jetzt|現在')];
 for(const h of [1,4,24,72,168])names.push(new Intl.RelativeTimeFormat(locale,{style:'short'}).format(h<24?h:h/24,h<24?'hour':'day'));
 grid.append(make('span','',tr('截至|截至|By|Do|Aika|Срок|Do|Bis|時点')),make('span','',tr('路线|路線|Lines|Varianty|Linjat|Варианты|Warianty|Varianten|手順')),make('span','',tr('着法|著法|Moves|Tahy|Siirrot|Ходы|Ruchy|Züge|指し手')));
 reviewForecast(items,Date.now()).forEach(({lines,moves},i)=>grid.append(make('span','',names[i]),make('strong','',String(lines)),make('strong','',String(moves))));
 box.append(grid);return box
}
function studyControls(){
 const box=make('details','eg-settings');
 box.append(make('summary','',tr('课程设置|課程設定|Course settings|Nastavení kurzu|Kurssin asetukset|Настройки курса|Ustawienia kursu|Kurseinstellungen|コース設定')));
 const fields=make('div','eg-fields');
 function field(key,title,choices,def){
   const row=make('label','',tr(title)),select=make('select','eg-select');
   select.name=key;
   for(const [id,text] of Object.entries(choices)){
     const option=make('option','',text.includes('|')?tr(text):text);
     option.value=id;select.append(option)
   }
   select.value=String(preferences()[key]??def);
   select.onchange=()=>{
     (data().preferences??={})[key]=key==='rounds'?Number(select.value):select.value;
     remember();
     if(key==='study'&&group){
       const scroll=app.scrollTop;
       render();
       const field=app.querySelector('select[name="study"]');
       if(field){field.closest('details').open=true;field.focus({preventScroll:true})}
       app.scrollTop=scroll
     }
   };
   row.append(select);fields.append(row)
 }
 field('rounds','学习与错步轮次|學習與錯步輪次|Repetitions|Opakování|Toistot|Повторения|Powtórzenia|Wiederholungen|反復回数',{1:'1',2:'2',3:'3'},3);
 field('study','示范范围|示範範圍|Demonstration|Ukázka|Esimerkki|Показ|Pokaz|Vorführung|手順の表示',{
   key:'关键着法|關鍵著法|Key moves|Klíčové tahy|Avainsiirrot|Ключевые ходы|Kluczowe ruchy|Schlüsselzüge|重要な手',
   all:'每一步|每一步|Every move|Každý tah|Kaikki siirrot|Все ходы|Każdy ruch|Jeder Zug|すべての手',
   solve:'先独立做题|先獨立做題|Solve first|Nejdřív řešit|Ratkaise ensin|Сначала решить|Najpierw rozwiąż|Zuerst lösen|まず自力で解く'
 },'key');
 field('order','复习顺序|複習順序|Review order|Pořadí opakování|Kertausjärjestys|Порядок повторения|Kolejność powtórek|Reihenfolge|復習の順序',{
   learned:'学习先后|學習先後|Learning order|Pořadí učení|Opiskelujärjestys|По времени изучения|Według nauki|Lernreihenfolge|学習順',
   course:'课程顺序|課程順序|Course order|Pořadí kurzu|Kurssijärjestys|По курсу|Według kursu|Kursreihenfolge|コース順',
   random:'随机路线|隨機路線|Shuffle lines|Náhodné varianty|Satunnaiset linjat|Случайные варианты|Losowe warianty|Zufällige Varianten|手順をシャッフル',
   moves:'随机着法|隨機著法|Shuffle moves|Náhodné tahy|Satunnaiset siirrot|Случайные ходы|Losowe ruchy|Zufällige Züge|指し手をシャッフル'
 },'learned');
 field('alternative','其他好棋|其他好棋|Other good moves|Jiné dobré tahy|Muut hyvät siirrot|Другие хорошие ходы|Inne dobre ruchy|Andere gute Züge|別の好手',{
   retry:'重试，不计错|重試，不計錯|Retry without penalty|Opakovat bez postihu|Uudelleen ilman virhettä|Повтор без штрафа|Powtórz bez kary|Ohne Fehler wiederholen|誤答にせず再挑戦',
   strict:'偏离示范记为错步|偏離示範記為錯步|Count deviations as mistakes|Odchylka je chyba|Poikkeama on virhe|Отклонение — ошибка|Odstępstwo to błąd|Abweichungen als Fehler werten|別手を誤答とする'
 },'retry');
 const editor=make('details','eg-intervals');
 editor.append(make('summary','',tr('复习间隔|複習間隔|Review intervals|Intervaly opakování|Kertausvälit|Интервалы повторений|Odstępy powtórek|Wiederholungsintervalle|復習間隔')));
 const form=make('form','eg-delay-form'),inputs=[];
 const grid=make('div','eg-delays');
 const units=[tr('小时|小時|Hours|Hodiny|Tunnit|Часы|Godziny|Stunden|時間'),tr('天|天|Days|Dny|Päivät|Дни|Dni|Tage|日')];
 studyIntervals().forEach((v,i)=>{
   const label=make('label','',(i+1)+' · '+units[i?1:0]);
   const input=make('input','eg-select');
   input.type='number';input.required=true;input.min='1';input.max=i?'3650':'87600';input.step='1';
   input.value=v/(i?24:1);
   label.append(input);grid.append(label);inputs.push(input)
 });
 const status=make('p','eg-time');status.setAttribute('role','status');
 const save=button(tr('保存|儲存|Save|Uložit|Tallenna|Сохранить|Zapisz|Speichern|保存'),null);save.type='submit';
 const reset=go('恢复默认|恢復預設|Restore defaults|Obnovit výchozí|Palauta oletukset|По умолчанию|Przywróć domyślne|Zurücksetzen|初期設定に戻す',()=>{
   intervals.forEach((v,i)=>inputs[i].value=v/(i?24:1));apply()
 });
 function apply(){
   const values=inputs.map((input,i)=>Number(input.value)*(i?24:1));
   if(!validIntervals(values)){
     status.textContent=tr('每一级间隔都要比前一级长。|每一級間隔都要比前一級長。|Each interval must be longer than the previous one.|Intervaly musí růst.|Välien on pidennyttävä.|Интервалы должны возрастать.|Odstępy muszą rosnąć.|Die Intervalle müssen ansteigen.|間隔は段階ごとに長くしてください。');return
   }
   (data().preferences??={}).intervals=values;remember();
   status.textContent=tr('已保存。已排定的复习时间保持不变。|已儲存。已排定的複習時間保持不變。|Saved. Existing due dates are unchanged.|Uloženo. Stávající termíny platí.|Tallennettu. Aiemmat ajat säilyvät.|Сохранено. Назначенные сроки не изменены.|Zapisano. Ustalone terminy bez zmian.|Gespeichert. Bestehende Termine bleiben gleich.|保存しました。設定済みの復習日時は変わりません。')
 }
 form.onsubmit=e=>{e.preventDefault();apply()};
 form.oninput=()=>status.textContent='';
 form.append(grid,save,reset,status);editor.append(form);
 box.append(fields,editor);return box
}
function shuffle(list){
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 return list
}
function inSessionOrder(items,s){
 const rank=new Map([s.id,...(s.queue||[])].map((id,i)=>[id,i]));
 const position=q=>rank.get(q.id)??rank.size;
 return items.sort((a,b)=>position(a)-position(b))
}
function reviewQueue(items,now,s){
 const ready=items.filter(q=>!suspended(q)&&rec(q).due<=now);
 const order=preferences().order;
 if(s?.kind==='review'&&(order==='random'||order==='moves'))return inSessionOrder(ready,s);
 if(order==='random'||order==='moves'){
   const active=[data().session,...Object.values(data().paused||{})].filter(x=>resumable(x)&&x.kind==='review').sort((a,b)=>b.updated-a.updated).find(x=>ready.some(q=>q.id===x.id));
   shuffle(ready);
   return active?inSessionOrder(ready,active):ready
 }
 const learned=q=>rec(q).learned??rec(q).reviewed??rec(q).due;
 return ready.sort((a,b)=>order==='course'?groupOrder.indexOf(a.group)-groupOrder.indexOf(b.group):learned(a)-learned(b))
}
function actions(items,box,hub=false){
 const now=Date.now();
 items=items.filter(q=>!suspended(q));
 const fresh=items.filter(q=>!rec(q).due).sort((a,b)=>groupOrder.indexOf(a.group)-groupOrder.indexOf(b.group)),ready=reviewQueue(items,now);
 const s=data().session;
 const ongoing=[s,...Object.values(data().paused||{})].filter(resumable).sort((a,b)=>b.updated-a.updated);
 for(const [kind,list] of [['learn',fresh],['review',ready]]){
   const paused=ongoing.find(x=>x.kind===kind&&list.some(q=>q.id===x.id));
   const b=button(label({kind})+(hub&&!list.length?'':' · '+list.length),()=>{
     const queue=list.filter(q=>eligible(q,kind));
     if(!queue.length)return render();
     if(paused)queue.sort((a,b)=>Number(b.id===paused.id)-Number(a.id===paused.id));
     if(hub){migrate(data());mode='endgames';group=null;level=levelFor(queue[0]);compactOpen=false}
     start(queue,kind,false,hub===true)
   },'button eg-'+kind);
   b.disabled=!list.length;box.append(b)
 }
 const next=Math.min(...items.map(q=>rec(q).due).filter(ms=>ms>now));
 clearTimeout(wake.get(hub));wake.delete(hub);
 if(Number.isFinite(next)){
   if(!ready.length&&!hub)box.append(make('span','eg-time',nextTime(next)));
   if(!playing||mode!=='endgames')wake.set(hub,setTimeout(()=>{
     wake.delete(hub);
     if(box.isConnected)render()
   },Math.min(2147483647,next-Date.now()+30)))
 }
}
open.actions=(i,box)=>actions(catalog().filter(q=>levelFor(q)===i),box,i);
function practicalCards(ids=Courses.list(4).flatMap(p=>pages[p])){
 const topics=new Set(ids);
 return Mistakes.due(1).filter(c=>topics.has(c.topic))
}
function beginPractical(){
 const ids=Courses.list(4).flatMap(p=>pages[p]);
 if(!practicalCards(ids).length)return showHub();
 Mistakes.begin(1,ids,false,true)
}
function hub(box,practical=[],resumeKey=null){
 const items=catalog(),session=data().session;
 const unfinished=items.find(q=>q.id===session?.id&&!session.done&&session.kind==='learn'&&eligible(q,'learn'));
 const preferred=unfinished?levelFor(unfinished):3;
 const selected=items.some(q=>levelFor(q)===preferred&&eligible(q,'learn'))?preferred:5;
 actions(items.filter(q=>levelFor(q)===selected||rec(q).due),box,true);
 const learn=box.querySelector('.eg-learn'),review=box.querySelector('.eg-review');
 const next=resumeKey||(selected===5&&!unfinished&&practical.find(id=>!completed(id)));
 if(next){learn.disabled=false;learn.onclick=()=>topic(next)}
 learn.textContent=label({kind:'learn'});
 const count=items.filter(q=>eligible(q,'review')).length;
 const extra=practicalCards(practical).length;
 if(extra){
   review.disabled=false;
   review.textContent=label({kind:'review'})+' · '+(count+extra);
   if(!count)review.onclick=beginPractical
 }
}
const readingLabel='图解|圖解|Illustrated guide|Průvodce|Kuvaopas|Разбор|Objaśnienia|Erklärung|図解';
function practiseEarly(q,returnResult=false){
 replay={id:q.id,kind:'test',returnResult,done:false,round:3,k:rec(q).lastK??1,ply:q.steps.findIndex(step=>step[1]),queue:[],errors:[]};
 playing=true;hint=0;msg='';cursor=null;render()
}
function readLine(q,from=null,at=0){
 const origin=from||replay?.origin;
 const same=origin?.session.id===q.id;
 replay={id:q.id,kind:'read',done:true,round:3,k:same?origin.session.k:1,ply:q.steps.length,origin};
 playing=true;cursor=Math.min(at,q.steps.length);hint=0;msg='';render()
}
function readingSwitch(q,s,at){
 const reading=s.kind==='read';
 const book=Courses.bookControl(reading,()=>{
   if(!book.isConnected||compactOpen||clocks.get(s)?.isPaused())return;
   if(!reading){
     const origin={session:s,hint,msg,cursor};
     readLine(q,origin,s.branch?.index??at);return
   }
   const original=s.origin;
   if(original?.session.id===q.id){
     replay=original.session===data().session?null:original.session;
     ({cursor,hint,msg}=original);
     render();return
   }
   const line=EndgameData.find(x=>x.id===q.id);
   if(eligible(line,'review'))start([line],'review');
   else if(eligible(line,'learn'))start([line],'learn');
   else practiseEarly(line)
 });
 return book
}
function readingLink(q,text){
 const a=make('a','eg-read',text);
 a.href='#'+q.id;a.title=tr(readingLabel);
 a.onclick=e=>{e.preventDefault();readLine(q)};
 return a
}
let filter='all',filterGroup=null;
const directoryOffsets=new Map();
const scores=new Map();
let observer;
const wideDirectory=globalThis.matchMedia?.('(min-width:901px)');
wideDirectory?.addEventListener?.('change',e=>{
 const panel=app.querySelector('.eg-rail > .eg-settings');
 if(panel)panel.open=e.matches
});
function score(q){
 if(scores.has(q.id))return scores.get(q.id);
 const board=new Chess(q.fen),result=[];
 let number=Number(q.fen.split(' ')[5])||1;
 for(const [uci] of q.steps){
   const white=board.turn()==='w';
   const prefix=white?number+'.':result.length?'':number+'...';
   result.push(prefix+move(board,uci).san);
   if(!white)number++
 }
 const text=result.join(' ');
 scores.set(q.id,text);
 return text
}
const filterNames={
 all:'全部|全部|All|Vše|Kaikki|Все|Wszystkie|Alle|すべて',
 fresh:'未学|未學|New|Nové|Uudet|Новые|Nowe|Neu|未学習',
 learned:'已学|已學|Learned|Naučené|Opitut|Изученные|Poznane|Gelernt|学習済み',
 review:'到期|到期|Due|K opakování|Kerrattavaa|К повторению|Do powtórki|Fällig|復習待ち',
 mistakes:'错步|錯步|Mistakes|Chyby|Virheet|Ошибки|Błędy|Fehler|ミス',
 paused:'暂停中|暫停中|Paused|Pozastaveno|Tauolla|Приостановлено|Wstrzymane|Pausiert|停止中'
};
function matches(q,key){
 if(key==='all')return true;
 if(suspended(q))return key==='paused';
 return key==='review'?due(q):key==='mistakes'?missed(q):key==='learned'?!!rec(q).due:key==='fresh'&&!rec(q).due
}
function filters(items){
 const box=make('div','eg-filters');
 for(const [key,name] of Object.entries(filterNames)){
   const size=items.filter(q=>matches(q,key)).length;
   if(key!=='all'&&(!size||size===items.length&&filter==='all'))continue;
   const control=button(tr(name)+' '+size,()=>{filter=key;directoryOffsets.delete(level+'-'+group);render()},'eg-chip');
   control.setAttribute('aria-pressed',String(filter===key));box.append(control)
 }
 return box
}
function lineQueue(items,q,kind){
 const remaining=items.filter(x=>x.id!==q.id&&matches(x,filter)&&eligible(x,kind));
 if(kind==='review')return [q,...reviewQueue(remaining,Date.now())];
 return [q,...remaining.filter(x=>items.indexOf(x)>items.indexOf(q))]
}
function directoryStats(items){
 const box=make('div','eg-overview');
 const completed=items.filter(q=>rec(q).due).length;
 const count=items.filter(q=>eligible(q,'review')).reduce((n,q)=>n+readyMoves(q,rec(q),Date.now()).length,0);
 const percent=Math.round(completed/items.length*100);
 const track=make('progress','');track.max=items.length;track.value=completed;
 box.append(make('strong','',percent+'%'),track,make('div','',tr(filterNames.learned)+' '+completed+' / '+items.length),
 make('div','',tr('待复习着法|待複習著法|Moves due|Tahy k opakování|Kerrattavat siirrot|Ходы к повторению|Ruchy do powtórki|Fällige Züge|復習する手')+' '+count));
 return box
}
function menu(){
 app.className='eg-menu';
 observer?.disconnect();
 observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting&&e.target.isConnected){
     e.target.textContent=score(e.target.line);observer.unobserve(e.target)
   }
 },{root:app,rootMargin:'500px'}):null;
 const d=data(),all=catalog().filter(q=>levelFor(q)===level),items=group?all.filter(q=>q.group===group):all;
 const groups=groupOrder.filter(g=>all.some(q=>q.group===g));
 const chapter=g=>Courses.chapter(level,g,title(g));
 if(group!==filterGroup||!items.some(q=>matches(q,filter))){filter='all';filterGroup=group}
 const heading=make('div','course-heading');
 heading.append(make('h1','',group?chapter(group):hubLabels[language][2]),go('返回|返回|Back|Zpět|Takaisin|Назад|Wróć|Zurück|戻る',group?()=>open.level(level):open));app.append(heading);
 if(group){
   const picker=make('select','eg-chapter-picker');
   picker.setAttribute('aria-label',hubLabels[language][2]);
   for(const [i,g] of groups.entries()){
     const option=make('option','',(i+1)+'. '+chapter(g));option.value=g;picker.append(option)
   }
   picker.value=group;
   picker.onchange=()=>{group=picker.value;render()};
   const controls=make('div','eg-switch');
   const pos=groups.indexOf(group);
   for(const step of [-1,1]){
     const g=groups[pos+step],arrow=button(step<0?'‹':'›',()=>{group=g;render()},'eg-switch-arrow');
     arrow.disabled=!g;
     arrow.setAttribute('aria-label',g?chapter(g):step<0?'‹':'›');
     controls.append(arrow);if(step<0)controls.append(picker)
   }
   heading.replaceChild(controls,heading.firstElementChild)
 }
 const book=make('div','eg-book');
 book.append(make('h1','',tr('理论残局精讲|理論殘局精講|Essential Endgame Techniques|Základy koncovek|Loppupelitekniikan perusteet|Основы эндшпильной техники|Podstawy techniki końcówek|Grundlagen der Endspieltechnik|エンドゲームの基本技術')));
 if(group){
   const nav=heading.firstElementChild;
   const chapters=button(tr('章节|章節|Chapters|Kapitoly|Luvut|Главы|Rozdziały|Kapitel|章')+' ›',()=>open.level(level),'eg-crumb');
   nav.prepend(chapters);book.append(nav)
 }
 else{heading.firstElementChild.remove();book.append(make('div','',tr('章节|章節|Chapters|Kapitoly|Luvut|Главы|Rozdziały|Kapitel|章')))}
 book.firstElementChild.textContent=Courses.name(level);heading.prepend(book);
 const bar=make('div','eg-bar');
 const s=d.session,old=all.find(q=>q.id===s?.id);
 for(const paused of Object.values(d.paused||{})){
 const q=all.find(x=>x.id===paused.id);
 if(q&&resumable(paused)&&group===q.group&&eligible(q,paused.kind))bar.append(button(tr('继续|繼續|Resume|Pokračovat|Jatka|Продолжить|Kontynuuj|Fortsetzen|再開')+' · '+(items.indexOf(q)+1)+' · '+label(paused),()=>start([q],paused.kind,true)));
 }
 if(old&&resumable(s)&&eligible(old,s.kind)&&(!group||old.group===group))bar.append(button(tr('继续|繼續|Resume|Pokračovat|Jatka|Продолжить|Kontynuuj|Fortsetzen|再開')+' · '+title(old.group)+' · '+(all.filter(x=>x.group===old.group).indexOf(old)+1)+' · '+label(s),()=>start([old],s.kind,true)));
 const tools=make('div','eg-actions');actions(items,tools);const rail=make('aside','eg-rail');rail.append(tools);
 const retry=items.filter(q=>eligible(q,"errors"));if(retry.length)bar.append(button(tr('错步重练|錯步重練|Retry mistakes|Procvičit chyby|Harjoittele virheitä|Работа над ошибками|Popraw błędy|Fehler üben|ミスを復習')+' · '+retry.length,()=>start(retry,'errors'),'button button-empty eg-retry'))
 const settings=studyControls();settings.open=!!wideDirectory?.matches;rail.append(bar,settings);if(items.some(q=>rec(q).due))rail.append(plan(items));
 const list=make('div',group?'eg-list':'eg-list eg-grid');
 
 list.append(directoryStats(items));
 if(group){

 const intro=make('div','eg-intro');intro.append(make('p','',Courses.theory(level,group,tr(lessons[group],9))),readingLink(items[0],tr(readingLabel)+' →'));list.append(intro);

 const chips=filters(items);if(chips.childElementCount>1)list.append(chips);
 items.forEach((q,i)=>{
 if(!matches(q,filter))return;
 const row=make('div','eg-row');
 row.dataset.line=q.id;
 const hide=preferences().study==='solve'&&(!rec(q).due||due(q));
 const heading=make('strong','');const link=readingLink(q,hide?positionTitle(q):caption(q));
 const side=tr(q.fen.split(' ')[1]==='w'?'白方走|白方走|White to move|Bílý na tahu|Valkean siirto|Ход белых|Ruch białych|Weiß am Zug|白番':'黑方走|黑方走|Black to move|Černý na tahu|Mustan siirto|Ход чёрных|Ruch czarnych|Schwarz am Zug|黒番');
 heading.append(link);
 const notation=readingLink(q,hide?tr(readingLabel):scores.get(q.id)||'…');
 notation.classList.add('eg-score');
 notation.dataset.turn=q.fen.split(' ')[1];notation.title=side+' · '+tr(readingLabel);
 notation.line=q;
 if(!hide&&!scores.has(q.id)){
   if(observer)observer.observe(notation);else notation.textContent=score(q)
 }
 row.append(heading,notation,make('span','eg-state',missed(q)?tr('待重练|待重練|Retry|Zkusit znovu|Yritä uudelleen|Повторить|Spróbuj ponownie|Erneut versuchen|再挑戦'):due(q)?tr('待复习|待複習|Due|K opakování|Kerrattavaa|Пора повторить|Do powtórki|Jetzt wiederholen|今日の復習'):rec(q).due?'✓':'') );
 if(!suspended(q)&&(!rec(q).due||due(q))){const kind=due(q)?'review':'learn';const action=button(label({kind}),()=>start(lineQueue(items,q,kind),kind),'button button-empty eg-enroll eg-'+kind);
 action.append(make('span','eg-badge',String((due(q)?readyMoves(q,rec(q),Date.now()):plies(q)).length)));row.append(action)}
 if(!suspended(q)&&rec(q).due&&!due(q)){
   row.append(go('提前练习|提前練習|Practise early|Procvičit dříve|Harjoittele nyt|Повторить заранее|Ćwicz wcześniej|Vorab üben|先取り練習',()=>practiseEarly(q)))
 }
 const last=rec(q).replay;
 if(last){
   const review=go('回看|回看|Replay|Přehrát|Toisto|Просмотр|Odtwórz|Nachspielen|再生',()=>{
     replay={...last,id:q.id,done:true,round:3,kind:'replay'};
     cursor=0;playing=true;hint=0;msg='';render()
   });
   review.classList.add('eg-replay');row.append(review)
 }
 const pause=go(suspended(q)?'恢复|恢復|Resume|Obnovit|Jatka|Возобновить|Wznów|Fortsetzen|再開':'暂停|暫停|Pause|Pozastavit|Tauko|Пауза|Wstrzymaj|Pausieren|一時停止',()=>{
   (d.suspended??={})[q.id]=!suspended(q);remember();render()
 });
 pause.classList.add('eg-pause');pause.setAttribute('aria-pressed',String(suspended(q)));
 if(suspended(q)){row.classList.add('eg-muted');row.querySelector('span').textContent=tr('已暂停|已暫停|Paused|Pozastaveno|Tauolla|Приостановлено|Wstrzymano|Pausiert|停止中')}
 pause.title=pause.textContent;pause.setAttribute('aria-label',pause.title);pause.textContent=suspended(q)?'▶':'Ⅱ';
 row.append(pause);
 const controls=make('div','eg-line-actions');
 controls.append(...row.querySelectorAll('button'));row.append(controls);list.append(row)})
 }else groups.forEach((g,i)=>{
 const set=items.filter(q=>q.group===g),n=set.filter(q=>rec(q).due).length;
 const row=button('',()=>{group=g;render()},'eg-row');
 const meter=make('progress');meter.max=set.length;meter.value=n;
 row.classList.add('eg-chapter');
 const ready=set.filter(x=>eligible(x,'review')).length;
 const stats=make('div','eg-count');
 const clock=make('small','eg-due',String(ready));clock.title=tr(filterNames.review);
 stats.append(make('span','',(n===set.length?'✓ ':'')+n+'/'+set.length+' '+tr('路线|路線|variations|variant|muunnelmaa|вариантов|wariantów|Varianten|変化')),clock);
 row.append(make('strong','',(i+1)+'. '+chapter(g)),make('small','eg-percent',Math.round(100*n/set.length)+'%'),stats,meter);list.append(row)
 });
 const layout=make('div','eg-directory');layout.append(list,rail);app.append(layout);
 const key=level+'-'+(group||'root');
 app.onscroll=()=>{if(mode==='endgames'&&!playing&&layout.isConnected)directoryOffsets.set(key,app.scrollTop)};
 app.scrollTop=directoryOffsets.get(key)||0
}

function move(b,m){return b.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]})}
// An independent alternative has its own reply and one more decision.
// Persist only the moves selected by the student, never a copied solution tree.
function attemptSteps(q,s){
 const branch=s.branch;
 if(!branch)return q.steps;
 const {index,first,last}=branch;
 const steps=q.steps.slice(0,index);
 steps.push([first,q.steps[index][1]]);
 const follow=branch.finish?null:q.alternatives?.[index]?.[first];
 if(follow){
  const [reply,answers]=follow;
  steps.push([reply]);
  if(answers.length)steps.push([last||answers[0],answers]);
 }
 return steps
}
function theory(q,at,k,position){
 if(q.group==='queen'&&position){
   if(position.isCheckmate())return StudyCoach.t('mate');
   if(position.isStalemate())return tr('逼和|逼和|Stalemate|Pat|Patti|Пат|Pat|Patt|ステイルメイト');
   const note=queenExplanation(position);
   if(note)return note
 }
 if(q.group==='rookPawn'&&position)return rookExplanation(q,position)||tr(lessons[q.group],9);
 if(q.group==='one'&&position)return pawnExplanation(q,position);
 return q.group==='BN'?bnNote(q,at,k):q.group==='one'?pawnPlan(q).text:notes[conceptFor(q)]?tr(notes[conceptFor(q)]):tr(lessons[q.group],9)
}
function previewKey(event){
 if(event.defaultPrevented)return;
 if(mode==='endgames'&&playing&&compactOpen&&event.key==='Escape'&&!document.querySelector('dialog[open]')){event.preventDefault();compactOpen=false;render();return}
 if(mode!=='endgames'||!playing||compactOpen||event.repeat||event.ctrlKey||event.metaKey||event.altKey||document.querySelector('dialog[open]'))return;
 const current=replay||data().session;
 const inspection=app.querySelector('.eg-inspect-controls');
 if(inspection&&!event.target.closest('input,textarea,select,[contenteditable]')){
   if(event.key==='Escape'){event.preventDefault();inspection.querySelector('.eg-back-line').click();return}
   if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
     event.preventDefault();
     inspection.seek(event.key);
     return
   }
 }
 if(current?.done&&!viewedLines.has(current)&&!compactOpen&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)&&!event.target.closest('input,textarea,select,[contenteditable]')){
   event.preventDefault();
   const limit=app.querySelectorAll('.eg-line button').length-1;
   cursor=event.key==='Home'?0:event.key==='End'?limit:Math.max(0,Math.min(limit,(cursor??current.ply)+(event.key==='ArrowRight'?1:-1)));
   render();return
 }
 if(event.code!=='Space'&&event.key.toLowerCase()!=='n')return;
 if(event.target.closest('input,textarea,select,button,[contenteditable]'))return;
 const next=app.querySelector('.eg-read-next')||app.querySelector('.eg-advance');
 if(next){event.preventDefault();next.click()}
}
if(typeof document!=='undefined')document.addEventListener('keydown',previewKey);
let queueHidden=false,compactOpen=false;
const narrowLesson=globalThis.matchMedia?.('(max-width: 1030px), (max-width: 1200px) and (orientation: portrait)');
narrowLesson?.addEventListener?.('change',()=>{
 compactOpen=false;
 if(mode==='endgames'&&playing)render()
});
function lessonRail(q,s){
 const tier=levelFor(q),items=catalog().filter(x=>levelFor(x)===tier);
 const rail=make('aside','learn-rail'),toggle=button('☰',()=>{
   if(narrowLesson?.matches)compactOpen=!compactOpen;
   else queueHidden=!queueHidden;
   render()
 },'learn-toggle');
 const expanded=narrowLesson?.matches?compactOpen:!queueHidden;
 toggle.setAttribute('aria-expanded',String(expanded));toggle.setAttribute('aria-label',Courses.name(tier));
 if(!expanded){app.classList.add('rail-hidden');return {rail,toggle}}
 const tabs=make('div','learn-actions'),list=make('div','rail-list');
 const pending=reviewQueue(items,Date.now(),s);
 rail.append(tabs,button(Courses.name(tier),()=>{compactOpen=false;open.level(tier)},'rail-title'),list);
 const view=k=>{
   list.onscroll=null;list.replaceChildren();list.scrollTop=0;list.classList.toggle('eg-due-list',k==='review');
   for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.dataset.kind===k));
   if(k==='review'){
     const queue=pending.filter(line=>eligible(line,'review'));
     const results=s.kind==='review'&&s.done&&!queue.some(x=>x.id===q.id);
     if(results)queue.unshift(q);
     const finished=results&&queue.length===1;
     const completion=()=>{
       const earliest=Math.min(...items.filter(line=>!suspended(line)).map(x=>rec(x).due).filter(ms=>ms>Date.now()));
       const wrap=make('div','rail-empty eg-review-finished');
       wrap.setAttribute('role','status');
       wrap.append(make('strong','',tr('本册暂无到期复习|本冊暫無到期複習|No reviews due in this course|V tomto kurzu není co opakovat|Tällä kurssilla ei ole kerrattavaa|В этом курсе пока нет повторений|W tym kursie nie ma powtórek|In diesem Kurs ist keine Wiederholung fällig|このコースで今復習する手順はありません')));
       if(Number.isFinite(earliest)){
         const time=make('time','',nextTime(earliest));time.dateTime=new Date(earliest).toISOString();
         wrap.append(time)
       }
       list.append(wrap)
     };
     if(!queue.length)return completion();
     // Materialise a window around the current position. Both ends can
     // expand, so a long due list never needs to be truncated.
     const size=40,offset=queue.findIndex(line=>line.id===q.id);
     let lo=Math.max(0,Math.min(offset-12,queue.length-size)),hi=Math.min(queue.length,lo+size);
     const more=direction=>{
       const el=button((direction<0?'↑ '+Math.max(1,lo-size+1)+'–'+lo:'↓ '+(hi+1)+'–'+Math.min(queue.length,hi+size))+' / '+queue.length,()=>grow(direction),'rail-more');
       return el
     };
     function grow(direction){
       if(!list.isConnected||(direction<0?!lo:hi===queue.length))return;
       const old=direction<0?list.querySelector('.rail-item'):null;
       const top=old?.getBoundingClientRect().top;
       if(direction<0){
         list.querySelector('.rail-more:first-child')?.remove();
         const start=Math.max(0,lo-size),frag=document.createDocumentFragment();
         if(queue[lo-1].group===queue[lo].group)list.querySelector('.eg-review-chapter')?.remove();
         const end=lo;lo=start;
         if(lo)frag.append(more(-1));
         fill(frag,start,end);
         list.prepend(frag);
         if(old)list.scrollTop+=old.getBoundingClientRect().top-top
       }else{
         list.querySelector('.rail-more:last-child')?.remove();
         const start=hi;hi=Math.min(queue.length,hi+size);
         fill(list,start,hi,queue[start-1].group);
         if(hi<queue.length)list.append(more(1))
       }
     }
     function fill(parent,first,end,chapter){
     for(const line of queue.slice(first,end)){
       if(line.group!==chapter){
         chapter=line.group;
         parent.append(make('strong','eg-review-chapter',Courses.chapter(tier,chapter,title(chapter))))
       }
       const row=button('',()=>{
         compactOpen=false;
         if(q.id===line.id&&s.kind==='review'&&(!s.done||results))return render();
         if(!eligible(line,'review'))return render();
         const scope=s.fromHub&&s.kind==='review'?inSessionOrder(catalog().filter(item=>eligible(item,'review')),s):queue;
         start([line,...scope.filter(item=>item.id!==line.id&&eligible(item,'review'))],'review',false,s.fromHub)
       },'rail-item');
       row.title=blind(s)?positionTitle(line):caption(line);
       row.append(make('span','',row.title),make('i','',results&&line.id===q.id?'✓':String(readyMoves(line,rec(line),Date.now()).length)));
       if(q.id===line.id&&s.kind==='review'){
         row.setAttribute('aria-current','step');
         requestAnimationFrame(()=>{if(row.isConnected)list.scrollTop+=row.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight*.42})
       }
       parent.append(row)
     }
     }
     if(lo)list.append(more(-1));
     fill(list,lo,hi);
     if(finished)completion();
     if(hi<queue.length)list.append(more(1));
     list.onscroll=()=>{
       if(!list.isConnected||!list.clientHeight)return;
       if(lo&&list.scrollTop<35)grow(-1);
       else if(hi<queue.length&&list.scrollTop+list.clientHeight>=list.scrollHeight-60)grow(1)
     };
     return
   }
   fillLearn()
 };
 for(const k of ['learn','review']){
   const tab=button(label({kind:k})+(k==='review'&&pending.length?' · '+pending.length:''),()=>view(k),'eg-'+k);
   tab.dataset.kind=k;tabs.append(tab)
 }
 function fillLearn(){

 let current;
 for(const g of groupOrder){
   const lines=items.filter(x=>x.group===g);
   if(!lines.length)continue;
   const block=make('details'),head=make('summary'),percent=Math.floor(100*lines.filter(x=>rec(x).due).length/lines.length);
   head.append(make('strong','',Courses.chapter(tier,g,title(g))),make('small','',percent+'%'));
   block.open=g===q.group;block.append(head);list.append(block);
   function populate(){
     if(block.childElementCount>1)return;
     for(const line of lines){
       const row=button('',()=>{
         compactOpen=false;
         if(s.kind==='read')return readLine(line);
         if(q.id===line.id&&!replay&&!s.done)return render();
         if(eligible(line,'learn'))start([line,...lines.slice(lines.indexOf(line)+1).filter(x=>eligible(x,'learn'))],'learn');
         else readLine(line)
       },'rail-item');
       row.title=blind(s)?positionTitle(line):caption(line);
       row.append(make('span','',row.title),make('i','',suspended(line)?'Ⅱ':due(line)?'◷':rec(line).due?'✓':'○'));
       if(q.id===line.id){current=row;row.setAttribute('aria-current','step')}
       block.append(row)
     }
   }
   if(block.open)populate();
   block.ontoggle=()=>{if(block.open)populate()}
 }
 requestAnimationFrame(()=>{if(current?.isConnected)list.scrollTop+=current.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight*.42});
 }
 view(s.kind==='review'?'review':'learn');
 if(narrowLesson?.matches){
   const shade=button('',()=>{compactOpen=false;render()},'rail-shade');
   shade.setAttribute('aria-label',Courses.name(tier));app.append(shade)
 }
 return {rail,toggle}
}
function turnLesson(q,other){
 const b=new Chess(q.fen),pawn=b.board().flat().find(p=>p?.type==='p');
 const rank=pawn.color==='w'?Number(pawn.square[1]):9-Number(pawn.square[1]);
 const defender=b.board().flat().find(p=>p?.type==='k'&&p.color!==pawn.color);
 const promotion=pawnDiagram(b).promotion;
 if(q.win&&other.win)return tr('两种走法都赢。攻王已经站上关键格。轮到它走，就沿横线换一个关键格；轮到守王走，它必须让出通道。|兩種走法都贏。攻王已經站上關鍵格。輪到它走，就沿橫線換另一個關鍵格；輪到守王走，它必須讓出通道。|Both turns win for the pawn. Its king already occupies a key square. It can sidestep to another one or wait for the defending king to give way.|Pěšec vyhraje v obou případech. Jeho král už stojí na klíčovém poli. Může přejít na sousední klíčové pole, nebo musí ustoupit obránce.|Sotilas voittaa kummallakin siirtovuorolla. Kuningas on jo avainruudussa. Se voi siirtyä viereiseen avainruutuun tai puolustajan on väistyttävä.|В обоих случаях сторона с пешкой выигрывает. Её король уже на ключевом поле. Он может перейти на соседнее ключевое поле, а при ходе соперника тот вынужден уступить дорогу.|Strona z pionem wygrywa w obu przypadkach. Jej król już zajmuje pole kluczowe. Może przejść na sąsiednie pole kluczowe lub skorzystać z ustąpienia obrońcy.|Die Bauernseite gewinnt in beiden Fällen. Ihr König steht schon auf einem Schlüsselfeld und kann seitlich auf ein weiteres ziehen. Am Zug muss der Verteidiger weichen.|どちらの手番でもポーン側の勝ちです。攻めのキングはすでに重要なマスにいます。自分の手番なら隣の重要なマスへ移り、相手の手番なら守りのキングが道を空けます。');
 if('ah'.includes(pawn.square[0]))return tr('边兵只有一侧可供绕行。守王先走就能赶到 {p}。攻王先走，可以沿相邻的线封住入口，再推兵。|邊兵只有一側可供繞行。守王先走就能趕到 {p}。攻王先走，可以沿相鄰的線封住入口，再推兵。|A rook pawn has only one flank. Moving first, the defender reaches {p}. The attacking king can instead move first along the adjacent file to cut off that route before pushing.|Krajní pěšec má jen jedno křídlo. Je-li obránce na tahu, stihne {p}. Útočící král může prvním tahem po sousedním sloupci cestu odříznout.|Reunasotilaalla on vain yksi sivusta. Puolustaja ehtii ruutuun {p}, jos se aloittaa. Hyökkäävä kuningas voi ensin katkaista reitin viereistä linjaa pitkin.|У крайней пешки только один фланг. При своём ходе защитник успевает на {p}. Если ходит атакующий король, он по соседней вертикали отрезает этот путь.|Skrajny pion ma tylko jedną flankę. Obrońca na ruchu zdąży na {p}. Jeśli zaczyna atakujący król, odcina tę drogę na sąsiedniej linii.|Ein Randbauer hat nur eine Flanke. Der Verteidiger am Zug erreicht {p}. Zieht der angreifende König zuerst, kann er auf der Nachbarlinie den Weg abschneiden.|端のポーンは片側しか回り込めません。守りの先手なら {p} に間に合います。攻めが先ならキングを隣の筋で前進させ、道を塞いでからポーンを進めます。').replace('{p}',promotion);
 if(rank===6)return tr('比较兵推进到第七横线时有没有将军。不带将时守王必须让开；带将时它反而能退到 {p}，让护兵的王面临逼和。|比較兵推進到第七橫線時有沒有將軍。不帶將時守王必須讓開；帶將時它反而能退到 {p}，讓護兵的王面臨逼和。|Compare the push to the seventh with and without check. Without check, the king must step aside. With check it can retreat to {p}, threatening stalemate if the other king follows.|Porovnejte postup na sedmou řadu se šachem a bez něj. Bez šachu musí král uhnout. Po šachu ustoupí na {p} a při přiblížení soupeřova krále hrozí pat.|Vertaa seitsemännelle riville etenemistä shakilla ja ilman. Ilman shakkia kuningas joutuu väistymään. Shakista se pääsee ruutuun {p}, ja vastustajan kuninkaan lähestyessä uhkaa patti.|Сравните ход пешки на седьмую горизонталь с шахом и без него. Без шаха король вынужден отойти в сторону. С шахом он отступит на {p}, и приближение второго короля грозит патом.|Porównaj wejście pionem na siódmą linię z szachem i bez. Bez szacha król musi ustąpić. Po szachu wraca na {p} i zbliżenie drugiego króla grozi patem.|Vergleiche den Vorstoß auf die siebte Reihe mit und ohne Schach. Ohne Schach muss der König zur Seite. Mit Schach kann er nach {p} zurück, und beim Nachrücken des anderen Königs droht Patt.|ポーンが第7段に進むとき、チェックになるかを比べます。チェックでなければ守りのキングは横へ退きます。チェックなら {p} に戻れ、攻めのキングが近づくとステイルメイトが生じます。').replace('{p}',promotion);
 if(Math.abs(pawn.square.charCodeAt(0)-defender.square.charCodeAt(0))>2)return tr('兵还要走四步。守王离 {p} 有五步，先走才赶得上。别在升变处停算，还要看王能否马上吃后。|兵還要走四步。守王離 {p} 有五步，先走才趕得上。別在升變處停算，還要看王能否馬上吃后。|The pawn needs four moves. The king needs five to reach {p}, so it must start first. Calculate one move beyond promotion to see if the king can take the queen.|Pěšec potřebuje čtyři tahy, král k poli {p} pět. Král tedy musí začít. Zkontrolujte, zda po proměně může vzít dámu.|Sotilas tarvitsee neljä siirtoa, kuningas viisi ruutuun {p}. Kuninkaan on aloitettava. Voiko se lyödä daamin heti korotuksen jälkeen?|Пешке нужны четыре хода, королю до {p} — пять. Король успевает только при своём ходе. Проверьте, сможет ли он сразу взять нового ферзя.|Pion potrzebuje czterech ruchów, król do {p} pięciu. Król musi zacząć. Sprawdź, czy tuż po przemianie może zbić hetmana.|Der Bauer braucht vier Züge, der König bis {p} fünf. Der König muss also beginnen. Prüfe, ob er die neue Dame sofort schlagen kann.|ポーンはあと4手、キングは {p} まで5手。キングが先なら間に合います。昇格の直後にクイーンを取れるかまで読みましょう。').replace('{p}',promotion);
 return tr('两王之间隔一格。守王先走就给攻王让出入口；攻王先走，守王可以跟着横移，继续挡住关键格。先比较两条路线中第一对王步。|兩王之間隔一格。守王先走就給攻王讓出入口；攻王先走，守王可以跟著橫移，繼續擋住關鍵格。先比較兩條路線中第一對王步。|One square separates the kings. If the defender moves first, the attacking king gets in. If the attacker moves first, the defender can mirror its sidestep and deny the key squares. Compare the first two moves of each line.|Krále dělí jedno pole. Když začíná obránce, útočící král pronikne. Když začíná útočník, obránce kopíruje jeho krok stranou a brání klíčová pole. Porovnejte první dva tahy.|Kuninkaiden välissä on yksi ruutu. Puolustajan siirtovuoro avaa hyökkääjälle tien. Jos hyökkääjä aloittaa, puolustaja voi seurata sivulle ja estää pääsyn avainruutuihin. Vertaa ensimmäisiä siirtoja.|Между королями одно поле. Если ход защитника, атакующий король проходит. Если первым ходит атакующий, защитник повторяет его шаг в сторону и закрывает ключевые поля. Сравните первые два хода.|Króle dzieli jedno pole. Ruch obrońcy otwiera drogę królowi strony atakującej. Jeśli zaczyna atakujący, obrońca kopiuje ruch w bok i broni pól kluczowych. Porównaj pierwsze dwa ruchy.|Zwischen den Königen liegt ein Feld. Zieht der Verteidiger zuerst, dringt der andere König ein. Zieht der Angreifer zuerst, kann der Verteidiger den Schritt zur Seite spiegeln und die Schlüsselfelder sperren. Vergleiche die ersten beiden Züge.|キングの間は1マスです。守る側が先なら攻めのキングが侵入できます。攻める側が先なら守りのキングは横の動きに合わせて重要なマスを守れます。最初の2手を比べましょう。')
}
function compareTurns(q,s,holder,panel){
 const raw=partners.get(q.id);
 if(!raw)return;
 const twin=transform(raw,s.k^1);
 const box=make('details','turn-study'),title=make('summary','',tr('换方先走会怎样？|換方先走會怎樣？|What if the other side moves first?|Co když začíná soupeř?|Entä jos vastustaja aloittaa?|Что изменит очередь хода?|Co zmieni kolejność ruchu?|Was ändert das Zugrecht?|手番が逆なら？'));
 const note=make('p','',turnLesson(q,twin));
 const position=make('p','eg-time');
 position.setAttribute('role','status');
 box.append(title,note);
 function inspect(fen,m,btn){
   if(!holder.isConnected)return;
   const b=new Chess(fen);
   ground.set({fen,turnColor:b.turn()==='w'?'white':'black',lastMove:m?[m.from,m.to]:[],check:b.isCheck()});
   ground.setAutoShapes((pawnDiagram(b)?.targets||[]).map(orig=>({orig,brush:'blue'})));
   position.textContent=b.isGameOver()?tr('和棋|和棋|Draw|Remíza|Tasapeli|Ничья|Remis|Remis|引き分け'):turnText(b.turn());
   for(const e of box.querySelectorAll('button'))e.removeAttribute('aria-current');
   btn?.setAttribute('aria-current','step')
 }
 for(const v of [q,twin]){
   const b=new Chess(v.fen);
   const result=v.win?tr('兵方胜|兵方勝|Pawn wins|Pěšec vyhraje|Sotilas voittaa|Пешка выигрывает|Pion wygrywa|Bauer gewinnt|ポーン側の勝ち'):tr('和棋|和棋|Draw|Remíza|Tasapeli|Ничья|Remis|Remis|引き分け');
   const group=make('div','learn-branch');
   const base=button(turnText(b.turn())+' · '+result,()=>inspect(v.fen,null,base),'turn-base');
   group.append(base);
   for(const [u] of v.steps){
     const m=move(b,u),fen=b.fen();
     const btn=renderNotation(button('',()=>inspect(fen,m,btn),'turn-step'),m,group.childElementCount-1);
     group.append(btn)
   }
   box.append(group)
 }
 box.append(position);
 box.ontoggle=()=>{if(!box.open)inspect(q.fen,null)};
 panel.append(box)
}
// Review only positions already demonstrated. The session pointer stays on the quiz.
function compareAtBoard(q,index,holder,panel,history,targets){
 const original=panel.querySelector('.eg-theory'),diagram=panel.querySelector('.eg-squares');
 const main=make('div','learn-branch eg-demonstration');
 const other=make('div','learn-branch eg-comparison');
 const note=make('p','eg-preview-note');
 note.setAttribute('role','status');
 const branch=[];
 const last=history.at(-1),entries=[];
 const mainLabel=tr('主线|主線|Main line|Hlavní varianta|Päälinja|Основной вариант|Wariant główny|Hauptvariante|本譜');
 const missLabel=tr(q.win?'错失胜势|錯失勝勢|Win missed|Ztráta výhry|Voitto karkaa|Упущенная победа|Utrata wygranej|Gewinn verpasst|勝ちを逃す':'败着|敗著|Losing move|Prohrávající tah|Häviösiirto|Проигрывающий ход|Ruch przegrywający|Verlustzug|敗着');
 const base=button('↤',()=>select(null),'eg-demo-base');
 base.title=t('startPosition');base.setAttribute('aria-label',base.title);
 main.append(base);
 function cell(row,m,i,cls){
   const el=renderNotation(button('',()=>select(m),cls),m,i);
   entries.push({el,m});row.append(el)
 }
 history.forEach((m,i)=>cell(main,m,i,m===last?'eg-san':'eg-opponent'));
 panel.insertBefore(main,diagram||original);
 panel.insertBefore(note,original);
 note.hidden=true;
 entries.at(-1).el.setAttribute('aria-current','step');
 if(q.contrast?.[0]===index&&q.contrast[1].length){
   const pos=new Chess(last.before);
   other.append(button(mainLabel,()=>select(last),'branch-base'),make('strong','branch-label',missLabel));
   for(const u of q.contrast[1]){
     const m=move(pos,u);
     cell(other,m,branch.length,'branch-move');
     branch.push(m)
   }
   panel.append(other)
 }
 let selected=last,variation=false;
 function select(m,keepPath=false){
   if(!holder.isConnected)return;
   selected=m;
   if(!keepPath)variation=branch.includes(m);
   const isBranch=branch.includes(m),model=m===last;
   const b=new Chess(m?.after||q.fen);
   ground.set({fen:b.fen(),lastMove:m?[m.from,m.to]:[],turnColor:b.turn()==='w'?'white':'black',check:b.isCheck(),movable:{dests:new Map()}});
   const shapes=model?[...targets]:keySquareContext(q,b);
   if(m)shapes.push({orig:m.from,dest:m.to,brush:isBranch?(m===branch[0]?'red':'blue'):'green'});
   ground.setAutoShapes(shapes);
   for(const {el,m:step} of [{el:base,m:null},...entries]){
     if(step===m){
       el.setAttribute('aria-current','step');
       // WebKit does not always focus a button when it is clicked.
       el.focus({preventScroll:true})
     }
     else el.removeAttribute('aria-current')
   }
   original.hidden=!model;
   if(diagram)diagram.hidden=!model;
   note.hidden=model;
   if(!model){
     const result=b.isCheckmate()?StudyCoach.t('mate'):b.isDraw()?tr('和棋|和棋|Draw|Remíza|Tasapeli|Ничья|Remis|Remis|引き分け'):turnText(b.turn());
     note.textContent=(isBranch?branch[0].san+' · '+missLabel:mainLabel)+' · '+result;
     const detail=sideLineNote(q,b,m);
     if(detail)note.append(make('span','branch-detail',detail))
   }
 }
 function navigate(e){
   if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   const list=variation?history.slice(0,-1).concat(branch):history;
   const at=list.indexOf(selected);
   const target=e.key==='Home'?-1:e.key==='End'?list.length-1:Math.min(list.length-1,Math.max(-1,at+(e.key==='ArrowLeft'?-1:1)));
   select(list[target]||null,true)
 }
 main.onkeydown=other.onkeydown=navigate;
 requestAnimationFrame(()=>{if(main.isConnected&&selected===last)main.scrollTop=main.scrollHeight})
}
function train(){
 const d=data(),s=replay||d.session,q=transform(EndgameData.find(x=>x.id===s.id),s.k^1),steps=attemptSteps(q,s);
 const reading=s.kind==='read';
 const preview=!blind(s)&&!s.done&&s.kind==='learn'&&s.round===1&&s.preview;
 const b=new Chess(q.fen),history=[],at=preview==='intro'?0:preview?s.ply+1:cursor??s.ply,active=!preview&&!s.done&&cursor===null&&s.returnPly==null;
 for(let i=0;i<at;i++)history.push(move(b,steps[i][0]));
 const color=b.turn()==='w'?'white':'black',last=history.at(-1),expected=steps[at]?.[0];
 app.className='course-screen';
 const head=make('div','course-heading'),layout=make('div','course-grid'),left=make('section','course-board-side'),holder=make('div','course-board-holder'),panel=make('section','course-panel eg-panel');
 holder.id='course-board';head.append(make('h1','',blind(s)?positionTitle(q):caption(q)),go('返回|返回|Back|Zpět|Takaisin|Назад|Wróć|Zurück|戻る',()=>{level=levelFor(q);group=q.group;replay=null;playing=false;render()}));
 if((!s.done||reading)&&(!reading||!suspended(q)))head.insertBefore(readingSwitch(q,s,at),head.lastElementChild);
 const {rail,toggle}=lessonRail(q,s);
 if(narrowLesson?.matches&&compactOpen){layout.inert=true;for(const child of head.children)child.inert=true}
 app.classList.add('learn-workspace');
 head.prepend(toggle);left.append(holder);layout.append(left,panel);app.append(rail,head,layout);
 function error(){
 const mistake=s.branch?.index??at;
 if(s.kind==='test')return;
 if(s.kind==='review'&&!s.correction){
   s.corrections??=[];
   if(!s.corrections.some(c=>c.ply===at&&c.branch?.first===s.branch?.first)){
     s.corrections.push({ply:at,branch:s.branch?{...s.branch}:null})
   }
 }
 if(expected&&typeof Mistakes!=='undefined')Mistakes.put(1,b.fen(),[expected,...steps[at][1].filter(u=>u!==expected)],
   {label:caption(q),endgameId:q.id,endgamePly:mistake,endgameK:s.k,endgameFirst:s.branch?.first});
 if(!s.errors.includes(mistake))s.errors.push(mistake);
 d.records[q.id]={...rec(q),lastK:s.k,errors:[...new Set([...(rec(q).errors||[]),mistake])].sort((a,b)=>a-b)};saveSession()
 }
 function answer(m){
 if(!holder.isConnected||!active||hint===2||clocks.get(s)?.isPaused())return;
 const u=m.from+m.to+(m.promotion||'');
 const ok=steps[at][1].includes(u);
 const follow=q.alternatives?.[at]?.[u];
 // A won tablebase position is not necessarily a completed mating exercise.
 // Also keep an explicit promotion goal when the model ends by promoting.
 const mateGoal=q.finish==='mate';
 const promotionGoal=q.finish==='promote';
 const immediateMate=m.san.endsWith('#');
 const immediatePromotion=q.win&&m.promotion==='q'&&['one','pair'].includes(q.group);
 const completedGoal=immediateMate||immediatePromotion||promotionGoal&&!!m.promotion;
 const strict=preferences().alternative==='strict';
 const guided=u!==expected&&!s.branch&&!immediateMate&&!immediatePromotion&&(strict||mateGoal||q.finish==='technique'||promotionGoal&&!(m.promotion&&at===steps.length-1)||s.round===1&&!blind(s)&&follow);
 if(!ok||guided){
 if(!ok||strict){
   if(s.kind!=='test'){
     s.misses??=[];
     if(!s.misses.some(x=>x.fen===b.fen()&&x.played===u)){
       s.misses.push({fen:b.fen(),played:u,expected,round:s.round});
     }
   }
   error()
 }
 msg=m.san+' · '+tr(ok?(q.win?'也能赢。请沿示范路线继续。|也能贏。請沿示範路線繼續。|Also wins. Follow the model line here.|Také vyhrává. Pokračujte podle ukázky.|Tämäkin voittaa. Jatka mallin mukaan.|Так тоже можно выиграть. Продолжите по образцу.|Ten ruch też wygrywa. Zagraj zgodnie z przykładem.|Gewinnt auch. Folge hier der Beispielvariante.|この手でも勝てます。ここでは模範手順を試しましょう。':'也能守和。请沿示范路线继续。|也能守和。請沿示範路線繼續。|Also draws. Follow the model line here.|Také remizuje. Pokračujte podle ukázky.|Tämäkin pitää tasapelin. Jatka mallin mukaan.|Так тоже можно сделать ничью. Продолжите по образцу.|Ten ruch też remisuje. Zagraj zgodnie z przykładem.|Hält auch remis. Folge hier der Beispielvariante.|この手でも引き分けられます。ここでは模範手順を試しましょう。'):(q.win?'失去胜势，再试一次。|失去勝勢，再試一次。|No longer winning. Try again.|Výhra je pryč. Zkuste to znovu.|Voitto karkasi. Yritä uudelleen.|Выигрыш упущен. Попробуйте ещё раз.|To traci wygraną. Spróbuj ponownie.|Der Gewinn ist vergeben. Versuche es erneut.|勝ちを逃しました。もう一度考えましょう。':'无法守和，再试一次。|無法守和，再試一次。|This loses. Try again.|Tento tah prohrává. Zkuste to znovu.|Tämä siirto häviää. Yritä uudelleen.|Этот ход проигрывает. Попробуйте ещё раз.|Ten ruch przegrywa. Spróbuj ponownie.|Dieser Zug verliert. Versuche es erneut.|この手では負けます。もう一度考えましょう。'));
 if(!ok&&q.win){
   const after=new Chess(b.fen());move(after,u);
   if(after.isStalemate())msg=m.san+' · '+tr('逼和。对方的王没有被将军，但已无合法着法。|逼和。對方的王沒有被將軍，但已無合法著法。|Stalemate. The king is not in check and the opponent has no legal move.|Pat. Král není v šachu a soupeř nemá legální tah.|Patti. Kuningas ei ole shakissa eikä vastustajalla ole laillista siirtoa.|Пат. Шаха нет, а у соперника нет допустимых ходов.|Pat. Król nie jest szachowany, a przeciwnik nie ma legalnego ruchu.|Patt. Der König steht nicht im Schach und der Gegner hat keinen legalen Zug.|ステイルメイト。王手ではなく、相手に合法手がありません。');
   else if(after.isInsufficientMaterial())msg=m.san+' · '+tr('和棋。剩下的子力无法将杀。|和棋。剩下的子力無法將殺。|Draw. There is not enough material to mate.|Remíza. Materiál nestačí k matu.|Tasapeli. Materiaali ei riitä mattiin.|Ничья. Материала для мата недостаточно.|Remis. Za mało materiału do mata.|Remis. Das Material reicht nicht zum Matt.|引き分け。メイトに必要な駒が足りません。');
 }
 if(ok&&strict)msg+=' '+tr('已记入错步。|已記入錯步。|Marked for retry.|K opakování.|Merkitty uusintaan.|На повторение.|Do powtórki.|Zur Wiederholung markiert.|再練習に追加しました。');
 hint=0;render();return
 }
 if((s.kind==='errors'||s.correction)&&hint){
   hint=0;
   msg=tr('再独立走一次。|再獨立走一次。|Play it once more without a hint.|Zahrajte tah bez nápovědy.|Tee siirto vielä ilman vihjettä.|Повторите ход без подсказки.|Powtórz ruch bez podpowiedzi.|Spiele den Zug noch einmal ohne Hilfe.|ヒントなしでもう一度指しましょう。');
   render();return
 }
 playMoveSound();hint=0;msg='';
 if(s.correction){
   // Correct only the missed decisions. Keep the first pass for accuracy
   // and spacing, even when the learner uses a different correct answer.
   if(s.correction.round===s.rounds){
     const card=Mistakes.due(1).find(c=>c.endgameId===q.id&&c.endgamePly===(s.branch?.index??at)&&c.fen===b.fen()&&c.moves.includes(u));
     if(card)Mistakes.schedule(card,true)
   }
   if(nextCorrection(s)){update();return}
   delete s.correction;
   if(s.branch)s.branch.last=u;
   else if(u!==expected)s.branch={index:at,first:u,finish:true};
   finish(at+1);return
 }
 if(s.branch){
  s.branch.last=u
 }else if(u!==expected){
  s.branch={index:at,first:u,finish:!!completedGoal||s.kind==='errors'};
  if(follow?.[1].length&&!completedGoal&&s.kind!=='errors'){
   s.ply=at+2;update();return
  }
 }
 // A different winning or drawing continuation tests the original decision,
 // not the later positions on the model line. Keep the two boards distinct.
 if(s.branch&&!s.branch.finish&&['learn','review','test'].includes(s.kind)){
   const order=s.pending||plies(q),index=order.indexOf(s.branch.index);
   if(index>=0&&index+1<order.length){
     s.returnPly=order[index+1];
     s.ply=attemptSteps(q,s).length;
     update();return
   }
 }
 if(s.kind==='errors'){
 const completedIndex=s.branch?.index??at;
 const r=rec(q);
 if(typeof Mistakes!=='undefined'){
   const due=Mistakes.due(1).find(card=>card.fen===b.fen()&&card.moves.includes(u)&&
     (!card.endgameId||card.endgameId===q.id&&card.endgamePly===completedIndex));
   if(due)Mistakes.schedule(due,true)
 }
 if(typeof Mistakes==='undefined'||!Mistakes.due(1).some(c=>!c.streak&&c.endgameK!=null&&c.endgameId===q.id&&c.endgamePly===completedIndex)){
   r.errors=r.errors.filter(i=>i!==completedIndex)
 }
 if(r.errors.length){retryPosition(s,q);update();return}
 }else if(!s.branch&&s.pending){
 const next=s.pending[s.pending.indexOf(at)+1];if(next!=null){s.ply=next;update();return}
 }else if(!s.branch&&at+2<steps.length){
   s.ply=at+2;
   if(s.round===1&&!blind(s)&&(s.study==='all'||s.ply===steps.length-1||s.ply===q.contrast?.[0]))s.preview='key';
   update();return
 }
 if(s.kind==='learn'&&s.round<(s.rounds??3)){delete s.branch;s.round++;s.ply=steps.findIndex(x=>x[1]);update();return}
 if(s.kind==='review'&&s.corrections?.length&&s.rounds>1){
   s.covered=s.pending.filter(i=>attempted(s,i));
   s.correction={round:2,index:-1};
   nextCorrection(s);update();return
 }
 finish(s.pending&&!s.branch?Math.max(...s.pending)+1:s.branch?attemptSteps(q,s).length:at+1)
 }
 function finish(ply){
 s.done=true;s.ply=ply;
 if(['learn','review'].includes(s.kind)){
 const r=rec(q),now=Date.now();
 d.records[q.id]={...r,...schedule(q,r,s,now),learned:r.learned??r.reviewed??now,replay:{k:s.k,ply:s.ply,branch:s.branch||null,variations:s.variations||[],misses:s.misses||[]},lastK:s.k,reviewed:now,errors:s.covered?(r.errors||[]):[...new Set([...(r.errors||[]),...s.errors])]};
 }
 update()
 }
 ground=LocalChessground.Chessground(holder,{fen:b.fen(),orientation:q.side==='w'?'white':'black',turnColor:color,coordinates:saved.coordinates!=='hide',check:b.isCheck()?color:false,lastMove:last?[last.from,last.to]:[],premovable:{enabled:false},autoCastle:false,movable:{free:false,color:active?color:undefined,dests:active?legalDestinations(b):new Map(),events:{after:(from,to)=>{
 if(!active||!holder.isConnected)return;
 const options=b.moves({verbose:true,square:from}).filter(m=>m.to===to);
 if(options.length===1)return answer(options[0]);
 const dlg=$('promotion');dlg.replaceChildren(...options.map(m=>button(m.san,()=>{dlg.close();answer(m)})));dlg.oncancel=()=>setTimeout(()=>{if(holder.isConnected)render()},0);dlg.showModal()
 }}}});
 if(preview){
   const intro=preview==='intro';
   panel.append(make('h2','',intro?goal(q):tr('关键着法|關鍵著法|Key move|Klíčový tah|Avainsiirto|Ключевой ход|Kluczowy ruch|Schlüsselzug|重要な手')));
   const diagram=q.group==='one'?pawnDiagram(b):null;
   const targets=diagram?.targets.map(orig=>({orig,brush:'blue'}))||[];
   if(intro&&targets.length)ground.setAutoShapes(targets);
   if(intro&&q.group==='BN'){
     const bishop=b.board().flat().find(x=>x?.type==='b');
     if(bishop){
       const corners=['a1','a8','h1','h8'].filter(x=>b.squareColor(x)===b.squareColor(bishop.square));
       ground.setAutoShapes(corners.map(orig=>({orig,brush:'blue'})));
       panel.append(make('p','eg-time',tr('与象同色的两个角|與象同色的兩個角|Corners of the bishop’s colour|Rohy barvy střelce|Lähetin väriset kulmat|Углы цвета слона|Narożniki koloru gońca|Ecken in der Läuferfarbe|ビショップと同じ色の隅')+' · '+corners.join(' / ')))
     }
   }
   if(!intro){
     const key=history.at(-1);
     ground.setAutoShapes([...targets,{orig:key.from,dest:key.to,brush:'green'}]);
   }
   const lesson=theory(q,s.ply,s.k^1,b);
   if(diagram&&!lesson.includes(diagramNote(diagram)))panel.append(make('p','eg-squares',diagramNote(diagram)));
   panel.append(make('p','eg-theory',lesson));
   const advance=button(tr(intro?'下一步|下一步|Next|Další|Seuraava|Далее|Dalej|Weiter|次へ':'自己走|自己走|Your turn|Jste na tahu|Sinun vuorosi|Ваш ход|Twój ruch|Du bist am Zug|自分で指す'),()=>{
     if(intro)s.preview='key';else delete s.preview;
     cursor=null;update()
   },'button eg-advance');
   if(intro)compareTurns(q,s,holder,panel);
   else compareAtBoard(q,s.ply,holder,panel,history,targets);
   left.append(advance);
   return
 }

 if(active&&hint===2){
   const after=new Chess(b.fen()),m=move(after,expected);
   ground.set({fen:after.fen(),turnColor:after.turn()==='w'?'white':'black',lastMove:[m.from,m.to],
     check:after.isCheck(),draggable:{enabled:false},selectable:{enabled:false},movable:{color:undefined,dests:new Map()}});
   ground.setAutoShapes([{orig:m.from,dest:m.to,brush:'blue'}]);
   panel.append(make('h2','',goal(q)),renderNotation(make('strong','eg-san'),m,0),
     make('p','eg-theory',theory(q,at,s.k^1,b)));
   left.append(button(t('retryMove'),()=>{hint=0;msg='';render()},'button eg-advance eg-recall'));
   return
 }
 const decisions=s.pending||plies(q);
 const completed=s.returnPly!=null?decisions.indexOf(s.returnPly):s.pending&&active?Math.max(0,decisions.indexOf(s.ply)):decisions.filter(i=>i<at).length;
 if(!s.done&&s.kind!=='errors'){
   const progress=make('progress','eg-track');progress.max=s.correction?s.corrections.length:decisions.length;progress.value=s.correction?.index??completed;progress.setAttribute('aria-label',label(s));
   panel.append(progress)
 }
 if(active&&(hint)){
 const shape={orig:expected.slice(0,2),brush:'green'};
 ground.setAutoShapes([shape])
 }
 panel.append(make('h2','',s.correction?label(s)+' · '+s.correction.round+'/'+s.rounds:reading?tr(readingLabel)+' · '+at+' / '+steps.length:s.kind==='replay'?tr('回看|回看|Replay|Přehrát|Toisto|Просмотр|Odtwórz|Nachspielen|再生'):s.done?tr('本局完成|本局完成|Line complete|Varianta dokončena|Muunnelma valmis|Вариант пройден|Wariant ukończony|Variante abgeschlossen|手順完了'):s.kind==='learn'?s.round+'/'+(s.rounds??3)+' · '+tr('独立练习|獨立練習|Recall|Zpaměti|Ulkomuistista|По памяти|Z pamięci|Aus dem Gedächtnis|自力で練習'):label(s)));
 if(s.done&&!replay&&['review','learn'].includes(s.kind)){
   const pending=catalog().filter(x=>eligible(x,'review'));
   const total=pending.reduce((n,x)=>n+readyMoves(x,rec(x),Date.now()).length,0);
   const count=decisions.filter(i=>attempted(s,i)).length;
   const bad=s.errors.filter(i=>decisions.includes(i)&&attempted(s,i)).length;
   const stats=make('div','eg-stats');
   for(const [name,value] of [
    ['无提示且无误|無提示且無誤|Unassisted|Bez pomoci|Ilman apua|Без подсказок|Bez pomocy|Ohne Hilfe|自力正解',Math.max(0,count-bad)+' / '+count+(count&&s.kind==='review'?' · '+Math.round(1000*(count-bad)/count)/10+'%':'')],
    ['待复习路线|待複習路線|Lines due|Varianty k opakování|Kerrattavat linjat|Варианты к повторению|Warianty do powtórki|Fällige Varianten|復習する手順',pending.length],
    ['待复习着法|待複習著法|Moves due|Tahy k opakování|Kerrattavat siirrot|Ходы к повторению|Ruchy do powtórki|Fällige Züge|復習する手',total]
   ]){const item=make('div','',tr(name));item.append(make('strong','',String(value)));stats.append(item)}
   panel.append(stats)
 }
 if(s.done)panel.append(make('p','eg-theory',theory(q,at,s.k^1,b)));
 if(s.done&&!reading&&q.group==='one')ground.setAutoShapes(keySquareContext(q,b));
 if(reading){
   const marks=keySquareContext(q,b);
   if(expected)marks.push({orig:expected.slice(0,2),dest:expected.slice(2,4),brush:'green'});
   if(q.group==='BN'){
     const bishop=b.board().flat().find(x=>x?.type==='b');
     if(bishop)for(const orig of ['a1','a8','h1','h8'])if(b.squareColor(orig)===b.squareColor(bishop.square))marks.push({orig,brush:'blue'});
   }
   if(q.contrast?.[0]===at){
     const bad=q.contrast[1][0];marks.push({orig:bad.slice(0,2),dest:bad.slice(2,4),brush:'red'})
   }
   ground.setAutoShapes(marks);
   const actions=make('div','eg-bar eg-reading');
   const lines=catalog().filter(line=>line.group===q.group&&levelFor(line)===levelFor(q)),index=lines.findIndex(line=>line.id===q.id);
   if(index>0)actions.append(go('上一局|上一局|Previous position|Předchozí pozice|Edellinen asema|Предыдущая позиция|Poprzednia pozycja|Vorige Stellung|前の局面',()=>readLine(lines[index-1])));
   if(index+1<lines.length)left.append(button(tr('下一局|下一局|Next position|Další pozice|Seuraava asema|Следующая позиция|Następna pozycja|Nächste Stellung|次の局面'),()=>readLine(lines[index+1]),'button eg-read-next'));
   const kind=due(q)?'review':'learn';
   if(s.origin?.session.id===q.id&&head.querySelector('.eg-book-switch'))actions.append(button(head.querySelector('.eg-book-switch').title,()=>head.querySelector('.eg-book-switch').click()));
   else if(eligible(q,kind))actions.append(button(label({kind}),()=>start([lines[index]],kind)));
   panel.append(actions)
 }
 if(s.returnPly!=null&&cursor===null){
   panel.append(make('p','eg-feedback',tr('变化正确。回到主线，练习下一个局面。|變化正確。回到主線，練習下一個局面。|Correct variation. Continue from the next position in the main line.|Správná varianta. Pokračujte další pozicí v hlavní variantě.|Oikea muunnelma. Jatka päälinjan seuraavasta asemasta.|Верный вариант. Продолжите со следующей позиции основного варианта.|Poprawny wariant. Przejdź do następnej pozycji w głównym wariancie.|Richtige Variante. Weiter mit der nächsten Stellung der Hauptvariante.|正解です。本譜の次の局面に進みましょう。')));
   left.append(button(tr('返回主线|返回主線|Back to main line|Zpět na hlavní variantu|Palaa päälinjalle|К основной линии|Wróć do wariantu głównego|Zur Hauptvariante|本譜に戻る'),()=>{
     if(!holder.isConnected||s.returnPly==null)return;
     s.variations??=[];
     if(!s.variations.some(v=>v.index===s.branch.index&&v.first===s.branch.first&&v.last===s.branch.last))s.variations.push(s.branch);
     s.ply=s.returnPly;
     delete s.branch;delete s.returnPly;
     if(s.round===1&&!blind(s)&&(s.study==='all'||s.ply===q.steps.length-1||s.ply===q.contrast?.[0]))s.preview='key';
     update()
   },'button eg-advance eg-rejoin'))
 }
 if(s.branch&&active&&!s.correction)panel.append(make('p','eg-feedback',tr(q.win?
 '这步也能赢。对方已经应招，继续保持胜势。|這步也能贏。對方已經應招，繼續保持勝勢。|This also wins. Find a winning move after the reply.|Tento tah také vyhrává. Udržte výhru po odpovědi.|Tämäkin voittaa. Säilytä voitto vastauksen jälkeen.|Так тоже можно выиграть. Сохраните выигрыш после ответа.|Ten ruch też wygrywa. Utrzymaj wygraną po odpowiedzi.|Auch das gewinnt. Finde nach der Antwort einen Gewinnzug.|この手でも勝てます。相手の応手後も勝ちを保ちましょう。':
 '这步也能守和。对方已经应招，再找一步守和。|這步也能守和。對方已經應招，再找一步守和。|This also draws. Hold the draw after the reply.|Tento tah také remizuje. Udržte remízu po odpovědi.|Tämäkin pitää tasapelin. Pidä se myös vastauksen jälkeen.|Этот ход тоже ведёт к ничьей. Удержите её после ответа.|Ten ruch też remisuje. Utrzymaj remis po odpowiedzi.|Auch das hält remis. Halte die Stellung nach der Antwort.|この手でも引き分けです。相手の応手後も引き分けを保ちましょう。')));
 if(active){
 panel.append(make('p','task-side'+(color==='black'?' black-side':''),tr(color==='white'?'白方走|白方走|White to move|Bílý na tahu|Valkean siirto|Ход белых|Ruch białych|Weiß am Zug|白番':'黑方走|黑方走|Black to move|Černý na tahu|Mustan siirto|Ход чёрных|Ruch czarnych|Schwarz am Zug|黒番')+(blind(s)?'':' · '+goal(q))+(s.kind==='errors'?'':' · '+Math.min(decisions.length,completed+1)+' / '+decisions.length)));

 if(msg)panel.append(make('p','eg-feedback',msg));
 const help=button(hint?PuzzleStudy.unknown():t('hint'),()=>{
   if(!holder.isConnected||hint>=2)return;
   if(!hint)error();
   hint++;render()
 },'button button-empty eg-hint');
 mountClock(s,left,holder,panel,help)
 }
 function seek(i){viewedLines.delete(s);cursor=!s.done&&i===s.ply?null:i;render()}
 const nav=make('div','eg-bar');
 if(at)nav.append(go('上一步|上一步|Previous|Předchozí tah|Edellinen siirto|Предыдущий ход|Poprzedni ruch|Voriger Zug|前の手',()=>seek(at-1)));
 if(at<s.ply||s.done&&at<steps.length)nav.append(go('下一步|下一步|Next move|Další tah|Seuraava siirto|Следующий ход|Następny ruch|Nächster Zug|次の手',()=>seek(at+1)));
 if(!s.done&&!active&&cursor!==null)nav.append(button(tr('继续练习|繼續練習|Return to exercise|Zpět ke cvičení|Palaa tehtävään|К упражнению|Wróć do ćwiczenia|Zurück zur Aufgabe|練習に戻る'),()=>seek(null)));
 nav.append(go('分析局面|分析局面|Analyze|Analyzovat|Analysoi|Анализ|Analizuj|Analysieren|分析',()=>{analysis={fen:b.fen(),orientation:q.side,standalone:true,returnMode:'endgames',lines:[],ply:0,selected:0};mode='analysis';render()}));panel.append(nav);
 if(replay?.kind==='test'&&replay.returnResult&&d.session?.done&&d.session.id===s.id){
   const back=button(t('result'),resume,'button button-empty eg-return-result');
   if(s.done)left.append(back);else panel.append(back)
 }
 if(s.done&&replay?.kind==='test'){
   panel.append(go('再练一次|再練一次|Repeat|Zopakovat|Toista|Повторить|Powtórz|Wiederholen|もう一度',()=>practiseEarly(q,replay.returnResult)))
 }
 if(s.done&&!replay){
 const controls=make('div','study-result-tools eg-finish-actions');
 left.append(controls);
 const repeat=go('再练一次|再練一次|Repeat|Zopakovat|Toista|Повторить|Powtórz|Wiederholen|もう一度',()=>practiseEarly(q,true));
 if(rec(q).due>Date.now())panel.append(make('p','eg-time',nextTime(rec(q).due)));
 const ids=new Map(catalog().map(x=>[x.id,x]));const rest=s.queue.map(id=>ids.get(id)).filter(x=>eligible(x,s.afterRetry||s.kind));
 const twin=partners.get(q.id);
 if(twin&&s.kind==='learn'&&eligible(twin,'learn')){
 const swap=button(tr('同一局面，换方先走|同一局面，換方先走|Same board, opposite turn|Stejná pozice, druhý na tahu|Sama asema, toinen aloittaa|Та же позиция, другой ход|Ta sama pozycja, druga strona na ruchu|Gleiche Stellung, anderes Zugrecht|同じ配置で手番を交代'),()=>{
  start([twin,...rest.filter(x=>x.id!==twin.id)],'learn')
 },'button button-empty eg-twin');
 if(rest[0]===twin)controls.append(swap);else panel.append(swap)
 }
 if(rest.length&&(rest[0]!==twin||s.kind!=='learn'))controls.append(button(tr('下一局|下一局|Next position|Další pozice|Seuraava asema|Следующая позиция|Następna pozycja|Nächste Stellung|次の局面'),()=>start(rest,s.afterRetry||s.kind,false,s.fromHub),'button eg-next-line'));
 if(!rest.length&&s.fromHub&&(s.afterRetry||s.kind)==='review'){
   const n=practicalCards().length;
   if(n)controls.append(button(label({kind:'review'})+' · '+n,beginPractical,'button eg-next-line eg-practical'));
   else controls.append(button(Studio.home(),showHub,'button eg-next-line eg-home'))
 }
 if(missed(q)&&s.kind!=='test')controls.prepend(go('错步重练|錯步重練|Retry mistakes|Procvičit chyby|Harjoittele virheitä|Работа над ошибками|Popraw błędy|Fehler üben|ミスを復習',()=>{viewedLines.delete(s);delete s.branch;s.afterRetry=s.kind;s.updated=Date.now();s.kind='errors';delete s.pending;s.done=false;retryPosition(s,q);s.errors=[];saveSession();resume()}));
 if(missed(q))panel.append(repeat);else controls.prepend(repeat)
 }
 // Keep side variations out of the learned line and its spaced-repetition state.
 let variationIndex=0;
 function compareButton(fen,lines,which,ply,m,first){
   const el=renderNotation(button('',inspect,'button button-empty eg-variation-step'),m,first);
   const index=variationIndex++;
   const id=JSON.stringify([fen,lines[which].moves,which,ply,index]);
   function restoreLine(){
     viewedLines.delete(s);
     render();
     const anchor=app.querySelectorAll('.eg-panel .eg-variation-step')[index];
     if(!anchor)return;
     requestAnimationFrame(()=>{
       if(!anchor.isConnected)return;
       const parent=anchor.closest('.eg-panel');
       anchor.focus({preventScroll:true});
       const box=anchor.getBoundingClientRect(),bounds=parent.getBoundingClientRect();
       if(box.top<bounds.top||box.bottom>bounds.bottom)
         parent.scrollTop+=box.top-bounds.top-parent.clientHeight*.45
     })
   }
   function inspect(){
     if(!holder.isConnected)return;
     viewedLines.set(s,id);
     for(const e of panel.querySelectorAll('.eg-variation-step'))e.removeAttribute('aria-current');
     for(const e of panel.querySelectorAll('.eg-inspect-controls'))e.remove();
     for(const e of panel.querySelectorAll('.eg-theory,.eg-line,.eg-read-nav'))e.hidden=true;
     nav.hidden=true;
     el.setAttribute('aria-current','step');
     const board=new Chess(m.after);
     ground.set({fen:m.after,turnColor:board.turn()==='w'?'white':'black',lastMove:[m.from,m.to],check:board.isCheck()});
     ground.setAutoShapes([...keySquareContext(q,board),{orig:m.from,dest:m.to,brush:lines[which].label==='playedLine'&&ply===1?'red':'blue'}]);
     const controls=make('div','eg-inspect-controls');
     const status=board.isCheckmate()?StudyCoach.t('mate'):board.isDraw()?tr('和棋|和棋|Draw|Remíza|Tasapeli|Ничья|Remis|Remis|引き分け'):turnText(board.turn());
     controls.append(make('p','',status));
     const detail=sideLineNote(q,board,m);
     if(detail&&detail!==status)controls.append(make('p','branch-detail',detail));
     const row=make('div','eg-bar');
     row.append(button(tr('返回主线|返回主線|Back to main line|Zpět na hlavní variantu|Palaa päälinjalle|К основной линии|Wróć do wariantu głównego|Zur Hauptvariante|本譜に戻る'),restoreLine,'button button-empty eg-back-line'),
       button(t('analyze'),()=>{
         analysis={fen,orientation:q.side,standalone:true,returnMode:'endgames',lines,ply,selected:which,engineOn:false};
         mode='analysis';render()
       },'button button-empty eg-branch-analysis'));
     const steps=el.parentElement.querySelectorAll('.eg-variation-step');
     // A comparison of two single moves is not a two-ply line.
     const length=lines[which].moves.length;
     controls.seek=key=>{
       if(length<=1)return;
       const next=key==='Home'?0:key==='End'?length-1:ply-1+(key==='ArrowLeft'?-1:1);
       if(next!==ply-1)steps[next]?.click()
     };
     if(length>1){
       const prior=button('‹',()=>controls.seek('ArrowLeft'),'button button-empty eg-branch-prev');
       const after=button('›',()=>controls.seek('ArrowRight'),'button button-empty eg-branch-next');
       prior.disabled=ply===1;after.disabled=ply===length;
       prior.setAttribute('aria-label',basicLabel('previous'));
       after.setAttribute('aria-label',basicLabel('forward'));
       row.append(prior,make('span','',ply+' / '+length),after)
     }
     controls.append(row);
     el.parentElement.after(controls);
     requestAnimationFrame(()=>{
       if(!controls.isConnected)return;
       const target=el.getBoundingClientRect(),bounds=panel.getBoundingClientRect();
       if(target.top<bounds.top||controls.getBoundingClientRect().bottom>bounds.bottom)
         panel.scrollTop+=target.top-bounds.top-8
     })
   }
   if(viewedLines.get(s)===id)requestAnimationFrame(()=>{
     if(holder.isConnected&&viewedLines.get(s)===id)inspect()
   });
   return el
 }
 if(s.done&&q.group==='queen'){
   const trap=queenTrap(b);
   if(trap){
     const u=trap.from+trap.to;
     const row=make('div','eg-bar eg-stalemate');
     row.append(compareButton(b.fen(),[{label:'playedLine',moves:[u]}],0,1,trap,0));
     panel.querySelector('.eg-theory').after(row)
   }
 }
 if(s.done&&q.group==='rookPawn'){
   const exit=rookExit(b);
   if(exit){
     const rows=make('section','eg-compare eg-resolution');
     const lines=exit.lines.map(moves=>({moves,label:'sourceLine'}));
     lines.forEach(({moves},i)=>{
       const board=new Chess(b.fen()),row=make('div','eg-bar');
       moves.forEach((u,j)=>row.append(compareButton(b.fen(),lines,i,j+1,move(board,u),j)));
       rows.append(row)
     });
     panel.querySelector('.eg-theory').after(rows)
   }
 }
 if(s.done&&s.variations?.length){
   const log=make('section','eg-compare eg-alternatives');
   log.append(make('strong','',tr('我的变化|我的變化|My variations|Moje varianty|Omat muunnelmat|Мои варианты|Moje warianty|Meine Varianten|自分の変化')));
   for(const branch of s.variations){
     const root=new Chess(q.fen),row=make('div','eg-bar');
     for(const [u] of q.steps.slice(0,branch.index))move(root,u);
     const fen=root.fen(),moves=attemptSteps(q,{branch}).slice(branch.index).map(x=>x[0]);
     const lines=[{label:'sourceLine',moves}];
     moves.forEach((u,j)=>row.append(compareButton(fen,lines,0,j+1,move(root,u),j)));
     log.append(row)
   }
   panel.append(log)
 }
 if(s.done&&s.misses?.length){
   const log=make('section','eg-compare eg-misses');
   log.append(make('strong','',tr('我的错步|我的錯步|My mistakes|Moje chyby|Omat virheet|Мои ошибки|Moje błędy|Meine Fehler|自分のミス')));
   for(const {fen,played,expected:correct} of s.misses){
     const root=new Chess(fen),row=make('div','eg-bar');
     const lines=[{label:'playedLine',moves:[played]},{label:'sourceLine',moves:[correct]}];
     for(const [index,line] of lines.entries()){
       if(index)row.append(' → ');
       row.append(compareButton(fen,lines,index,1,move(new Chess(fen),line.moves[0]),0))
     }
     log.append(row)
   }
   panel.append(log)
 }
 if(q.contrast&&(s.done)){
  const [index,wrong]=q.contrast,root=new Chess(q.fen);
  for(const [m] of q.steps.slice(0,index))move(root,m);
  const good=q.steps.slice(index,index+4).map(x=>x[0]);
  const box=make('section','eg-compare');
  box.append(make('strong','',tr('关键分岔|關鍵分岔|Critical choice|Klíčová volba|Ratkaiseva valinta|Ключевой выбор|Kluczowy wybór|Kritische Entscheidung|分岐点')));
  const labels=q.win?
    ['保住胜势|保住勝勢|Winning|Výhra|Voitto|Выигрыш|Wygrana|Gewinn|勝ち','错失胜势|錯失勝勢|Win missed|Ztráta výhry|Voitto karkaa|Упущенная победа|Utrata wygranej|Gewinn verpasst|勝ちを逃す']:
    ['守和|守和|Draw|Remíza|Tasapeli|Ничья|Remis|Remis|引き分け','败着|敗著|Losing|Prohra|Tappio|Проигрыш|Przegrana|Verlust|負け'];
  const branches=[good,wrong];
  const lines=branches.map((moves,n)=>({label:n?'playedLine':'sourceLine',moves,caption:tr(labels[n])}));
  branches.forEach((moves,i)=>{
   const demo=new Chess(root.fen()),row=make('div','eg-bar');
   row.append(make('span','',tr(labels[i])));
   moves.forEach((m,j)=>{
    const step=move(demo,m);
    row.append(compareButton(root.fen(),lines,i,j+1,step,j))
   });
   box.append(row)
  });
  panel.append(box)
 }
 const notation=make('div','eg-bar eg-line'),p=new Chess(q.fen);
 const home=button('↤',()=>seek(0),'button button-empty');
 home.setAttribute('aria-label',t('startPosition'));
 notation.append(home);
 for(let i=0;i<(s.done?steps.length:s.ply);i++){
 const m=move(p,steps[i][0]);
 notation.append(renderNotation(button('',()=>seek(i+1),'button button-empty'),m,i))
 }
 const selected=notation.children[at];
 if(selected){selected.classList.add('eg-current');selected.setAttribute('aria-current','step')}
 if(s.done){
   nav.classList.add('eg-read-nav');
   panel.insertBefore(nav,panel.querySelector('.eg-theory'));
   panel.insertBefore(notation,panel.querySelector('.eg-theory'));
   if(at<steps.length)nav.querySelectorAll('button')[at?1:0].classList.add('eg-advance');
   if(selected)requestAnimationFrame(()=>{
     if(selected.isConnected)notation.scrollTop=Math.max(0,selected.offsetTop-notation.clientHeight/2+selected.offsetHeight/2)
   })
 }else if(!active)panel.append(notation)
}
function inTraining(){return playing}
function view(){if(playing&&(replay||data().session))train();else menu()}
return {open,view,transform,move,hub,inTraining,pawnDiagram,pawnExplanation,stopClock}
})();
