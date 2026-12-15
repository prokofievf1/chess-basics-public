'use strict';
const openingAuth=(()=>{
 const client_id='chess-basics-public',key='cb-lichess-pkce';
 const available=location.protocol==='https:'&&location.hostname==='prokofievf1.github.io'&&location.pathname.startsWith('/chess-basics-public/');
 const redirect=native=>native?'https://prokofievf1.github.io/chess-basics-public/return.html':location.origin+location.pathname;
 const encode=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 let token='',puzzles=false,generation=0;
 async function login(native=false,training=false){
   if(!available&&!native)return;
   const attempt=++generation;
   sessionStorage.removeItem(key);
   const state=encode(crypto.getRandomValues(new Uint8Array(24))),verifier=encode(crypto.getRandomValues(new Uint8Array(48)));
   const code_challenge=encode(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
   if(attempt!==generation)throw Error('Lichess · cancelled');
   sessionStorage.setItem(key,JSON.stringify({state,verifier,native,training,now:Date.now()}));
   const url='https://lichess.org/oauth?'+new URLSearchParams({response_type:'code',client_id,redirect_uri:redirect(native),scope:training?'puzzle:read puzzle:write':'',state,code_challenge,code_challenge_method:'S256'});
   if(native)return url;
   location.assign(url);
 }
 async function finish(input){
   const native=typeof input==='string';
   if(!available&&!native)return;
   const query=native?new URLSearchParams({state:input.slice(0,32),code:input.slice(33)}):new URLSearchParams(location.search);
   if(native&&(input[32]!=='.'||!query.get('code')))throw Error('Lichess · invalid code');
   if(!query.has('state')||(!query.has('error')&&!query.has('code')))return;
   const pending=JSON.parse(sessionStorage.getItem(key)||'null');
   if(!native)history.replaceState(null,'',location.pathname);
   if(!pending||!!pending.native!==native||query.get('state')!==pending.state||Date.now()-pending.now>600000){if(native)throw Error('Lichess · invalid or expired state');return}
   sessionStorage.removeItem(key);
   if(query.has('error'))throw Error('Lichess · '+query.get('error'));
   const attempt=++generation;
   const r=await fetch('https://lichess.org/api/token',{method:'POST',credentials:'omit',redirect:'error',
     body:new URLSearchParams({client_id,redirect_uri:redirect(native),grant_type:'authorization_code',code:query.get('code'),code_verifier:pending.verifier})});
   if(!r.ok)throw Error('Lichess · HTTP '+r.status);
   const next=(await r.json()).access_token;
   if(attempt!==generation)throw Error('Lichess · cancelled');
   token=next;
   puzzles=!!pending.training;
   if(!token)throw Error('Lichess · OAuth');
   return true
 }
 function nativeLink(field,translate){
   field.readOnly=true;
   field.onclick=()=>field.select();
   if(location.origin==='http://127.0.0.1:39735'){
     const link=make('a','button',translate('打开浏览器','開啟瀏覽器','Open browser'));
     link.href=field.value;
     return link
   }
   const copy=button(translate('复制授权链接','複製授權連結','Copy sign-in link'),async()=>{
     field.select();
     try{
       await navigator.clipboard.writeText(field.value);
       copy.textContent=translate('已复制','已複製','Copied')
     }catch{field.focus();field.select();copy.textContent=translate('请按 Ctrl+C 复制','請按 Ctrl+C 複製','Press Ctrl+C to copy')}
   },'button button-empty');
   copy.classList.add('auth-copy');
   return copy
 }
 return {available,login,finish,nativeLink,get puzzles(){return puzzles&&!!token},get token(){return token},logout(){generation++;puzzles=false;sessionStorage.removeItem(key);token=''}};
})();
