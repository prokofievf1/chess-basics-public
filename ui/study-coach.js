// Position-based coaching. All square lists are computed on the displayed board.
const StudyCoach=(()=>{
 const local=s=>s.split('|')[language];
 const terms={
 tryAgain:'自己再走一次|自己再走一次|Try without help|Zkusit bez pomoci|Yritä ilman apua|Попробовать без подсказки|Spróbuj bez pomocy|Ohne Hilfe versuchen|ヒントなしで再挑戦',
 firstPass:'首次独立答对|首次獨立答對|Correct on first try|Správně napoprvé|Oikein ensi yrittämällä|Верно с первой попытки|Poprawnie za pierwszym razem|Beim ersten Versuch richtig|初回正解率',
 revealMove:'显示走法|顯示走法|Show move|Ukázat tah|Näytä siirto|Показать ход|Pokaż ruch|Zug zeigen|指し手を表示',
 twoChecks:'{0} 同时将军，{1} 的王只能亲自应将。|{0} 同時將軍，{1} 的王只能親自應將。|Double check from {0}. Only the king on {1} can respond.|Dvojí šach z {0}. Odpovědět může jen král na {1}.|Kaksoisshakki ruuduista {0}. Vain kuningas ruudussa {1} voi vastata.|Двойной шах с {0}. Ответить может только король на {1}.|Podwójny szach z {0}. Odpowiedzieć może tylko król na {1}.|Doppelschach von {0}. Nur der König auf {1} kann reagieren.|{0} から両王手。{1} のキングを動かすしかありません。',
 uncovered:'让出 {0}，{1} 的棋子沿线将军，直指 {2}。|讓出 {0}，{1} 的棋子沿線將軍，直指 {2}。|Clearing {0} uncovers a check from {1} against {2}.|Uvolnění {0} odkrývá šach z {1} na {2}.|Ruudun {0} vapautuminen avaa shakin ruudusta {1} kohti ruutua {2}.|Освобождение {0} открывает шах с {1} на {2}.|Zwolnienie {0} odsłania szach z {1} na {2}.|Durch das Räumen von {0} entsteht ein Abzugsschach von {1} auf {2}.|{0} を空け、{1} から {2} に開き王手。',
 direct:'从 {0} 向 {1} 将军。|從 {0} 向 {1} 將軍。|Check from {0} against {1}.|Šach z {0} na {1}.|Shakki ruudusta {0} ruutuun {1}.|Шах с {0} на {1}.|Szach z {0} na {1}.|Schach von {0} auf {1}.|{0} から {1} に王手。',
 only:'唯一的应将是 {0}。|唯一的應將是 {0}。|The only legal reply is {0}.|Jediná odpověď je {0}.|Ainoa vastaus on {0}.|Единственный ответ — {0}.|Jedyna odpowiedź to {0}.|Nur {0} ist möglich.|応手は {0} のみです。',
 answers:'可选的应将有 {0}。|可選的應將有 {0}。|Legal replies are {0}.|Možné odpovědi jsou {0}.|Mahdolliset vastaukset ovat {0}.|Возможны ответы {0}.|Możliwe odpowiedzi to {0}.|Mögliche Antworten sind {0}.|応手は {0} です。',
 escape:'王走到 {0}，脱离将军。|王走到 {0}，脫離將軍。|The king escapes check on {0}.|Král uniká ze šachu na {0}.|Kuningas väistää shakin ruutuun {0}.|Король уходит из-под шаха на {0}.|Król ucieka spod szacha na {0}.|Der König entkommt dem Schach nach {0}.|キングが {0} に逃げて王手をかわします。',
 takeCheck:'吃掉 {0} 上将军的棋子。|吃掉 {0} 上將軍的棋子。|The checking piece on {0} is captured.|Šachující figura na {0} je sebrána.|Shakkaava nappula ruudussa {0} lyödään.|Шахующая фигура на {0} взята.|Szachująca figura na {0} zostaje zbita.|Die schachgebende Figur auf {0} wird geschlagen.|{0} で王手している駒を取ります。',
 interpose:'在 {0} 挡住将军线路。|在 {0} 擋住將軍線路。|Interposing on {0} blocks the check.|Představení na {0} kryje šach.|Siirto väliin ruutuun {0} torjuu shakin.|Перекрытие на {0} закрывает короля от шаха.|Zasłona na {0} odpiera szacha.|Das Dazwischenziehen auf {0} wehrt das Schach ab.|{0} に合駒をして王手を防ぎます。',
 ray:'线路打开，{0} 现在攻击 {1}。|線路打開，{0} 現在攻擊 {1}。|The line opens from {0} to attack {1}.|Otevřením linie z {0} vzniká útok na {1}.|Linja avautuu ruudusta {0} kohti ruutua {1}.|С {0} открывается нападение на {1}.|Z {0} otwiera się atak na {1}.|Die offene Linie ermöglicht von {0} aus den Angriff auf {1}.|ラインが開き、{0} から {1} を攻撃します。',
 multiple:'{0} 同时瞄准 {1}。|{0} 同時瞄準 {1}。|From {0} the piece attacks several targets at once ({1}).|Z {0} figura napadá více cílů najednou ({1}).|Ruudusta {0} nappula uhkaa useita kohteita ({1}).|С {0} фигура нападает сразу на несколько целей ({1}).|Z {0} figura atakuje kilka celów naraz ({1}).|Von {0} aus greift die Figur mehrere Ziele an ({1}).|{0} から複数の駒を同時に狙います（{1}）。',
 clears:'让出 {0} 后，{1} 的棋子可以控制 {2}。|讓出 {0} 後，{1} 的棋子可以控制 {2}。|Vacating {0} gives the piece on {1} control of {2}.|Po uvolnění {0} ovládá figura z {1} pole {2}.|Kun {0} vapautuu, nappula ruudussa {1} hallitsee ruutua {2}.|После освобождения {0} фигура с {1} контролирует {2}.|Po zwolnieniu {0} figura z {1} kontroluje {2}.|Nach dem Räumen von {0} kontrolliert die Figur auf {1} das Feld {2}.|{0} を空けると {1} の駒が {2} に利きます。',
 retryMoves:'重练关键步|重練關鍵步|Retry key moves|Zopakovat klíčové tahy|Kertaa avainsiirrot|Повторить ключевые ходы|Powtórz kluczowe ruchy|Schlüsselzüge wiederholen|重要手を再練習',
 recalled:'已独立答对|已獨立答對|Recalled unaided|Vyřešeno bez pomoci|Ratkaistu ilman apua|Решено без подсказки|Rozwiązane samodzielnie|Ohne Hilfe gelöst|自力で正解',
 errorHistory:'错招记录|錯招紀錄|Mistake history|Historie chyb|Virhehistoria|История ошибок|Historia błędów|Fehlerverlauf|間違いの履歴',
 pending:'待重练优先|待重練優先|Pending first|Nejdříve k opravě|Kerrattavat ensin|Сначала на повторение|Najpierw do poprawy|Offene zuerst|要復習順',
 accuracy:'正确率从低到高|正確率從低到高|Lowest accuracy|Nejnižší úspěšnost|Pienin tarkkuus|Сначала низкая точность|Najniższa skuteczność|Geringste Trefferquote|正解率の低い順',
 wrongCount:'错误次数|錯誤次數|Mistakes|Chyby|Virheet|Ошибки|Błędy|Fehler|誤答数',
 tries:'尝试次数|嘗試次數|Attempts|Pokusy|Yritykset|Попытки|Próby|Versuche|試行回数',
 last:'最近练习|最近練習|Last practiced|Naposledy procvičeno|Viimeksi harjoiteltu|Последняя тренировка|Ostatnia próba|Zuletzt geübt|最終練習日',
 prior:'未记录具体着法的尝试|未記錄具體著法的嘗試|Attempts without move data|Pokusy bez záznamu tahu|Yritykset ilman siirtotietoa|Попытки без записи хода|Próby bez zapisu ruchu|Versuche ohne Zugdaten|指し手の記録がない試行',

 plan:'复习计划|複習計畫|Review schedule|Plán opakování|Kertaussuunnitelma|План повторения|Plan powtórek|Wiederholungsplan|復習予定',
 now:'现在|現在|Now|Nyní|Nyt|Сейчас|Teraz|Jetzt|現在',
 fresh:'未学习|未學習|New|Nové|Uudet|Новые|Nowe|Neu|未学習',
 learned:'已学（未暂停）|已學（未暫停）|Learned (active)|Naučené (aktivní)|Opitut (aktiiviset)|Изучено (активные)|Poznane (aktywne)|Gelernt (aktiv)|学習済み（有効）',
 paused:'已暂停|已暫停|Paused|Pozastavené|Tauolla|Приостановлено|Wstrzymane|Pausiert|一時停止中',
 replayed:'重练后独立答对|重練後獨立答對|Solved unaided on retry|Vyřešeno bez pomoci při opakování|Ratkaistu uudelleen ilman apua|Решено без подсказки при повторе|Rozwiązane samodzielnie po powtórce|Beim Wiederholen selbst gelöst|再挑戦で自力正解',
 read:'读谱|讀譜|Read|Přehrát|Lue|Разбор|Przegląd|Nachspielen|棋譜',
 recall:'考考自己|自我測驗|Recall|Zkouška|Testaa|Проверка|Sprawdź się|Abfragen|確認問題',
 back:'返回主线|回到主線|Back to main line|Zpět na hlavní variantu|Palaa pääjatkoon|К главному варианту|Wróć do głównej linii|Zur Hauptvariante|本譜に戻る',
 compare:'比较变化|比較變化|Compare lines|Porovnat varianty|Vertaa jatkoja|Сравните варианты|Porównaj warianty|Varianten vergleichen|変化を比較',
 other:'另一个合法走法。再找找实战走法。|另一個合法走法。再找找實戰走法。|Legal alternative. Try to recall the game move.|Jiný legální tah. Najděte tah z partie.|Sallittu siirto. Muistatko pelisiirron?|Допустимо. Вспомните ход в партии.|Legalny ruch. Przypomnij sobie ruch z partii.|Legal. Wie ging die Partie weiter?|合法手です。実戦の手を思い出しましょう。',
 guard:'保护|保護|Defends|Kryje|Suojaa|Защищает|Broni|Deckt|守る駒',
 hit:'攻击|攻擊|Attacks|Napadá|Uhkaa|Атакует|Atakuje|Greift an|攻撃先',
 center:'控制中心格|控制中心格|Controls central squares|Ovládá střed|Hallitsee keskustaa|Контроль центра|Kontrola centrum|Zentrumskontrolle|中央の支配',
 open:'腾出|騰出|Vacates|Uvolňuje|Vapauttaa|Освобождает|Zwalnia|Räumt|空けるマス',
 pin:'牵制|牽制|Pins|Váže|Kiinnittää|Связка|Wiąże|Fesselt|ピン',
 block:'切断|切斷|Cuts off|Přerušuje|Katkaisee|Перекрывает|Odcina|Unterbricht|遮断',
 lure:'引离|引離|Deflects|Odvádí|Houkuttelee pois|Отвлекает|Odciąga|Lenkt ab|そらす',
 route:'进攻路线|進攻路線|Attack route|Cesta útoku|Hyökkäysreitti|Путь атаки|Droga ataku|Angriffsweg|攻撃経路',
 check:'将军来自|將軍來自|Check from|Šach z|Shakkaa|Шах с|Szach z|Schach von|王手の駒',
 reply:'全部应将|全部應將|All legal replies|Všechny odpovědi|Kaikki vastaukset|Все ответы|Wszystkie odpowiedzi|Alle Antworten|すべての応手',
 mate:'将杀|將殺|Checkmate|Mat|Matti|Мат|Mat|Matt|詰み',
 support:'落点由这些棋子保护|落點由這些棋子保護|Covered by|Kryje pole|Ruutua suojaa|Поле защищают|Pola bronią|Feld gedeckt durch|着地点を守る駒',
 ask:'围绕 @，实战怎样继续？|圍繞 @，實戰怎樣繼續？|Focus on @. How did the game continue?|Zaměřte se na @. Jak partie pokračovala?|Keskity ruutuihin @. Miten peli jatkui?|Обратите внимание на @. Как продолжалась партия?|Zwróć uwagę na @. Jak potoczyła się partia?|Achte auf @. Wie ging die Partie weiter?|@ に注目。実戦ではどう続けましたか？',
 next:'对方刚走了 @，现在怎样继续？|對方剛走了 @，現在怎樣繼續？|After @, how do you continue?|Jak pokračovat po @?|Miten jatkat siirron @ jälkeen?|Как продолжить после @?|Jak kontynuować po @?|Wie weiter nach @?|@ にどう応じますか？',
 risk:'对方能直接吃到|對方能直接吃到|Legal captures on|Možná braní na|Mahdolliset lyönnit|Возможные взятия|Możliwe bicia na|Schlagmöglichkeiten auf|取れる駒',
 };
 const t=k=>local(terms[k]);
 function explain(m){
   if(!m)return '';
   const b=new Chess(m.after),rows=[],side=m.color,king=b.findPiece({color:b.turn(),type:'k'})[0];
   const list=(key,squares)=>{if(squares.length)rows.push(t(key)+' '+squares.join(', '))};
   if(b.isCheck()){
     list('check',b.attackers(king,side));
     if(b.isCheckmate())rows.push(t('mate'));else list('reply',b.moves());
   }else{
     const controls=sq=>b.attackers(sq,side).includes(m.to);
     const targets=b.board().flat().filter(p=>p&&controls(p.square));
     for(const key of ['hit','guard'])list(key,targets.filter(p=>(p.color===side)===(key==='guard')).map(p=>p.square));
     list('center',['e4','d4','e5','d5'].filter(controls));
     if(!rows.length)list('open',[m.from]);
   }
   list('support',b.attackers(m.to,side));
   return rows.join(' · ')
 }
 function details(m){
   if(!m)return {text:'',arrows:[]};
   const before=new Chess(m.before),after=new Chess(m.after),side=m.color,enemy=after.turn();
   const arrows=[],lines=[],king=after.findPiece({color:enemy,type:'k'})[0];
   const say=(key,...args)=>lines.push(args.reduce((s,a,i)=>s.replace('{'+i+'}',a),t(key)));
   function arrow(orig,dest,brush='blue'){arrows.push({orig,dest,brush})}
   if(after.isCheck()){
     const from=after.attackers(king,side);
     for(const sq of from)arrow(sq,king,'red');
     if(from.length>1)say('twoChecks',from.join(' + '),king);
     else if(!from.includes(m.to)&&before.get(from[0])?.color===side)say('uncovered',m.from,from[0],king);
     else say('direct',from[0],king);
     const replies=after.moves();
     if(!replies.length)say('mate');
     else if(replies.length===1)say('only',replies[0]);
     else say('answers',replies.join(', '));
     return {text:lines.join(' '),arrows}
   }
   if(before.isCheck()){
     const own=before.findPiece({color:side,type:'k'})[0];
     if(m.piece==='k')say('escape',m.to);
     else if(!m.isEnPassant()&&before.attackers(own,enemy).includes(m.to))say('takeCheck',m.to);
     else if(!m.isEnPassant())say('interpose',m.to);
   }
   const targets=after.board().flat().filter(p=>p&&p.color===enemy);
   for(const p of targets){
     for(const sq of after.attackers(p.square,side)){
       if(sq===m.to||before.get(sq)?.color!==side||before.attackers(p.square,side).includes(sq))continue;
       if(!'brq'.includes(after.get(sq).type))continue;
       say('ray',sq,p.square);arrow(sq,p.square,'red');
       return {text:lines.join(' '),arrows}
     }
   }
   const hits=targets.filter(p=>after.attackers(p.square,side).includes(m.to));
   if(hits.length>1){
     say('multiple',m.to,hits.map(p=>p.square).join(', '));
     hits.forEach(p=>arrow(m.to,p.square,'red'))
   }else if(!lines.length){
     const center=['e4','d4','e5','d5'].filter(sq=>after.attackers(sq,side).includes(m.to));
     if(hits.length)arrow(m.to,hits[0].square,'red');
     else center.forEach(sq=>arrow(m.to,sq));
     if(!arrows.length&&m.piece==='p'){
       for(const sq of after.findPiece({color:side,type:'b'}).concat(after.findPiece({color:side,type:'q'}))){
         if(!after.attackers(m.from,side).includes(sq))continue;
         const x=2*m.from.charCodeAt(0)-sq.charCodeAt(0),y=2*Number(m.from[1])-Number(sq[1]);
         if(x<97||x>104||y<1||y>8)continue;
         const beyond=String.fromCharCode(x)+y;
         if(after.attackers(beyond,side).includes(sq)&&!before.attackers(beyond,side).includes(sq)){
           say('clears',m.from,sq,beyond);arrow(sq,beyond);break
         }
       }
     }
   }
   return {text:lines.join(' ')||explain(m),arrows}
 }
 return {t,explain,terms,details}
})();