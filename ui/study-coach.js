// Position-based coaching. All square lists are computed on the displayed board.
const StudyCoach=(()=>{
 const local=s=>s.split('|')[language];
 const terms={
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
 return {t,explain,terms}
})();