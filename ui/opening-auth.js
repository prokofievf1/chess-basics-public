'use strict';
const openingAuth=(()=>{
 const client_id='chess-basics-public',key='cb-lichess-pkce';
 const available=location.protocol==='https:'&&location.hostname==='prokofievf1.github.io'&&location.pathname.startsWith('/chess-basics-public/');
 const redirect_uri=location.origin+location.pathname;
 const encode=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 let token='';
 async function login(){
   if(!available)return;
   const state=encode(crypto.getRandomValues(new Uint8Array(24))),verifier=encode(crypto.getRandomValues(new Uint8Array(48)));
   const code_challenge=encode(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
   sessionStorage.setItem(key,JSON.stringify({state,verifier,now:Date.now()}));
   location.assign('https://lichess.org/oauth?'+new URLSearchParams({response_type:'code',client_id,redirect_uri,scope:'',state,code_challenge,code_challenge_method:'S256'}));
 }
 async function finish(){
   if(!available)return;
   const query=new URLSearchParams(location.search);
   if(!query.has('state')||(!query.has('error')&&!query.has('code')))return;
   const pending=JSON.parse(sessionStorage.getItem(key)||'null');
   history.replaceState(null,'',location.pathname);
   if(!pending||query.get('state')!==pending.state||Date.now()-pending.now>600000)return;
   sessionStorage.removeItem(key);
   if(query.has('error'))throw Error('Lichess · '+query.get('error'));
   const r=await fetch('https://lichess.org/api/token',{method:'POST',credentials:'omit',redirect:'error',
     body:new URLSearchParams({client_id,redirect_uri,grant_type:'authorization_code',code:query.get('code'),code_verifier:pending.verifier})});
   if(!r.ok)throw Error('Lichess · HTTP '+r.status);
   token=(await r.json()).access_token;
   if(!token)throw Error('Lichess · OAuth');
   return true
 }
 return {available,login,finish,get token(){return token},logout(){token=''}};
})();
