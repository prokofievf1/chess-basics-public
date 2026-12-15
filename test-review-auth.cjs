const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
(async()=>{
for(const native of [true,false]){
 const location=new URL(native?'http://127.0.0.1:39735/':'https://prokofievf1.github.io/chess-basics-public/');
 let url,calls=0;
 location.assign=x=>url=x;
 const store=new Map();
 const auth=vm.runInNewContext(fs.readFileSync('ui/opening-auth.js','utf8')+';openingAuth',{
 location,crypto:crypto.webcrypto,btoa,URLSearchParams,TextEncoder,history:{replaceState(){}},
 sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
 fetch:async(endpoint,{body})=>{
 calls++;
 assert.equal(endpoint,'https://lichess.org/api/token');
 assert.equal(body.get('redirect_uri'),query.get('redirect_uri'));
 assert.equal(body.get('code'),'test');
 assert.equal(crypto.createHash('sha256').update(body.get('code_verifier')).digest('base64url'),query.get('code_challenge'));
 return {ok:true,json:async()=>({access_token:'fixture'})}
 }});
 let query=new URL(await auth.login(native)||url).searchParams;
 const finish=state=>{location.search='?state='+state+'&code=test';return auth.finish(native?state+'.test':undefined)};
 const invalid=async p=>native?assert.rejects(p):assert.equal(await p,undefined);
 await invalid(finish('x'.repeat(32)));assert.equal(calls,0);
 assert.equal(await finish(query.get('state')),true);
 await invalid(finish(query.get('state')));assert.equal(calls,1);
 auth.logout();assert.equal(auth.token,'');
 query=new URL(await auth.login(native,true)||url).searchParams;
 assert.equal(query.get('scope'),'puzzle:read puzzle:write');
 const delayed=finish(query.get('state'));
 auth.logout();
 await assert.rejects(delayed,/cancelled/);
 assert.equal(auth.token,'');assert.equal(auth.puzzles,false);
}
console.log('PKCE web + installed contract OK (mock exchange)');
})()
