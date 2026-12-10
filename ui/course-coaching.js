'use strict';

// Original explanations distilled from the local Giannatos, Shankland, Regis,
// Weteschnik and Kuljasevic PGN annotations. Positions and move trees stay separate.
const coaching = {
  saveWarning:['这次的进度没能保存到设备上。','這次的進度沒能儲存到裝置上。','This session’s progress could not be saved.','Průběh této relace se nepodařilo uložit.','Tämän istunnon edistymistä ei voitu tallentaa.','Не удалось сохранить прогресс этой сессии.','Nie udało się zapisać postępów tej sesji.','Der Fortschritt dieser Sitzung konnte nicht gespeichert werden.','今回の進捗を保存できませんでした。'],
  home:['首页','首頁','Home','Domů','Etusivu','Главная','Strona główna','Startseite','ホーム'],
  analysisBoard:['分析棋盘','分析棋盤','Analysis board','Analytická šachovnice','Analyysilauta','Доска анализа','Szachownica analizy','Analysebrett','分析盤'],
  settings:['设置','設定','Settings','Nastavení','Asetukset','Настройки','Ustawienia','Einstellungen','設定'],
  boardDepth:['棋盘视图','棋盤視圖','Board view','Zobrazení šachovnice','Laudan näkymä','Вид доски','Widok szachownicy','Brettansicht','盤面表示'],
  flipBoard:['翻转棋盘','翻轉棋盤','Flip board','Otočit šachovnici','Käännä lauta','Перевернуть доску','Odwróć szachownicę','Brett drehen','盤面を反転'],
  history:['解题记录','解題紀錄','Solve history','Historie řešení','Ratkaisuhistoria','История решений','Historia rozwiązań','Lösungsverlauf','解答履歴'],
  guide:['计算入门','計算入門','Calculation basics','Základy propočtu','Laskennan perusteet','Основы расчёта','Podstawy liczenia','Grundlagen der Variantenberechnung','読みの基礎'],
  autoAdvance:['答对后自动下一题','答對後自動進入下一題','Auto-advance after solving','Automaticky na další úlohu','Siirry automaattisesti seuraavaan tehtävään','Автопереход после решения','Automatyczne przejście po rozwiązaniu','Nach Lösung automatisch weiter','正解後に自動で次の問題へ'],
  allQuestions:['全部','全部','All attempts','Všechny pokusy','Kaikki yritykset','Все попытки','Wszystkie próby','Alle Versuche','すべての試行'],
  solvedQuestions:['已解答','已解答','Solved','Vyřešené','Ratkaistut','Решённые','Rozwiązane','Gelöst','正解済み'],
  wrongQuestions:['错题','錯題','Mistakes','Chyby','Virheet','Ошибки','Błędy','Fehler','間違えた問題'],
  reviewQuestion:['回看本题','回看本題','Review this puzzle','Prohlédnout úlohu','Kertaa tehtävä','Разобрать задачу','Przejrzyj zadanie','Aufgabe wiederholen','この問題を振り返る'],
  returnReview:['返回','返回','Back','Zpět','Takaisin','Назад','Wstecz','Zurück','戻る'],
  notFinished:['未完成','未完成','In progress','Nedokončeno','Kesken','Не завершено','W toku','In Arbeit','未完了'],
  needsReview:['待复盘','待複盤','To review','K zopakování','Kerrattava','К разбору','Do przejrzenia','Zur Wiederholung','要復習'],
  emptyWrong:['还没有错题。','還沒有錯題。','No mistakes recorded yet.','Zatím žádné chyby.','Ei kirjattuja virheitä.','Ошибок пока нет.','Nie zapisano jeszcze błędów.','Noch keine Fehler erfasst.','まだ間違えた問題はありません。'],
  emptyHistory:['完成或尝试一道题后，解题记录会显示在这里。','完成或嘗試過的題目會顯示在這裡。','Your attempted puzzles will appear here.','Zde se zobrazí úlohy, které jste zkusili.','Yrittämäsi tehtävät näkyvät täällä.','Здесь появятся задачи, которые вы пытались решить.','Tutaj pojawią się zadania, które próbujesz rozwiązać.','Hier erscheinen die Aufgaben, die du versucht hast.','取り組んだ問題がここに表示されます。'],
  emptySolved:['还没有已解答的题目。','還沒有已解答的題目。','No solved puzzles yet.','Zatím žádné vyřešené úlohy.','Ei vielä ratkaistuja tehtäviä.','Решённых задач пока нет.','Brak rozwiązanych zadań.','Noch keine gelösten Aufgaben.','まだ正解した問題はありません。'],
  mistake:['失误','失誤','Mistake','Chyba','Virhe','Ошибка','Błąd','Fehler','間違い'],
  how:['怎么算','怎麼算','How to calculate','Jak propočítat','Miten laskea','Как считать','Jak liczyć','So berechnest du die Variante','読み方'],
  why:['复盘要点','複盤要點','What to check in review','Co při rozboru ověřit','Mitä tarkistaa','Что проверить при разборе','Co sprawdzić w analizie','Darauf kommt es bei der Analyse an','振り返りのポイント'],
  scan:['先看对手威胁，再找候选着。','先看對手威脅，再找候選著法。','Identify the opponent’s threat, then list candidate moves.'],
  forcing:['先看将军、吃子和直接威胁。选出两种合理的走法再开始计算。','先看將軍、吃子和直接威脅。選出兩種合理的走法再開始計算。','Check all checks, captures and direct threats. Pick two promising moves before calculating.'],
  replies:['每走一步都换位思考，先算对手最强的应对。最后数得失，并检查双方王的安全。','每走一步都換位思考，先算對手最強的應對。最後數得失，並檢查雙方王的安全。','After each move, switch sides in your head and look for the strongest reply. At the end, count the material gained or lost and check both kings.'],
  candidates:['先比较 Nxb5 和 Nd5+。前者立刻赢一个兵；后者逼王先应将，白马下一步可以吃后。请先找黑方能否一着救下王和后。','先比較 Nxb5 和 Nd5+。前者立刻贏一個兵；後者逼王先應將，白馬下一步可以吃后。請先找黑方能否一著救下王和后。','Compare Nxb5 with Nd5+. One wins a pawn. The other forces Black to answer check and lets the knight take the queen next. Look for a reply that saves both king and queen.'],
  countercheck:['黑方可以先吃 e4 的兵，也可以先用车将军。比较两条变化，注意白车什么时候能在 e7 反将。','黑方可以先吃 e4 的兵，也可以先用車將軍。比較兩條變化，注意白車什麼時候能在 e7 反將。','Black can take the e4-pawn or give a rook check first. Compare the lines and notice when White can give check from e7.'],
  candidateTitle:['先算将军，再决定吃什么','先算將軍，再決定吃什麼','Compare a check and a capture'],
  counterTitle:['交换走法顺序会怎样？','交換走法順序會怎樣？','What changes if you reverse the move order?'],
  countWins:['先找 b5 的象、d3 的车和 e8 的黑象。白方用象先吃，黑象回吃后白车再吃。白方得车和象，丢一象，净赚 5 分。','先找 b5 的象、d3 的車和 e8 的黑象。白方用象先吃，黑象回吃後白車再吃。白方得車和象，丟一象，淨賺 5 分。','Trace the white bishop on b5, the white rook on d3 and the black bishop on e8. White captures with the bishop first and recaptures with the rook. A rook and bishop for a bishop nets 5 points.','Nejprve bere bílý střelec, po dobrání černým střelcem bere bílá věž. Zisk věže a střelce za střelce znamená 5 bodů navíc.','Valkea lyö ensin lähetillä ja ottaa mustan lähetin tornilla. Torni ja lähetti yhtä lähettiä vastaan tuottavat 5 pistettä.','Белые сначала берут слоном, а затем забирают чёрного слона ладьёй. Ладья и слон за одного слона дают 5 очков.','Białe najpierw biją gońcem, a po odbiciu czarnym gońcem odbijają wieżą. Wieża i goniec za gońca to zysk 5 punktów.','Weiß schlägt zuerst mit dem Läufer und nimmt danach den schwarzen Läufer mit dem Turm. Turm und Läufer gegen einen Läufer ergeben 5 Punkte Gewinn.','白はビショップから取り、黒の取り返しにルークで応じます。ルークとビショップを取り、失ったのはビショップだけなので、差し引き5点の得です。'],
  countLoses:['d7 的马有两枚白子进攻，只有一枚黑子防守。可是白车被后挡在后面，只能后先吃。用后换马和象，净亏 3 分。','d7 的馬有兩枚白子進攻，只有一枚黑子防守。可是白車被后擋在後面，只能后先吃。用后換馬和象，淨虧 3 分。','Two white pieces attack the d7-knight and only one black piece defends it. But the queen blocks the rook, so the queen has to capture first. Trading a queen for a knight and bishop loses 3 points.','Na jezdce d7 útočí dvě bílé figury a kryje ho jedna černá. Dáma však stojí věži v cestě a musí brát první. Dáma za jezdce a střelce znamená ztrátu 3 bodů.','Kaksi valkean nappulaa uhkaa d7:n ratsua, jota suojaa yksi mustan nappula. Daami on tornin edessä ja joutuu lyömään ensin. Daami ratsua ja lähettiä vastaan häviää 3 pistettä.','Коня d7 атакуют две белые фигуры, защищает одна чёрная. Ферзь закрывает линию ладье и вынужден брать первым. Ферзь за коня и слона означает потерю 3 очков.','Skoczka na d7 atakują dwie białe figury, a broni go jedna czarna. Hetman zasłania wieżę i musi bić pierwszy. Hetman za skoczka i gońca to strata 3 punktów.','Zwei weiße Figuren greifen den Springer auf d7 an, nur eine schwarze verteidigt ihn. Die Dame steht aber vor dem Turm und muss zuerst schlagen. Dame gegen Springer und Läufer kostet 3 Punkte.','d7のナイトを白の2枚が攻撃し、黒の守りは1枚です。ただしクイーンがルークの前にいるので、先に取れるのはクイーンだけです。クイーンとナイト・ビショップの交換は3点の損です。'],
};

// Each pair gives a search procedure before solving and a separate review question.
const tacticalCoaching = {
  squareLoose:['从目标格反扫横线、直线和斜线，再查马、兵、王。被钉住的子可能看着目标却不能回吃。','找出原来谁能保护这枚棋子，再检查看似有保护的那一步是否合法。','Trace ranks, files and diagonals back from the target. Then check knights, pawns and the king. A pinned piece may be unable to recapture.','Name the apparent defender and check whether its recapture is actually legal.'],
  freeCapture:['先找无保护子，再问对方能否用另一处将军或吃子反击。','算到对方的下一手。看吃子之后有没有丢掉价值更高的子。','Find the undefended piece, then look for an opposing check or capture elsewhere.','Calculate one reply farther. Did taking the piece expose a more valuable one?'],
  counting:['只数合法参与的子。从低价值子开始比较交换顺序，每次吃完重新检查攻击线。','不要只比人数。写下每手吃掉的子，注意吃子后打开的线路与中间将军。','Count only legal attackers and defenders. Consider starting with the least valuable attacker and recalculate after each capture.','List each captured piece and check for opened lines or an intermediate check. Head counts alone do not decide exchanges.'],
  developMixed:['先排除会丢子的出法，再比较哪个落点控制中心、增加活动格或准备王车易位。','对比边线与中央落点。数棋子能到的格，并检查它能否被立即赶走或吃掉。','Rule out development that drops a piece. Compare central control, mobility and whether the move helps you castle.','Compare a central square with an edge square. Count useful destinations and test immediate captures or attacks.'],
  fork:['先找两枚可能同时被攻击的子。若其中一枚是王，优先检查带将军的捉双。','算对方最强应对。对方能否吃掉捉双的棋子，或用一手同时保护两个目标？','Find two targets that one piece could attack. If one is the king, look for a checking fork first.','Can the opponent capture the forking piece or defend both targets with one move?'],
  pin:['找在同一条线上的两枚子。先看后面是否是王，再判断前面的子能否合法走开。','区别绝对牵制和相对牵制。后面若不是王，对方可能宁愿让出后面的子。','Look for two pieces on a line. If the king is behind the first one, moving that piece may be illegal.','If the rear piece is not the king, test what happens if the opponent moves the front piece anyway.'],
  skewer:['沿车、象、后的线路找较贵的前子和较便宜的后子。看看能否逼前子让路。','确认前子走开后你真的能吃到后子。对手也可能挡线、吃攻击子或反将。','Trace rook, bishop and queen lines. Look for a valuable front piece that can be forced away, exposing the piece behind it.','Before claiming the rear piece, test blocks, captures of the attacker and counterchecks.'],
  xray:['沿同一条线向后看，找被前方棋子挡住的攻击或保护。','第一轮交换后重画这条线。问哪枚棋子的视线打开，谁能接着吃。','Look beyond the first piece on a line for a hidden attack or defense.','Rebuild the line after the first exchange. Which piece can now attack or recapture?'],
  discovery:['找一枚挡住己方车、象或后路线的棋子。比较它走开后自己还能制造什么威胁。','分别指出移开的棋子和露出攻击线的棋子。检查对方是否有一着兼顾两边。','Find a friendly piece blocking your rook, bishop or queen. Ask what second threat the blocker could create by moving.','Identify the moving piece and the newly opened attack. Look for a reply that deals with both threats.'],
  discoveredCheck:['先找到挡住将军线的己方棋子。它移开后，对方必须先应将。','利用应将的节奏检查能否赢子。若只是单将，对方也可能挡线或吃将军子。','Spot the piece blocking a check from behind it. When it moves aside, the opponent has to answer the check.','Use that forced reply to test a material gain. Against a single check, verify blocks and captures as well as king moves.'],
  doubleCheck:['找一步既露出将军线、移开的棋子又亲自将军的走法。','双将只能动王。逐格检查王的合法落点，以及王能否吃掉其中一个将军子。','Find a move that uncovers a check and gives check with the moving piece at the same time.','Only king moves can answer a double check. Include king captures among the possible escapes.'],
  removeGuard:['先确定真正的目标，再找让目标不能被吃的防守子。比较吃掉、赶走和隔断它。','用具体走法验证防守责任消失后目标真的会丢，尤其要算对手回吃。','Identify the intended target and its defender. Compare capturing, chasing away or cutting off that defender.','Check that the prize can actually be taken afterwards. Include the opponent’s recapture.'],
  overload:['找一子同时保护两个目标、或一边守子一边守将杀格的情况。先攻击其中一个。','让对方实际作答，再验证它为何不能兼顾另一项防守任务。','Look for one piece guarding two targets, or guarding both a piece and a mating square. Attack one responsibility first.','Play out the defender’s best reply. Point to the other job it can no longer do.'],
  defendPiece:['比较移走、加保护、交换和反击。先排除下一手就丢子的走法。','保护子会不会被牵制或引开？若选择反击，对方是否可以直接吃子？','Compare retreating, adding a defender, exchanging and counterattacking. Rule out moves that lose the piece immediately.','Can the new defender be pinned or lured away? If you counterattack, can the opponent simply take your piece?'],
  defendKing:['先找对方当前或下一步最强的将军。依次检查移王、吃掉攻击子和挡线。','选出能处理主要威胁的走法，再检查对方换一个方向继续将军的可能。','Find the strongest check now or on the next move. Consider king moves, taking the attacker and blocking a line.','After defending the main threat, check whether another check renews the attack.'],
  decoy:['想清楚希望对手哪枚子走到哪个格，再找能迫使它去那里的交换或将军。','确认对手可以拒绝诱饵时会怎样。如果对方有更强应对，要重算。','Decide which opposing piece you want on which square. Look for a capture or check that forces it there.','What if the opponent declines the bait? Recalculate against the strongest available defense.'],
  interference:['找负责互相保护或守住关键格的直线棋子，计算能否在中间插入一枚子。','让对手试着吃掉挡线子，再看另一条威胁能否立即兑现。','Find a line that carries a key defense. Test whether you can place a piece between the defender and its target.','Check whether the blocking piece can be captured, and whether that capture allows the other threat.'],
  trap:['攻击之前先列出目标子所有能安全到达的格。找能同时攻击它并堵逃路的着法。','逐一检查逃路或交换，不要把目标子能走的格全当成安全格。','Before attacking, list the target’s safe squares. Look for an attack that also cuts off its escape.','Test each possible escape and trade. A legal destination is not necessarily safe.'],
  zwischen:['准备回吃时先停一下，找将军、直接将杀威胁或吃更贵棋子的插入着。','算过中间着后，原来的回吃还能进行吗？如果不能，比较最终材料。','Pause before an obvious recapture. Look for a check, mating threat or capture of a more valuable piece first.','Can you still make the original recapture afterwards? If not, compare the final material.'],
  promotionTactics:['先数兵离底线几步，再看推进是否带将军。比较升后和升成其他棋子。','升后是否逼和或被吃？升马能否将军或捉双？按实际后续走法判断。','Count the moves to promotion and look for advances with check. Compare a queen with the other promotion choices.','Would a queen cause stalemate or be captured? Would a knight give check or create a fork? Calculate the actual reply.'],
  drawTactics:['劣势时检查连续将军、重复局面和逼和。先辨认哪一种和棋在当前局面可行。','逐手检查对手能否改走、挡将或留出一个合法走法。','When worse, look for perpetual check, repetition or stalemate. Identify which drawing mechanism can work here.','Test whether the opponent can deviate, block a check or leave a legal move before you claim the draw.'],
  check1:['找目前能直接攻击敌王的着法。先看车、象、后的开放路线，再看马和兵能否将军。','确认走法合法，指出究竟是哪枚棋子在将军，以及对方能怎样应将。','Find a legal move that attacks the king immediately. Check open lines first, then knight and pawn checks.','Identify the checking piece and name the replies that get the king out of check.'],
  check2:['先找一个安全的准备着，让己方棋子下一手能将军。留意对手能否抢先吃子或封住路线。','检查第二手真的给出将军，并比较换一种应对后原计划是否还成立。','Find a safe preparatory move that sets up a check on the next turn. Consider whether the opponent can capture or block the plan.','Verify the second move gives check, then ask what changes against a different defense.'],
  mateOne:['先列出所有将军。对每一步检查王能否逃、能否吃将军子、能否挡住。','指出被封住的逃格和提供保护的棋子。只要有一个合法应将，就还不是将杀。','List every check. For each one, test escape squares, captures of the checking piece and blocks.','Name the blocked escape squares and the pieces covering them. One legal reply is enough to rule out mate.'],
  mateTwo:['先找第一步能否封住逃格或逼出唯一防守。要为对手每种合法应对准备第二步。','按“我走、对手走、我将杀”检查。不要只分析配合你的回着。','Look for a first move that cuts off an escape or forces a defense. Prepare a mating move against every legal reply.','Read the line as your move, their move, your mate. Test defenses that do not cooperate.'],
  mateNets:['先辨认王的位置和逃路，再数参与封锁的己方棋子；有时对方的兵也会堵住王。','说明哪枚子负责将军、哪枚负责封路。结果若只能逼和，要找一手保留对方走法。','Map the king’s escape squares and the pieces covering them. The defender’s own pawns may also box the king in.','Name the checking piece and the escape-square guards. Check that the final position is mate rather than stalemate.'],
  endWinPiece:['少子时每一着都可能更改升变竞赛。先算将军和吃子，再数通路兵需要几手。','数到交换完成后的残局，确认得到的子力或升变机会足以兑现优势。','In reduced material, a move can change a promotion race. Check captures and checks, then count the moves for each passed pawn.','Evaluate the position after the exchange. Is the extra material or faster promotion enough to win?'],
  mixed:['先判断对方在威胁什么。列出两个候选着，再从对方最强应对向下算。','找出自己漏算的第一手。重放到那一步，再比较候选着的终点。','Identify the opponent’s threat, list two candidates and calculate from the strongest reply.','Find the first reply you overlooked. Return to that position and compare where the candidate moves lead.'],
  ladderMate:['用一辆车封住一整排，另一辆车将军。交替缩小对方王的活动空间。','王靠近车时先保持距离。将杀前确认另一辆车仍封着王的退路。','Use one rook to block a rank while the other gives check. Alternate their roles to shrink the king’s space.','If the king approaches a rook, preserve distance. Before moving a rook, verify the other still cuts off escape.'],
  queenMate:['用后缩小对方王的活动范围，再把己方王走近。对方王到边线后准备将杀。','缩小范围以后看对手是否还有合法走法，避免在没有将军时把王完全封死。','Box in the king with the queen, then bring your own king closer. Prepare mate once the opposing king is at the edge.','After shrinking the box, check that the defender still has a legal move if it is not in check.'],
  rookMate:['用车切断一排或一列，再靠己方王保护关键格。先缩小空间，再在边线将杀。','车被王追赶时换到远端；检查自己的王是否盖住对方的回逃格。','Cut the board with the rook and use your king to cover key squares. Shrink the available space and mate on an edge.','Move the rook far away if it is chased. Verify your king covers the escape squares behind the mating line.'],
  bishopsMate:['保持双象控制相邻斜线，用王补上斜线之间的缺口。逐步把对方王逼到角落。','走象前想一想是否会重新放开一大片区域，或让对手无子可走而逼和。','Control neighboring diagonals with the bishops and cover the gaps with your king. Drive the defender toward a corner.','Before moving a bishop, make sure you do not reopen the box or stalemate the king.'],
  kingPawn:['先判断王离兵与升变格多远。王先争关键格，兵才有安全推进机会。','比较轮到谁走会怎样。对王和逼和常常取决于这一手是谁走。','Check the kings’ distance from the pawn and promotion square. Try to occupy key squares with your king before pushing.','Compare the same position with the other side to move. Opposition and stalemate can depend on that single tempo.'],
};

const coachingAliases={
  loose:'squareLoose',capture:'freeCapture',countAttack:'counting',countDefense:'counting',value:'counting',combat:'counting',
  developKnight:'developMixed',developBishop:'developMixed',protection:'defendPiece',outOfCheck:'defendKing',
  checkmate1:'mateOne',endMateOne:'mateOne',endMateTwo:'mateTwo',mateDeep:'mateTwo',pawnMate:'mateNets',
  endCombination:'mixed',endMixed:'mixed',
};

function coachText(key){
  return coaching[key][language]??localizedCoaching[courseLanguages[language]]?.labels[key]??coaching[key][2];
}

function coachingNote(id,review){
  const topic=themeFor(id);
  const keyForText=coachingAliases[topic]??topic;
  const text=tacticalCoaching[keyForText];
  if(!text)return null;
  const translation=localizedCoaching[courseLanguages[language]]?.topics[keyForText];
  return translation?.[review?1:0]??text[(language===0?0:2)+Number(review)];
}

function appendCoaching(panel,review=false,id=key){
  const note=coachingNote(id,review);
  if(!note)return;
  const section=make('section','course-coaching');
  section.append(make('h3','',coachText(review?'why':'how')),make('p','',note));
  if(!review)section.append(button(coachText('guide'),openCalculationGuide,'button button-empty'));
  panel.append(section);
}

let guideFrom='menu';
let guideCase=0;
const calculationCases=[
  {fen:'8/2q1k3/8/1p6/8/2N5/8/6K1 w - - 0 1',title:'candidateTitle',text:'candidates',
    lines:[['c3d5','e7f8','d5c7'],['c3b5']]},
  {fen:'8/2R3p1/p7/4kP1p/4P2P/r5P1/6K1/8 b - - 0 1',title:'counterTitle',text:'countercheck',
    lines:[['a3a2','g2h3','e5e4','c7e7','e4f3'],['e5e4','c7e7','e4f5','e7g7']]},
  {fen:'4b1k1/3rn1p1/5p2/1B6/8/3R2P1/5P2/6K1 w - - 0 1',topic:'counting',text:'countWins',
    lines:[['b5d7','e8d7','d3d7']]},
  {fen:'2b2rk1/3n1np1/5p2/8/8/3Q4/6PP/3R2K1 w - - 0 1',topic:'counting',text:'countLoses',
    lines:[['d3d7','c8d7','d1d7']]},
];

function openCalculationGuide(){
  if(mode==='guide')return;
  guideFrom=mode;
  mode='guide';
  render();
}

function renderCalculationGuide(){
  const example=calculationCases[guideCase];
  const heading=make('div','course-heading');
  heading.append(make('h1','',coachText('guide')),button(coachText('returnReview'),()=>{mode=guideFrom;render();},'button button-empty'));
  const layout=make('div','course-grid');
  const holder=make('div','course-board-holder');
  const panel=make('section','course-panel');
  const checklist=make('ol');
  for(const key of ['scan','forcing','replies'])checklist.append(make('li','',coachText(key)));
  const examples=make('div','example-picker');
  calculationCases.forEach((_,index)=>{
    const option=button(t('part',index+1),()=>{guideCase=index;render();},'button button-empty');
    option.setAttribute('aria-pressed',String(index===guideCase));
    examples.append(option);
  });
  panel.append(checklist,examples,make('h2','',example.topic?name(example.topic):coachText(example.title)),
    make('p','task-side',turnText(example.fen.split(' ')[1])),make('p','',coachText(example.text)));
  const viewPosition=(position,uci)=>ground.set({fen:position.fen(),lastMove:uci?[uci.slice(0,2),uci.slice(2,4)]:[],
    check:position.isCheck()?(position.turn()==='w'?'white':'black'):false});
  const lines=make('div','course-variations');
  lines.append(button(t('startPosition'),()=>viewPosition(new Chess(example.fen)),'button button-empty'));
  for(const path of example.lines){
    const position=new Chess(example.fen);
    const line=make('div','puzzle__moves solution-moves');
    path.forEach((uci,index)=>{
      const move=playUci(position,uci);
      const fen=position.fen();
      const step=renderNotation(button('',()=>{
        for(const active of lines.querySelectorAll('[aria-pressed=true]'))active.setAttribute('aria-pressed','false');
        step.setAttribute('aria-pressed','true');
        viewPosition(new Chess(fen),uci);
      },'button button-empty'),move,index);
      step.setAttribute('aria-pressed','false');
      line.append(step);
    });
    lines.append(line);
  }
  panel.append(lines);
  layout.append(holder,panel);
  app.className='course-screen';
  app.append(heading,layout);
  ground=LocalChessground.Chessground(holder,{fen:example.fen,viewOnly:true,coordinates:saved.coordinates!=='hide',
    orientation:example.fen.split(' ')[1]==='w'?'white':'black',animation:{enabled:true,duration:185},drawable:{enabled:false}});
}
