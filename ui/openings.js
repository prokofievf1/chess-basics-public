'use strict';
const Openings=(()=>{
 const C=OpeningCore(Chess),root=C.pos(new Chess());
 const net=OpeningOnline(C),review=OpeningReview(FSRS),masters=new Map(),syncing=new Set(),messages=new Map();
 async function sync(target){
   const a=target.account;
   if(!a||syncing.has(target))return;
   syncing.add(target);messages.delete(target);
   try{
     const games=await net.games(a.provider,a.user,target.side);
     if(a!==target.account)return;
     const n=target.games.length;
     target.games=net.merge(target.games,games);a.last=Date.now();a.added=target.games.length-n;save()
   }catch(e){messages.set(target,e.message)}
   finally{syncing.delete(target);if(mode==='opening'&&target===book&&tab===4&&!session)render()}
 }
 function autoSync(){if(book.account?.auto&&Date.now()-(book.account.last||0)>900000)sync(book)}
 let rating=0;
 function record(id,ok,move){
   if(session?.type==='line'&&entries(id).length>1){
     review.record(book,id+'|'+(move||entries(id)[0][0]),ok);return
   }
   if(session?.card?.studyKey){
     review.record(book,session.card.studyKey,ok);
     book.stats[session.card.studyKey].chapter=book.chapters.indexOf(session.card.chapter);
     return
   }
   review.record(book,id,ok);
   const options=Object.keys(book.tree[id]||{}).sort().join(' ');
   for(const other of data.books){
     if(other!==book&&other.side===book.side&&Object.keys(other.tree[id]||{}).sort().join(' ')===options)
       other.stats[id]=book.stats[id]
   }
 }
 const courseWords=new Map([
   ["Main",["Hlavní","Päälinja","Основная","Główna","Hauptvariante","本譜"]],
   ["White",["Bílý","Valkea","Белые","Białe","Weiß","白"]],
   ["Black",["Černý","Musta","Чёрные","Czarne","Schwarz","黒"]],
   ["My courses",["Moje kurzy","Omat kurssit","Мои курсы","Moje kursy","Meine Kurse","マイコース"]],
   ["Learn new lines",["Učit se nové varianty","Opiskele uusia muunnelmia","Учить новые варианты","Ucz się nowych wariantów","Neue Varianten lernen","新しい手順を学ぶ"]],
   ["Due review",["K opakování","Kerrattavana","Пора повторить","Do powtórki","Jetzt wiederholen","今日の復習"]],
   ["Practice again",["Procvičit znovu","Harjoittele uudelleen","Пройти ещё раз","Ćwicz ponownie","Erneut üben","もう一度練習"]],
   ["Read",["Přehrát","Tutki","Разобрать","Przejrzyj","Nachspielen","棋譜を見る"]],
   ["Back",["Zpět","Takaisin","Назад","Wstecz","Zurück","戻る"]],
   ["Next",["Další","Seuraava","Далее","Dalej","Weiter","次へ"]],
   ["Done",["Hotovo","Valmis","Готово","Gotowe","Fertig","完了"]],
   ["Chapters",["Kapitoly","Luvut","Главы","Rozdziały","Kapitel","章"]],
   ["Lines",["Varianty","Muunnelmat","Варианты","Warianty","Varianten","手順一覧"]],
   ["Advanced tools",["Pokročilé nástroje","Lisätyökalut","Другие инструменты","Zaawansowane narzędzia","Weitere Werkzeuge","詳細ツール"]],
   ["Or paste PGN here",["Nebo sem vložte PGN","Tai liitä PGN tähän","Или вставьте PGN сюда","Lub wklej PGN tutaj","Oder PGN hier einfügen","またはここにPGNを貼り付け"]],
   ["Cancel",["Zrušit","Peruuta","Отмена","Anuluj","Abbrechen","キャンセル"]],
   ["Import course",["Importovat kurz","Tuo kurssi","Импортировать курс","Importuj kurs","Kurs importieren","コースを読み込む"]],
   ["Choose a PGN",["Vyberte soubor PGN","Valitse PGN-tiedosto","Выберите файл PGN","Wybierz plik PGN","PGN-Datei wählen","PGNファイルを選択"]],
   ["Import details",["Podrobnosti importu","Tuonnin tiedot","Детали импорта","Szczegóły importu","Importdetails","読み込み結果"]],
   ["Parsing",["Zpracování","Käsitellään","Обработка","Przetwarzanie","Verarbeitung","解析中"]],
   ["Already imported",["Již importováno","Tuotu jo","Уже импортировано","Już zaimportowano","Bereits importiert","読み込み済み"]],
   ["Timed out. Split the PGN.",["Vypršel čas. Rozdělte PGN.","Aika loppui. Jaa PGN osiin.","Время истекло. Разделите PGN на части.","Przekroczono czas. Podziel plik PGN.","Zeit abgelaufen. PGN aufteilen.","時間切れです。PGNを分割してください。"]],
   ["No new courses",["Žádné nové kurzy","Ei uusia kursseja","Нет новых курсов","Brak nowych kursów","Keine neuen Kurse","新しいコースはありません"]],
   ["Saving courses…",["Ukládání kurzů…","Tallennetaan kursseja…","Сохранение курсов…","Zapisywanie kursów…","Kurse werden gespeichert…","コースを保存中…"]],
   ["Imported",["Importováno","Tuotu","Импортировано","Zaimportowano","Importiert","読み込み済み"]],
   ["main lines",["hlavních variant","päämuunnelmaa","основных вариантов","wariantów głównych","Hauptvarianten","本譜"]],
   ["Import cancelled",["Import zrušen","Tuonti peruttu","Импорт отменён","Anulowano import","Import abgebrochen","読み込みを中止しました"]],
   ["Chapters and variations",["Kapitoly a odbočky","Luvut ja sivumuunnelmat","Главы и ответвления","Rozdziały i odgałęzienia","Kapitel und Nebenvarianten","章と変化手順"]],
   ["Group chapters by",["Rozdělit kapitoly podle","Ryhmittelyperuste","Группировать по полю","Grupuj rozdziały według","Kapitel gruppieren nach","章の分類基準"]],
   ["Train variations separately",["Procvičovat odbočky zvlášť","Harjoittele sivumuunnelmat erikseen","Тренировать ответвления отдельно","Ćwicz odgałęzienia osobno","Nebenvarianten einzeln üben","変化手順も個別に練習"]],
   ["Import an opening course",["Importovat kurz zahájení","Tuo avauskurssi","Импорт курса дебютов","Importuj kurs debiutowy","Eröffnungskurs importieren","定跡コースを読み込む"]],
   ["Play as",["Hrát za","Oma väri","Играть за","Graj jako","Farbe","手番"]],
   ["Difficult moves",["Obtížné tahy","Vaikeat siirrot","Трудные ходы","Trudne posunięcia","Schwierige Züge","苦手な手を復習"]],
   ["Line",["Varianta","Muunnelma","Вариант","Wariant","Variante","手順"]],
   ["Previous",["Předchozí","Edellinen","Назад","Poprzednia","Zurück","前へ"]],
   ["Previous line",["Předchozí varianta","Edellinen muunnelma","Предыдущий вариант","Poprzedni wariant","Vorige Variante","前の手順"]],
   ["Next line",["Další varianta","Seuraava muunnelma","Следующий вариант","Następny wariant","Nächste Variante","次の手順"]],
   ["That belongs to another line. Try this line again.",["Tento tah patří do jiné varianty. Zkuste to znovu.","Tämä siirto kuuluu toiseen muunnelmaan. Yritä uudelleen.","Этот ход из другого варианта. Попробуйте ещё раз.","To ruch z innego wariantu. Spróbuj ponownie.","Der Zug gehört zu einer anderen Variante. Versuche es erneut.","別の手順の手です。この手順を思い出してみましょう。"]],
   ["Try again",["Zkusit znovu","Yritä uudelleen","Попробуйте ещё раз","Spróbuj ponownie","Noch einmal","もう一度"]],
   ["Unassisted in every round",["Bez pomoci ve všech kolech","Ilman apua joka kierroksella","Без подсказок и ошибок во всех раундах","Bez pomocy w każdej rundzie","In jeder Runde ohne Hilfe","全ラウンドで自力正解"]],
   ["Next review",["Další opakování","Seuraava kertaus","Следующее повторение","Następna powtórka","Nächste Wiederholung","次回の復習"]],
   ["Variations",["Odbočky","Sivumuunnelmat","Ответвления","Odgałęzienia","Nebenvarianten","変化手順"]],
   ["Back to course",["Zpět do kurzu","Takaisin kurssille","К курсу","Wróć do kursu","Zurück zum Kurs","コースに戻る"]],
   ["Find position in course",["Najít pozici v kurzu","Etsi asema kurssilta","Найти позицию в курсе","Znajdź pozycję w kursie","Stellung im Kurs suchen","コース内で同じ局面を探す"]],
   ["Round",["Kolo","Kierros","Раунд","Runda","Runde","周回"]],
   ["Move",["Tah","Siirto","Ход","Ruch","Zug","手"]],
   ["Play the indicated move",["Zahrajte vyznačený tah","Tee nuolen osoittama siirto","Сделайте указанный ход","Wykonaj wskazany ruch","Spiele den angezeigten Zug","矢印の手を指してください"]],
   ["Hide guidance",["Skrýt nápovědu","Piilota opastus","Скрыть подсказку","Ukryj wskazówkę","Hilfe ausblenden","ガイドを隠す"]],
   ["White to move",["Bílý na tahu","Valkean siirto","Ход белых","Ruch białych","Weiß am Zug","白番"]],
   ["Black to move",["Černý na tahu","Mustan siirto","Ход чёрных","Ruch czarnych","Schwarz am Zug","黒番"]],
   ["Try a sample line",["Vyzkoušet ukázku","Kokeile esimerkkiä","Попробовать пример","Wypróbuj przykład","Beispiel ausprobieren","例題を試す"]],
   ["Italian Game",["Italská hra","Italialainen peli","Итальянская партия","Partia włoska","Italienische Partie","イタリアン・ゲーム"]],
   ["Playing for the center",["Boj o centrum","Kamppailu keskustasta","Борьба за центр","Walka o centrum","Kampf ums Zentrum","中央の争い"]],
   ["Take the center and open the diagonal for the bishop on f1.",["Obsaďte centrum a otevřete diagonálu střelci na f1.","Ota keskusta haltuun ja avaa f1-lähetin viistoreitti.","Займите центр и откройте диагональ слону f1.","Zajmij centrum i otwórz przekątną gońcowi f1.","Besetze das Zentrum und öffne dem Läufer f1 die Diagonale.","中央を占め、f1のビショップの斜線を開きます。"]],
   ["Develop the knight and attack e5.",["Vyviňte jezdce a napadněte e5.","Kehitä ratsu ja uhkaa e5-sotilasta.","Выведите коня с нападением на e5.","Wyprowadź skoczka z atakiem na e5.","Entwickle den Springer mit Angriff auf e5.","ナイトを展開し、e5を攻撃します。"]],
   ["Aim at f7 and prepare to castle.",["Zaměřte se na f7 a připravte rošádu.","Tähtää f7:ään ja valmistele linnoitusta.","Нацельтесь на f7 и подготовьте рокировку.","Weź na cel f7 i przygotuj roszadę.","Nimm f7 ins Visier und bereite die Rochade vor.","f7を狙い、キャスリングの準備をします。"]],
   ["Support the d4 advance with the c3 pawn.",["Pěšec c3 podpoří postup d4.","Sotilas c3 tukee etenemistä d4:ään.","Пешка c3 поддержит продвижение d4.","Pion c3 wspiera marsz na d4.","Der Bauer c3 unterstützt den Vorstoß d4.","c3のポーンでd4への前進を支えます。"]],
   ["Challenge e5 and attack the bishop on c5.",["Napadněte pěšce e5 i střelce c5.","Uhkaa sekä e5-sotilasta että c5-lähettiä.","Атакуйте пешку e5 и слона c5.","Zaatakuj piona e5 i gońca c5.","Greife den Bauern e5 und den Läufer c5 an.","e5のポーンとc5のビショップを同時に攻撃します。"]],
   ["Study your openings",["Studium zahájení","Opiskele avauksia","Изучайте дебюты","Nauka debiutów","Eröffnungen lernen","定跡を学ぶ"]],
   ["Import a PGN, learn each chapter and revisit lines when they’re due.",["Importujte PGN, projděte kapitoly a opakujte varianty podle plánu.","Tuo PGN, opiskele luku kerrallaan ja kertaa muunnelmat ajallaan.","Загрузите PGN, изучайте главы и повторяйте варианты по расписанию.","Wczytaj PGN, ucz się rozdziałami i powtarzaj warianty zgodnie z planem.","Importiere eine PGN, lerne Kapitel für Kapitel und wiederhole fällige Varianten.","PGNを読み込み、章ごとに学び、時期が来た手順を復習します。"]],
   ["Review learned",["Zopakovat naučené","Kertaa opittua","Повторить изученное","Powtórz poznane","Gelerntes üben","学習済みを復習"]],
   ["Course settings",["Nastavení kurzu","Kurssin asetukset","Настройки курса","Ustawienia kursu","Kurseinstellungen","コース設定"]],
   ["Review in learning order",["Opakovat v pořadí studia","Kertaa opiskelujärjestyksessä","Повторять в порядке изучения","Powtarzaj w kolejności nauki","In Lernreihenfolge wiederholen","学んだ順に復習"]],
   ["Practice all moves",["Procvičit všechny tahy","Harjoittele kaikki siirrot","Тренировать все ходы","Ćwicz wszystkie ruchy","Alle Züge üben","全手順を練習"]],
   ["New line repetitions",["Počet opakování nové varianty","Uuden muunnelman toistot","Число повторов нового варианта","Liczba powtórzeń nowego wariantu","Durchgänge pro neuer Variante","新しい手順の反復回数"]],
   ["Previous chapter",["Předchozí kapitola","Edellinen luku","Предыдущая глава","Poprzedni rozdział","Voriges Kapitel","前の章"]],
   ["Next chapter",["Další kapitola","Seuraava luku","Следующая глава","Następny rozdział","Nächstes Kapitel","次の章"]],
   ["Resume chapter",["Obnovit kapitolu","Jatka lukua","Возобновить главу","Wznów rozdział","Kapitel fortsetzen","章を再開"]],
   ["Pause chapter",["Pozastavit kapitolu","Keskeytä luku","Приостановить главу","Wstrzymaj rozdział","Kapitel pausieren","章を一時停止"]],
   ["Resume all",["Obnovit vše","Jatka kaikkia","Возобновить всё","Wznów wszystko","Alle fortsetzen","すべて再開"]],
   ["Pause all",["Pozastavit vše","Keskeytä kaikki","Приостановить всё","Wstrzymaj wszystko","Alle pausieren","すべて一時停止"]],
   ["Find chapter or moves",["Hledat kapitolu nebo tahy","Etsi lukua tai siirtoja","Найти главу или ходы","Znajdź rozdział lub ruchy","Kapitel oder Züge suchen","章や指し手を検索"]],
   ["All",["Vše","Kaikki","Все","Wszystkie","Alle","すべて"]],
   ["New",["Nové","Uudet","Новые","Nowe","Neu","未学習"]],
   ["Learned",["Naučené","Opitut","Изученные","Poznane","Gelernt","学習済み"]],
   ["Paused",["Pozastavené","Keskeytetyt","На паузе","Wstrzymane","Pausiert","一時停止中"]],
   ["Resume",["Obnovit","Jatka","Возобновить","Wznów","Fortsetzen","再開"]],
   ["Pause",["Pozastavit","Keskeytä","Приостановить","Wstrzymaj","Pausieren","一時停止"]],
   ["No matching lines",["Nenalezeny žádné varianty","Muunnelmia ei löytynyt","Нет подходящих вариантов","Brak pasujących wariantów","Keine passenden Varianten","該当する手順はありません"]],
   ["Auto",["Automaticky","Automaattinen","Автоматически","Automatycznie","Automatisch","自動"]],
   ["Event",["Turnaj","Tapahtuma","Турнир","Turniej","Turnier","大会"]],
   ["Site",["Místo","Paikka","Место","Miejsce","Ort","開催地"]]
 ]);
 const tr=(cn,tw,en)=>language===0?cn:language===1?tw:courseWords.get(en)?.[language-3]||en;
 const title=()=>['开局','開局','Openings','Zahájení','Avaukset','Дебюты','Debiuty','Eröffnungen','定跡'][language];
 const labels=()=>[tr('棋谱','棋譜','Book'),tr('探索','探索','Explore'),tr('补缺','補缺','Gaps'),tr('训练','訓練','Train'),tr('实战','實戰','Games'),'PGN'];
 const white=()=>tr('白棋','白棋','White'),black=()=>tr('黑棋','黑棋','Black');
 const fresh=(name,side,lines=[])=>({name,side,tree:C.graph(lines),notes:{},stats:{},games:[],hidden:{}});
 let data,db,book,path=[],tab=0,session,flipped=false,query='',error='',loading,searchResult,batch=null,draft='',pending=false;
 const key='opening-books-v1';
 function load(startSync=true){
   if(loading)return loading;
   return loading=new Promise(resolve=>{
     function init(value){
       data=value||{active:0,books:[
         fresh('1. e4','w',[['e4','e5','Nf3','Nc6','Bc4','Bc5','c3','Nf6','d4'],['e4','c5','Nf3','d6','d4','cxd4','Nxd4'],['e4','e6','d4','d5','Nc3'],['e4','c6','d4','d5','Nc3']]),
         fresh('1… e5 / d5','b',[['e4','e5','Nf3','Nc6','Bc4','Bc5'],['e4','e5','Nf3','Nc6','Bb5','a6'],['d4','d5','c4','e6','Nc3','Nf6'],['Nf3','d5'],['c4','e5']])]};
       if(!value)data.books.forEach((b,i)=>b.cloudId="starter-"+i);
       const favorite=data.books.find(b=>b.chapters?.length&&saved.lastOpeningCourse===journalId(b));
       book=favorite||data.books[data.active]||data.books[0];resolve();if(startSync||mode==='opening')autoSync();
     }
     if(window.ChessCloud?.active){init(ChessCloud.books());return}
     function fallback(){let v;try{v=JSON.parse(localStorage.getItem(key))}catch{}init(v)}
     try{
       const r=indexedDB.open(key,1);
       r.onupgradeneeded=()=>r.result.createObjectStore('books');
       r.onerror=fallback;
       r.onsuccess=()=>{db=r.result;const q=db.transaction('books').objectStore('books').get(1);
         q.onsuccess=()=>init(q.result);q.onerror=()=>{db=null;fallback()}};
     }catch{fallback()}
   });
 }
 function save(){
   clearTimeout(lessonSave);dirtyLesson=null;
   if(window.ChessCloud?.active){ChessCloud.saveBooks(data);return}
   function failed(){$('save-warning').hidden=false;$('save-warning').textContent=coachText('saveWarning')}
   try{if(db){const tx=db.transaction('books','readwrite');tx.onabort=failed;tx.objectStore('books').put(data,1)}
     else localStorage.setItem(key,JSON.stringify(data))}catch{failed()}
 }
 function show(){error='';mode='opening';render()}
 function go(p=[],i=0){path=p;tab=i;session=null;pending=false;searchResult=null;batch=null;show()}
 function switchBook(i){rating=0;book=data.books[i];data.active=i;flipped=false;draft='';save();go();autoSync()}
 function add(lines,notes={}){
   const graph=C.graph(lines);
   for(const [id,moves] of Object.entries(graph)){
     const changed=Object.keys(moves).some(m=>!book.tree[id]?.[m]);
     book.tree[id]=Object.assign(book.tree[id]||{},moves);
     if(changed&&book.stats[id])book.stats[id].due=0;

   }
   for(const [id,n] of Object.entries(notes))if(n&&!book.notes[id])book.notes[id]=n;
   save();
 }
 function summary(){
   const nodes=C.walk(book.tree),cards=[],gaps=[];
   let covered=0,total=0;
   for(const node of nodes){
     const {id,path:p}=node,opts=book.tree[id]||{};
     if(id.split(' ')[1]===book.side){
       if(Object.keys(opts).length)cards.push(node);
       else if(!p.length)gaps.push({...node,count:openingLines.length});
     }else{
       const counts={...openingIndex[id]?.moves};
       for(const m of Object.keys(opts))if(!counts[m])counts[m]=1;
       for(const [m,count] of Object.entries(counts)){
         total+=count;
         if(Object.keys(book.tree[opts[m]]||{}).length)covered+=count;
         else if(!book.hidden[id+' '+m])gaps.push({path:p.concat(m),count,key:id+' '+m});
       }
     }
   }
   return {cards,gaps:gaps.sort((a,b)=>b.count-a.count),coverage:total?Math.round(100*covered/total):0};
 }
 const moveText=(m,p,fen,first=false)=>{
   const fields=fen?.split(' '),ply=p+Number(fields?.[1]==='b'),n=Number(fields?.[5]||1)+Math.floor(ply/2);
   return (ply%2?(p&&!first?'':n+'... '):n+'. ')+m
 };
 const san=(p,fen)=>p.map((m,i)=>moveText(m,i,fen)).join(' ');
 const entries=id=>Object.entries(book.tree[id]||{});
 const due=c=>!!book.stats[c.id]&&book.stats[c.id].due<=Date.now();
 function trainChapter(chapter){
   const b=new Chess(),set=[];
   for(const [i,m] of chapter.line.entries()){
     if(b.turn()===book.side){
       const id=C.pos(b),studyKey=entries(id).length>1?id+'|'+m:id;
       set.push({id,studyKey,path:chapter.line.slice(0,i),expected:m,chapter})
     }
     b.move(m)
   }
   if(set.length){path=[];start(set,'cards')}
 }
 function moveNote(p,chapter){

   let id=root;
   for(const m of p){id=book.tree[id]?.[m];if(!id)return ''}
   if(!p.length)return book.notes[id]||'';
   const personal=book.personalNotes?.[id];
   const exact=chapter||book.chapters?.find(c=>c.notes?.[p.length]&&p.every((m,i)=>c.line[i]===m));
   return [exact?.notes?.[p.length]||book.notes[id],personal].filter(Boolean).join(' · ')
 }
 function start(cards,type){
   if(!cards.length)return;
   tab=3;
   session={type,cards,origin:path,left:review.queue(book,type==='line'?cards.map(({path,id,position})=>({path,id:position||id})):cards,type==='cards'&&book.guide!==false,root,path.length),recorded:new Set(),hits:0,miss:0,log:[]};next()
 }
 function next(){
   const s=session;
   s.browsing=false;s.resume=null;s.pause=false;s.card=s.left.shift();s.answer=null;s.bad='';s.comment='';s.hint=false;s.failed=new Set();s.found=[];s.done=!s.card;
   if(s.card)path=s.card.path;
   show()
 }
 function register(s,k,passed,context=false){
   if(context||s.recorded.has(k))return;
   s.recorded.add(k);review.record(book,k,passed)
 }
 function penalize(s,id){
   const target=s.card.targets?.find(c=>!s.found.includes(c.move));
   if(target){
     if(s.failed.has(target.id))return;
     register(s,target.id,false,target.context);s.failed.add(target.id)
   }else if(s.card.studyKey){
     if(!s.recorded.has(s.card.studyKey)){s.recorded.add(s.card.studyKey);record(id,false)}
   }else record(id,false);
   s.miss++;save()
 }
 async function attempt(m){
   const s=session,id=C.pos(C.board(path)),target=s.card.targets?.find(c=>c.move===m),ok=s.card.targets?!!target:s.card.expected?s.card.expected===m:!!book.tree[id]?.[m];
   const guided=s.card.guided;
   if(s.found.includes(m)){s.sound=true;s.comment='✓ '+m+' · '+tr('找另一招','找另一招','Find another move');show();return}
   if(!ok){
     if((s.card.expected||s.card.targets)&&book.tree[id]?.[m]){
       s.sound=true;s.comment=m+' · '+tr('这是另一条谱线，请回忆本章走法','這是另一條譜線，請回憶本章走法','Another repertoire line. Recall this chapter’s move.');show();return
     }
     if(guided){

       s.bad=m;s.sound=false;s.comment=m+' · '+tr('再按箭头试一次','再按箭頭試一次','Try the indicated move again');show();return
     }
     const b=C.board(path),move=b.move(m);b.undo();pending=true;show();
     let result;
     try{result=await engineSearch(b.fen(),move.from+move.to+(move.promotion||''))}catch{result={}}
     result??={};
     if(session!==s||mode!=='opening')return;
     pending=false;
     const score=v=>v.kind==='mate'?Math.sign(v.score)*10000:v.score;
     const loss=result?.best&&result.played?Math.max(0,score(result.best)-score(result.played)):null;
     const sound=loss!==null&&loss<=50;
     if(!s.bad&&!s.hint&&!sound){penalize(s,id);s.bad=m}
     s.comment=m+' · '+(sound?tr('可行，试着回忆谱招','可行，試著回憶譜招','Sound alternative. Recall your prepared move.'):loss===null?tr('谱外走法，尚未评估','譜外走法，尚未評估','Outside repertoire · not evaluated'):tr('偏离棋谱','偏離棋譜','Outside repertoire')+' · '+(loss>=9000?'#':'−'+(loss/100).toFixed(2)));
     s.sound=sound;show();return;
   }
   const hadError=!!(s.bad||s.hint||s.failed?.has(target?.id));
   s.found.push(m);s.comment='';
   if(target){
     if(!guided){
       const passed=!s.failed.has(target.id);
       if(passed){register(s,target.id,true,target.context);s.hits++;save()}
       else s.left.push({...s.card,targets:[target]});
       s.log.push({path,card:target,answers:[m],passed,wrong:s.bad})
     }
     s.hint=false;s.bad='';
   }
   if(!target&&!s.card.expected&&s.type==='cards'&&s.found.length<entries(id).length){show();return}
   if(!guided&&!target){
     const passed=!s.bad&&!s.hint;
     if(passed){if(!s.card.studyKey||!s.recorded.has(s.card.studyKey)){record(id,true,m);if(s.card.studyKey)s.recorded.add(s.card.studyKey)}s.hits++;save()}
     else if(s.type==='cards')s.left.push(s.card);
     s.log.push({path,card:s.card,answers:s.found.slice(),passed,wrong:s.bad})
   }
   s.answer=m;path=path.concat(m);
   if(s.type==='cards'){
     const card=s.card;
     s.pause=review.shouldPause(book.pauseMode,moveNote(path,card.chapter),hadError,guided)||(!book.pauseMode&&!!card.chapter);
     s.resume=()=>{
       if(session!==s||s.card!==card||s.answer!==m||mode!=='opening')return;
       if(card.targets&&s.found.length<card.targets.length){
         path=card.path;s.answer=null;s.resume=null;s.pause=false;show()
       }else next()
     };
     show();
     if(!s.pause)setTimeout(s.resume,guided?1300:900);
     return
   }
   if(s.type==='line'){
     const replies=entries(C.pos(C.board(path))).filter(([,to])=>entries(to).length);
     if(!replies.length||path.length>=80)s.done=true;
     else{s.found=[];path=path.concat(replies[Math.floor(Math.random()*replies.length)][0]);s.answer=null;s.bad='';s.comment='';s.hint=false}
   }
   show()
 }
 async function calculate(b,play=false){
   const guard=session,p=path;pending=true;show();
   let best;
   try{best=(await engineSearch(b.fen())).best}catch{}
   if(mode!=='opening'||p!==path||guard!==session)return;
   pending=false;
   if(!best?.moves?.length){error=t('engineUnavailable');render();return}
   const seq=[];
   for(const u of best.moves.slice(0,10)){try{seq.push(playUci(b,u).san)}catch{break}}
   if(play){path=path.concat(seq[0]);session.done=C.board(path).isGameOver()}
   else searchResult={seq,value:best.kind==='mate'?'#'+best.score:(best.score/100).toFixed(2)};
   show()
 }
 function gameReply(){
   const b=C.board(path);
   if(b.isGameOver()){session.done=true;show();return}
   const options=entries(C.pos(b));
   if(options.length){path=path.concat(options[Math.floor(Math.random()*options.length)][0]);session.done=C.board(path).isGameOver();show()}
   else calculate(b,true)
 }
 function choose(m){
   playMoveSound();
   if(session?.type==='game'){path=path.concat(m);gameReply()}
   else if(session)attempt(m);
   else go(path.concat(m),tab===1?1:0)
 }
 async function fill(gaps){
   const task=batch={lines:[],total:Math.min(gaps.length,5),running:true};
   show();
   for(const g of gaps.slice(0,5)){
     const b=C.board(g.path);
     const best=(await engineSearch(b.fen())).best;
     if(mode!=='opening'||batch!==task)return;
     if(best?.moves?.length)task.lines.push(g.path.concat(playUci(b,best.moves[0]).san));
     show()
   }
   task.running=false;show()
 }
 function guides(){
   return [
     [tr('意大利开局','義大利開局','Italian Game'),'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4', {
       3:tr('出马进攻 e5，同时腾出王翼易位的位置。','出馬進攻 e5，同時騰出王翼易位的位置。','Develop with tempo against e5 and clear the way to castle.'),
       5:tr('象沿斜线瞄准 f7，这个兵目前只有王保护。','象沿斜線瞄準 f7，這個兵目前只有王保護。','The bishop targets f7, a pawn defended only by the king.'),
       7:tr('c3 准备支援 d4。先想想黑马能攻哪一个兵。','c3 準備支援 d4。先想想黑馬能攻哪一個兵。','Prepare d4. Which pawn can the black knight attack now?'),
       9:tr('进攻黑象和 e5 兵，争夺中心。','進攻黑象和 e5 兵，爭奪中心。','Challenge the bishop and the e5 pawn together.')}],
     [tr('后翼弃兵','后翼棄兵',"Queen’s Gambit"),'d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O',{
       3:tr('用侧兵攻击中心兵。若黑方吃兵，白方可用 e4 占中心。','用側兵攻擊中心兵。若黑方吃兵，白方可用 e4 佔中心。','Trade a wing pawn for a central pawn. After ...dxc4, White can build a center with e4.'),
       7:tr('象牵制 f6 的马，先出象再走 e3。','象牽制 f6 的馬，先出象再走 e3。','Pin the f6 knight to the queen before e3 closes the diagonal.')}],
     [tr('西西里防御','西西里防禦','Sicilian Defense'),'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6',{
       2:tr('黑方用 c 兵控制 d4，保留两个中心兵。','黑方用 c 兵控制 d4，保留兩個中心兵。','Black contests d4 with the c-pawn and keeps both central pawns.'),
       8:tr('出马攻击 e4，迫使白方考虑防守。','出馬攻擊 e4，迫使白方考慮防守。','Develop the knight with an attack on e4.'),
       10:tr('控制 b5，准备在后翼推进。','控制 b5，準備在后翼推進。','Control b5 and prepare queenside expansion.')}],
     [tr('卡罗康防御','卡羅康防禦','Caro-Kann Defense'),'e4 c6 d4 d5 e5 Bf5 Nf3 e6',{
       4:tr('c6 支援 d5，黑方直接挑战白方中心。','c6 支援 d5，黑方直接挑戰白方中心。','The c6 pawn supports the challenge to White’s center.'),
       6:tr('趁兵链尚未封闭，把浅格象放到兵链外。','趁兵鏈尚未封閉，把淺格象放到兵鏈外。','Bring the light-squared bishop outside the pawn chain before ...e6.')}],
     [tr('歌剧院对局 · 1858','歌劇院對局 · 1858','Opera Game · 1858'),'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#',{
       13:tr('后同时攻击 b7 和 f7。','后同時攻擊 b7 和 f7。','The queen attacks both b7 and f7.'),
       23:tr('长易位一步完成护王和出车，车直指 d7。','長易位一步完成護王和出車，車直指 d7。','Castling connects the rook to the attack on d7.'),
       31:tr('弃后引开 d7 的马。谁能控制 d8？','棄后引開 d7 的馬。誰能控制 d8？','The queen draws the knight away from d7. Who controls d8 now?'),
       33:tr('象保护 d8，车完成将杀。','象保護 d8，車完成將殺。','The bishop guards d8, letting the rook deliver mate.')}]
   ]
 }
 // Keep parsing and the allocation of variation trees off the UI thread.
 function parseFile(file,text,settings,progress,signal){
   return new Promise((resolve,reject)=>{
     let worker,timer,settled=false;
     const finish=(error,result)=>{
       if(settled)return;
       settled=true;clearTimeout(timer);worker?.terminate();
       signal.removeEventListener('abort',cancel);
       if(error)reject(error);else resolve(result)
     };
     const cancel=()=>finish(new Error('cancelled'));
     signal.addEventListener('abort',cancel,{once:true});
     const wait=()=>{clearTimeout(timer);timer=setTimeout(()=>finish(new Error('timeout')),90000)};
     async function fallback(){
       worker?.terminate();worker=null;
       try{
         const source=file?await C.readPGN(file,settings.encoding):text;
         finish(null,settings.preview?C.previewBook(source,settings):await C.importBook(source,{...settings,signal,batch:2},(i,n,ticks,fraction)=>{
           if(signal.aborted||settled)throw Error('cancelled');
           wait();progress(i,n,ticks,fraction)
         }))
       }catch(e){finish(e)}
     }
     wait();
     try{
       worker=new Worker('opening-import-worker.js');
       let began=false;
       worker.onmessage=({data})=>{
         began=true;
         if(data.error)finish(Error(data.error));
         else if(data.result)finish(null,data.result);
         else{wait();progress(data.done,data.total,data.ticks,data.fraction)}
       };
       worker.onmessageerror=()=>finish(Error('PGN'));
       worker.onerror=e=>{e.preventDefault();if(!began)fallback();else finish(Error('PGN'))};
       worker.postMessage({file,text,settings});
     }catch{fallback()}
   })
 }
 async function commitImport(next){
   if(window.ChessCloud?.active)return ChessCloud.commitBooks(next);
   if(!db){localStorage.setItem(key,JSON.stringify(next));return}
   return new Promise((resolve,reject)=>{
     const tx=db.transaction('books','readwrite');
     tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('storage'));
     tx.objectStore('books').put(next,1)
   })
 }

 // Only retain parsed comment links for the currently open route.
 let annotatedRoute;
 function inlineMoves(route,text,ply){
   if(annotatedRoute?.route!==route)annotatedRoute={route,cache:new Map()};
   const cache=annotatedRoute.cache;
   if(!cache.has(ply))cache.set(ply,C.noteMoves(text,route.line,route.fen,ply));
   return cache.get(ply)
 }
 const catalogCache=new WeakMap();
 function catalog(b){
   const cached=catalogCache.get(b);
   if(cached&&cached.size===b.chapters.length&&cached.side===b.side&&cached.all===b.includeBranches)return cached;
   const groups=new Map(),lines=[],seen=new Set(),prefix=new Map(),branches=[];
   for(const [index,c] of b.chapters.entries()){
     const [group,...rest]=c.title.split(' · '),name=c.group|| (rest.length?group:tr('主章','主章','Main'));
     if(!groups.has(name))groups.set(name,[]);
     const section=groups.get(name);
     for(const [v,part] of [c,...(b.includeBranches?c.variations||[]:[])].entries()){
       const sig=part.line.join(' '),unique=(c.fen||c.diagram||'')+'\n'+name+'\n'+sig+'\n'+JSON.stringify(part.notes);
       if(seen.has(unique))continue;
       seen.add(unique);
       const moves=[],all=[];
       const notes=v?C.variationIndex(c).notes[v]:c.notes;
       // Keep annotated mistakes in the reader, without adding them to a recall queue.
       const limit=C.teachingLimit(part.line,notes,c.fen,b.side);
       const assign=()=>{if(v&&limit<=part.start)return;let node=prefix;if(c.fen){if(!node.has(c.fen))node.set(c.fen,new Map());node=node.get(c.fen)}part.line.slice(0,limit).forEach((m,p)=>{
         const isNew=!node.has(m);
         if(isNew)node.set(m,new Map());
         node=node.get(m);
         if(p%2===((c.fen?.split(' ')[1]||'w')===b.side?0:1)){all.push(p);if(isNew)moves.push(p)}
       })};
       if(v)branches.push(assign);else assign();
       const item={diagram:c.article&&C.validDiagram(c.diagram)?c.diagram:null,article:!!c.article,fen:c.fen,key:index+'.'+v,name,title:(c.caption||rest.join(' · ')||c.title)+(v?' · '+v:''),line:part.line,notes,moves,all,index,v};
       lines.push(item);section.push(item)
     }
   }
   for(const assign of branches)assign();
   const result={groups,lines,size:b.chapters.length,side:b.side,all:b.includeBranches};
   catalogCache.set(b,result);return result
 }
 let shelfGroup='',lesson=null,adding=false,term='';
 // Keep only the decision cursor here. The book already owns the PGN and annotations.
 // A small synchronous journal bridges reloads without cloning the whole library on each ply.
 let lessonSave,dirtyLesson;
 function flushLesson(){
   if(dirtyLesson)saveLesson(dirtyLesson.book,dirtyLesson.route)
 }
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)flushLesson()});
 function saveLesson(target,route){
   clearTimeout(lessonSave);dirtyLesson=null;
   if(window.ChessCloud?.active&&ChessCloud.saveOpeningProgress(saved,target,route))return;
   save()
 }
 function journalId(b){
   const signature=b.cloudId||JSON.stringify([b.name,b.side,b.chapters.length,b.chapters[0]?.line]);
   let h=2166136261;
   for(const c of signature)h=Math.imul(h^c.charCodeAt(0),16777619);
   return 'opening-resume-v1:'+(window.ChessCloud?.userId||'guest')+':'+(h>>>0)
 }
 function checkpoint(s){
   if(!s||s.kind==='read'||s.kind==='probe'||s.done)return;
   if(dirtyLesson&&(dirtyLesson.book!==book||dirtyLesson.route!==s.item.key))flushLesson();
   dirtyLesson={book,route:s.item.key};
   const {kind,p,q,initial,round,total,idx,guide,tip,correct,retry,intro,hasIntro}=s;
   const snapshot={feedback:s.feedback,alternate:s.alternate,elapsed:s.elapsed,attempts:s.attempts,mate:s.mate,demoIndex:s.demoIndex,taught:s.taught,failures:s.failures,kind,p,q,initial,round,total,idx,guide,tip,correct,retry,intro,hasIntro,
     key:s.item.key,chapter:!!shelfGroup,queue:s.remaining.length>0,side:book.side,
     line:s.item.line,fen:s.item.fen,errors:[...s.errors],pending:[...s.pending],
     firstPass:[...s.firstPass],streak:[...s.streak]};
   const reviewing=kind==='review',field=reviewing?'openingReview':'openingSession';
   book[field]={updated:Date.now(),snapshot};
   // Keep the per-line cursor when the active sidebar choice changes.
   const record=(book.progress??={})[s.item.key]??={};
   record[reviewing?'reviewCursor':'learnCursor']=book[field];
   try{localStorage.setItem(journalId(book)+(reviewing?':review':''),JSON.stringify({...book[field],record:book.progress?.[s.item.key]}))}catch{}
   clearTimeout(lessonSave);lessonSave=setTimeout(flushLesson,1800)
 }
 function endCheckpoint(reviewing,x){
   const record=book.progress?.[x.key];
   if(record)delete record[reviewing?'reviewCursor':'learnCursor'];
   clearTimeout(lessonSave);
   book[reviewing?'openingReview':'openingSession']={updated:Date.now()};
   try{localStorage.removeItem(journalId(book)+(reviewing?':review':''))}catch{}
 }
 function restoreCheckpoint(b,cat,reviewing=false){
   if(!cat)return;
   const field=reviewing?'openingReview':'openingSession',id=journalId(b)+(reviewing?':review':'');
   let recent;
   try{recent=JSON.parse(localStorage.getItem(id))}catch{}
   if(recent?.updated>(b[field]?.updated||0)){
     const k=recent.snapshot?.key;
     // A newer timestamp alone cannot establish that this journal belongs to this line.
     if(/^\d+\.\d+$/.test(k)&&reviewing===(recent.snapshot.kind==='review')&&validCheckpoint(b,cat,recent)){
       if(recent.record&&!(b.progress?.[k]?.last>=recent.updated))(b.progress??={})[k]=recent.record;
       b[field]={updated:recent.updated,snapshot:recent.snapshot}
     }
   }
   return validCheckpoint(b,cat,b[field])
 }
 function validCheckpoint(b,cat,checkpoint,item){
   const a=checkpoint?.snapshot;
   if(!a||a.side!==b.side||!['learn','extra','review','mistakes'].includes(a.kind))return;
   const x=item||cat.lines.find(y=>y.key===a.key),r=b.progress?.[a.key];
   if(!x||x.key!==a.key||r?.paused||r?.last>checkpoint.updated||x.fen!==a.fen||
     !Array.isArray(a.line)||x.line.join(' ')!==a.line.join(' ')||!Array.isArray(a.q)||!Array.isArray(a.initial)||
     ![a.firstPass,a.streak].every(pairs=>Array.isArray(pairs)&&pairs.every(pair=>Array.isArray(pair)&&pair.length===2))||
     ![a.pending,a.errors].every(values=>Array.isArray(values)&&values.every(p=>a.initial.includes(p)))||
     !a.initial.every(p=>x.all.includes(p))||!a.q.every(p=>a.initial.includes(p))||
     !Number.isInteger(a.q[a.idx])||a.p!==a.q[a.idx]+Number(!!a.correct))return;
   return {item:x,cursor:a}
 }
 if(typeof document!=='undefined')document.addEventListener('keydown',e=>{
   if(e.defaultPrevented||mode!=='opening'||tab!==6||!lesson||e.altKey||e.ctrlKey||e.metaKey||e.repeat||
      document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return;
   if(e.key!=='Escape'&&app.querySelector('.ac-open'))return;
   const nav=app.querySelector('.ac-inline-nav,.ac-seek');
   const inline=nav?.classList.contains('ac-inline-nav'),buttons=nav?.querySelectorAll('button');
   let target;
   if(e.key==='ArrowRight')target=buttons?.[inline?1:2]||app.querySelector('.ac-intro-next,.ac-recall');
   if(e.key==='ArrowLeft')target=buttons?.[inline?0:1]||app.querySelector('.ac-replay');
   if(!inline&&e.key==='Home')target=buttons?.[0];
   if(!inline&&e.key==='End')target=buttons?.[3];
   if(e.key==='Escape'){
     if(app.querySelector('.ac-open'))target=app.querySelector('.ac-menu-close');
     else if(inline)target=buttons[2];
     else if(lesson.parent)target=app.querySelector('.ac-foot button');
     else if(lesson.origin||lesson.done&&lesson.browsing)target=app.querySelector('.eg-book-switch')
   }
   if(target){e.preventDefault();target.click()}
 });
 let reviewTimer,historyBoard,outline;
 function takePractice(){
   if(!window.ChessCloud?.active)return;
   flushLesson();
   const fresh=ChessCloud.takeOpenings(saved,data);
   if(!fresh?.books?.length)return;
   const previous=book?.cloudId;
   data=fresh;book=data.books.find(b=>b.cloudId===previous)||data.books[data.active]||data.books[0];
   data.active=data.books.indexOf(book)
 }
 function library(){
   if(!lesson&&!adding)takePractice();
   clearTimeout(reviewTimer);historyBoard?.destroy();historyBoard=null;
   const prefs=OpeningOptions.settings();
   const T=tr,lib=T('我的课程','我的課程','My courses'),learn=T('学习新路线','學習新路線','Learn new lines'),daily=T('到期复习','到期複習','Due review'),again=T('提前复习','提前複習','Practice again'),read=T('读谱','讀譜','Read'),back=T('返回','返回','Back'),nextText=T('下一步','下一步','Next'),finish=T('完成','完成','Done');
   const btn=(s,f,on=false)=>button(s,f,on?'button':'obbtn'),div=(c,...kids)=>{const a=make('div',c);a.append(...kids);return a};
   const row=(...kids)=>div('obrow',...kids),label=x=>make('span','',x),title=x=>make('h3','',x);
   app.classList.add('academy');
   const chapterText=T('章节','章節','Chapters'),lineText=T('路线','路線','Lines');
   const meter=(n,total)=>{const a=make('progress','ac-meter');a.max=total||1;a.value=n;a.setAttribute('aria-label',n+' / '+total);return a};
   const cover=side=>{const el=div('ac-cover'),piece=make('img');piece.alt='';piece.src='images/staunton/piece/Basic/'+(side==='b'?'Black':'White')+'-Knight.webp';el.append(piece);return el};
   const exit=()=>{if(lesson&&!lesson.done&&!['read','probe'].includes(lesson.kind))saveLesson(book,lesson.item.key);lesson=null;adding=false;show()},home=()=>{shelfGroup=term='';exit()};
   const header=div('course-heading',title(lesson?.item.title||shelfGroup||lib),btn(lesson||shelfGroup||adding?'‹ '+back:T('高级工具','進階工具','Advanced tools'),()=>lesson?exit():shelfGroup||adding?home():go()));
   header.classList.add('ac-header');
   app.append(header);
   const wrap=div('obbody study-library');app.append(wrap);
   if(adding){
     wrap.classList.add('ac-import');
     const file=make('input');file.type='file';file.multiple=true;file.accept='.pgn,.txt';file.className='ac-file';
     const selectPGN=Studio.L('选择 PGN 文件','選擇 PGN 檔案','Choose PGN files','Vybrat soubory PGN','Valitse PGN-tiedostot','Выбрать файлы PGN','Wybierz pliki PGN','PGN-Dateien auswählen','PGNファイルを選択');
     const picker=make('label','ac-pgn-picker'),chosen=make('span','ac-pgn-name');
     file.setAttribute('aria-label',selectPGN);
     chosen.setAttribute('aria-live','polite');
     picker.append(file,make('span','',selectPGN),chosen);
     const side=make('select'),group=make('select'),area=make('textarea'),branches=make('input'),status=make('p');
     branches.type='checkbox';area.placeholder=T('或在这里粘贴 PGN 棋谱','或在這裡貼上 PGN 棋譜','Or paste PGN here');
     for(const [k,v] of [['w',white()],['b',black()]])side.add(new Option(v,k));
     for(const k of ['Auto','White','Black','Event','Site'])group.add(new Option(({Auto:T('自动','自動','Auto'),White:white(),Black:black(),Event:T('赛事','賽事','Event'),Site:T('地点','地點','Site')})[k],k));
     const encoding=make('select'),encodingName=Studio.L('文件编码','檔案編碼','File encoding','Kódování souboru','Merkistökoodaus','Кодировка файла','Kodowanie pliku','Dateikodierung','文字コード');
     encoding.setAttribute('aria-label',encodingName);
     for(const k of ['auto','utf-8','windows-1252','windows-1251','gb18030','big5','shift_jis'])encoding.add(new Option(k==='auto'?T('自动','自動','Auto'):k.toUpperCase(),k));
     const L=Studio.L;
     const from=L('起始记录','起始記錄','First record','První záznam','Ensimmäinen tietue','Первая запись','Pierwszy zapis','Erster Eintrag','開始番号');
     const to=L('结束记录','結束記錄','Last record','Poslední záznam','Viimeinen tietue','Последняя запись','Ostatni zapis','Letzter Eintrag','終了番号');
     const all=L('全部章节','全部章節','All chapters','Všechny kapitoly','Kaikki luvut','Все главы','Wszystkie rozdziały','Alle Kapitel','すべての章');
     const limits=div('ac-range'),chapter=make('select','ac-sections'),indexes=[from,to].map(name=>{
       const input=make('input'),holder=make('label','',name);
       input.type='number';input.inputMode='numeric';input.min='1';input.step='1';
       holder.append(input);limits.append(holder);return input
     });
     chapter.setAttribute('aria-label',all);
     let preview,info;
     function resetIndex(){
       preview?.abort();info=null;chapter.hidden=true;chapter.replaceChildren();
       limits.hidden=true;
       for(const el of indexes){el.value='';el.removeAttribute('max')}
     }
     function choose(){
       limits.hidden=chapter.selectedIndex>0;
       indexes.forEach(el=>el.value='')
     }
     chapter.onchange=choose;
     function showIndex(result){
       info=result;chapter.hidden=false;
       chapter.add(new Option(all+' · '+info.total,''));
       const fragment=document.createDocumentFragment();
       if(info.groups.length>1&&info.groups.length<=2000)
         info.groups.forEach(([name,n],i)=>fragment.append(new Option((name||'—')+' · '+n,String(i))));
       chapter.append(fragment);
       limits.hidden=info.total===1;
       indexes.forEach((el,i)=>{el.max=info.total;el.placeholder=i?info.total:1})
     }
     async function inspect(){
       resetIndex();
       if(file.files.length>1||(!file.files.length&&!area.value.trim()))return;
       preview=new AbortController();
       const session=preview,{signal}=session;
       const guard=new MutationObserver(()=>{if(!file.isConnected)session.abort()});
       guard.observe(app,{childList:true});
       try{
         const result=await parseFile(file.files[0],area.value,{preview:true,field:group.value,encoding:encoding.value},()=>{},signal);
         if(signal.aborted||!file.isConnected||!result.total)return;
         showIndex(result)
       }catch{/* Leave the regular importer available for errors and retries. */}
       finally{guard.disconnect()}
     }
     file.onchange=()=>{
       const names=Array.from(file.files,f=>f.name);
       chosen.textContent=(names.length>1?names.length+' · ':'')+names.slice(0,2).join(' · ')+(names.length>2?' …':'');
       inspect()
     };
     group.onchange=encoding.onchange=inspect;
     area.oninput=()=>{if(!file.files.length)resetIndex()};
     area.onchange=()=>{if(!file.files.length)inspect()};
     resetIndex();
     const meter=make('progress','ac-meter'),details=make('details'),log=make('pre');
     const summary=make('summary');details.append(summary,log);
     const abort=btn(T('取消','取消','Cancel'),()=>controller?.abort());
     let controller;
     meter.hidden=details.hidden=abort.hidden=true;
     status.setAttribute('role','status');
     const submit=btn(T('导入课程','匯入課程','Import course'),async()=>{
       if(submit.disabled)return;
       const selected=[...file.files],colour=side.value,field=group.value,include=branches.checked;
       if(!selected.length&&!area.value.trim()){status.textContent=T('请选择棋谱','請選擇棋譜','Choose a PGN');return}
       preview?.abort();
       const groupName=info?.groups[chapter.value]?.[0];
       const [first,last]=indexes.map(el=>el.value?Number(el.value):undefined);
       if(info&&(!indexes.every(el=>el.checkValidity())||(first??1)>(last??info.total))){
         status.textContent=from+' ≤ '+to+' · 1–'+info.total;return
       }
       const range=groupName!=null?' · '+(groupName||'—'):first||last?' · '+(first||1)+'–'+(last||info.total):'';
       controller=new AbortController();
       const {signal}=controller,inputs=selected.length?selected:[null],added=[],warnings=[],failed=[];
       const observer=new MutationObserver(()=>{if(!submit.isConnected)controller.abort()});
       observer.observe(app,{childList:true});
       const fields=[file,side,group,area,branches,encoding,chapter,...indexes,submit];
       fields.forEach(x=>x.disabled=true);abort.hidden=meter.hidden=false;details.hidden=true;
       meter.max=inputs.length;meter.value=0;
       // Keep navigation from discarding a worker result just before commit.
       const busy=make('dialog','ac-import-progress');
       const stop=()=>{if(!abort.hidden)controller.abort()};
       busy.setAttribute('aria-label',submit.textContent);
       busy.addEventListener('cancel',e=>{e.preventDefault();stop()});
       busy.append(title(submit.textContent),status,meter,abort);
       wrap.append(busy);busy.showModal();
       function describeIssue(issue){
         const [,prefix='',reason]=/^(#\d+ · )?([\s\S]*)$/.exec(issue);
         if(reason==='PGN')return prefix+L('没有可读的棋谱','沒有可讀的棋譜','No readable game','Nečitelná partie','Ei luettavaa peliä','Нет читаемой партии','Nie można odczytać partii','Keine lesbare Partie','読み取れる棋譜がありません');
         if(reason.startsWith('Invalid FEN'))return prefix+L('跳过无效的起始局面','略過無效的起始局面','Skipped invalid starting position','Neplatná výchozí pozice přeskočena','Virheellinen alkuasema ohitettu','Недопустимая начальная позиция пропущена','Pominięto błędną pozycję początkową','Ungültige Startstellung übersprungen','無効な初期局面をスキップしました');
         if(reason.startsWith('Invalid move: '))return prefix+L('无法解析走法','無法解析走法','Unrecognized move','Nerozpoznaný tah','Tuntematon siirto','Неизвестный ход','Nierozpoznany ruch','Unbekannter Zug','解釈できない指し手')+' · '+reason.slice(14);
         if(reason==='main line only')return prefix+L('仅保留主线','僅保留主線','Only the main line was kept','Zachována jen hlavní varianta','Vain pääjatko säilytettiin','Сохранён только главный вариант','Zachowano tylko wariant główny','Nur Hauptvariante übernommen','本譜のみ保存しました');
         if(reason==='PGN …')return prefix+L('原文不完整，已保留可读部分','原文不完整，已保留可讀部分','Incomplete record, readable part kept','Neúplný záznam, čitelná část zachována','Vajaa tietue, luettava osa säilytettiin','Сохранена читаемая часть неполной записи','Zachowano czytelną część niepełnego zapisu','Unvollständiger Eintrag, lesbarer Teil übernommen','不完全な棋譜の読み取れる部分を保存しました');
         if(reason==='RAV'||reason==='PGN {…}')return prefix+L('已修复评注格式','已修復評註格式','Annotation formatting repaired','Formát komentáře opraven','Kommentin muotoilu korjattiin','Формат комментария исправлен','Poprawiono format komentarza','Kommentarformat korrigiert','注釈の書式を修正しました');
         if(reason==='diagram')return prefix+L('只读局面图','唯讀局面圖','Read-only diagram','Diagram pouze ke čtení','Vain katseltava asema','Диаграмма для чтения','Diagram tylko do odczytu','Diagramm zum Lesen','閲覧専用の局面図');
         if(reason==='article-null')return prefix+L('空着演示，仅供阅读','空著示範，僅供閱讀','Null move example saved for reading','Ukázka s nulovým tahem pouze pro čtení','Nollasiirtoesimerkki vain luettavaksi','Пример с нулевым ходом только для чтения','Przykład z pustym ruchem tylko do czytania','Beispiel mit Nullzug nur zum Lesen','パスを含む例は閲覧専用です');
       if(reason==='Null move')return prefix+L('无法训练空着','無法訓練空著','Null moves cannot be trained','Nulový tah nelze trénovat','Nollasiirtoa ei voi harjoitella','Нулевой ход нельзя тренировать','Nie można ćwiczyć pustego ruchu','Nullzüge sind nicht trainierbar','パスは練習できません');
         if(!prefix)return reason;
         const fallback=L('请核对变例','請核對變例','Check variation','Zkontrolujte variantu','Tarkista muunnelma','Проверьте вариант','Sprawdź wariant','Variante prüfen','変化を確認してください');
         return prefix+reason.split(', ').map(token=>{
           let label=fallback;
           if(/^\d+\.+Z0$/.test(token))
             label=L('空着之后的走法仅供阅读','空著之後的走法僅供閱讀','Moves after a null move are for reading only','Tahy po nulovém tahu jsou jen ke čtení','Nollasiirron jatko on vain luettavaksi','После нулевого хода продолжение доступно только для чтения','Ruchy po pustym ruchu są tylko do odczytu','Fortsetzung nach Nullzug nur zum Lesen','パス後の手順は閲覧のみです');
           else if(/^[a-zA-Z0-9+#=!?-]+\.\d+\./.test(token))
             label=L('走法粘连，后半段保留在评注里','走法連寫，後半段保留在評註裡','Joined moves. Continuation kept as a note','Spojené tahy. Pokračování je v komentáři','Yhteen kirjoitetut siirrot. Jatko on kommentissa','Ходы написаны слитно. Продолжение в комментарии','Połączone ruchy. Dalszy ciąg w komentarzu','Zusammengeschriebene Züge. Fortsetzung im Kommentar','指し手が連結されています。続きはコメントに保存しました');
           else if(/^\d+\.+[a-zA-Z]/.test(token))
             label=L('变例从此处停止训练','變化從此處停止訓練','Variation practice stops before this move','Procvičování končí před tímto tahem','Harjoitus päättyy ennen tätä siirtoa','Тренировка заканчивается перед этим ходом','Ćwiczenie kończy się przed tym ruchem','Übung endet vor diesem Zug','この手の直前で練習が終了します');
           return label+' · '+token
         }).join(' / ')
       }
       const showReport=()=>{
         const items=failed.concat(warnings);
         details.hidden=!items.length;
         summary.textContent=T('导入详情','匯入詳情','Import details')+' · '+items.length;
         const populate=()=>{if(details.open&&!log.textContent)log.textContent=items.join('\n')};
         log.textContent='';details.ontoggle=populate;populate()
       };
       try{
         for(const [index,f] of inputs.entries()){
           const name=f?.name||'PGN',prefix=(index+1)+' / '+inputs.length+' · '+name;
           status.textContent=prefix;meter.value=index;
           try{
             const result=await parseFile(f,f?'':area.value,{filename:f?.name.replace(/\.pgn$/i,''),side:colour,field:groupName!=null?info.field:field,first,last,groupName,include,batch:8,encoding:encoding.value},(i,n,ticks,fraction=0)=>{
               meter.value=Math.max(meter.value,index+(i+fraction)/n);
               status.textContent=prefix+' · '+i+' / '+n+(ticks?' · '+T('解析中','解析中','Parsing')+' '+Math.floor(100*fraction)+'%':'');
             },signal);
             if(signal.aborted)return;
             const b=result.book;b.guidedPreview=true;if(range)b.name+=range;
             const same=x=>x.side===colour&&x.name===b.name&&x.chapters?.length===b.chapters.length&&x.chapters.every((c,i)=>{
               const y=b.chapters[i];
               return c.diagram===y.diagram&&c.fen===y.fen&&c.title===y.title&&c.line.join(' ')===y.line.join(' ')&&JSON.stringify([c.notes,c.variations])===JSON.stringify([y.notes,y.variations])
             });
             if(data.books.some(same)||added.some(same)){failed.push(prefix+' · '+T('已存在','已存在','Already imported'));continue}
             added.push(b);
             for(const warning of result.warnings)warnings.push(prefix+' '+describeIssue(warning));
           }catch(e){
             if(signal.aborted)return;
             const reason=e.message==='timeout'?T('解析超时，请拆分文件','解析逾時，請拆分檔案','Timed out. Split the PGN.'):describeIssue(e.message);
             failed.push(prefix+' · '+reason)
           }
         }
         if(signal.aborted)return;
         meter.value=inputs.length;showReport();
         if(!added.length){status.textContent=T('未导入新课程','未匯入新課程','No new courses')+' · '+failed[0];details.open=true;return}
         abort.hidden=true;
         status.textContent=T('正在保存课程…','正在儲存課程…','Saving courses…');
         await new Promise(resolve=>setTimeout(resolve,30));
         if(signal.aborted)return;
         const next={...data,active:data.books.length,books:data.books.concat(added)};
         await commitImport(next);
         data=next;book=added[0];saveChoice(book);flipped=false;
         if(!submit.isConnected)return;
         const report=T('已导入','已匯入','Imported')+' '+added.length+' / '+inputs.length+' · '+added.reduce((n,b)=>n+b.chapters.filter(c=>!c.article).length,0)+' '+T('条主线','條主線','main lines');
         home();
         const notice=div('ac-import-result',make('strong','',report),details);
         app.querySelector('.study-library')?.prepend(notice);
       }catch(e){
         status.textContent=coachText('saveWarning')+' · '+e.message;
       }finally{
         observer.disconnect();
         if(busy.open)busy.close();
         if(submit.isConnected)submit.after(status,meter,abort);
         busy.remove();
         if(signal.aborted)status.textContent=T('已取消导入','已取消匯入','Import cancelled');
         fields.forEach(x=>x.disabled=false);abort.hidden=meter.hidden=true;
       }
     },true);
     const options=make('details');
     options.append(make('summary','',T('分章与旁线','分章與旁線','Chapters and variations')),row(label(T('分章字段','分章欄位','Group chapters by')),group),row(label(encodingName),encoding),row(branches,label(T('将旁线单独列为练习','將旁線單獨列為練習','Train variations separately'))));
     wrap.captureView=()=>({files:file.files,name:chosen.textContent,text:area.value,side:side.value,field:group.value,encoding:encoding.value,branches:branches.checked,open:options.open,info,group:chapter.value,range:indexes.map(input=>input.value)});
     wrap.restoreView=state=>{
       if(state.files.length)file.files=state.files;
       chosen.textContent=state.name;area.value=state.text;side.value=state.side;
       group.value=state.field;encoding.value=state.encoding;branches.checked=state.branches;options.open=state.open;
       if(!state.info){inspect();return}
       showIndex(state.info);
       chapter.value=state.group;
       limits.hidden=chapter.selectedIndex>0||info.total===1;
       indexes.forEach((input,i)=>input.value=state.range[i])
     };
     wrap.append(title(T('导入开局课程','匯入開局課程','Import an opening course')),picker,area,row(label(T('执棋方','執棋方','Play as')),side),options,chapter,limits,submit,status,meter,abort,details);return
   }
   const books=data.books.filter(x=>x.chapters?.length);
   if(!books.includes(book)&&books.length){book=books[0];data.active=data.books.indexOf(book)}
   const cat=books.length?catalog(book):null;
   const resumes=lesson?[]:[restoreCheckpoint(book,cat),restoreCheckpoint(book,cat,true)].filter(Boolean);
   const steps=x=>book.allMoves?x.all:x.moves;
   const state=x=>{
     const r=book.progress?.[x.key]||{};
     const due=C.reviewDate(r,steps(x));
     return due===r.due?r:{...r,due}
   };
   const dueSteps=x=>C.duePlies(state(x),steps(x));
   const pendingSummary=list=>lineText+' · '+list.length+'   /   '+Studio.L('走法','走法','Moves','Tahy','Siirrot','Ходы','Ruchy','Züge','手数')+' · '+list.reduce((n,x)=>n+dueSteps(x).length,0);
   const due=x=>state(x).due<=Date.now()&&!state(x).paused,unseen=x=>!state(x).due&&!state(x).paused&&steps(x).length;
   const unread=x=>x.article&&!state(x).readAt&&!state(x).paused;
   const queue=(list,reviewing)=>{const q=list.filter(x=>reviewing?due(x)&&steps(x).length:unseen(x)||unread(x));return reviewing?q.sort((a,b)=>book.learnOrder?(state(a).first||state(a).last)-(state(b).first||state(b).last):state(a).due-state(b).due):q};
   function resumeRoute(item,a,remaining){
     lesson={...a,item,remaining,firstPass:new Map(a.firstPass),errors:new Set(a.errors),
       pending:new Set(a.pending),streak:new Map(a.streak)};
     show()
   }
   function begin(x,kind,remaining=[],focus){
     if(kind==='learn'||kind==='review'||kind==='extra'||kind==='mistakes'){
       const cursor=state(x)[kind==='review'?'reviewCursor':'learnCursor'];
       if(cursor?.snapshot?.kind===kind&&validCheckpoint(book,cat,cursor,x))return resumeRoute(x,cursor.snapshot,remaining)
     }
     if(x.article){
       lesson={item:x,kind:'read',p:0,remaining,articleStudy:kind==='learn'};show();return
     }
     const q=focus!==undefined?[focus]:kind==='mistakes'?misses(x):kind==='review'?dueSteps(x):steps(x),p=kind==='read'?0:q[0];
     if(kind!=='read'&&!q.length)return;
     const intro=kind==='learn'&&book.guidedPreview&&prefs.intro&&(x.notes?.[0]||'').replace(/\[[^\]]*\]/g,'').trim().length>=100;
     lesson={item:x,kind,remaining,intro,hasIntro:intro,p,q,initial:q,round:1,total:kind==='learn'?(book.reps||3):1,idx:0,guide:kind==='learn',errors:new Set(),pending:new Set(),firstPass:new Map(),streak:new Map(),tip:0};show()
   }
   function train(list,r){const [x,...others]=queue(list,r);if(x)begin(x,r?'review':'learn',others)}
   const misses=x=>(state(x).errors||[]).filter(p=>x.all.includes(p));
   const difficult=T('错招重练','錯招重練','Difficult moves');
   const progress=x=>(book.progress??={})[x.key]??={};
   if(lesson){
     const s=lesson,x=s.item,reading=s.done||s.kind==='read';
     const demoIndex=s.guide&&s.demoIndex>=s.idx&&s.demoIndex<s.q?.length?s.demoIndex:s.idx;
     const ply=s.intro?0:s.guide&&book.guidedPreview?s.q[demoIndex]:s.p;
     const pathToBoard=x.line.slice(0,ply);
     const alternative=(s.correct||s.done&&!s.browsing)&&s.mate?.ply===ply-1&&s.mate?.san?.endsWith('#');
     if(alternative)pathToBoard[ply-1]=s.mate.san;
     const b=C.board(pathToBoard,x.fen),last=b.history({verbose:true}).pop(),colour=book.side==='w'?'white':'black',expected=x.line[ply];
     const delay={normal:850,slow:1600,fast:360}[prefs.speed]||850;
     const quizDelay={normal:650,slow:1300,fast:300}[prefs.quiz]||650;
     checkpoint(s);
     const holder=div('course-board-holder'),panel=div('course-panel ob'),body=div('obbody');
     const group=cat.groups.get(x.name)||[],trainable=group.filter(y=>steps(y).length||y.article),finished=trainable.filter(y=>state(y).due||state(y).readAt).length;
     // Heading fallbacks often contain the entire variation. Keep them in the reader.
     const blind=!reading&&!s.guide;
     const safeName=(name,fallback)=>!reading&&/\b(?:[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]|O-O|0-0)\b/i.test(name)?fallback:name;
     const menu=div('ac-menu'),rail=div('ac-rail',div('ac-brand',cover(book.side),title(safeName(book.name,lib))),div('ac-category',label(safeName(x.name,chapterText)),make('strong','',finished+' / '+trainable.length)),meter(finished,trainable.length),menu);
     const stage=div('reader-stage',holder),grid=div('course-grid reader-grid',stage,panel),layout=div('ac-layout',rail,grid);
     layout.classList.toggle('is-review',s.kind==='review'||s.kind==='mistakes');
     const tabs=div('reader-tabs');
     for(const [text,review] of [[learn,false],[daily,true]]){
       const list=queue(group,review);
       const choice=btn(!review&&list.length&&list.every(y=>y.article)?read:text+' · '+list.filter(y=>!y.article).length,()=>train(group,review));
       choice.className='reader-tab'+(!reading&&s.kind===(review?'review':'learn')?' selected':'');
       choice.disabled=!list.length;tabs.append(choice)
     }
     rail.prepend(tabs);
     if(cat.groups.size>1){
       const chooser=make('select','reader-picker');
       chooser.setAttribute('aria-label',chapterText);
       for(const [name,lines] of cat.groups)if(lines.length)chooser.add(new Option(safeName(name,chapterText+' '+(chooser.length+1)),name));
       chooser.value=x.name;
       chooser.onchange=()=>{shelfGroup=chooser.value;begin(cat.groups.get(shelfGroup)[0],'read')};
       rail.insertBefore(chooser,rail.querySelector('.ac-category'))
     }
     wrap.replaceWith(layout);
     const wide=matchMedia('(min-width:1080px) and (orientation:landscape),(min-width:1201px)');
     const dismiss=()=>{layout.classList.remove('ac-open');updateMenu();toggleMenu.focus({preventScroll:true})};
     const shade=btn('',dismiss);
     shade.className='ac-menu-shade';shade.setAttribute('aria-label',back);
     layout.append(shade);
     const toggleMenu=btn('☰  '+lineText,()=>{
       if(wide.matches)outline=layout.classList.contains('ac-fold');
       else layout.classList.toggle('ac-open');
       updateMenu();fitBoard()
     });
     function updateMenu(){
       const expanded=outline??(group.length>1||!['review','mistakes','extra'].includes(s.kind));
       layout.classList.toggle('ac-fold',!expanded);
       grid.inert=!wide.matches&&layout.classList.contains('ac-open');
       if(grid.inert)rail.querySelector('.ac-menu-close')?.focus({preventScroll:true});
       toggleMenu.setAttribute('aria-expanded',String(wide.matches?expanded:layout.classList.contains('ac-open')))
     }
     const resize=()=>{if(wide.matches)layout.classList.remove('ac-open');updateMenu()};
     const watch=new ResizeObserver(()=>{if(!layout.isConnected)watch.disconnect();else resize()});
     watch.observe(layout);
     updateMenu();
     toggleMenu.classList.add('ac-toggle');header.prepend(toggleMenu);
     const closeMenu=btn('×',dismiss);
     closeMenu.setAttribute('aria-label',back);closeMenu.classList.add('ac-menu-close');
     tabs.append(closeMenu);
     const pos=group.findIndex(y=>y.key===x.key);
     const routeName=(y,n)=>{
       const numbered=T('路线','路線','Line')+' '+(n+1);
       return blind?numbered:safeName(y.title,numbered)
     };
     if(!reading)header.querySelector('h3').textContent=blind?lineText:safeName(x.title,lineText);
     const jump=y=>{if(y===x){dismiss();return}
       const kind=reading||!steps(y).length||state(y).paused?'read':due(y)?'review':state(y).due?'extra':'learn';
       begin(y,kind)
     };
     let activeLink;
     function listRoutes(start){
       menu.replaceChildren();
       if(start>0)menu.append(btn('↑ '+T('上一页','上一頁','Previous'),()=>listRoutes(Math.max(0,start-60))));
       group.slice(start,start+60).forEach((y,j)=>{
         const link=btn('',()=>jump(y)),r=state(y);
         link.className='ac-link';link.title=routeName(y,start+j);
         link.append(make('small','',String(start+j+1).padStart(2,'0')),label(link.title),label(r.paused?'Ⅱ':r.learnCursor||r.reviewCursor?'▶':due(y)?'↻':r.due||r.readAt?'✓':'○'));
         if(x.key===y.key){activeLink=link;link.setAttribute('aria-current','step')}
         menu.append(link)
       });
       if(start+60<group.length)menu.append(btn('↓ '+nextText,()=>listRoutes(start+60)));
       requestAnimationFrame(()=>{if(activeLink?.isConnected)menu.scrollTop=activeLink.offsetTop-menu.clientHeight*.38})
     }
     listRoutes(Math.floor(Math.max(0,pos)/60)*60);
     const toolbar=div('ac-foot'),top=div('ac-context',label(x.name),make('strong','',pos>=0?(pos+1)+' / '+group.length:''));
     app.classList.add('ac-workspace');
     const heading=header.querySelector('h3');
     heading.title=heading.textContent;
     toggleMenu.setAttribute('aria-label',lineText);
     toggleMenu.title=lineText;toggleMenu.textContent='☰';
     const close=header.lastElementChild;close.setAttribute('aria-label',close.textContent);
     close.title=close.textContent;close.classList.add('ac-close');
     const count=pos>=0&&group.length>1?(pos+1)+' / '+group.length:'';
     if(count)heading.prepend(make('small','ac-location',count+'   '));
     // Keep the board fixed while letting touch users read a truncated heading.
     const measureTitle=()=>{
       if(heading.getAttribute('aria-expanded')==='true')return;
       if(heading.scrollHeight>heading.clientHeight+1){
         heading.tabIndex=0;
         heading.setAttribute('role','button');
         heading.setAttribute('aria-expanded','false')
       }else for(const attr of ['tabindex','aria-expanded','role'])heading.removeAttribute(attr)
     };
     const toggleTitle=()=>{
       if(!heading.hasAttribute('aria-expanded'))return;
       const expand=heading.getAttribute('aria-expanded')!=='true';
       heading.setAttribute('aria-expanded',String(expand));
       if(!expand)heading.scrollTop=0
     };
     heading.onclick=toggleTitle;
     heading.onkeydown=e=>{
       if(e.key==='Enter'||e.key===' '||e.key==='Escape'&&heading.getAttribute('aria-expanded')==='true'){
         e.preventDefault();toggleTitle()
       }
     };
     heading.onblur=()=>{if(heading.getAttribute('aria-expanded')==='true')toggleTitle()};
     const titleObserver=new ResizeObserver(()=>{
       if(!heading.isConnected)titleObserver.disconnect();else measureTitle()
     });
     titleObserver.observe(heading);
     top.replaceChildren(header,OpeningOptions.control());
     panel.classList.add('ac-panel');panel.append(top,body,toolbar);
     if(!reading&&s.kind!=='probe'){
       top.append(Courses.bookControl(false,()=>{
         if(blind&&!s.correct){markForReplay();checkpoint(s)}
         lesson={kind:'read',item:x,p:ply,remaining:[],origin:s};show()
       }))
     }
     if(s.origin){
       const resumePlay=()=>{lesson=s.origin;show()};
       const toggle=Courses.bookControl(true,resumePlay);
       top.append(toggle);
       toolbar.append(btn(toggle.title,resumePlay,true))
     }
     if(!reading)stage.append(div('reader-nav training-meter',meter(s.idx+(s.correct?1:0),s.q.length)));
     if(s.kind==='read'&&!s.origin&&!s.parent&&!x.article){
       const prev=btn('‹ '+T('上一条','上一條','Previous line'),()=>jump(group[pos-1])),nxt=btn(T('下一条','下一條','Next line')+' ›',()=>jump(group[pos+1]));
       prev.disabled=pos<=0;nxt.disabled=pos<0||pos+1>=group.length;if(group.length>1)toolbar.append(prev,nxt)
     }
     function advance(){
       if(s.kind==='review'&&s.retry){
         const ply=s.q[s.idx];
         // Each missed decision needs two clean recalls. The immediate correction never counts.
         if(!s.pending.has(ply)){
           const count=(s.streak.get(ply)||0)+1;
           s.streak.set(ply,count);
           if(count<2)s.pending.add(ply)
         }
       }
       s.tip=0;s.feedback='';s.alternate=false;s.failures=0;s.idx++;
       if(s.idx>=s.q.length){
         if(s.round<s.total){s.idx=0;s.round++}
         else if(s.pending.size){s.q=[...s.pending];s.pending.clear();s.idx=0;s.retry=true}
         else{
           if(s.kind==='learn'||s.kind==='review'){
             C.schedule(progress(x),steps(x),s.initial,s.errors,Date.now(),book.scheduleHours)
           }
           progress(x).errors=[...new Set([...misses(x).filter(i=>!s.initial.includes(i)),...s.pending])];endCheckpoint(s.kind==='review',x);saveLesson(book,x.key)
           s.done=true;show();return
         }
       }
       s.p=s.q[s.idx];s.guide=!s.retry&&s.kind==='learn'&&s.round===1&&s.idx>=(s.taught||0);show()
     }
     // Track first-pass accuracy separately from moves still needing an unaided replay.
     const independent=s.kind!=='learn'||!book.guidedPreview||s.round>1||s.total===1;
     function markForReplay(){
       if(independent&&!s.firstPass.has(s.p))s.firstPass.set(s.p,false);
       s.errors.add(s.p);s.pending.add(s.p);s.streak.delete(s.p);
       if(s.kind!=='probe'){
         progress(x).errors=[...new Set([...misses(x),s.p])]
       }
     }
     function answer(m){
       if(!holder.isConnected||s!==lesson||!active||holder.classList.contains('ac-frozen'))return;
       const record=failed=>{
         if(s.kind==='probe')return;
         const r=progress(x),v=((r.stats??={})[s.p]??={tries:0,wrong:0});
         v.tries++;v.last=Date.now();
         const played=v.played??={};
         played[m]=(played[m]||0)+1;
         if(failed)v.wrong++
       };
       if(m!==expected&&!m.endsWith('#')){
         s.guide=false;
         const related=book.chapters[x.index]?.variations||[];
         const id=C.pos(b);
         if(book.tree[id]?.[m]&&!cat.taught)cat.taught=C.taughtMoves(book);
         s.alternate=!!cat.taught?.get(id)?.has(m)||related.some(v=>
           v.line[s.p]===m&&!/^\s*\?/.test(v.notes?.[s.p+1]||'')&&
           v.line.slice(0,s.p).every((move,i)=>move===x.line[i]));
         s.feedback=m;
         if(!s.alternate){
           (s.attempts??={})[s.p]??=m;
           record(true);markForReplay();
           s.failures=(s.failures||0)+1;
           if(prefs.retry>=0&&s.failures>prefs.retry)s.tip=2
         }
         show();return
       }
       s.mate=m===expected?null:{ply:s.p,san:m};
       if(independent&&!s.guide&&!s.firstPass.has(s.p))s.firstPass.set(s.p,true);
       record(false);playMoveSound();s.feedback='';s.tip=0;s.guide=false;s.p++;s.correct=true;show();
     }
     const preview=!reading&&s.guide&&(s.intro||book.guidedPreview);
     const active=!preview&&!reading&&!s.correct&&s.tip!==2;
     const legal=b.moves({verbose:true}),target=legal.find(m=>m.san===expected);
     ground=LocalChessground.Chessground(holder,{fen:x.diagram||b.fen(),viewOnly:!!x.diagram,orientation:colour,turnColor:b.turn()==='w'?'white':'black',coordinates:saved.coordinates!=='hide',lastMove:last?[last.from,last.to]:[],check:b.isCheck(),premovable:{enabled:false},autoCastle:false,movable:{free:false,showDests:prefs.dots,color:active?colour:undefined,dests:active?legalDestinations(b):new Map(),events:{after:(from,to)=>{
       const options=legal.filter(m=>m.from===from&&m.to===to);
       if(options.length===1)return answer(options[0].san);
       const dlg=$('promotion');dlg.replaceChildren(...options.map(m=>btn(m.san,()=>{dlg.close();answer(m.san)})));dlg.showModal()
     }}}});
     const shapes=[];
     if(active&&target&&(s.guide||s.tip)){
       shapes.push({orig:target.from,...(s.guide||s.tip>1?{dest:target.to}:{}),brush:'green'});
       ground.setAutoShapes(shapes)
     }
     // Keep the current comment and any open analysis move across a settings redraw.
     const inlineLinks=()=>[...body.querySelectorAll('.ac-inline')];
     panel.captureView=()=>({
       active:inlineLinks().findIndex(el=>el.hasAttribute('aria-current')),
       scroll:body.scrollTop,
       expanded:[...body.querySelectorAll('details')].map(el=>el.open)
     });
     panel.restoreView=state=>{
       [...body.querySelectorAll('details')].forEach((el,i)=>el.open=!!state.expanded[i]);
       const active=inlineLinks()[state.active];
       active?.click();
       requestAnimationFrame(()=>requestAnimationFrame(()=>{
         if(!body.isConnected)return;
         body.scrollTop=state.scroll;
         if(active){
           const rect=active.getBoundingClientRect(),bounds=body.getBoundingClientRect();
           if(rect.top<bounds.top||rect.bottom>bounds.bottom)body.scrollTop+=rect.top-bounds.top-body.clientHeight*.35
         }
       }))
     };
     function annotatedText(text,ply){
       const para=make('p','study-note');
       const links=!x.diagram&&(reading||preview)?inlineMoves(x,text,ply):[];
       if(!links.length){para.textContent=text;return para}
       const anchors=[];
       let offset=0;
       function explore(i){
         clearTimeout(s.demoTimer);
         const at=links[i];
         ground.set({fen:at.fen,lastMove:at.last,turnColor:at.fen.split(' ')[1]==='w'?'white':'black',check:at.check});
         ground.setAutoShapes([]);
         for(const a of body.querySelectorAll('.ac-inline[aria-current]'))a.removeAttribute('aria-current');
         const selected=anchors[i];selected.setAttribute('aria-current','step');
         const rect=selected.getBoundingClientRect(),bounds=body.getBoundingClientRect();
         if(rect.top<bounds.top||rect.bottom>bounds.bottom)body.scrollTop+=rect.top-bounds.top-body.clientHeight*.35;
         const prior=btn('‹',()=>explore(i-1)),after=btn('›',()=>explore(i+1));
         // A paragraph can contain several incompatible continuations.
         prior.disabled=links[i-1]?.sequence!==at.sequence;
         after.disabled=links[i+1]?.sequence!==at.sequence;
         if(prior.disabled&&after.disabled)prior.hidden=after.hidden=true;
         prior.setAttribute('aria-label',basicLabel('previous'));after.setAttribute('aria-label',basicLabel('forward'));
         const back=btn(StudyCoach.t('back'),()=>{
           const scroll=body.scrollTop;show();
           const updated=app.querySelector('.ac-panel .obbody');if(updated)updated.scrollTop=scroll
         },true);
         const nav=div('reader-nav ac-inline-nav',prior,after,label(at.label),back);
         const existing=stage.querySelector('.reader-nav');
         if(existing?.classList.contains('ac-guidance-bar'))existing.remove();
         stage.querySelector('.reader-nav')?.remove();stage.append(nav)
       }
       for(const [i,entry] of links.entries()){
         const link=btn(entry.label,()=>explore(i));
         link.className='ac-inline';anchors.push(link);
         para.append(text.slice(offset,entry.start),link);offset=entry.end
       }
       para.append(text.slice(offset));
       return para
     }
     const note=(p,container=body)=>{
       const text=(x.notes[p]||'').replace(/\[\/course\/[0-9/]+\]/g,'').replace(/\[%(cal|csl)\s+([^\]]+)\]/gi,(_,type,marks)=>{
         for(const mark of marks.split(',')){
           const match=/^([RGBY])([a-h][1-8])([a-h][1-8])?$/.exec(mark.trim());
           if(match&&(!reading||s.p===p))shapes.push({ply:p,orig:match[2],...(match[3]?{dest:match[3]}:{}),brush:({R:'red',G:'green',B:'blue',Y:'yellow'})[match[1]]})
         }
         return ''
       }).replace(/\[%\w+[^\]]*\]/g,'').trim();
       if(shapes.length&&(!reading||s.p===p))ground.setAutoShapes(shapes);
       if(text)container.append(annotatedText(text,p))
     };

     if(x.article){
       if(x.diagram&&!x.notes[0])body.append(title(x.title));
       note(0);
       const bar=div('reader-nav ac-article-nav');
       const list=s.articleStudy?s.remaining:group.slice(pos+1);
       const next=list[0];
       const go=()=>{
         if(s.articleStudy){
           progress(x).readAt=Date.now();
           if(window.ChessCloud?.active){
             const article={...book,openingSession:undefined,openingReview:undefined};
             ChessCloud.saveOpeningProgress(saved,article,x.key)
           }else save()
         }
         if(!next)return exit();
         if(s.articleStudy)begin(next,'learn',list.slice(1));
         else begin(next,'read')
       };
       if(!s.articleStudy&&pos>0)bar.append(btn('‹ '+back,()=>begin(group[pos-1],'read')));
       const forward=btn(next?nextText+' ›':finish,go,true);forward.classList.add('ac-intro-next');bar.append(forward);
       stage.append(bar);return
     }
     if(reading){
       const seek=p=>{s.p=p;s.browsing=true;show()},next=s.remaining[0];
       // An assisted move in guided recall is still a miss, even if the
       // following blind rounds are perfect. Count distinct decisions only.
       const score=()=>{
         const learning=s.kind==='learn';
         const marks=learning?s.initial.map(p=>!s.errors.has(p)):[...s.firstPass.values()];
         if(!marks.length)return;
         const n=marks.filter(Boolean).length;
         const title=learning?T('每轮都独立答对','每輪都獨立答對','Unassisted in every round'):StudyCoach.t('firstPass');
         return [Math.round(1000*n/marks.length)/10+'%',title+' · '+n+' / '+marks.length]
       };
       const dueTime=()=>state(x).due?T('下次复习','下次複習','Next review')+' · '+new Date(state(x).due).toLocaleString(courseLanguages[language],{dateStyle:'short',timeStyle:'short'}):'';
       if(s.done&&!s.browsing){
         grid.classList.add('ac-result');
         const recap=div('ac-recap'),stats=div('ac-numbers');
         recap.append(div('ac-finish',label('✓ '+finish),label(s.initial.length+' / '+s.initial.length)));
         const result=score();
         if(result)stats.append(div('first-score',make('strong','',result[0]),label(result[1])))
         if(s.kind==='review'){
           const pending=queue(shelfGroup?group:cat.lines,true);
           stats.append(div('ac-remaining',make('strong','',String(pending.length)),label(daily)));
           if(pending.length)recap.append(label(pendingSummary(pending)))
         }
         if(stats.childElementCount)recap.append(stats);
         if(s.errors.size){
           const misses=div('ac-corrections',label(StudyCoach.t('replayed')+' · '+s.errors.size));
           for(const p of [...s.errors].sort((a,b)=>a-b)){
             const moves=row();
             const wrong=s.attempts?.[p];
             if(wrong){
               const predicted=book.chapters[x.index],tree=C.variationIndex(predicted);
               const fork=tree.parts.findIndex((v,i)=>i&&v.start===p&&v.line[p]===wrong&&v.line.slice(0,p).every((m,n)=>m===x.line[n]));
               const san=moveText(wrong,p,x.fen,true);
               if(fork>0){
                 const alt=btn(san+(tree.notes[fork][p+1]?.match(/^[!?]{1,2}/)?.[0]||''),()=>{
                   const part=tree.parts[fork];
                   const item={...x,line:part.line,notes:tree.notes[fork],v:fork,moves:[],all:[]};
                   lesson={item,kind:'read',parent:s,p:p+1,remaining:[]};show()
                 });
                 alt.classList.add('ac-wrong-san');moves.append(alt)
               }else{
                 const attempt=btn(san,()=>{
                   // The learner's move is a temporary branch, never an imported answer.
                   const notes=Object.fromEntries(Object.entries(x.notes).filter(([i])=>Number(i)<=p));
                   const item={...x,title:t('playedLine'),line:[...x.line.slice(0,p),wrong],notes,v:-1,moves:[],all:[]};
                   lesson={item,kind:'read',parent:s,p:p+1,remaining:[],attempt:true};show()
                 });
                 attempt.classList.add('ac-wrong-san');moves.append(attempt)
               }
               moves.append(label('→'))
             }
             moves.append(btn(moveText(x.line[p],p,x.fen,true),()=>seek(p+1)));
             misses.append(moves)
           }
           recap.append(misses)
         }
         if(dueTime())recap.append(make('p','obsub',dueTime()));
         body.append(recap);
         const strip=div('annotated-score ac-summary-line');
         if(alternative)body.append(make('p','ac-mate','✓ '+OpeningOptions.word('mate')+' · '+last.san+'   /   PGN · '+x.line[ply-1]));
         x.line.forEach((m,p)=>{
           const move=btn(moveText(m,p,x.fen),()=>seek(p+1));
           if(!alternative&&p+1===s.p)move.setAttribute('aria-current','step');
           strip.append(move)
         });
         body.append(strip);
         if(!alternative)note(s.p)
       }
       const controls=row(btn('⏮',()=>seek(0)),btn('‹',()=>seek(Math.max(0,s.p-1))),label(s.p+' / '+x.line.length),btn('›',()=>seek(Math.min(x.line.length,s.p+1))),btn('⏭',()=>seek(x.line.length)));
       controls.classList.add('ac-seek','reader-nav');stage.append(controls);
       const navButtons=controls.querySelectorAll('button');
       navButtons.forEach((b,i)=>{b.disabled=i<2?s.p===0:s.p===x.line.length;b.setAttribute('aria-label',[t('startPosition'),basicLabel('previous'),basicLabel('forward'),finish][i])});
       const actions=row();
       if(next)actions.append(btn(T('下一条','下一條','Next line'),()=>begin(next,s.kind,s.remaining.slice(1)),true));
       if(!s.origin&&steps(x).length)actions.append(btn(s.done?again:due(x)?daily:state(x).due?again:learn,()=>begin(x,s.done?'extra':due(x)?'review':state(x).due?'extra':'learn'),!next));
       const goBack=()=>{lesson=s.parent;show()};
       if(s.parent)toolbar.prepend(btn(StudyCoach.t('back'),goBack,true));
       if(last&&(!s.done||s.browsing)&&!x.notes[s.p]){
         const detail=StudyCoach.details(last);
         body.append(make('p','ply-info',detail.text));
         if(detail.arrows.length)ground.setAutoShapes(detail.arrows)
       }
       if(!s.origin&&!s.attempt&&expected&&b.turn()===book.side&&s.p<C.teachingLimit(x.line,x.notes,x.fen,book.side))actions.prepend(btn(StudyCoach.t('recall'),()=>{
         begin(x,'probe',[],s.p);lesson.parent=s;show()
       }));
       const forks=new Map();
       if(!s.attempt&&book.chapters[x.index].variations?.length){
         const tree=C.variationIndex(book.chapters[x.index]),choices=tree.children[x.v]||[];
         const select=make('select');
         select.add(new Option(T('旁线','旁線','Variations'),''));
         function visit(i){
           const v=tree.parts[i],parent={...s,p:v.start,browsing:true};
           const item={...x,line:v.line,notes:tree.notes[i],v:i,moves:[],all:[]};
           lesson={item,kind:'read',parent,p:Math.min(v.start+1,v.line.length),remaining:[]};
           show()
         }
         for(const i of choices){
           const v=tree.parts[i],moves=v.line.slice(v.start,v.start+4).map((m,n)=>
             moveText(m,v.start+n,x.fen,n===0)+(v.notes?.[v.start+n+1]?.match(/^[!?]{1,2}/)?.[0]||'')).join(' ');
           select.add(new Option(moves,i));
           if(!forks.has(v.start))forks.set(v.start,[]);
           forks.get(v.start).push(btn(moves,()=>visit(i)))
         }
         select.onchange=()=>{if(select.value!=='')visit(+select.value)};
         if(choices.length)(s.done?body:actions).append(select)
       }
       if(s.done){
         if(!next)actions.append(btn(T('返回课程','返回課程','Back to course'),exit));
         actions.classList.add('ac-result-actions');toolbar.append(actions);
         top.append(Courses.bookControl(!!s.browsing,()=>{s.browsing=!s.browsing;show()}));
         if(!s.browsing)return;
         const result=score();
         if(result)body.prepend(make('p','obsub ac-replay-score',[...result,dueTime()].filter(Boolean).join(' · ')))
       }else body.append(actions);
       const moves=div('study-moves annotated-score');body.append(moves);
       note(0,moves);
       const alternatives=p=>{
         if(forks.has(p)){
           const box=make('details','lesson-alt');
           box.append(make('summary','',StudyCoach.t('compare')+' · '+forks.get(p).length),...forks.get(p));moves.append(box)
         }
       };
       x.line.forEach((m,p)=>{
         alternatives(p);
         const a=btn(moveText(m,p,x.fen),()=>seek(p+1),s.p===p+1);
         moves.append(a);
         if(s.p===p+1){
           a.setAttribute('aria-current','step');

         }
         note(p+1,moves)
       });
       alternatives(x.line.length);
       if(s.p>0){
         const find=btn(T('在课程中查找此局面','在課程中尋找此局面','Find position in course'),async()=>{
           const results=div('ac-found'),target=C.pos(b),extra=cat.edges??=new Map();
           const progress=meter(0,book.chapters.length),matches=new Map(),head=label(''),entries=div('study-rows');
           const back=btn(StudyCoach.t('back'),()=>{results.replaceWith(find);find.focus({preventScroll:true})});
           results.append(row(head,back),progress,entries);find.replaceWith(results);
           const offset=body.scrollTop;
           let clock=performance.now(),count=0;
           function display(){
             head.textContent=lineText+' · '+count;
             entries.replaceChildren();
             for(const [move,rows] of [...matches].sort((a,b)=>b[1].length-a[1].length)){
               const section=make('details','lesson-alt');
               section.append(make('summary','',move+' · '+rows.length));
               let cursor=0;
               const more=btn('…',()=>page());
               function page(){
                 more.remove();
                 for(const {item,ply} of rows.slice(cursor,cursor+24)){
                   section.append(btn(item.name+' · '+item.title,()=>{
                     lesson={item,kind:'read',p:ply,parent:s,remaining:[]};show()
                   }))
                 }
                 cursor+=24;if(cursor<rows.length)section.append(more)
               }
               section.ontoggle=()=>{if(section.open&&!cursor)page()};
               entries.append(section)
             }
             if(matches.size===1)entries.firstChild.open=true;
             body.scrollTop=Math.max(offset,body.scrollTop+results.getBoundingClientRect().top-body.getBoundingClientRect().top-10)
           }
           for(const [index,c] of book.chapters.entries()){
             if(c.article)continue;
             const parts=[c,...c.variations||[]],start=c.fen?C.pos(new Chess(c.fen)):root;
             for(const [v,part] of parts.entries()){
               let id=start;
               for(let j=0;j<=part.line.length;j++){
                 // A position in the shared prefix belongs to the parent line.
                 if(id===target&&v&&j<part.start)break;
                 if(id===target){
                   const move=part.line[j]||'—';
                   const item={index,v,name:c.group||book.name,title:(c.caption||c.title)+(v?' · '+v:''),key:index+'.'+v,
                     fen:c.fen,line:part.line,notes:v?C.variationIndex(c).notes[v]:c.notes,all:[],moves:[]};
                   if(!matches.has(move))matches.set(move,[]);
                   matches.get(move).push({item,ply:j});count++;break
                 }
                 if(j===part.line.length)break;
                 const m=part.line[j],k=id+' '+m;
                 let to=book.tree[id]?.[m]||extra.get(k);
                 if(!to){
                   const board=new Chess(id+' 0 1');
                   try{board.move(m)}catch{break}
                   to=C.pos(board);extra.set(k,to)
                 }
                 id=to
               }
               if(performance.now()-clock>=20){
                 head.textContent=lineText+' · '+count;progress.value=index;
                 await new Promise(resolve=>setTimeout(resolve,0));
                 if(!results.isConnected||s!==lesson)return;
                 clock=performance.now()
               }
             }
           }
           progress.remove();display()
         });
         find.classList.add('ac-find');body.append(find)
       }
       return
     }
     function underBoard(){
       const bar=stage.querySelector('.training-meter');
       bar.classList.add('ac-guidance-bar');
       bar.append(toolbar)
     }
     if(s.intro){
       underBoard();
       body.classList.add('ac-preview');
       note(0);
       const start=btn(nextText+' ›',()=>{s.intro=false;show()},true);
       start.classList.add('ac-intro-next');toolbar.append(start);
       return
     }
     if(preview&&target){
       const demo=new Chess(b.fen()),m=demo.move(expected);
       const showMove=()=>{
         if(!holder.isConnected||s!==lesson)return;
         ground.set({fen:demo.fen(),turnColor:demo.turn()==='w'?'white':'black',lastMove:[m.from,m.to],check:demo.isCheck()});
         ground.setAutoShapes(shapes.filter(mark=>mark.ply===ply+1))
       };
       const sideLabel=c=>c==='w'?white():black();
       const moveRow=(ply,side,own)=>{
         const line=div('ac-demo-move '+(side==='w'?'white':'black'),make('i'),label(own?
           Studio.L('你的走法','你的走法','Your move','Váš tah','Oma siirto','Ваш ход','Twój ruch','Dein Zug','あなたの手'):sideLabel(side)),
           make('strong','',moveText(x.line[ply],ply,x.fen,true)));
         if(own)line.classList.add('ac-demo-own');
         body.append(line);note(ply+1)
       };
       body.classList.add('ac-preview');
       if(!demoIndex&&!s.hasIntro)note(0);
       if(last)moveRow(ply-1,last.color,false);
       moveRow(ply,book.side,true);
       const replay=btn('↻',()=>{
         ground.set({fen:b.fen(),turnColor:colour,lastMove:last?[last.from,last.to]:[],check:b.isCheck()});
         ground.setAutoShapes(shapes.filter(mark=>mark.ply===ply));
         clearTimeout(s.demoTimer);s.demoTimer=setTimeout(showMove,delay+250)
       });
       replay.setAttribute('aria-label',t('play'));replay.classList.add('ac-replay');
       const ask=btn(nextText+' ›',()=>{
         clearTimeout(s.demoTimer);
         if(demoIndex+1<Math.min(s.idx+prefs.chain,s.q.length))s.demoIndex=demoIndex+1;
         else{s.guide=false;s.taught=demoIndex+1;s.demoIndex=undefined}
         show()
       },true);
       ask.classList.add('ac-recall');
       underBoard();toolbar.append(replay,ask);
       clearTimeout(s.demoTimer);
       ground.setAutoShapes(shapes.filter(mark=>mark.ply===ply));
       if(prefs.navigate){
         replay.textContent='▶';replay.onclick=showMove;
         replay.setAttribute('aria-label',OpeningOptions.word('show'));
         if(demoIndex>s.idx){
           const prev=btn('‹',()=>{s.demoIndex=demoIndex-1;show()});prev.classList.add('ac-replay');
           prev.setAttribute('aria-label',basicLabel('previous'));toolbar.prepend(prev)
         }
       }else if(matchMedia('(prefers-reduced-motion: reduce)').matches)showMove();
       else s.demoTimer=setTimeout(showMove,delay);
       return
     }
     if(s.kind==='probe')toolbar.append(btn(StudyCoach.t('read'),()=>{lesson=s.parent;show()},true));
     body.append(title(s.kind==='probe'?StudyCoach.t('recall'):(s.retry||s.kind==='mistakes'?difficult+(s.kind==='review'?' '+(1+(s.streak.get(s.q[s.idx])||0))+'/2':''):s.kind==='learn'?T('轮次','輪次','Round')+' '+s.round+'/'+s.total:s.kind==='review'?daily:again)+' · '+T('走法','走法','Move')+' '+(s.idx+1)+'/'+s.q.length));
     if(!blind||s.correct||s.tip===2)body.append(make('p','obsub',san(pathToBoard,x.fen)));
     if(s.guide){
       body.prepend(div('ac-turn '+colour,make('i'),label(T('跟着箭头走','跟著箭頭走','Play the indicated move'))));
       body.append(make('strong','ac-san',moveText(expected,s.p,x.fen,true)));
       if(!s.idx&&s.p)note(0);
       note(s.p);
       toolbar.append(btn(T('隐藏提示','隱藏提示','Hide guidance'),()=>{s.guide=false;show()}))
     }else if(s.tip===2){
       if(s.elapsed)body.append(make('strong','oberr',OpeningOptions.word('elapsed')));
       const demo=new Chess(b.fen()),m=demo.move(expected),detail=StudyCoach.details(m);
       ground.set({fen:demo.fen(),lastMove:[m.from,m.to],turnColor:demo.turn()==='w'?'white':'black',check:demo.isCheck()});
       ground.setAutoShapes(detail.arrows);
       body.append(title(moveText(expected,s.p,x.fen,true)),make('p','ply-info',detail.text));
       note(s.p+1);
       toolbar.append(btn(StudyCoach.t('tryAgain'),()=>{s.elapsed=false;s.tip=0;s.feedback='';if(s.kind!=='review')s.pending.delete(s.p);show()},true))
     }else if(s.correct){
       const detail=alternative?{text:OpeningOptions.word('mate')+' · PGN · '+x.line[s.p-1],arrows:[]}:x.notes[s.p]?{arrows:[]}:StudyCoach.details(last);
       body.append(title('✓ '+last.san));
       if(detail.text)body.append(make('p','ply-info',detail.text));
       if(detail.arrows.length)ground.setAutoShapes(detail.arrows);
       if(!alternative)note(s.p);
       if(s.kind!=='probe'){
         const proceed=()=>{if(holder.isConnected&&lesson===s&&s.correct){s.correct=false;advance()}};
         if(!alternative&&(s.kind==='learn'?book.guidedPreview:!x.notes[s.p]))setTimeout(proceed,quizDelay);
         else toolbar.append(btn(t('next'),proceed,true))
       }
     }
     else{
       body.prepend(div('ac-turn '+colour,make('i'),label(book.side==='w'?T('白方走','白方走','White to move'):T('黑方走','黑方走','Black to move'))));
       if(s.kind!=='probe')underBoard();
       if(prefs.seconds&&['review','mistakes','extra'].includes(s.kind))
         OpeningOptions.countdown(holder,stage,toolbar,prefs.seconds,()=>{
           if(s!==lesson||!holder.isConnected)return;
           markForReplay();s.tip=2;s.feedback='';s.elapsed=true;show()
         });
       if(s.feedback){
         const message=s.alternate?
           T('这是其他路线的走法，请回忆本线。','這是其他路線的走法，請回憶本線。','That belongs to another line. Try this line again.'):
           Studio.L('这条路线选了别的走法，再试一次。','這條路線選了別的走法，再試一次。','The course uses a different move here. Try again.','V této variantě se hraje jiný tah. Zkuste to znovu.','Tässä muunnelmassa pelataan toinen siirto. Yritä uudelleen.','В этом варианте другой ход. Попробуйте ещё раз.','W tym wariancie jest inny ruch. Spróbuj ponownie.','In dieser Variante folgt ein anderer Zug. Versuche es noch einmal.','この手順では別の手を指します。もう一度試しましょう。');
         body.append(make('p',s.alternate?'obsub ac-other-line':'oberr',s.feedback+' · '+message))
       }
       toolbar.append(btn(s.tip?StudyCoach.t('revealMove'):t('hint'),()=>{markForReplay();s.tip=Math.min(2,s.tip+1);show()}));

     }
     return
   }
   const select=make('select');
   books.forEach((b,i)=>select.add(new Option((b.side==='w'?'○ ':'● ')+(books.length>1?(i+1)+' · ':'')+b.name,i)));
   select.value=books.indexOf(book);select.onchange=()=>{book=books[+select.value];saveChoice(book);home()};
   const upload=btn('＋ '+T('导入课程','匯入課程','Import course'),()=>{adding=true;show()},!cat);
   if(!cat){
     wrap.classList.add('ac-empty');
     const example=btn(T('试学一条路线','試學一條路線','Try a sample line'),()=>{
       const name=T('意大利开局','義大利開局','Italian Game'),c=fresh(name,'w'),moves=['e4','e5','Nf3','Nc6','Bc4','Bc5','c3','Nf6','d4'];
       c.guidedPreview=true;c.tree=C.graph([moves]);c.chapters=[{title:name+' · '+T('争夺中心','爭奪中心','Playing for the center'),line:moves,notes:{1:T('占住中心，为王翼象打开斜线。','占住中心，為王翼象打開斜線。','Take the center and open the diagonal for the bishop on f1.'),3:T('出马，同时攻击 e5 兵。','出馬，同時攻擊 e5 兵。','Develop the knight and attack e5.'),5:T('象瞄准 f7，准备短易位。','象瞄準 f7，準備短易位。','Aim at f7 and prepare to castle.'),7:T('用 c3 兵支持下一步 d4。','用 c3 兵支持下一步 d4。','Support the d4 advance with the c3 pawn.'),9:T('冲击 e5 兵，同时攻击 c5 象。','衝擊 e5 兵，同時攻擊 c5 象。','Challenge e5 and attack the bishop on c5.')}}];
       book=c;data.active=data.books.push(c)-1;save();begin(catalog(c).lines[0],'learn')
     });
     wrap.append(div('ac-welcome',div('ac-copy',make('small','ac-tag','PGN'),title(T('学习你的开局','學習你的開局','Study your openings')),make('p','',T('导入棋谱，按章节学习新路线，到期后回来复习。','匯入棋譜，按章節學習新路線，到期後回來複習。','Import a PGN, learn each chapter and revisit lines when they’re due.')),row(upload,example)),cover('w')));return
   }
   if(!shelfGroup)header.insertBefore(upload,header.lastChild);
   const list=cat.groups.get(shelfGroup)||cat.lines;
   const controls=row();
   const requested=hubAction;hubAction='';
   for(const resume of resumes)if(list.includes(resume.item)){
     const {item,cursor:a}=resume;
     const resumeLine=()=>{
       const scope=a.chapter?cat.groups.get(item.name):cat.lines;
       const pool=!a.queue?[]:a.kind==='mistakes'?scope.filter(y=>misses(y).length&&!state(y).paused):
         a.kind==='extra'?scope.filter(y=>state(y).due&&!state(y).paused&&steps(y).length).sort((a,b)=>state(a).due-state(b).due):
         queue(scope,a.kind==='review');
       shelfGroup=a.chapter?item.name:'';
       resumeRoute(item,a,pool.filter(y=>y!==item))
     };
     if(requested===(a.kind==='review'?'resume-review':'resume'))return resumeLine();
     const resumeAction=btn(t('resume')+(a.kind==='review'?' · '+daily:'')+' · '+(a.idx+1)+' / '+a.q.length,resumeLine,true);
     resumeAction.classList.add('ac-resume');controls.append(resumeAction)
   }
   // Handle a home shortcut before sorting earlier results or building library controls.
   const freshLines=queue(list,false);
   if(requested==='learn'&&freshLines.length)return begin(freshLines[0],'learn',freshLines.slice(1));
   const ready=queue(list,true);
   if(requested==='review'&&ready.length)return begin(ready[0],'review',ready.slice(1));
   const learned=list.filter(x=>steps(x).length&&state(x).due&&!state(x).paused).sort((a,b)=>state(a).due-state(b).due);
   const hard=list.filter(x=>misses(x).length&&!state(x).paused);
   const learnAction=btn(freshLines.length&&freshLines.every(y=>y.article)?read:learn+' · '+freshLines.filter(x=>!x.article).length,()=>train(list,false),!ready.length&&!!freshLines.length);
   learnAction.disabled=!freshLines.length;
   controls.append(learnAction);
   const review=btn((ready.length?daily:T('复习已学','複習已學','Review learned'))+' · '+(ready.length||learned.length),()=>{
     if(queue(list,true).length)train(list,true);
     else if(learned.length)begin(learned[0],'extra',learned.slice(1))
   },!!ready.length||(!freshLines.length&&!!learned.length));
   review.disabled=!learned.length;controls.append(review);
   if(hard.length)controls.append(btn(difficult+' · '+hard.reduce((n,x)=>n+misses(x).length,0),()=>begin(hard[0],'mistakes',hard.slice(1))));
   const settings=make('details');settings.append(make('summary','',T('课程设置','課程設定','Course settings')));
   const toggle=(k,txt)=>{const c=make('input');c.type='checkbox';c.checked=!!book[k];c.onchange=()=>{book[k]=c.checked;save();if(k==='allMoves'||k==='includeBranches'){show();const sheet=app.querySelector('.ac-bar details');if(sheet)sheet.open=true}};const option=make('label','ac-setting');option.append(c,label(txt));settings.append(option)};
   toggle('guidedPreview',Studio.L('先演示，再独立走一遍','先示範，再獨立走一遍','Show each move before recall','Před zkoušením ukázat každý tah','Näytä siirto ennen tehtävää','Показывать ход перед заданием','Pokaż ruch przed próbą','Jeden Zug vor dem Abfragen zeigen','各手を実演してから練習'));
   toggle('learnOrder',T('按学习顺序复习','依學習順序複習','Review in learning order'));toggle('allMoves',T('每条路线从头练','每條路線從頭練','Practice all moves'));toggle('includeBranches',T('单独训练旁线','單獨訓練旁線','Train variations separately'));
   const reps=make('select');[1,2,3].forEach(n=>reps.add(new Option(n,n)));reps.value=book.reps||3;reps.onchange=()=>{book.reps=+reps.value;save()};settings.append(row(label(T('新路线重复次数','新路線重複次數','New line repetitions')),reps));
   if(shelfGroup){
     const chapters=[...cat.groups.keys()],at=chapters.indexOf(shelfGroup);
     const nav=delta=>{shelfGroup=chapters[at+delta];term='';show()};
     const prior=btn('‹ '+T('上一章','上一章','Previous chapter'),()=>nav(-1)),after=btn(T('下一章','下一章','Next chapter')+' ›',()=>nav(1));
     prior.disabled=at<=0;after.disabled=at>=chapters.length-1;
     wrap.append(div('ac-chapters',prior,label((at+1)+' / '+chapters.length),after));
   }
   {
     const paused=list.every(x=>state(x).paused);
     settings.append(btn(shelfGroup?(paused?T('恢复本章','恢復本章','Resume chapter'):T('暂停本章','暫停本章','Pause chapter')):(paused?T('恢复全部','恢復全部','Resume all'):T('暂停全部','暫停全部','Pause all')),()=>{
       for(const x of list)progress(x).paused=!paused;
       save();show()
     }))
   }
   const eligible=list.filter(y=>steps(y).length),studied=eligible.filter(y=>state(y).due).length;
   const sourceCount=shelfGroup?null:book.chapters.reduce((n,c)=>n+Number(!c.article),0);
   const practiceLabel=Studio.L('可练路线','可練路線','Practice lines','Cvičné varianty','Harjoitusmuunnelmat','Варианты для тренировки','Warianty do ćwiczeń','Übungsvarianten','練習ライン');
   const totals=label(practiceLabel+'   '+studied+' / '+eligible.length);
   if(sourceCount!==null&&sourceCount!==eligible.length){
     totals.append(make('span','ac-source-count',' · PGN '+sourceCount+' '+T('条主线','條主線','main lines')));
   }
   controls.classList.add('ac-actions');
   wrap.append(div('ac-summary',div('ac-brand',cover(book.side),div('ac-course',shelfGroup?title(book.name):select,totals,meter(studied,eligible.length))),controls));
   const planner=make('details','ac-plan');
   planner.append(make('summary','',StudyCoach.t('plan')));
   const forecast=div('ac-forecast'),status=div('ac-forecast');
   const hours=[0,1,4,24,72,168];
   const counts=hours.map(h=>{
     const count=make('strong');
     forecast.append(div('ac-stat',label(h?new Intl.NumberFormat(document.documentElement.lang||undefined,{style:'unit',unit:h<24?'hour':'day',unitDisplay:'short'}).format(h<24?h:h/24):StudyCoach.t('now')),count));
     return count
   });
   const pausedCount=eligible.filter(y=>state(y).paused).length;
   for(const [key,n] of [['fresh',freshLines.length],['learned',learned.length],['paused',pausedCount]]){
     status.append(div('ac-stat',label(StudyCoach.t(key)),make('strong','',String(n))))
   }
   planner.append(status,forecast,OpeningOptions.scheduleEditor(C,book,save));
   if(eligible.length)wrap.append(planner);
   const nextDue=learned[ready.length];
   if(ready.length)wrap.append(make('p','ac-schedule',daily+' · '+pendingSummary(ready)));
   if(nextDue&&!ready.length)wrap.append(make('p','ac-schedule',T('下次复习','下次複習','Next review')+' · '+new Date(state(nextDue).due).toLocaleString(courseLanguages[language],{dateStyle:'short',timeStyle:'short'})));
   function refreshPlan(){
     const now=Date.now();
     let next=Infinity;
     hours.forEach((h,i)=>{
       const delta=h*3600000;
       const idx=learned.findIndex(y=>state(y).due>now+delta);
       counts[i].textContent=String(idx<0?learned.length:idx);
       if(idx>=0)next=Math.min(next,state(learned[idx]).due-delta)
     });
     if(Number.isFinite(next)||Number(counts[0].textContent)!==ready.length)
       reviewTimer=setTimeout(()=>{
         if(!review.isConnected)return;
         if(learned[ready.length]&&state(learned[ready.length]).due<=Date.now()){
           const reopen=planner.open;show();
           if(reopen){const plan=app.querySelector('.ac-plan');if(plan)plan.open=true}
         }else refreshPlan()
       },Math.max(50,Math.min(2147483647,next-now+50)))
   }
   refreshPlan();
   const history=[];
   for(const y of list){
     const active=new Set(misses(y)),stats=state(y).stats||{};
     for(const p of new Set([...active,...Object.keys(stats).map(Number)])){
       if((active.has(p)||stats[p]?.wrong)&&y.all.includes(p))history.push({y,p,stats:stats[p],pending:active.has(p)})
     }
   }
   if(history.length){
     history.sort((a,b)=>Number(b.pending)-Number(a.pending)||(b.stats?.last||0)-(a.stats?.last||0));
     const errors=make('details','ac-plan');errors.append(make('summary','',StudyCoach.t('errorHistory')));
     errors.ontoggle=()=>{
       if(!errors.open||errors.childElementCount>1)return;
       const preview=div('mistake-preview'),table=div('mistake-list'),order=make('select');
       const word=StudyCoach.t;
       for(const key of ['pending','accuracy','wrongCount','tries','last'])order.add(new Option(word(key),key));
       const accuracy=a=>a.stats?.tries?1-a.stats.wrong/a.stats.tries:1;
       const sorts={
         pending:(a,b)=>Number(b.pending)-Number(a.pending)||(b.stats?.last||0)-(a.stats?.last||0),
         accuracy:(a,b)=>accuracy(a)-accuracy(b),
         wrongCount:(a,b)=>(b.stats?.wrong||0)-(a.stats?.wrong||0),
         tries:(a,b)=>(b.stats?.tries||0)-(a.stats?.tries||0),
         last:(a,b)=>(b.stats?.last||0)-(a.stats?.last||0)
       };
       errors.append(order,preview,table);
       function drawHistory(){
       table.replaceChildren();preview.replaceChildren();historyBoard?.destroy();historyBoard=null;
       for(const {y,p,stats,pending} of history.sort(sorts[order.value])){
         const caption=(pending?'↻ ':'✓ ')+y.title+' · '+moveText('',p,y.fen,true).trim();
         const start=btn(caption,()=>{
           historyBoard?.destroy();preview.replaceChildren();
           const board=div('mistake-board'),side=div('mistake-side');
           const position=C.board(y.line.slice(0,p),y.fen);
           const reset=btn(t('startPosition'),()=>paint());
           const practice=btn(difficult,()=>begin(y,'mistakes',[],p),true);
           practice.disabled=!!state(y).paused;
           side.append(make('strong','',caption),row(reset,practice));
           const counts=stats?.played||{};
           const moves=[...new Set([y.line[p],...Object.keys(counts)])];
           const legal=new Set(position.moves());
           const paint=m=>{
             const b=new Chess(position.fen()),played=m?b.move(m):null;
             historyBoard.set({fen:b.fen(),lastMove:played?[played.from,played.to]:[],turnColor:b.turn()==='w'?'white':'black',check:b.isCheck()});
           };
           for(const m of moves){
             if(!legal.has(m))continue;
             const option=btn((m===y.line[p]||m.endsWith('#')?'✓ ':'× ')+m,()=>paint(m));
             option.classList.add('mistake-san');
             side.append(row(option,label(counts[m]?'× '+counts[m]:'—')))
           }
           const unknown=(stats?.tries||0)-Object.values(counts).reduce((a,b)=>a+b,0);
           if(unknown>0)side.append(label(word('prior')+' · '+unknown));
           preview.append(board,side);
           historyBoard=LocalChessground.Chessground(board,{fen:position.fen(),orientation:position.turn()==='w'?'white':'black',viewOnly:true,coordinates:true,drawable:{enabled:false}});
           preview.scrollIntoView({block:'nearest'})
         });
         start.classList.add('study-name');
         const stat=stats?.tries?word('wrongCount')+' '+stats.wrong+' / '+stats.tries+' · '+Math.round(100*(1-stats.wrong/stats.tries))+'%':'';
         const retry=btn('↻',()=>begin(y,'mistakes',[],p));retry.title=difficult;retry.setAttribute('aria-label',difficult);retry.disabled=!!state(y).paused;
         table.append(row(start,label(stat),label(stats?new Date(stats.last).toLocaleDateString():''),retry))
       }
       }
       order.onchange=drawHistory;drawHistory();
     };
     wrap.append(errors)
   }
   const plans=[...wrap.querySelectorAll('.ac-plan')];
   if(plans.length)wrap.append(div('ac-plans',...plans));
   const search=make('input');search.placeholder=T('查找章节或走法','尋找章節或走法','Find chapter or moves');search.value=term;
   const rows=div('study-rows'),filters=div('ac-filters');
   let filter=()=>true;
   for(const [caption,test] of [[T('全部','全部','All'),()=>true],[T('未学','未學','New'),x=>unseen(x)||unread(x)],[daily,due],[T('已学','已學','Learned'),y=>(state(y).due||state(y).readAt)&&!state(y).paused],[T('已暂停','已暫停','Paused'),y=>state(y).paused]]){
     const chip=btn(caption,()=>{filter=test;for(const child of filters.children)child.setAttribute('aria-pressed',String(child===chip));draw()});
     chip.setAttribute('aria-pressed',String(!filters.children.length));filters.append(chip)
   }
   wrap.append(div('ac-bar',filters,search,settings),rows);
   function draw(){
     rows.replaceChildren();let count=0,max=80;
     function page(){
       let shown=0,ordinal=0;rows.querySelector('.more')?.remove();
       for(const entry of shelfGroup?list:cat.groups){
         ordinal++;const [name,items]=shelfGroup?[entry.title,[entry]]:entry;
         const query=term.toLowerCase().trim();
         if(!items.some(y=>filter(y)&&(!query||name.toLowerCase().includes(query)||y.title.toLowerCase().includes(query)||y.line.join(' ').toLowerCase().includes(query)||san(y.line,y.fen).toLowerCase().includes(query))))continue;
         if(shown++<count)continue;
         if(count>=max){const more=btn('…',()=>{max+=80;page()});more.classList.add('more');rows.append(more);break}
         count++;
         const x=items[0],r=state(x),a=btn(name,()=>{if(shelfGroup)begin(x,'read');else{shelfGroup=name;term='';show()}});a.classList.add('study-name');
         const line=row(make('small','ac-index',String(ordinal).padStart(2,'0')),a);line.classList.add('ac-entry');
         if(!shelfGroup){const n=queue(items,true).length,trainable=items.filter(y=>steps(y).length||y.article);line.append(label(trainable.length?trainable.filter(y=>state(y).due||state(y).readAt).length+' / '+trainable.length:read));if(n)line.append(btn(daily+' '+n,()=>train(items,true)))}
         else{
           line.classList.add('reader-entry');const sample=x.line.map((m,i)=>moveText(m,i,x.fen,i===0)).join(' ');
           a.append(make('small','',x.article?read:(book.side==='b'?'● ':'○ ')+sample));
           if(misses(x).length&&!r.paused)line.append(btn(difficult+' · '+misses(x).length,()=>begin(x,'mistakes')));
           if(!r.paused&&steps(x).length)line.append(btn((due(x)?daily:r.due?again:learn)+' · '+(due(x)?dueSteps(x):steps(x)).length,()=>begin(x,due(x)?'review':r.due?'extra':'learn')));
           else if(!steps(x).length)line.append(btn(read,()=>begin(x,'read')));
           if(steps(x).length)line.append(btn(r.paused?T('恢复','恢復','Resume'):T('暂停','暫停','Pause'),()=>{const offset=wrap.scrollTop;progress(x).paused=!r.paused;save();show();const box=app.querySelector('.study-library');if(box)box.scrollTop=offset}))
         }
         rows.append(line)
       }
     }
     page();
     if(!count)rows.append(make('p','obsub',T('没有符合条件的路线','沒有符合條件的路線','No matching lines')))
   }
   search.oninput=()=>{term=search.value;draw()};draw()
 }
 function view(){
   app.className='course-screen opening';
   if(!data){load().then(()=>{if(mode==='opening')render()});return}
   if(tab===6)return library();
   const b=C.board(path),id=C.pos(b),mine=b.turn()===book.side,s=session,chapter=s?.chapter||s?.card?.chapter,opts=s?.card?.expected?[[s.card.expected,book.tree[id]?.[s.card.expected]]]:s?.card?.targets&&!s.answer?s.card.targets.map(c=>[c.move,book.tree[id]?.[c.move]]):entries(id),ref=openingIndex[id];
   const h=make('div','course-heading'),grid=make('div','course-grid'),holder=make('div','course-board-holder'),panel=make('section','course-panel ob'),nav=make('div','obnav'),body=make('div','obbody');
   const btn=(text,fn,primary=false)=>button(text,fn,primary?'button':'obbtn');
   const row=(...kids)=>{const r=make('div','obrow');r.append(...kids);body.append(r);return r};
   const hint=msg=>body.append(make('p','obsub',msg));
   const heading=msg=>body.append(make('h3','',msg));
   const select=make('select');
   data.books.forEach((v,i)=>select.add(new Option((v.side==='w'?'○ ':'● ')+v.name,i)));
   select.value=data.active;select.onchange=()=>switchBook(+select.value);
   h.append(btn(tr('课程','課程','Courses'),()=>go([],6)),select,btn('⇅',()=>{flipped=!flipped;show()}),btn('＋',()=>go([],5)));
   grid.append(holder,panel);app.append(h,grid);panel.append(nav,body);
   labels().forEach((label,i)=>{const el=btn(label,()=>go(i===3&&s?.chapter?[]:i===3&&s?.origin?s.origin:path,i));el.setAttribute('aria-pressed',String(i===tab));nav.append(el)});
   if(error)body.append(make('p','oberr',error));
   const color=b.turn()==='w'?'white':'black',last=b.history({verbose:true}).pop();
   const active=!pending&&!s?.browsing&&(!s||(s.type!=='watch'&&!s.answer&&!s.done&&mine));
   ground=LocalChessground.Chessground(holder,{fen:b.fen(),orientation:(book.side==='w')!==flipped?'white':'black',turnColor:color,
     coordinates:saved.coordinates!=='hide',check:b.isCheck()?color:false,lastMove:last?[last.from,last.to]:[],
     premovable:{enabled:false},autoCastle:false,movable:{free:false,color:active?color:undefined,dests:active?legalDestinations(b):new Map(),events:{after:(from,to)=>{
       if(!active||!holder.isConnected)return;
       const moves=b.moves({verbose:true,square:from}).filter(m=>m.to===to);
       if(moves.length===1)return choose(moves[0].san);
       const dlg=$('promotion');dlg.replaceChildren(...moves.map(m=>btn(m.san,()=>{dlg.close();choose(m.san)})));dlg.oncancel=()=>setTimeout(()=>{if(mode==='opening')render()},0);dlg.showModal()
     }}}});
   const line=(p,action)=>btn(san(p)||turnText(book.side),action);
   if(!s||s.done||(s.answer&&s.type!=='cards')){
     if(path.length){
       const strip=row(btn('⏮',()=>go([])),btn('‹',()=>go(path.slice(0,-1),tab===3&&!s?3:0)));
       strip.classList.add('obstrip');
       path.forEach((m,i)=>strip.append(btn((i%2?'':(1+i/2)+'. ')+m,()=>go(path.slice(0,i+1),tab===3&&!s?3:0))));
       strip.scrollLeft=strip.scrollWidth;
     }
     if(ref?.name!=null)heading(openingLines[ref.name].slice(0,2).join(' · '));
     if(!chapter&&book.notes[id]&&s?.type!=='watch'&&(path.length||!book.chapters?.length)&&tab<2)hint(book.notes[id]);
   }
   if(s){
     if(s.type==='watch'){
       const seek=i=>{s.i=i;path=s.line.slice(0,i);show()};
       heading(s.i+' / '+s.line.length+'   '+(last?.san||''));
       row(btn('⏮',()=>seek(0)),btn('‹',()=>seek(Math.max(0,s.i-1))),btn('›',()=>seek(Math.min(s.line.length,s.i+1)),true),btn('⏭',()=>seek(s.line.length)));
       if(chapter){
         row(btn(tr('练这条主线','練這條主線','Train this line'),()=>trainChapter(chapter),true));
         if(chapter.variations?.length){
           const select=make('select');
           select.style.cssText='max-width:100%;min-width:0;width:100%';
           select.add(new Option(tr('主线','主線','Main line'),'-1'));
           for(const [j,v] of chapter.variations.entries()){
             const n=v.start;
             select.add(new Option((j+1)+' · '+(1+(n>>1))+(n%2?'… ':'. ')+v.line.slice(n,n+5).join(' '),j))
           }
           select.value=String(s.variant??-1);
           select.onchange=()=>{
             const v=chapter.variations[+select.value];
             s.variant=+select.value;
             s.line=v?.line||chapter.line;
             seek(v?v.start:Math.min(s.i,chapter.line.length))
           };
           row(select);
         }
       }
       if(s.guide!=null){
         const [name,,notes]=guides()[s.guide];heading(name);
         if(notes[s.i])hint(notes[s.i]);
         if(path.length)row(btn(tr('保存到这一步','儲存到這一步','Save through this move'),()=>{add([path]);go(path)}))
       }
       hint(san(path));if(chapter)heading(chapter.title);const variation=chapter?.variations?.[s.variant];
       const annotation=variation?variation.notes[s.i]:chapter?chapter.notes[s.i]:book.notes[id];if(annotation)hint(annotation);
       if(ref?.name!=null)hint(openingLines[ref.name][1]);
       return
     }
     if(s.type==='game'){
       heading(b.isCheckmate()?tr('将杀','將殺','Checkmate'):b.isDraw()?tr('和棋','和棋','Draw'):pending?t('engineWorking'):turnText(b.turn()));
       hint(san(path));
       if(!pending&&!mine&&!s.done)row(btn(t('tryAnother'),gameReply));
       row(btn(labels()[4],()=>{book.games.unshift({main:path,tags:{Result:b.isCheckmate()?(b.turn()==='w'?'0-1':'1-0'):b.isDraw()?'1/2-1/2':'*'}});save();go([],4)}));
     }else{
       const guided=s.card?.guided;
       const leave=()=>go(s.origin,3);
       if(chapter)heading(chapter.title);
       if(s.type==='cards'&&!s.done&&!pending&&!s.answer&&s.card.path.length){
         const full=s.card.path;
         const seek=n=>{path=full.slice(0,Math.min(full.length,Math.max(0,n)));s.browsing=path.length!==full.length;show()};
         row(btn('⏮',()=>seek(0)),btn('‹',()=>seek(path.length-1)),make('small','',path.length+' / '+full.length),btn('›',()=>seek(path.length+1)),btn('⏭',()=>seek(full.length)));
         if(s.browsing){
           heading(san(path)||tr('初始局面','初始局面','Starting position'));
           const note=moveNote(path,chapter);if(note)hint(note);
           row(btn(tr('返回当前题','返回當前題','Back to question'),()=>seek(full.length),true),btn(tr('退出练习','退出練習','Quit practice'),leave));return
         }
       }
       heading(guided?tr('首次跟练','首次跟練','First practice'):'✓ '+s.hits+'   ·   × '+s.miss+(s.type==='cards'?'   ·   '+tr('剩余 ','剩餘 ','Left ')+(s.left.reduce((n,c)=>n+(c.guided?0:c.targets?.length||1),0)+(s.done||s.answer?0:(s.card.targets?.length||1)-s.found.length)):''));
       if(s.done){
         if(s.type==='cards')hint(tr('本轮独立复习','本輪獨立複習','Unique moves reviewed')+' · '+s.recorded.size);
         row(btn(tr('返回训练','返回訓練','Back to training'),leave,true));
         if(s.type==='cards')row(btn(tr('再练一次','再練一次','Practice again'),()=>{path=s.origin;start(s.cards,'cards')}));
         const missed=s.log.filter(l=>!l.passed);
         if(missed.length)row(btn(tr('复练错题','複練錯題','Retry missed moves'),()=>{path=s.origin;start(missed.map(l=>l.card||({id:C.pos(C.board(l.path)),path:l.path})),'cards')}));
         for(const l of s.log)row(btn((l.passed?'✓ ':'× ')+san(l.path)+' · '+(l.wrong?l.wrong+' → ':'')+l.answers.join(' / '),()=>go(l.path)))
       }
       else if(s.answer){
         const note=moveNote(path,chapter);if(note)hint(note);
         if(s.pause){
           const details=make('details'),editor=make('textarea');
           editor.value=book.personalNotes?.[id]||'';
           editor.style.cssText='width:100%;min-height:6em;padding:.6em;font:inherit;color:inherit;background:transparent';
           const name=tr('个人笔记','個人筆記','Personal notes');
           editor.setAttribute('aria-label',name);
           details.append(make('summary','',name),editor,btn(tr('保存笔记','儲存筆記','Save note'),()=>{
             book.personalNotes??={};
             if(editor.value.trim())book.personalNotes[id]=editor.value.trim();else delete book.personalNotes[id];
             save();show()
           }));
           body.append(details)
         }
         if(s.pause)row(btn('✓ '+s.answer+'   →',s.resume||next,true),btn(tr('退出练习','退出練習','Quit practice'),leave));
         else hint('✓ '+s.answer);
       }else{
         hint(turnText(b.turn())+(path.length?' · '+san(path):''));
         if(pending){hint(t('engineWorking'));row(btn(tr('退出练习','退出練習','Quit practice'),leave));return}
         if(s.comment)body.append(make('p',s.sound?'obgood':'oberr',s.comment));
         if(opts.length>1&&s.type==='cards'){
           hint(tr('找出本轮应手','找出本輪應手','Find the moves in this round')+' · '+s.found.length+' / '+opts.length);
           if(s.found.length)hint('✓ '+s.found.join(' / '))
         }
         if(!guided&&!s.hint&&s.type==='cards'){const note=moveNote(path,chapter);if(note)hint(note)}
         if(guided||s.hint){
           const shapes=[];
           for(const [move,to] of opts){
             if(s.found.includes(move))continue;
             const m=b.move(move);b.undo();
             if(!guided&&s.hint===1){shapes.push({orig:m.from,brush:'green'});hint(tr('观察 ','觀察 ','Look at ')+m.from);break}
             shapes.push({orig:m.from,dest:m.to,brush:guided?'yellow':'green'});
             heading((Math.floor(path.length/2)+1)+(mine&&book.side==='b'?'… ':'. ')+move);
             const note=moveNote(path.concat(move),chapter)||openingLines[openingIndex[to]?.name]?.[1];
             if(note)hint(note);
             if(!guided)break
           }
           ground.setShapes(shapes)
         }
         const quit=btn(tr('退出练习','退出練習','Quit practice'),leave);
         if(guided)row(btn(tr('跳过跟练','跳過跟練','Skip first practice'),()=>{s.left=s.left.filter(c=>!c.guided);next()}),quit);
         else row(btn(s.hint?tr('显示走法','顯示走法','Show move'):tr('提示','提示','Hint'),()=>{if(!s.bad&&!s.hint)penalize(s,id);s.hint=s.hint?2:1;show()}),btn(labels()[0],()=>go(path)),quit);
       }
     }
     return
   }
   if(tab<2){
     const personal={};
     if(tab===1){
       const lookup=btn(tr('查询大师对局','查詢大師對局','Load master games'),async()=>{
         lookup.disabled=true;lookup.textContent='…';
         try{const v=await net.masters(b);masters.set(id,v);if(lookup.isConnected)show()}
         catch(e){lookup.disabled=false;lookup.textContent='↻ '+e.message}
       });
       const v=masters.get(id);
       if(!v)row(lookup);
       else{
         heading(tr('大师库 · 白胜 / 和 / 黑胜','大師庫 · 白勝 / 和 / 黑勝','Masters · White / Draw / Black'));
         hint((v.white+v.draws+v.black).toLocaleString()+' · Lichess');
         for(const m of v.moves){
           const n=m.white+m.draws+m.black,bar=make('span','obbar');
           for(const count of [m.white,m.draws,m.black]){
             const part=make('i','',count/n>.13?Math.round(count/n*100)+'%':'');
             part.style.width=count/n*100+'%';bar.append(part)
           }
           row(btn(m.san,()=>choose(m.san)),make('small','',n.toLocaleString()),bar)
         }
         for(const g of v.topGames||[]){
           const game=btn('▶ '+g.white.name+' – '+g.black.name+' · '+g.year,async()=>{
             game.disabled=true;
             try{const line=await net.model(g.id);if(!game.isConnected)return;
               session={type:'watch',line,i:0};path=[];show()
             }catch(e){game.disabled=false;game.textContent='↻ '+e.message}
           });row(game)
         }
       }
     }
     for(const g of book.games){
       if(!path.every((m,i)=>g.main[i]===m))continue;
       const next=g.main[path.length];if(!next)continue;
       const v=personal[next]||(personal[next]=[0,0,0]);
       if(g.tags.Result==='1/2-1/2')v[1]++;else if(['1-0','0-1'].includes(g.tags.Result))v[Number((g.tags.Result==='1-0')!==(book.side==='w'))*2]++;
     }
     if(Object.keys(personal).length){
       hint(tr('我的实战 · 胜 / 和 / 负','我的實戰 · 勝 / 和 / 負','My games · W / D / L'));
       row(...Object.entries(personal).map(([m,v])=>btn(m+'  '+v.join('/'),()=>choose(m))))
     }
     const known=Object.entries(ref?.moves||{}).sort((a,b)=>b[1]-a[1]);
     if(tab===0&&path.length&&opts.length)row(btn(tr('从这里练习','從這裡練習','Practice from here'),()=>go(path,3),true));
     const saveLine=()=>{add([path]);go(path)};
     const play=()=>{session={type:'game'};tab=3;if(!mine)gameReply();else show()};
     if(tab===0){
       if(!path.length)row(btn(tr('开局导学','開局導學','Guided openings'),()=>go([],1),true),btn(tr('到期复习','到期複習','Due review'),()=>go([],3)));
       if(path.length)row(btn(tr('逐步回看','逐步回看','Replay'),()=>{session={type:'watch',line:path,i:0};path=[];show()}));
       const savedLine=path.length&&book.tree[C.pos(C.board(path.slice(0,-1)))]?.[last.san];
       row(...(path.length&&!savedLine?[btn(tr('保存路线','儲存路線','Save line'),saveLine,true)]:[]),btn(tr('从这里对练','從這裡對練','Play from here'),play),btn(t('analyzeHere'),()=>calculate(b),false));
       if(pending)hint(t('engineWorking'));
       if(searchResult)row(btn(searchResult.value+'  '+searchResult.seq.join(' '),()=>choose(searchResult.seq[0])));
       heading(turnText(b.turn())+' · '+tr('已保存','已儲存','Saved'));
       if(!opts.length)hint(tr('在棋盘上试走，保存整条路线，或从探索中选择开局。','在棋盤上試走，儲存整條路線，或從探索中選擇開局。','Play moves and save a line, or choose an opening in Explore.'));
       for(const [m,to] of opts)row(btn(m,()=>choose(m)),make('span','obsub',book.notes[to]||openingLines[openingIndex[to]?.name]?.[1]),btn('×',()=>{
         if(confirm(tr('删除这个分支？','刪除這個分支？','Remove branch?')+' '+m)){
           delete book.tree[id][m];const live=new Set(C.walk(book.tree).map(n=>n.id));
           for(const k of Object.keys(book.tree))if(!live.has(k)){delete book.tree[k];delete book.stats[k];delete book.notes[k]}
           save();show()
         }
       }));
       const note=make('input');note.placeholder=tr('局面笔记','局面筆記','Position notes');note.value=book.notes[id]||'';
       note.oninput=()=>{book.notes[id]=note.value;save()};row(note);
     }else{
       const search=make('input');search.placeholder='ECO · Sicilian · 1. e4 c5';search.value=query;
       const results=make('div');
       const find=()=>{query=search.value;results.replaceChildren();let count=0;
         for(const [code,name,moves] of openingLines){
           if(!query.trim()||!(code+' '+name+' '+san(moves)+' '+moves.join(' ')).toLowerCase().includes(query.trim().toLowerCase()))continue;
           results.append(btn(code+' · '+name+'   '+san(moves),()=>{query='';go(moves)}));if(++count===50)break
         }
       };
       search.oninput=find;row(search);body.append(results);find();
       for(const [i,[name,moves]] of guides().entries())row(btn('▶  '+name,()=>{session={type:'watch',line:moves.split(' '),i:0,guide:i};path=[];show()}));
     }
     if(known.length){
       hint(tr('开局目录 · 变化数','開局目錄 · 變化數','Opening index · variations'));
       const list=row();
       for(const [m,n] of known)list.append(btn((book.tree[id]?.[m]?'✓ ':'')+m+'  ·  '+n,()=>choose(m)));
     }
     if(tab===1){
       const rest=b.moves().filter(m=>!ref?.moves[m]);if(rest.length)row(...rest.map(m=>btn(m,()=>choose(m))));
     }
   }else if(tab===2||tab===3){
     const {gaps,coverage}=tab===2?summary():{};
     const cards=tab===3?review.items(book,review.branch(book,id,path)):[],pool=cards;
     const ready=pool.filter(due),weak=pool.filter(c=>book.stats[c.id]?.miss);
     if(tab===2){
       heading(tr('应手覆盖率','應手覆蓋率','Reply coverage')+'  '+coverage+'%');
       hint(tr('按已到达局面的目录变化数加权。选择路线补上自己的应手。','按已到達局面的目錄變化數加權。選擇路線補上自己的應手。','Weighted by indexed variations at reached positions. Select a line and add your reply.'));
       if(gaps.length&&!batch)row(btn(tr('引擎补缺 · 预览前 5 项','引擎補缺 · 預覽前 5 項','Preview engine replies · Top 5'),()=>fill(gaps),true));
       if(batch){
         if(batch.running)hint(t('engineWorking')+' '+batch.lines.length+' / '+batch.total);
         else if(!batch.lines.length)hint(t('engineUnavailable'));
         for(const p of batch.lines)hint(san(p));
         if(!batch.running&&batch.lines.length)row(btn(tr('保存建议','儲存建議','Save suggestions'),()=>{add(batch.lines);go([],2)},true));
         row(btn('×',()=>{batch=null;show()}))
       }
       row(btn(tr('恢复忽略项','恢復忽略項','Restore ignored'),()=>{book.hidden={};save();show()}));
       for(const g of gaps.slice(0,100))row(line(g.path,()=>go(g.path)),make('small','',String(g.count)),...(g.key?[btn('×',()=>{book.hidden[g.key]=true;save();show()})]:[]));
     }else{
       if(path.length)row(btn(tr('全部分支','全部分支','All branches'),()=>go([],3)),make('small','',san(path)));
       const preference=(key,label,choices)=>{
         const el=make('select');el.setAttribute('aria-label',label);
         for(const [value,name] of choices)el.add(new Option(name,value));
         el.value=book[key]||choices[0][0];el.onchange=()=>{book[key]=el.value;save();show()};
         el.style.maxWidth='100%';row(make('span','obsub',label),el)
       };
       preference('practiceMode',tr('练习范围','練習範圍','Practice'),[
         ['moves',tr('逐招练习','逐招練習','Individual moves')],
         ['once',tr('整线 · 相同应手每轮一次','整線 · 相同應手每輪一次','Full lines · shared moves once')],
         ['each',tr('整线 · 每条线从头走','整線 · 每條線從頭走','Full lines · repeat shared moves')]
       ]);
       preference('pauseMode',tr('落子后暂停','落子後暫停','Pause after playing'),[
         ['',tr('跟练自动，答题暂停','跟練自動，答題暫停','Pause after recall')],
         ['notes',tr('有棋评时','有棋評時','When annotated')],
         ['errors',tr('需要纠正时','需要糾正時','After mistakes')],
         ['always',tr('每一步','每一步','Always')],
         ['never',tr('不暂停','不暫停','Never')]
       ]);
       const drill=(label,set)=>{const a=btn(label+'  '+set.length,()=>start(set,'cards'),!!set.length);a.disabled=!set.length;return a};
       if(book.chapters?.length&&!path.length){
         const chapters=book.chapters;
         heading(tr('原谱主线','原譜主線','PGN lines')+' · '+chapters.length);
         const filter=make('input'),pick=make('select');
         filter.placeholder=tr('搜索章节或走法','搜尋章節或走法','Search chapter or moves');
         const refresh=()=>{
           pick.replaceChildren();
           const q=filter.value.trim().toLowerCase();
           chapters.forEach((c,i)=>{if(!q||(c.title+' '+san(c.line)).toLowerCase().includes(q))pick.add(new Option((i+1)+'. '+c.title,i))});
           pick.value=String(book.lastChapter||0);if(pick.selectedIndex<0)pick.selectedIndex=0;
         };
         filter.oninput=refresh;refresh();
         pick.onchange=()=>{book.lastChapter=+pick.value;save()};
         const open=practice=>{
           if(pick.selectedIndex<0)return;
           pick.onchange();const chapter=chapters[+pick.value];
           if(!practice){session={type:'watch',line:chapter.line,chapter,i:0};path=[];show();return}
           trainChapter(chapter)
         };
         row(filter);row(pick);pick.style.cssText='max-width:100%;width:100%;min-width:0';
         const train=btn(tr('练这条主线','練這條主線','Train this line'),()=>open(true),true);train.classList.add('ob-train-chapter');row(btn(tr('逐步读谱','逐步讀譜','Read annotations'),()=>open(false)),train);
         row(btn(tr('导出带棋评的主线','匯出帶棋評的主線','Export annotated main lines'),()=>{
           const text=chapters.map(c=>{
             const comment=i=>c.notes[i]?' {'+c.notes[i].replace(/[{}]/g,'')+'}':'';
             return '[Event "'+c.title.replace(/["\\\n]/g,'')+'"]\n[Result "*"]\n\n'+comment(0)+' '+c.line.map((m,i)=>(i%2?'':(1+i/2)+'. ')+m+comment(i+1)).join(' ')+' *'
           }).join('\n\n');
           const link=make('a');link.download=book.name+'-lines.pgn';link.href=URL.createObjectURL(new Blob([text],{type:'application/x-chess-pgn'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
         }))
       }
       const band=make('select');
       for(const n of [0,400,800,1200,1600,2000,2400])band.add(new Option(n?n+'–'+(n===2400?'∞':n+399):tr('所有对手','所有對手','All opponents'),n));
       band.value=book.band||0;band.onchange=()=>{book.band=+band.value;save();show()};
       const plan=review.daily(book,pool,Date.now(),root);
       const quota=make('select');
       for(const n of [0,5,10,20,30])quota.add(new Option(tr('每日新题','每日新題','New per day')+' · '+n,n));
       quota.value=plan.limit;quota.onchange=()=>{book.newLimit=+quota.value;save();show()};
       row(band,quota,drill(tr('今日计划','今日計畫','Daily plan'),plan.set));
       hint((plan.samples?tr('同分段实战','同分段實戰','Games in range')+' · '+plan.samples:tr('无对应实战，按谱内主线频次','無對應實戰，按譜內主線頻次','No matching games · using repertoire line counts'))+' · '+tr('到期优先，今日已学新题','到期優先，今日已學新題','Due first · new today')+' '+plan.used+' / '+plan.limit);
       for(const c of plan.set.slice(0,3))if(c.path.length)row(line(c.path,()=>go(c.path,3)),make('small','',c.freq+' / '+plan.total));
       const mastered=review.mastery(book,cards);
       heading(tr('掌握度','掌握度','Mastery')+'  '+mastered+'% · '+review.group(cards).length+tr(' 个局面',' 個局面',' positions')+' · '+cards.length+tr(' 招',' 招',' moves'));

       hint(tr('连续复习 ','連續複習 ','Review streak · ')+review.streak(book)+tr(' 天',' 天',review.streak(book)===1?' day':' days'));
       row(btn((book.guide!==false?'✓ ':'')+tr('新招先跟练','新招先跟練','Guide new moves'),()=>{book.guide=book.guide===false;save();show()}));
       const fresh=cards.filter(c=>!book.stats[c.id]),upcoming=cards.filter(c=>book.stats[c.id]&&!due(c)).sort((a,b)=>book.stats[a.id].due-book.stats[b.id].due);
       if(fresh.length)row(drill(tr('学习新招','學習新招','Learn new moves'),fresh));
       if(!ready.length&&upcoming.length)row(drill(tr('提前复习','提前複習','Review ahead'),upcoming.slice(0,20)));
       const batchSize=Number(book.reviewLimit)||10;
       preference('reviewLimit',tr('推荐局面数','推薦局面數','Recommended batch'),[['10','10'],['20','20'],['50','50']]);
       if(review.group(ready).length>batchSize)row(drill(tr('推荐练习','推薦練習','Recommended'),review.recommended(book,ready,batchSize)));
       row(drill(tr('今日复习','今日複習','Due today'),ready),drill(tr('错题','錯題','Mistakes'),weak),drill(tr('全部','全部','All'),cards));
       if(cards.length)row(btn(tr('连贯演练','連貫演練','Drill a line'),()=>{
         const options=cards.filter(c=>c.path.length===path.length+Number(!mine));
         start([options[Math.floor(Math.random()*options.length)]||cards[0]],'line')
       }));
       else hint(tr('先保存一条路线','先儲存一條路線','Save a line first'));
       if(opts.length&&cards.length)heading(tr('选择分支','選擇分支','Choose a branch'));
       for(const [m,to] of opts){
         const branch=review.items(book,review.branch(book,to,path.concat(m)));
         const current=mine?cards.find(c=>c.position===id&&c.move===m):null;
         if(branch.length||current){
           const scope=current?[current,...branch.filter(c=>c.id!==current.id)]:branch;
           row(branch.length?btn(m+'  ›',()=>go(path.concat(m),3)):make('strong','',m),make('span','obsub',scope.filter(due).length+' / '+scope.length),drill(tr('练这条线','練這條線','Practice branch'),scope));
           const note=moveNote(path.concat(m));if(note){const details=make('details');details.append(make('summary','',tr('棋评','棋評','Note')),make('p','',note));body.append(details)}
         }
       }
       for(const c of cards.slice(0,120)){const v=book.stats[c.id];row(line(c.path,()=>start([c],'cards')),make('small','',c.move),make('small','obsub',v?(v.tries-v.miss)+'/'+v.tries+' · '+new Date(v.due).toLocaleDateString():''))}
     }
   }else{
     if(tab===5){
       const name=make('input');name.value=book.name;
       const side=make('select');side.add(new Option(white(),'w'));side.add(new Option(black(),'b'));side.value=book.side;
       row(name,side);
       row(btn(tr('新建','新增','New book'),()=>{if(name.value.trim()){data.books.push(fresh(name.value.trim(),side.value));switchBook(data.books.length-1)}}),
         btn(tr('改名','改名','Rename'),()=>{if(name.value.trim()){book.name=name.value.trim();save();show()}}),
         btn(tr('删除','刪除','Delete'),()=>{if(data.books.length>1&&confirm(tr('删除棋谱及训练记录？','刪除棋譜及訓練記錄？','Delete repertoire and progress?')+' '+book.name)){data.books.splice(data.active,1);switchBook(0)}}));
     }else heading(tr('导入同一执棋方的实战','匯入同一執棋方的實戰','Import games playing the same side')+' · '+(book.side==='w'?white():black()));
     if(tab===4){
       const a=book.account;
       const provider=make('select'),user=make('input');
       provider.add(new Option('Lichess','lichess'));provider.add(new Option('Chess.com','chess'));
       provider.value=a?.provider||'lichess';user.value=a?.user||'';user.placeholder=tr('公开用户名','公開使用者名稱','Public username');
       row(provider,user);
       row(btn(tr('全部历史与日期筛选','全部歷史與日期篩選','Full history and date filters'),()=>Studio.playerHistory(provider.value,user.value.trim(),book.side)));
       if(openingAuth.available)row(btn(openingAuth.token?tr('退出 Lichess','登出 Lichess','Sign out of Lichess'):tr('授权 Lichess','授權 Lichess','Authorize Lichess'),()=>{
         if(openingAuth.token){openingAuth.logout();show()}else openingAuth.login()
       }));
       const connect=btn(syncing.has(book)?'…':tr('同步最近 50 盘','同步最近 50 盤','Sync latest 50'),()=>{
         if(!user.value.trim())return;
         book.account={provider:provider.value,user:user.value.trim(),auto:a?.auto||false};save();sync(book);show()
       },true);connect.disabled=syncing.has(book);row(connect);
       if(a){
         row(btn((a.auto?'✓ ':'')+tr('打开时同步','開啟時同步','Sync on open'),()=>{a.auto=!a.auto;save();show()}),
           btn(tr('断开','中斷','Disconnect'),()=>{delete book.account;messages.delete(book);save();show()}));
         if(a.last)hint(new Date(a.last).toLocaleString()+' · +'+a.added)
       }
       if(messages.has(book))hint(messages.get(book)+' · '+tr('可在下方导入 PGN','可在下方匯入 PGN','You can import PGN below.'));
     }
     const area=make('textarea');area.placeholder='1. e4 e5 (1... c5) 2. Nf3';area.value=draft;area.oninput=()=>draft=area.value;
     const file=make('input');file.type='file';file.accept='.pgn,.txt';file.onchange=async()=>{if(file.files.length)draft=area.value=await file.files[0].text()};
     if(tab===5){
       const link=make('input');link.placeholder='https://lichess.org/study/…';
       const read=btn(tr('读取公开研究','讀取公開研究','Load public study'),async()=>{
         read.disabled=true;
         try{const pgn=await net.study(link.value);if(area.isConnected)draft=area.value=pgn}
         catch(e){read.textContent='↻ '+e.message}finally{read.disabled=false}
       });row(link,read)
     }
     let destination,mainOnly;
     if(tab===5){
       destination=make('select');
       for(const [label,value] of [[tr('新建白棋库','新建白棋庫','New White book'),'w'],[tr('新建黑棋库','新建黑棋庫','New Black book'),'b'],[tr('合并到当前库','合併到目前庫','Merge into current book')+' · '+book.name,'merge']])destination.add(new Option(label,value));
       destination.value=book.side;
       mainOnly=make('input');mainOnly.type='checkbox';mainOnly.checked=true;
       const label=make('label');label.append(mainOnly,' '+tr('只训练主线，变例可在读谱时查看','只訓練主線，變例可在讀譜時查看','Train main lines only · read variations separately'));
       row(destination,label);
       file.multiple=true;
       file.onchange=async()=>{
         const files=Array.from(file.files);
         if(!files.length)return;
         draft=area.value=(await Promise.all(files.map(f=>f.text()))).join('\n\n');
         if(area.isConnected)file.title=files.map(f=>f.name).join(' · ')
       };
     }
     body.append(file,area);
     if(tab===5){
       file.accept+=',.json';
       row(btn(tr('备份开局库','備份開局庫','Back up books'),()=>{
         const books=data.books.map(({account,...rest})=>rest);
         draft=area.value=JSON.stringify({format:'chess-basics-1',books});
         area.select();const a=make('a');a.download='ChessBasics-openings.json';
         a.href=URL.createObjectURL(new Blob([draft],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
       }),btn(tr('恢复为新棋谱','恢復為新棋譜','Restore as copies'),()=>{
         try{
           const backup=JSON.parse(area.value);
           if(backup.format!=='chess-basics-1'||!Array.isArray(backup.books)||!backup.books.length)throw Error('JSON');
           const copies=backup.books.map(source=>{
             if(!['w','b'].includes(source.side)||typeof source.name!=='string')throw Error('Book');
             const copy=fresh(source.name,source.side);
             for(const {id:p,path:moves} of C.walk(source.tree)){
               const b=C.board(moves);
               if(C.pos(b)!==p)throw Error('FEN');
               for(const [m,to] of Object.entries(source.tree[p]||{})){
                 const move=b.move(m);
                 if(m!==move.san||C.pos(b)!==to)throw Error('SAN');
                 if(!copy.tree[p])copy.tree[p]={};
                 copy.tree[p][m]=to;b.undo()
               }
               if(typeof source.notes[p]==='string')copy.notes[p]=source.notes[p];
               const v=source.stats[p];
               if(v&&Number.isFinite(v.due)&&Number.isFinite(v.tries)&&Number.isFinite(v.miss)){
                 if(v.card)review.recommended({stats:{[p]:v},games:[]},[{id:p,path:[]}]);
                 copy.stats[p]=v
               }
             }
             for(const g of source.games){
               if(!Array.isArray(g.main)||!g.tags||g.main.length>500)throw Error('PGN');
               C.board(g.main);copy.games.push(g)
             }
             if(Array.isArray(source.chapters))copy.chapters=source.chapters.filter(c=>typeof c.title==='string'&&c.notes&&Array.isArray(c.line)&&c.line.length<=500&&C.board(c.line));
             for(const [key,v] of Object.entries(source.stats))if(key.includes('|')&&Number.isFinite(v?.due)&&copy.tree[key.split('|')[0]]?.[key.split('|')[1]])copy.stats[key]=v;
             copy.progress=source.progress||{};copy.reps=source.reps;copy.scheduleHours=source.scheduleHours;copy.allMoves=source.allMoves;copy.includeBranches=source.includeBranches;
             copy.newLimit=source.newLimit;copy.band=source.band;copy.lastChapter=source.lastChapter;copy.guide=source.guide;
             copy.days=source.days||{};copy.hidden=source.hidden||{};
             return copy
           });
           if(!confirm(tr('添加棋谱副本','加入棋譜副本','Add repertoire copies')+' × '+copies.length+'?'))return;
           const i=data.books.length;data.books.push(...copies);switchBook(i)
         }catch(e){error='JSON · '+e.message;render()}
       }))
     }
     row(btn(tr('导入','匯入','Import'),async ev=>{
       const trigger=ev.currentTarget,source=area.value,target=book;
       trigger.disabled=true;
       try{
         if(tab===5){
           const side=destination.value,only=mainOnly.checked;
           const result=await C.course(source,(i,n)=>trigger.textContent=i+' / '+n,false);
           if(!area.isConnected||target!==book||area.value!==source)return;
           const {games,warnings}=result;
           if(warnings.length&&!confirm(tr('请核对修复、截断的变例或跳过的记录','請核對修復、截斷的變例或跳過的記錄','Review repaired or incomplete variations and skipped records')+' · '+games.length+'\n'+warnings.slice(0,20).join('\n')))return;
           const incoming={};
           for(const g of games){
             for(const [i,m] of g.main.entries())(incoming[g.ids[i]]??={})[m]=g.ids[i+1];
             if(!only)for(const line of g.lines)if(line!==g.main){
               let pos=root;
               for(const move of line){
                 const edges=incoming[pos]??={};
                 if(!edges[move]){
                   const b=new Chess(pos+' 0 1');b.move(move);edges[move]=C.pos(b)
                 }
                 pos=edges[move]
               }
             }
           }
           const color=side==='merge'?book.side:side;
           const p=review.preview(side==='merge'?book.tree:{},incoming,color);
           if(!confirm([(color==='w'?tr('白方','白方','White'):tr('黑方','黑方','Black'))+' · '+(side==='merge'?book.name:tr('新开局库','新開局庫','New repertoire')),
             games.length+' PGN · '+(only?tr('仅主线','僅主線','Main lines only'):tr('含变例','含變例','Including variations')),
             tr('新增走法','新增走法','New moves')+' '+p.added,
             tr('已有走法','已有走法','Already saved')+' '+p.reused,
             tr('新增备选应手','新增備選應手','Additional replies')+' '+p.alternatives,
             tr('转置','轉置','Transpositions')+' '+p.transpositions].join('\n')))return;
           if(side!=='merge'){
             const title=file.files[0]?.name.replace(/\.pgn$/i,'')||games[0].tags.Event||'PGN';
             book=fresh(title+(file.files.length>1?' + '+(file.files.length-1):''),side);
             data.active=data.books.push(book)-1;flipped=false;rating=0
           }
           book.chapters??=[];
           const signature=c=>JSON.stringify([c.title,c.line,c.notes]);
           const seen=new Map(book.chapters.map(c=>[signature(c),c]));
           for(const g of games){
             const c={title:[g.tags.White,g.tags.Black].filter(x=>x&&x!=='?').join(' · ')||g.tags.Event||'PGN',line:g.main,notes:g.comments};
             const key=signature(c);
             if(!seen.has(key)){seen.set(key,c);book.chapters.push(c)}
             if(g.variations?.length)seen.get(key).variations=g.variations;

             for(const [ply,n] of Object.entries(g.comments))if(!book.notes[g.ids[ply]]&&n)book.notes[g.ids[ply]]=n;
             if(!only)for(const [id,n] of Object.entries(g.notes))if(!book.notes[id]&&n)book.notes[id]=n
           }
           for(const [id,edges] of Object.entries(incoming))Object.assign(book.tree[id]??={},edges);
           review.items(book,review.branch(book,root,[]));
           save()
         }
         else{const games=C.parse(source);book.games=net.merge(book.games,games.map(g=>({main:g.main,tags:g.tags})));save()}
         draft='';go([],tab===5?3:4)
       }catch(e){if(area.isConnected){error='PGN · '+e.message;render()}}
       finally{trigger.disabled=false;trigger.textContent=tr('导入','匯入','Import')}
     },true),...(tab===5?[btn(tr('导出','匯出','Export'),()=>{draft=area.value=C.pgn(book);area.select()}),btn('↓ PGN',()=>{
       const a=make('a');a.download=book.name+'.pgn';a.href=URL.createObjectURL(new Blob([C.pgn(book)],{type:'application/x-chess-pgn'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
     })]:[]));
     if(tab===4){
       const stats={},list=make('div'),corrections=new Map();
       const level=make('select');
       for(const n of [0,400,800,1200,1600,2000,2400])level.add(new Option(n?n+'–'+(n===2400?'∞':n+399):tr('所有对手','所有對手','All opponents'),n));
       level.value=rating;level.onchange=()=>{rating=+level.value;show()};row(level);
       for(const {main,tags} of book.games){
         const elo=Number(tags[book.side==='w'?'BlackElo':'WhiteElo']);
         if(rating&&!(elo>=rating&&(rating===2400||elo<rating+400)))continue;
         const g=new Chess();let name='—',issue;
         for(const [i,m] of main.entries()){
           const k=C.pos(g),answers=book.tree[k]||{};
           if(!issue&&!answers[m])issue={i,m,own:g.turn()===book.side,expected:Object.keys(answers)};
           if(i>=36&&issue)break;
           g.move(m);const entry=openingLines[openingIndex[C.pos(g)]?.name];if(entry)name=entry[1]
         }
         const v=stats[name]||(stats[name]=[0,0,0]);
         if(tags.Result==='1/2-1/2')v[1]++;else if(['1-0','0-1'].includes(tags.Result))v[Number((tags.Result==='1-0')!==(book.side==='w'))*2]++;
         if(issue?.own&&issue.expected.length){
           const p=main.slice(0,issue.i),k=C.pos(C.board(p));
           corrections.set(k,{id:k,path:p})
         }
         const box=make('div','obgame');box.append(btn('▶ '+name+' · '+(tags.Result||'*'),()=>{session={type:'watch',line:main,i:0};path=[];show()}),line(main,()=>go(main)));
         if(issue){
           const {i,m,own,expected}=issue;
           box.append(btn((own?tr('偏离','偏離','Deviation'):tr('新应手','新應手','New reply'))+' · '+m+' → '+expected.join(' / '),()=>go(main.slice(0,i+Number(!own)))));
         }
         list.append(box)
       }
       if(corrections.size)row(btn(tr('复练实战偏离','複練實戰偏離','Practice deviations')+' · '+corrections.size,()=>{tab=3;start([...corrections.values()],'cards')},true));
       if(book.games.length)heading(tr('胜 / 和 / 负','勝 / 和 / 負','Wins / Draws / Losses'));
       for(const [name,v] of Object.entries(stats))hint(name+'   '+v.join(' / '));
       body.append(list)
     }
   }
 }
 async function restoreAuth(){
   try{if(!await openingAuth.finish())return}
   catch(e){await load();go([],4);error=e.message;render();return}
   await load();go([],4);if(book.account?.provider==='lichess')sync(book)
 }
 let hubAction='';
 function open(action){
   hubAction=typeof action==='string'?action:'';
   shelfGroup=term='';adding=action==='import';lesson=null;go([],6);if(book)autoSync()
 }
 function saveChoice(selected){
   data.active=data.books.indexOf(selected);
   saved.lastOpeningCourse=journalId(selected);remember()
 }
 async function hub(box,description){
   const add=button(tr('导入课程','匯入課程','Import course'),()=>open('import'),'ac-home-import');
   if(!data)await load(false);
   if(!box.isConnected||mode!=='hub')return;
   takePractice();
   const books=data.books.filter(b=>b.chapters?.length);
   const selected=books.includes(book)?book:books[0];
   if(!selected){box.replaceChildren(add);return}
   const cat=catalog(selected),resume=restoreCheckpoint(selected,cat);
   const practice=cat.lines.filter(x=>(selected.allMoves?x.all:x.moves).length&&!selected.progress?.[x.key]?.paused);
   const count=practice.filter(x=>!selected.progress?.[x.key]?.due).length;
   const articles=cat.lines.filter(x=>x.article&&!selected.progress?.[x.key]?.readAt&&!selected.progress?.[x.key]?.paused).length;
   const dueDates=practice.map(x=>C.reviewDate(selected.progress?.[x.key]||{},selected.allMoves?x.all:x.moves)).filter(Boolean);
   description.textContent=selected.name;description.title=selected.name;
   const openMode=action=>{book=selected;data.active=data.books.indexOf(selected);open(action)};
   const reviewResume=restoreCheckpoint(selected,cat,true);
   const learn=button(resume?t('resume'):!count&&articles?StudyCoach.t('read'):Studio.L('学习','學習','Learn','Studovat','Opiskele','Учить','Nauka','Lernen','学習')+(count?' · '+count:''),()=>openMode(resume?'resume':'learn'),'eg-learn');
   learn.disabled=!count&&!articles&&!resume;
   const review=button('',()=>openMode(reviewResume?'resume-review':'review'),'eg-review');
   box.replaceChildren(learn,review);
   if(books.length>1){
     const picker=make('select','ac-home-books');
     picker.setAttribute('aria-label',tr('我的课程','我的課程','My courses'));
     for(const [index,b] of books.entries()){
       const name=b.name.trim();
       const compact=name.length>34?name.slice(0,14).trimEnd()+'… '+name.slice(-17).trimStart():name;
       const option=new Option((b.side==='b'?'● ':'○ ')+(index+1)+' · '+compact,index);
       option.title=name;picker.add(option)
     }
     picker.value=String(books.indexOf(selected));picker.title=selected.name;
     picker.onchange=()=>{book=books[picker.selectedIndex];saveChoice(book);hub(box,description)};
     box.prepend(picker);
     description.textContent=(selected.side==='b'?black():white())+' · '+(practice.length-count)+' / '+practice.length;
   }
   function refresh(){
     if(!box.isConnected||mode!=='hub')return;
     const now=Date.now(),ready=dueDates.filter(t=>t<=now).length;
     review.disabled=!ready&&!reviewResume;
     review.textContent=Studio.L('复习','複習','Review','Opakování','Kertaus','Повторение','Powtórka','Wiederholen','復習')+(ready?' · '+ready:'');
     const next=dueDates.reduce((n,t)=>t>now?Math.min(n,t):n,Infinity);
     if(Number.isFinite(next))reviewTimer=setTimeout(refresh,Math.min(2147483647,next-now+25))
   }
   clearTimeout(reviewTimer);refresh()
 }
 return {title,view,restoreAuth,open,hub};
})();
