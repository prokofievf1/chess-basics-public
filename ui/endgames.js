const Endgames=(()=>{
const lessons={
Q:'单后杀王|單后殺王|Queen mate|Mat dámou|Matti daamilla|Мат ферзём|Mat hetmanem|Matt mit der Dame|クイーンでのメイト|用后缩小敌王的活动区，再靠王将杀。留给敌王一个合法格，避免逼和。|用后縮小敵王的活動區，再靠王將殺。給敵王留一格，避免逼和。|Fence the king in with the queen. Leave a flight square while your king approaches.|Dámou omezte soupeřova krále. Nechte mu únikové pole, než přijde váš král.|Rajaa kuninkaan tila daamilla. Jätä pakoruutu, kunnes oma kuningas ehtii avuksi.|Ограничьте короля ферзём. Пока свой король подходит, оставьте сопернику поле для хода.|Ogranicz króla hetmanem. Zostaw mu pole ucieczki, zanim podejdzie twój król.|Enge den König mit der Dame ein. Lass ihm ein Feld, bis dein König herangekommen ist.|クイーンで相手のキングを追い詰めます。自分のキングを近づける間は逃げ道を一つ残しましょう。',
R:'单车杀王|單車殺王|Rook mate|Mat věží|Matti tornilla|Мат ладьёй|Mat wieżą|Matt mit dem Turm|ルークでのメイト|用车封锁一行或一列。两王相对时，横向将军把敌王再逼退一行。|用車封鎖一行或一列。兩王相對時，橫向將軍把敵王再逼退一行。|Cut off a rank or file. When the kings face each other, check from the side to push the king back.|Věží uzavřete řadu. Když králové stojí proti sobě, zažeňte soupeře šachem ze strany.|Sulje rivi tornilla. Kun kuninkaat ovat vastakkain, pakota vastustaja perääntymään sivushakilla.|Отрежьте горизонталь ладьёй. Когда короли встанут друг напротив друга, дайте шах сбоку.|Odetnij rząd wieżą. Gdy króle staną naprzeciw siebie, daj szacha z boku.|Sperre eine Reihe mit dem Turm. Stehen sich die Könige gegenüber, gib von der Seite Schach.|ルークで横一列を押さえます。キング同士が向かい合ったら横からチェックしましょう。',
RR:'双车杀王|雙車殺王|Two rooks|Dvě věže|Kaksi tornia|Две ладьи|Dwie wieże|Zwei Türme|ルーク2枚|一车封路，另一车将军。敌王靠近时先把受攻的车调到远端。|一車封路，另一車將軍。敵王靠近時先把受攻的車調到遠端。|One rook bars the way while the other checks. Shift a threatened rook to the far side.|Jedna věž brání úniku, druhá šachuje. Napadenou věž přesuňte na opačný kraj.|Toinen torni sulkee pakotien, toinen shakkaa. Vie uhattu torni vastakkaiselle laidalle.|Одна ладья отрезает путь, другая шахует. Уведите атакованную ладью на дальний край.|Jedna wieża odcina drogę, druga szachuje. Przenieś zagrożoną wieżę na drugi brzeg.|Ein Turm sperrt den Weg, der andere gibt Schach. Ziehe einen bedrohten Turm an den anderen Rand.|一方のルークで退路を断ち、もう一方でチェックします。狙われたルークは反対側の端へ逃がします。',
BB:'双象杀王|雙象殺王|Two bishops|Dva střelci|Kaksi lähettiä|Два слона|Dwa gońce|Zwei Läufer|ビショップ2枚|双象控制相邻斜线，王补上缺口，逐步把敌王赶向角落。|雙象控制相鄰斜線，王補上缺口，逐步把敵王趕向角落。|Cover adjacent diagonals and bring the king up to close the gap.|Ovládněte sousední diagonály a králem uzavřete mezeru.|Hallitse viereisiä viistoja ja sulje aukko kuninkaalla.|Перекройте соседние диагонали и закройте проход королём.|Kontroluj sąsiednie przekątne i zamknij przejście królem.|Kontrolliere benachbarte Diagonalen und schließe die Lücke mit dem König.|隣り合う斜線をビショップで押さえ、隙間をキングでふさぎます。',
one:'王兵对王|王兵對王|King and pawn|Král a pěšec|Kuningas ja sotilas|Король и пешка|Król i pion|König und Bauer|キングとポーン|先看兵的升变格，再看谁能占住兵前的关键格。两王相隔一格时，轮到谁走往往决定胜和。|先看兵的升變格，再看誰能佔住兵前的關鍵格。兩王相隔一格時，輪到誰走往往決定勝和。|Locate the promotion square and the key squares ahead of the pawn. With one square between the kings, check who must move.|Najděte pole proměny a klíčová pole před pěšcem. Dělí-li krále jedno pole, kdo je na tahu?|Etsi korotusruutu ja avainruudut sotilaan edestä. Jos kuninkaiden välissä on yksi ruutu, kumman vuoro on?|Найдите поле превращения и ключевые поля перед пешкой. Если между королями одно поле, чей ход?|Znajdź pole przemiany i pola kluczowe przed pionem. Gdy króle dzieli jedno pole, kto jest na ruchu?|Finde das Umwandlungsfeld und die Schlüsselfelder vor dem Bauern. Wer ist am Zug, wenn nur ein Feld zwischen den Königen liegt?|昇格マスとポーンの前の重要なマスを確認します。キングの間が一マスなら、どちらの手番でしょうか。',
pair:'多兵对王|多兵對王|Connected and separated pawns|Spojení a vzdálení pěšci|Vierekkäiset ja erilliset sotilaat|Связанные и разобщённые пешки|Piony połączone i rozdzielone|Verbundene und getrennte Bauern|連結したポーンと離れたポーン|计算敌王吃掉一个兵之后，还能否赶上另一个兵。|計算敵王吃掉一個兵之後，還能否趕上另一個兵。|After the king captures one pawn, count whether it can catch the other.|Stihne král po sebrání jednoho pěšce dostihnout druhého?|Ehtiikö kuningas ensimmäisen sotilaan lyötyään tavoittaa toisen?|Успеет ли король догнать вторую пешку, если съест первую?|Czy po zbiciu jednego piona król dogoni drugiego?|Holt der König nach dem Schlagen des ersten Bauern den zweiten noch ein?|キングが一つ目のポーンを取った後、もう一つに追いつけるか数えましょう。',
pawns:'兵残局|兵殘局|Pawn endings|Pěšcové koncovky|Sotilasloppupelit|Пешечные окончания|Końcówki pionowe|Bauernendspiele|ポーンエンディング|分别数双方升变所需的步数，注意升变是否带将。保留兵步可以迫使敌王先让路。|分別數雙方升變所需的步數，注意升變是否帶將。保留兵步可以迫使敵王先讓路。|Count both promotion races, including checks. A spare pawn move can force the opposing king to give way.|Spočítejte tahy do proměny na obou stranách. Přijde proměna se šachem? Tah pěšcem v záloze může donutit krále ustoupit.|Laske molempien siirrot korotukseen. Tuleeko samalla shakki? Varasiirto sotilaalla voi pakottaa kuninkaan väistymään.|Посчитайте ходы до превращения с обеих сторон. Будет ли оно с шахом? Запасной ход пешкой может вынудить короля отступить.|Policz ruchy do przemiany obu stron. Czy przemiana da szacha? Zapasowy ruch pionem może zmusić króla do odwrotu.|Zähle die Züge beider Seiten bis zur Umwandlung. Erfolgt sie mit Schach? Ein Reservebauernzug kann den König zum Weichen zwingen.|双方の昇格までの手数と、昇格がチェックになるかを確認します。ポーンの待ち手で相手のキングを動かせることがあります。',
block:'轻子与兵|輕子與兵|Minor pieces and pawns|Lehké figury a pěšci|Kevyet upseerit ja sotilaat|Лёгкие фигуры и пешки|Lekkie figury i piony|Leichtfiguren und Bauern|軽駒とポーン|找出能封锁通路兵的格子，再看敌王能否赶走封锁子。|找出能封鎖通路兵的格子，再看敵王能否趕走封鎖子。|Find a blockade square and check whether the king can drive the blockader away.|Najděte pole pro blokádu volného pěšce. Může král blokující figuru vyhnat?|Etsi vapaasotilaan saartoruutu. Voiko kuningas häätää saartavan nappulan?|Найдите поле блокады проходной. Может ли король прогнать блокирующую фигуру?|Znajdź pole blokady wolnego piona. Czy król może przegonić blokującą figurę?|Finde ein Blockadefeld vor dem Freibauern. Kann der König die blockierende Figur vertreiben?|パスポーンを止めるマスを探します。相手のキングはそこにいる駒を追い払えるでしょうか。',
race:'车与兵|車與兵|Rooks and pawns|Věže a pěšci|Tornit ja sotilaat|Ладьи и пешки|Wieże i piony|Türme und Bauern|ルークとポーン|先数兵到升变还差几步，再找能迫使王离开兵的将军。|先數兵到升變還差幾步，再找能迫使王離開兵的將軍。|Count moves to promotion. Look for checks that separate the king from its pawn.|Spočítejte tahy do proměny. Hledejte šachy, které oddělí krále od pěšce.|Laske siirrot korotukseen. Etsi shakkeja, jotka erottavat kuninkaan sotilaasta.|Посчитайте ходы до превращения. Ищите шахи, отгоняющие короля от пешки.|Policz ruchy do przemiany. Szukaj szachów oddzielających króla od piona.|Zähle die Züge bis zur Umwandlung. Suche Schachs, die den König vom Bauern trennen.|昇格までの手数を数え、キングをポーンから引き離すチェックを探します。',
queen:'后与兵|后與兵|Queens and pawns|Dámy a pěšci|Daamit ja sotilaat|Ферзи и пешки|Hetmany i piony|Damen und Bauern|クイーンとポーン|检查连续将军能否争取时间。兵到第七行时，特别留意角落的逼和。|檢查連續將軍能否爭取時間。兵到第七行時，特別留意角落的逼和。|Can checks buy time? With a pawn one step from promotion, watch for stalemate in the corner.|Získáte šachy čas? Pěšci krok od proměny mohou v rohu přinést pat.|Voitko voittaa aikaa shakeilla? Kun sotilas on korottumassa, varo pattia kulmassa.|Можно ли выиграть время шахами? Когда пешка в шаге от превращения, следите за патом в углу.|Czy szachy zyskają czas? Gdy pion jest o krok od przemiany, uważaj na pata w rogu.|Gewinnst du durch Schachs Zeit? Steht der Bauer kurz vor der Umwandlung, achte auf Patt in der Ecke.|チェックで時間を稼げますか。昇格まであと一歩なら、隅でのステイルメイトに注意しましょう。',
rookPawn:'车兵对车|車兵對車|Rook and pawn vs rook|Věž a pěšec proti věži|Torni ja sotilas vastaan torni|Ладья и пешка против ладьи|Wieża i pion przeciwko wieży|Turm und Bauer gegen Turm|ルークとポーン対ルーク|看守方的王能否挡在兵前。若王被切断，检查侧面将军的距离和进攻方能否用车挡将。|看守方的王能否擋在兵前。若王被切斷，檢查側面將軍的距離和進攻方能否用車擋將。|Can the defending king get in front? If cut off, measure the distance for side checks and look for a rook shield.|Dostane se bránící král před pěšce? Pokud ne, ověřte vzdálenost pro boční šachy a možnost krýt krále věží.|Pääseekö puolustava kuningas sotilaan eteen? Ellei, arvioi sivushakkien etäisyys ja tornin käyttö suojana.|Успевает ли король встать перед пешкой? Если нет, оцените дистанцию для боковых шахов и возможность укрыться за ладьёй.|Czy broniący król zdąży przed piona? Jeśli nie, oceń odległość do szachów z boku i możliwość zasłony wieżą.|Kommt der verteidigende König vor den Bauern? Falls nicht, prüfe den Abstand für Seitenschachs und ob der Turm den König abschirmen kann.|守る側のキングはポーンの前に出られますか。無理なら横からチェックする距離と、ルークで遮れるかを確認します。',
bishops:'象兵对象|象兵對象|Bishop and pawn vs bishop|Střelec a pěšec proti střelci|Lähetti ja sotilas vastaan lähetti|Слон и пешка против слона|Goniec i pion przeciwko gońcowi|Läufer und Bauer gegen Läufer|ビショップとポーン対ビショップ|看双象是否同色，再找守方象控制升变格的斜线。|看雙象是否同色，再找守方象控制升變格的斜線。|Compare bishop colors and trace the defensive diagonal to promotion.|Po jakých barvách chodí střelci? Najděte obrannou diagonálu k poli proměny.|Tarkista lähettien ruutuvärit. Etsi korotusruutuun johtava puolustusviisto.|Сравните цвет полей слонов. Найдите защитную диагональ, ведущую к полю превращения.|Sprawdź kolory pól gońców. Znajdź przekątną, z której można bronić pola przemiany.|Vergleiche die Feldfarben der Läufer. Suche die Verteidigungsdiagonale zum Umwandlungsfeld.|両ビショップのマスの色を比べ、昇格マスを守る斜線を探しましょう。',
minor:'象与马|象與馬|Bishop vs knight|Střelec proti jezdci|Lähetti vastaan ratsu|Слон против коня|Goniec przeciwko skoczkowi|Läufer gegen Springer|ビショップ対ナイト|计算马需要几步才能封锁兵，同时检查象能否控制马的中转格。|計算馬需要幾步才能封鎖兵，同時檢查象能否控制馬的中轉格。|Count knight jumps to the blockade and see which landing squares the bishop covers.|Kolik skoků potřebuje jezdec k blokádě? Která pole na cestě kryje střelec?|Montako hyppyä ratsu tarvitsee saartoon? Mitä väliruutuja lähetti hallitsee?|Сколько ходов нужно коню для блокады? Какие промежуточные поля контролирует слон?|Ile skoków potrzeba do blokady? Które pola po drodze kontroluje goniec?|Wie viele Sprünge braucht der Springer zur Blockade? Welche Zwischenfelder kontrolliert der Läufer?|ナイトがポーンを止めるまでの手数を数え、途中のマスをビショップが押さえているか調べます。',
BN:'象马杀王|象馬殺王|Bishop and knight mate|Mat střelcem a jezdcem|Matti lähetillä ja ratsulla|Мат слоном и конём|Mat gońcem i skoczkiem|Matt mit Läufer und Springer|ビショップとナイトでのメイト|目标是与象同色的角。王负责封路，马控制象无法控制的逃格。|目標是與象同色的角。王負責封路，馬控制象無法控制的逃格。|Aim for a corner of the bishop’s color. Use the king to cut off escape and the knight to cover the other color.|Miřte do rohu barvy střelce. Králem uzavřete cestu a jezdcem pokryjte pole druhé barvy.|Aja kuningas lähetin väriseen kulmaan. Sulje pakotie kuninkaalla ja hallitse toista väriä ratsulla.|Гоните короля в угол цвета слона. Своим королём перекройте путь, конём контролируйте поля другого цвета.|Goń króla do rogu w kolorze gońca. Odetnij drogę królem, a skoczkiem kontroluj pola drugiego koloru.|Treibe den König in eine Ecke der Läuferfarbe. Sperre mit dem König den Weg und decke mit dem Springer die andere Feldfarbe.|ビショップと同じ色の隅を目指します。キングで退路を断ち、反対色のマスをナイトで押さえます。',
rb:'车象对车|車象對車|Rook and bishop vs rook|Věž a střelec proti věži|Torni ja lähetti vastaan torni|Ладья и слон против ладьи|Wieża i goniec przeciwko wieży|Turm und Läufer gegen Turm|ルークとビショップ対ルーク|留意底线将杀与串击。守方要找连续将军或安全兑车的机会。|留意底線將殺與串擊。守方要找連續將軍或安全兌車的機會。|Watch for back-rank mates and skewers. Look for defensive checks or a safe rook trade.|Pozor na mat na poslední řadě a napíchnutí. V obraně hledejte šachy nebo bezpečnou výměnu věží.|Varo takarivin mattia ja varrasta. Etsi puolustavia shakkeja tai turvallista torninvaihtoa.|Следите за матом по последней горизонтали и сквозным ударом. В защите ищите шахи или безопасный размен ладей.|Uważaj na mata na ostatniej linii i szpilę. W obronie szukaj szachów lub bezpiecznej wymiany wież.|Achte auf Grundreihenmatt und Spieße. Suche in der Verteidigung nach Schachs oder einem sicheren Turmtausch.|最下段のメイトと串刺しに注意します。守る側はチェックや安全なルーク交換を探します。',
heavy:'重子残局|重子殘局|Heavy pieces|Těžké figury|Raskaat upseerit|Тяжёлые фигуры|Ciężkie figury|Schwerfiguren|重駒の終盤|将军之前先找对方最强的反将，注意王和重子是否在同一条线上。|將軍之前先找對方最強的反將，注意王和重子是否在同一條線上。|Before checking, find the strongest countercheck. Watch for the king lining up with a heavy piece.|Před šachem prověřte protišachy. Nestojí král a těžká figura v jedné linii?|Tarkista vastashakit ennen shakkaamista. Ovatko kuningas ja raskas upseeri samalla linjalla?|Перед шахом проверьте ответные шахи. Не стоят ли король и тяжёлая фигура на одной линии?|Przed szachem sprawdź kontrszachy. Czy król i ciężka figura stoją na jednej linii?|Prüfe vor jedem Schach mögliche Gegenschachs. Stehen König und Schwerfigur auf einer Linie?|チェックする前に相手の逆チェックを確認します。キングと重駒が一直線に並んでいませんか。',
mix:'综合残局|綜合殘局|Mixed endings|Různé koncovky|Erilaiset loppupelit|Разные окончания|Różne końcówki|Gemischte Endspiele|総合練習|先判断兑子后的胜和，再决定是否简化。|先判斷兌子後的勝和，再決定是否簡化。|Evaluate the resulting ending before choosing an exchange.|Než vyměníte figury, zhodnoťte vzniklou koncovku.|Arvioi syntyvä loppupeli ennen vaihtoa.|До размена оцените получающееся окончание.|Przed wymianą oceń powstałą końcówkę.|Bewerte vor dem Abtausch das entstehende Endspiel.|駒を交換する前に、交換後の局面で勝てるか、引き分けになるかを読みましょう。'
};
const tr=(s,i=0)=>s.split('|')[i+language], title=g=>tr(lessons[g]);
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
const goal=q=>tr(q.win?'走棋取胜|走棋取勝|Play to win|Vyhrajte|Pelaa voitosta|Добейтесь победы|Wygraj|Gewinne die Partie|勝ちを目指す':'守住和棋|守住和棋|Hold the draw|Udržte remízu|Pidä tasapeli|Удержите ничью|Utrzymaj remis|Halte remis|引き分けを守る');
const go=(s,fn)=>button(tr(s),fn,'button button-empty');
let group=null,playing=false,hint=0,msg='',cursor=null;
function saveSession(){data().session.updated=Date.now();remember()}
function update(){saveSession();render()}
function open(){mode='endgames';group=null;playing=false;render()}
function resume(){playing=true;hint=0;msg='';cursor=null;if(!data().session.updated)saveSession();else remember();render()}
const slot=s=>s.id+'-'+s.kind;
const eligible=(q,kind)=>q&&(kind==='review'?due(q):kind==='errors'?missed(q):kind==='learn'?!rec(q).due:true);
const label=s=>tr(({learn:'学习|學習|Learn|Učit se|Opiskele|Изучить|Nauka|Lernen|学習',test:'测验|測驗|Test|Test|Testi|Проверка|Test|Test|テスト',review:'复习|複習|Review|Opakování|Kertaus|Повторение|Powtórka|Wiederholen|復習',errors:'错步|錯步|Mistakes|Chyby|Virheet|Ошибки|Błędy|Fehler|ミス'})[s.kind]);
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
 heading.append(make('h1','',group?title(group):hubLabels[language][2]),go('返回|返回|Back|Zpět|Takaisin|Назад|Wróć|Zurück|戻る',group?open:showHub));app.append(heading);
 const bar=make('div','eg-bar');
 const s=d.session,old=all.find(q=>q.id===s?.id);
 for(const paused of Object.values(d.paused||{})){
 const q=all.find(x=>x.id===paused.id);
 if(q&&group===q.group&&(paused.kind!=='errors'||missed(q)))bar.append(button(tr('继续|繼續|Resume|Pokračovat|Jatka|Продолжить|Kontynuuj|Fortsetzen|再開')+' · '+(items.indexOf(q)+1)+' · '+label(paused),()=>start([q],paused.kind,true)));
 }
 if(old&&!s.done&&(!group||old.group===group))bar.append(button(tr('继续|繼續|Resume|Pokračovat|Jatka|Продолжить|Kontynuuj|Fortsetzen|再開')+' · '+title(old.group)+' · '+(all.filter(x=>x.group===old.group).indexOf(old)+1)+' · '+label(s),resume));
 const mirror=make('select','eg-select');
 ['左右镜像|左右鏡像|Mirror files|Zrcadlit sloupce|Peilaa sivuttain|Отразить по горизонтали|Odbij w poziomie|Links und rechts tauschen|左右反転','交换黑白|交換黑白|Swap colors|Vyměnit barvy|Vaihda värit|Поменять цвета|Zamień kolory|Farben tauschen|先後入れ替え','双重镜像|雙重鏡像|Both reflections|Obě změny|Molemmat muutokset|Оба преобразования|Obie zmiany|Beides kombinieren|左右反転と先後入れ替え'].forEach((v,i)=>mirror.add(new Option(tr(v),i+1)));
 mirror.value=d.mirror;mirror.onchange=()=>{d.mirror=+mirror.value;remember()};
 for(const [kind,text,list] of [['review','今日复习|今日複習|Due|K opakování|Kerrattavaa|Пора повторить|Do powtórki|Jetzt wiederholen|今日の復習',items.filter(due).sort((a,b)=>rec(a).due-rec(b).due)],['errors','错步重练|錯步重練|Retry mistakes|Procvičit chyby|Harjoittele virheitä|Работа над ошибками|Popraw błędy|Fehler üben|ミスを復習',items.filter(missed)]]){
 const b=go(text,()=>start(list,kind));b.append(' · '+list.length);b.disabled=!list.length;bar.append(b)}
 bar.append(mirror);app.append(bar);
 const list=make('div','eg-list');
 if(group){
 const fresh=items.filter(q=>!rec(q).due);
 list.append(make('p','',tr(lessons[group],9)));
 if(fresh.length)list.append(button(tr('学习新局面|學習新局面|Learn new positions|Učit se nové pozice|Opiskele uusia asemia|Изучить новые позиции|Poznaj nowe pozycje|Neue Stellungen lernen|新しい局面を学ぶ'),()=>start(fresh,'learn')));
 items.forEach((q,i)=>{
 const row=make('div','eg-row');
 row.append(make('strong','',(i+1)+' · '+goal(q)),make('span','',missed(q)?tr('待重练|待重練|Retry|Zkusit znovu|Yritä uudelleen|Повторить|Spróbuj ponownie|Erneut versuchen|再挑戦'):due(q)?tr('待复习|待複習|Due|K opakování|Kerrattavaa|Пора повторить|Do powtórki|Jetzt wiederholen|今日の復習'):rec(q).due?'✓':''),go('学习|學習|Learn|Učit se|Opiskele|Изучить|Nauka|Lernen|学習',()=>start([q],'learn')),go('测验|測驗|Test|Test|Testi|Проверка|Test|Test|テスト',()=>start([q],'test')));list.append(row)})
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
 holder.id='course-board';head.append(make('h1','',title(q.group)+' · '+(1+EndgameData.filter(x=>x.group===q.group).findIndex(x=>x.id===q.id))),go('返回|返回|Back|Zpět|Takaisin|Назад|Wróć|Zurück|戻る',()=>{group=q.group;playing=false;render()}));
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
 msg=m.san+' · '+tr(ok?(q.win?'也能赢。请沿示范路线继续。|也能贏。請沿示範路線繼續。|Also wins. Follow the model line here.|Také vyhrává. Pokračujte podle ukázky.|Tämäkin voittaa. Jatka mallin mukaan.|Так тоже можно выиграть. Продолжите по образцу.|Ten ruch też wygrywa. Zagraj zgodnie z przykładem.|Gewinnt auch. Folge hier der Beispielvariante.|この手でも勝てます。ここでは模範手順を試しましょう。':'也能守和。请沿示范路线继续。|也能守和。請沿示範路線繼續。|Also draws. Follow the model line here.|Také remizuje. Pokračujte podle ukázky.|Tämäkin pitää tasapelin. Jatka mallin mukaan.|Так тоже можно сделать ничью. Продолжите по образцу.|Ten ruch też remisuje. Zagraj zgodnie z przykładem.|Hält auch remis. Folge hier der Beispielvariante.|この手でも引き分けられます。ここでは模範手順を試しましょう。'):(q.win?'失去胜势，再试一次。|失去勝勢，再試一次。|No longer winning. Try again.|Výhra je pryč. Zkuste to znovu.|Voitto karkasi. Yritä uudelleen.|Выигрыш упущен. Попробуйте ещё раз.|To traci wygraną. Spróbuj ponownie.|Der Gewinn ist vergeben. Versuche es erneut.|勝ちを逃しました。もう一度考えましょう。':'无法守和，再试一次。|無法守和，再試一次。|This loses. Try again.|Tento tah prohrává. Zkuste to znovu.|Tämä siirto häviää. Yritä uudelleen.|Этот ход проигрывает. Попробуйте ещё раз.|Ten ruch przegrywa. Spróbuj ponownie.|Dieser Zug verliert. Versuche es erneut.|この手では負けます。もう一度考えましょう。'));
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
 panel.append(make('h2','',s.done?tr('本局完成|本局完成|Line complete|Varianta dokončena|Muunnelma valmis|Вариант пройден|Wariant ukończony|Variante abgeschlossen|手順完了'):s.kind==='learn'?s.round+'/3 · '+tr(guide?'跟随示范|跟隨示範|Guided|S nápovědou|Ohjattu harjoitus|С подсказками|Z podpowiedziami|Mit Anleitung|ガイド付き':'独立练习|獨立練習|Recall|Zpaměti|Ulkomuistista|По памяти|Z pamięci|Aus dem Gedächtnis|自力で練習'):goal(q)));
 if(active){
 panel.append(make('p','task-side'+(color==='black'?' black-side':''),tr(color==='white'?'白方走|白方走|White to move|Bílý na tahu|Valkean siirto|Ход белых|Ruch białych|Weiß am Zug|白番':'黑方走|黑方走|Black to move|Černý na tahu|Mustan siirto|Ход чёрных|Ruch czarnych|Schwarz am Zug|黒番')+' · '+goal(q)));
 if(guide)panel.append(make('p','',tr(lessons[q.group],9)));
 if(msg)panel.append(make('p','eg-feedback',msg));
 if(guide||hint===2)panel.append(make('strong','eg-san',move(new Chess(b.fen()),expected).san));
 else panel.append(go(hint?'显示走法|顯示走法|Reveal move|Ukázat tah|Näytä siirto|Показать ход|Pokaż ruch|Zug zeigen|手を表示':'提示|提示|Hint|Nápověda|Vihje|Подсказка|Podpowiedź|Hinweis|ヒント',()=>{hint++;error();render()}));
 }
 function seek(i){cursor=!s.done&&i===s.ply?null:i;render()}
 const nav=make('div','eg-bar');
 if(at)nav.append(go('上一步|上一步|Previous|Předchozí tah|Edellinen siirto|Предыдущий ход|Poprzedni ruch|Voriger Zug|前の手',()=>seek(at-1)));
 if(at<s.ply||s.done&&at<steps.length)nav.append(go('下一步|下一步|Next move|Další tah|Seuraava siirto|Следующий ход|Następny ruch|Nächster Zug|次の手',()=>seek(at+1)));
 if(!s.done&&!active)nav.append(button(tr('继续练习|繼續練習|Return to exercise|Zpět ke cvičení|Palaa tehtävään|К упражнению|Wróć do ćwiczenia|Zurück zur Aufgabe|練習に戻る'),()=>seek(null)));
 nav.append(go('分析局面|分析局面|Analyze|Analyzovat|Analysoi|Анализ|Analizuj|Analysieren|分析',()=>{analysis={fen:b.fen(),orientation:q.side,standalone:true,returnMode:'endgames',lines:[],ply:0,selected:0};mode='analysis';render()}));panel.append(nav);
 if(s.done){
 const ids=new Map(EndgameData.map(x=>[x.id,x]));const rest=s.queue.map(id=>ids.get(id)).filter(x=>eligible(x,s.afterRetry||s.kind));
 if(rest.length)panel.append(button(tr('下一局|下一局|Next position|Další pozice|Seuraava asema|Следующая позиция|Następna pozycja|Nächste Stellung|次の局面'),()=>start(rest,s.afterRetry||s.kind)));
 if(missed(q))panel.append(go('错步重练|錯步重練|Retry mistakes|Procvičit chyby|Harjoittele virheitä|Работа над ошибками|Popraw błędy|Fehler üben|ミスを復習',()=>{s.afterRetry=s.kind;s.updated=Date.now();s.kind='errors';s.done=false;s.ply=rec(q).errors[0];s.errors=[];resume()}));
 panel.append(go('再练一次|再練一次|Repeat|Zopakovat|Toista|Повторить|Powtórz|Wiederholen|もう一度',()=>start([q],'test')))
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
