const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const {IDBFactory}=require('fake-indexeddb');
const src=fs.readFileSync('ui/cloud.js','utf8');
const remote=new Map();
async function mock(url,opts){
 const {searchParams:q}=new URL(url);
 const uid=opts.headers.Authorization.slice(7);
 if(!remote.has(uid))remote.set(uid,{});
 const db=remote.get(uid),body=opts.body&&JSON.parse(opts.body);
 const k=q.get('section')?.slice(3)||body?.section;
 let result;
 if(opts.method==='GET')result=k?[db[k]]:Object.values(db);
 else if(opts.method==='POST'&&db[k])return new Response('{}',{status:409});
 else if(opts.method==='PATCH'&&db[k].revision!==Number(q.get('revision').slice(3)))result=[];
 else result=[db[k]={section:k,revision:1,...body}];
 return Response.json(result);
}
async function device(id,indexedDB=new IDBFactory(),fetch=mock){
 const session={user:{id},access_token:id,expires_at:9e10};
 const window={};
 vm.runInNewContext(src,{window,crypto,location:{hash:''},indexedDB,navigator:{},language:2,localStorage:{getItem:()=>JSON.stringify(session)},fetch,AbortController,setTimeout:()=>0,clearTimeout,addEventListener(){},document:{getElementById:()=>({}),addEventListener(){}}});
 const cloud=window.ChessCloud,state=cloud.storage.read();
 await cloud.storage.initialize(state);
 return {cloud,state,save:()=>cloud.storage.save(state)};
}
(async()=>{
 const disk=new IDBFactory(),a=await device('a',disk),b=await device('a');
 a.state.best.rook=90;a.state.reviewLog.r={updated:5};a.save();
 a.cloud.saveBooks({active:0,books:[{name:'d4'}]});
 assert(await a.cloud.sync());
 b.state.best.bishop=80;b.save();assert(await b.cloud.sync());
 const c=await device('a');
 assert.equal(c.state.best.rook,90);assert.equal(c.state.best.bishop,80);
 assert.equal(c.cloud.books().books[0].name,'d4');assert.equal(c.state.reviewLog.r.updated,5);
 const stranger=await device('b',disk);assert.equal(stranger.cloud.books(),null);assert(!stranger.state.best.rook);
 const offline=await device('a',disk,async()=>{throw Error()});
 offline.state.best.knight=75;offline.save();assert(!await offline.cloud.sync());
 const back=await device('a',disk);assert.equal(back.state.best.knight,75);
 assert.equal((await device('a')).state.best.knight,75);
 console.log('PASS course, books, review history, account isolation, two writers, offline recovery');
})().catch(e=>{console.error(e);process.exitCode=1});
