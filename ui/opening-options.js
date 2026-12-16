'use strict';
const OpeningOptions=(()=>{
  const words={
    basic:'常用设置|常用設定|General|Základní|Yleiset|Основные|Ogólne|Allgemein|基本設定',
    advanced:'学习方式|學習方式|Training|Trénink|Harjoittelu|Тренировка|Trening|Training|練習設定',
    quiz:'测验速度|測驗速度|Quiz speed|Rychlost testu|Tehtävien nopeus|Скорость теста|Tempo testu|Testtempo|確認問題の速度',
    dots:'标出可走的格子|標出可走的格子|Show legal destinations|Ukázat možné tahy|Näytä sallitut siirrot|Показывать доступные ходы|Pokaż możliwe ruchy|Zugmöglichkeiten anzeigen|移動可能なマスを表示',
    intro:'单独阅读导言|單獨閱讀導言|Read introductions separately|Úvod číst samostatně|Lue johdanto erikseen|Читать введение отдельно|Czytaj wstęp osobno|Einleitung separat lesen|導入文を個別に読む',
    retry:'显示答案前可重试的次数|顯示答案前可重試的次數|Retries before showing the move|Počet oprav před ukázkou tahu|Uusintayritykset ennen ratkaisua|Попыток до показа хода|Próby przed pokazaniem ruchu|Fehlversuche bis zur Lösung|正解を表示する前の再試行回数',
    manual:'手动显示答案|手動顯示答案|Show on request|Na vyžádání|Pyydettäessä|По запросу|Na żądanie|Auf Wunsch|手動で表示',
    chain:'每次示范的步数|每次示範的步數|Moves per demonstration|Tahů na ukázku|Siirtoja kerrallaan|Ходов за показ|Ruchy w pokazie|Züge pro Beispiel|一度に学ぶ手数',
    navigate:'手动播放示范|手動播放示範|Step through demonstrations|Procházet ukázky ručně|Etene esimerkeissä käsin|Листать примеры вручную|Ręczne odtwarzanie|Beispiele manuell abspielen|手動で実演を進める',
    reset:'恢复默认|恢復預設|Reset|Obnovit|Palauta|Сбросить|Przywróć|Zurücksetzen|初期設定',
    apply:'应用|套用|Apply|Použít|Käytä|Применить|Zastosuj|Anwenden|適用',
    show:'演示|示範|Show|Ukázat|Näytä|Показать|Pokaż|Zeigen|実演',
    mate:'将杀|將殺|Checkmate|Mat|Matti|Мат|Mat|Schachmatt|チェックメイト'
  };
  const word=k=>words[k].split('|')[language];
  function settings(){
    return {speed:saved.examplePace||'normal',quiz:'normal',dots:true,intro:true,retry:2,chain:1,navigate:false,...saved.openingOptions}
  }
  function dialog(){
    const d=make('dialog','opening-options'),tabs=make('div','ac-option-tabs'),contents=make('section'),footer=make('footer');
    const choices=appearanceChoices(saved),flat=choices.dimension==='flat';
    const currentBoard=flat&&!saved.boardStyle?'reader':choices.board;
    const boards=flat?{reader:[Studio.L('课程蓝','課程藍','Course blue','Modrá pro kurz','Kurssin sininen','Учебная синяя','Niebieska kursowa','Kursblau','コースの青')],...choices.boards}:choices.boards;
    let values={...settings(),piece:choices.piece,board:currentBoard},active='basic';
    const close=()=>d.close();
    d.onclose=()=>d.remove();
    d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}};
    d.setAttribute('aria-label',coachText('settings'));
    const exit=button('×',close,'ac-options-close');exit.setAttribute('aria-label',t('close'));
    function field(k,name,options,display=String){
      const label=make('label'),input=make(options?'select':'input');input.name=k;
      if(options){
        for(const v of options)input.add(new Option(display(v),v));
        input.value=String(values[k]);
        input.onchange=()=>{values[k]=options[input.selectedIndex]}
      }else{
        input.type='checkbox';input.checked=values[k];input.onchange=()=>{values[k]=input.checked}
      }
      label.append(make('span','',name),input);contents.append(label)
    }
    function fill(){
      contents.replaceChildren();tabs.replaceChildren();
      for(const id of ['basic','advanced']){
        const b=button(word(id),()=>{active=id;fill()},'ac-pref-tab');
        b.setAttribute('aria-pressed',String(id===active));tabs.append(b)
      }
      tabs.append(exit);
      if(active==='basic'){
        field('piece',t('pieceStyle'),Object.keys(choices.pieces),x=>choices.pieces[x]);
        field('board',t('boardStyle'),Object.keys(boards),x=>boards[x][0]);
        field('speed',t('exampleSpeed'),['slow','normal','fast'],t);
        field('quiz',word('quiz'),['slow','normal','fast'],t);
        field('dots',word('dots'))
      }else{
        field('intro',word('intro'));
        field('navigate',word('navigate'));
        field('chain',word('chain'),[1,2,3,4,5]);
        field('retry',word('retry'),[0,1,2,3,4,5,-1],x=>x<0?word('manual'):String(x))
      }
      contents.scrollTop=0
    }
    const reset=button(word('reset'),()=>{
      values={speed:'normal',quiz:'normal',dots:true,intro:true,retry:2,chain:1,navigate:false,piece:choices.piece,board:currentBoard};fill()
    },'obbtn');
    const apply=button(word('apply'),()=>{
      const {piece,board,...preferences}=values;
      saved.openingOptions=preferences;
      if(piece!==choices.piece)saved[flat?'pieces':'dimensionalPieces']=piece;
      if(board==='reader')delete saved.boardStyle;
      else if(board!==currentBoard)saved[flat?'boardStyle':'dimensionalBoard']=board;
      remember();close();render()
    },'button');
    footer.append(reset,apply);d.append(tabs,contents,footer);fill();document.body.append(d);d.showModal()
  }
  function control(){
    const b=button('⚙',dialog,'ac-preferences');
    b.title=coachText('settings');b.setAttribute('aria-label',b.title);return b
  }
  return {settings,control,word}
})();
