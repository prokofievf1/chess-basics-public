(()=>{
 const translations=JSON.parse(document.getElementById('translations').textContent);
 const picker=document.querySelector('select');
 ['简体中文','繁體中文','English','Čeština','Suomi','Русский','Polski','Deutsch','日本語'].forEach((s,i)=>picker.add(new Option(s,translations[i][0])));
 const requested=new URLSearchParams(location.search).get('lang')||navigator.language;
 const match=translations.find(([l])=>l===requested)||translations.find(([l])=>l===requested.split('-')[0]);
 picker.value=match?.[0]||(/^zh-(TW|HK|MO)/i.test(requested)?'zh-Hant':requested.startsWith('zh')?'zh-Hans':'en');
 const address=document.querySelector('[name=support-mailbox]').content;
 function draw(){
   const [lang,title,how,what,pay,compose,disabled]=translations[picker.selectedIndex];
   document.documentElement.lang=lang;
   document.title='Okorp Chess · '+title;
   document.querySelector('h1').textContent=title;
   document.querySelectorAll('p').forEach((el,i)=>el.textContent=[how,what,pay][i]);
   const slot=document.querySelector('div');
   slot.replaceChildren();
   const ok=/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(address);
   document.querySelector('output').textContent=ok?address:disabled;
   if(ok&&window.top===window){
     const a=document.createElement('a');
     a.textContent=compose;
     a.href='mailto:'+address+'?subject=Okorp%20Chess%20account%20deletion';
     slot.append(a);
   }
 }
 picker.onchange=draw;
 draw();
})();
