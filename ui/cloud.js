'use strict';
window.ChessCloud=(()=>{
 const origin='https://ahxfkekhuihrjsmoeuve.supabase.co',apikey='sb_publishable_G6vWeOc2Qx4wULnQJ-wWBg_kFeS078y';
 const key='chess-auth:'+origin, read=()=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
 let session=read(),uid=session?.user.id,db,timer,running,ready=false,notice='',changed=false;
 const recovered=new Set();
 const sections=['course','history','books'],cache={},shown={},json=JSON.stringify,copy=x=>JSON.parse(json(x));
 if(location.hash.includes('access_token=')&&location.hash.includes('type=signup'))history.replaceState(null,'',location.pathname+location.search);
 const t=(a,b,c)=>[a,b][language]||c;
 const same=(a,b)=>a===b||json(a)===json(b);
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
 // A cursor, orientation and queue describe one attempt and must travel together.
 function newer(a,b,field){
   if(!a||!b)return a||b;
   const delta=(a[field]||0)-(b[field]||0);
   return delta?delta>0?a:b:json(a)>json(b)?a:b;
 }
 // A cursor belongs to one board. Merge grades by question and park the
 // other device's unfinished board as a unit, never merge its individual fields.
 function mergeAttempt(base,a,b){
   if(!a||!b){
     const survivor=a||b;
     return (survivor?.run||0)>(base?.run||0)?survivor:undefined
   }
   if((a.run||0)!==(b.run||0))return newer(a,b,'run');
   if(a.revised!==b.revised||!Array.isArray(a.scores)||!Array.isArray(b.scores))return newer(a,b,'updated');
   const scores=Array.from({length:Math.max(a.scores.length,b.scores.length)},(_,i)=>{
     const values=[a.scores[i],b.scores[i]].filter(Number.isInteger);
     return values.length?Math.max(...values):null
   });
   const previouslyDone=[...new Set([...(a.previouslyDone||[]),...(b.previouslyDone||[])])].sort((x,y)=>x-y);
   const finished=i=>Number.isInteger(scores[i])||previouslyDone.includes(+i);
   let active=newer(a,b,'updated');
   if(!active.solved&&finished(active.number)){
     const other=active===a?b:a;
     if(other.solved||!finished(other.number))active=other
   }
   const pendingCheckpoints={};
   function park(i,entry){
     if(!entry||Number(i)===active.number||finished(i)||!Number.isInteger(+i))return;
     const {scores,previouslyDone,pendingCheckpoints:nested,...position}=entry;
     pendingCheckpoints[i]=newer(pendingCheckpoints[i],position,'updated')
   }
   for(const record of [a,b]){
     for(const [i,entry] of Object.entries(record.pendingCheckpoints||{}))park(i,entry);
     if(!record.solved)park(record.number,record)
   }
   return {...active,scores,previouslyDone,pendingCheckpoints}
 }
 function mergeReviewRecord(base,a,b){
   // A correction removes a known mistake. Another device may still have the
   // original list while adding a different mistake to this position.
   const old=new Set(base?.errors||[]),left=new Set(a.errors||[]),right=new Set(b.errors||[]);
   const errors=[...new Set([...left,...right])].filter(i=>!old.has(i)||left.has(i)&&right.has(i)).sort((x,y)=>x-y);
   const latest=newer(a,b,'reviewed');
   if(!a.moves||!b.moves)return {...latest,errors};
   const moves={};
   for(const i of new Set([...Object.keys(a.moves),...Object.keys(b.moves)])){
     const prior=base?.moves?.[i],x=a.moves[i],y=b.moves[i];
     const chosen=!x?y:!y?x:same(prior,x)?y:same(prior,y)?x:latest.moves[i];
     if(chosen)moves[i]=chosen
   }
   const first=Object.values(moves).filter(x=>Number.isFinite(x.due)).sort((x,y)=>x.due-y.due)[0];
   return first?{...latest,errors,moves,due:first.due,stage:first.stage}:{...latest,errors}
 }
 function mergeEndgames(base,a,b){
   const slot=s=>s.id+'-'+s.kind;
   const slots=d=>{
     const result=Object.create(null);
     for(const s of Object.values(d?.paused||{}))result[slot(s)]=s;
     if(d?.session)result[slot(d.session)]=d.session;
     return result;
   };
   const paused={...merge(slots(base),slots(a),slots(b),'course.endgames.paused')};
   const session=merge(base?.session,a.session,b.session,'course.endgames.session');
   if(session)delete paused[slot(session)];
   for(const k of Object.keys(paused))if(paused[k].done)delete paused[k];
   const fields=({session,paused,...other}={})=>other;
   return {...merge(fields(base),fields(a),fields(b),'egFields'),session,paused};
 }
 function merge(base,a,b,path=''){
   if(same(a,b)||same(base,b))return a;
   if(same(base,a))return b;
   if(path.startsWith('course.attempts.'))return mergeAttempt(base,a,b);
   if(path.startsWith('library.')&&(path.endsWith('.openingSession')||path.endsWith('.openingReview'))&&a&&b)return newer(a,b,'updated');
   if(/^course\.openingPractice\.[^.]+\.(cursor|reviewCursor|records\.\d+\.\d+)$/.test(path)&&a&&b)return newer(a,b,'updated');
   if((path==='course.location'||/^course\.seminarPractice\.[^.]+$/.test(path))&&a&&b)return newer(a,b,'updated');
   if(/^course\.(?:seminarMoves|modelLessons)\.[^.]+$/.test(path)&&a&&b)return newer(a,b,'last');
   if(/^course\.matchReviews\.[^.]+\.(items\.[^.]+|scan|round)$/.test(path)&&a&&b){
     const latest=newer(a,b,'updated');
     return !path.includes('.items.')?latest:{...latest,missed:!!(a.missed||b.missed)}
   }
   if((/^course\.mistakeCards\.[^.]+$/.test(path)||path==='course.scanPlayer')&&a&&b)return newer(a,b,'updated');
   if(path==='course.endgames'&&a&&b)return mergeEndgames(base,a,b);
   if(path==='course.endgames.session'||path.startsWith('course.endgames.paused.'))return newer(a,b,'updated');
   if(/^egFields\.records\.[^.]+$/.test(path)&&a&&b){
     return mergeReviewRecord(base,a,b);
   }
   if(path.startsWith('course.best.')&&typeof a==='number'&&typeof b==='number')return Math.max(a,b);
   if(path.startsWith('history.')&&a&&b&&a.updated&&b.updated)return a.updated>b.updated?a:b;
   if(object(a)&&object(b)){
     const out=Object.create(null);
     for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
       const v=merge(base?.[k],a[k],b[k],path+'.'+k);
       if(v!==undefined)out[k]=v;
     }
     return out;
   }
   if(Array.isArray(a)&&Array.isArray(b)&&path.endsWith('.books')){
     const map=list=>Object.fromEntries((list||[]).map(x=>[x.cloudId,x]));
     return Object.values(merge(map(base),map(a),map(b),'library'));
   }
   return a;
 }
 async function request(path,data,token,method=data?'POST':'GET'){
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),30000);
   try{
     const r=await fetch(origin+path,{method,signal:controller.signal,credentials:'omit',redirect:'error',
       headers:{apikey,'Content-Type':'application/json',Prefer:'return=representation',...(token?{Authorization:'Bearer '+token}:{})},
       body:data?json(data):undefined});
     const result=await r.text();
     if(!r.ok)throw Object.assign(new Error(result.slice(0,200)),{status:r.status});
     return result?JSON.parse(result):null;
   }finally{clearTimeout(timeout)}
 }
 function check(){if(read()?.user.id!==uid)throw Error('account changed')}
 const lock=fn=>navigator.locks?navigator.locks.request(key,fn):fn();
 async function token(){
   check();session=read();
   if(session.expires_at<Date.now()/1000+90){
     const result=await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh_token});
     check();if(result.user.id!==uid)throw Error('account changed');
     localStorage.setItem(key,json(session=result));
   }
   return session.access_token;
 }
 const status=s=>{notice=s;const el=document.getElementById('cloud-status');if(el)el.textContent=s};
 function persist(k){
   return new Promise((ok,no)=>{
     const tx=db.transaction('cache','readwrite');
     tx.oncomplete=ok;tx.onabort=no;tx.objectStore('cache').put(cache[k],recovered.has(k)?k+'.recovered':k);
   });
 }
 function warn(){
   const msg=t('同步未完成，请检查网络或重新登录','同步未完成，請檢查網路或重新登入','Sync pending. Check connection or sign in again.');
   status(msg);document.getElementById('cloud-open').textContent=t('账号 · 待同步','帳號 · 待同步','Account · Pending');
 }
 function save(k,value){
   if(!ready)return;
   check();
   const local=copy(value),c=cache[k];
   if(same(local,shown[k]))return;
   c.value=merge(shown[k],local,c.value,k);shown[k]=local;
   persist(k).catch(()=>{warn();document.getElementById('save-warning').hidden=false});
   status(t('等待同步','等待同步','Sync pending'));
   clearTimeout(timer);timer=setTimeout(sync,1200);
 }
 async function transfer(){
   const bearer=await token(),url='/rest/v1/chess_profiles?owner=eq.'+uid;
   const rows=await request(url+'&select=section,revision',null,bearer);
   for(const k of sections){
     const c=cache[k],filter=url+'&section=eq.'+k;
     if((rows.find(x=>x.section===k)?.revision||0)!==c.rev){
       const [row]=await request(filter+'&select=revision,payload',null,bearer);
       if(!row)throw Error('missing profile');
       const remote=JSON.parse(row.payload);
       const value=merge(c.base,c.value,remote,k);
       if(k==='books'&&value?.books?.length&& !value.books[value.active])value.active=0;
       if(ready&&!same(c.value,value)){
         if(k==='books')inboundBooks=true;
         if(k==='history')incomingSeminars=true;
         if(k==='course'&&value?.openingPractice&&!same(c.value?.openingPractice,value.openingPractice))inboundPractice=true;
         if(k==='course'&&value?.endgames&&!same(c.value?.endgames,value.endgames))incomingEndgames=true;
         if(k==='course'&&studyFields.some(f=>value?.[f]&&!same(c.value?.[f],value[f])))incomingSeminars=true;
         if(k==='course'&&value?.mistakeCards&&!same(c.value?.mistakeCards,value.mistakeCards))incomingCards=true;
         if(k==='course'&&value?.matchReviews&&!same(c.value?.matchReviews,value.matchReviews))incomingMatches=true;
         if(k!=='course'||!same({...c.value,endgames:null,seminarMoves:null,matchReviews:null},{...value,endgames:null,seminarMoves:null,matchReviews:null}))changed=true;
       }
       Object.assign(c,{base:remote,value,rev:row.revision});await persist(k);
     }
     if(same(c.value,c.base))continue;
     check();
     const value=c.value,payload=json(value);
     const [updated]=c.rev?await request(filter+'&revision=eq.'+c.rev+'&select=revision',{revision:c.rev+1,payload},bearer,'PATCH'):
       await request('/rest/v1/chess_profiles?select=revision',{section:k,payload},bearer);
     if(!updated)throw Object.assign(Error('conflict'),{status:409});
     c.rev=updated.revision;c.base=value;await persist(k);
   }
 }
 // Adopt only the endgame slice, and only at a safe navigation boundary.
 let incomingCards=false;
 function takeCards(state){
   if(!ready||!uid||!incomingCards)return false;
   check();incomingCards=false;
   const current=cache.course.value.mistakeCards;
   state.mistakeCards=merge(shown.course?.mistakeCards,state.mistakeCards||{},current,'course.mistakeCards');
   shown.course.mistakeCards=copy(current);return true
 }
 let incomingEndgames=false,incomingSeminars=false,incomingMatches=false;
 function takeMatches(state){
   const current=cache.course?.value?.matchReviews;
   if(!ready||!uid||!incomingMatches||!current)return false;
   check();
   incomingMatches=false;
   const next=merge(shown.course?.matchReviews,state.matchReviews||{},current,'course.matchReviews');
   shown.course??={};shown.course.matchReviews=copy(current);
   if(same(state.matchReviews,next))return false;
   state.matchReviews=copy(next);return true
 }
 const studyFields=['seminarMoves','seminarPractice','modelLessons','attempts','best','bestMax'];
 function takeSeminars(state){
   const current=cache.course?.value;
   if(!ready||!uid||!incomingSeminars||!current)return false;
   check();incomingSeminars=false;
   shown.course??={};
   let redraw=false;
   const history=cache.history?.value;
   if(history&&!same(shown.history,history)){
     const records=merge(shown.history,state.reviewLog||{},history,'history');
     shown.history=copy(history);
     if(!same(state.reviewLog,records)){state.reviewLog=copy(records);redraw=true}
   }
   const fields=current.location?.screen==='model'?[...studyFields,'location']:studyFields;
   for(const f of fields){
     if(!current[f])continue;
     const next=merge(shown.course[f],state[f],current[f],'course.'+f);
     shown.course[f]=copy(current[f]);
     if(next&&!same(state[f],next)){state[f]=copy(next);redraw=true}
   }
   return redraw
 }
 function takeEndgames(state){
   const current=cache.course?.value?.endgames;
   if(!ready||!uid||!incomingEndgames||!current)return false;
   check();
   incomingEndgames=false;
   const next=mergeEndgames(shown.course?.endgames,state.endgames||{},current);
   shown.course??={};shown.course.endgames=copy(current);
   if(same(state.endgames,next))return false;
   state.endgames=copy(next);return true
 }
 function sync(){
   if(!db||!uid)return Promise.resolve(false);
   if(running)return running;
   status(t('正在同步…','正在同步…','Syncing…'));
   running=lock(async()=>{
     for(let i=0;i<4;i++){
       try{await transfer()}catch(e){if(e.status===409)continue;throw e}
       if(sections.every(k=>same(cache[k].value,cache[k].base))){
         if(incomingEndgames&&typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('endgame-sync'));
         if(incomingSeminars&&typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('seminar-sync'));
         if(incomingCards&&typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('card-sync'));
         if(incomingMatches&&typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('match-sync'));
         status(changed||incomingEndgames||incomingSeminars||incomingMatches?t('有新进度，点击同步载入','有新進度，點擊同步載入','New progress available. Sync to reload.'):t('已同步','已同步','Synced'));
         document.getElementById('cloud-open').textContent=label();return true;
       }
     }
     throw Error('busy');
   }).catch(()=>{warn();return false}).finally(()=>running=null);
   return running;
 }
 const blank=()=>({best:{},attempts:{},reviewLog:{}});
 const storage={read:blank,async initialize(state){
   try{
     await new Promise((ok,no)=>{
       const r=indexedDB.open(key+':'+uid,1);
       r.onupgradeneeded=()=>r.result.createObjectStore('cache');r.onerror=no;
       r.onsuccess=()=>{db=r.result;ok()};
     });
     // A damaged record must not abort reads for other training modules.
     const loadRecord=id=>new Promise((resolve,reject)=>{
       const tx=db.transaction('cache');
       const q=tx.objectStore('cache').get(id);
       tx.oncomplete=()=>resolve(q.result);
       tx.onabort=()=>reject(tx.error);
     });
     await Promise.all(sections.map(async k=>{
       const fallback=k+'.recovered';
       let value;
       try{
         value=await loadRecord(fallback);
         if(value)recovered.add(k);
         else value=await loadRecord(k);
       }catch{
         // Keep the original entry untouched. Rehydrate from the server when available.
         recovered.add(k);
       }
       cache[k]=value||{rev:0,base:null,value:null};
     }));
     // Give a fast connection a chance to refresh the cursor. A cached lesson
     // remains usable while a slower request finishes in the background.
     const initialSync=sync();
     if(cache.course.value){
       let deadline;
       try{
         await Promise.race([initialSync,new Promise(resolve=>{deadline=setTimeout(resolve,750)})]);
       }finally{clearTimeout(deadline)}
     }else await initialSync;
     check();
     for(const k of sections)shown[k]=copy(cache[k].value);
     Object.assign(state,copy(shown.course),{reviewLog:copy(shown.history)||{}});
     ready=true;
   }catch{warn();document.getElementById('save-warning').hidden=false}
 },save(state){const {reviewLog,...course}=state;save('course',course);save('history',reviewLog)},
 queue(id,record){const log={...shown.history};if(record)log[id]=record;else delete log[id];save('history',log)}};
 const label=()=>!uid?GameReview.loginLabel():t('账号','帳號','Account');
 addEventListener('storage',e=>{if(e.key===key&&read()?.user.id!==uid)location.reload()});
 addEventListener('online',()=>ready&&sync());
 addEventListener('pagehide',()=>ready&&sync());
 document.addEventListener('visibilitychange',()=>ready&&sync());
 if(uid&&typeof setInterval==='function')setInterval(()=>{if(ready&&!document.hidden)sync()},120000);

 const googleKey='cb-google-verifier';
 const hosted=()=>location.origin==='https://prokofievf1.github.io'&&location.pathname.startsWith('/chess-basics-public/');
 async function google(){
   const settings=await request('/auth/v1/settings');
   if(!settings.external?.google)return status(t('此项目尚未启用 Google 登录，请先用邮箱登录。','此專案尚未啟用 Google 登入，請先用信箱登入。','Google sign-in is not enabled. Use email for now.'));
   if(!hosted())return status(t('请在网页版使用 Google 登录。','請在網頁版使用 Google 登入。','Use Google sign-in on the website.'));
   const encode=a=>btoa(String.fromCharCode(...new Uint8Array(a))).split('+').join('-').split('/').join('_').split('=').join('');
   const verifier=encode(crypto.getRandomValues(new Uint8Array(48)));
   const challenge=encode(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
   sessionStorage.setItem(googleKey,json({verifier,now:Date.now()}));
   location.assign(origin+'/auth/v1/authorize?'+new URLSearchParams({provider:'google',redirect_to:location.origin+location.pathname,code_challenge:challenge,code_challenge_method:'s256'}))
 }
 if(!uid&&hosted()&&sessionStorage.getItem(googleKey)){
   const query=new URLSearchParams(location.search);
   if(query.has('code')&&!query.has('state')){
     const pending=JSON.parse(sessionStorage.getItem(googleKey));
     sessionStorage.removeItem(googleKey);
     history.replaceState(null,'',location.pathname);
     window.addEventListener('load',async()=>{
       try{
         if(Date.now()-pending.now>600000)throw Error();
         const result=await request('/auth/v1/token?grant_type=pkce',{auth_code:query.get('code'),code_verifier:pending.verifier});
         if(!result.access_token||!result.user?.id||read())throw Error();
         delete result.provider_token;delete result.provider_refresh_token;
         localStorage.setItem(key,json(result));location.reload()
       }catch{panel();status(t('Google 登录未完成，请重试。','Google 登入未完成，請重試。','Google sign-in failed. Try again.'))}
     },{once:true})
   }
 }
 function panel(){
   const d=document.createElement('dialog');d.className='cloud-panel';
   d.innerHTML='<form><h3></h3><p></p><input type="email" autocomplete="email" required><input type="password" minlength="8" required><div role="status" id="cloud-status"></div><footer></footer></form>';
   const form=d.querySelector('form'),[email,pw]=form.querySelectorAll('input');
   form.querySelector('h3').textContent=t('账号与云同步','帳號與雲端同步','Account & sync');
   form.querySelector('p').textContent=uid?session.user.email:t('游客记录保留在本机。登录后使用独立的开局库和学习记录。','訪客紀錄保留在本機。登入後使用獨立的開局庫和學習紀錄。','Guest data stays on this device. Sign in for your own repertoire and training history.');
   email.placeholder=t('邮箱','信箱','Email');email.disabled=email.hidden=!!uid;
   pw.placeholder=uid?t('新密码（至少 8 位）','新密碼（至少 8 位）','New password (8+ characters)'):t('密码（至少 8 位）','密碼（至少 8 位）','Password (8+ characters)');
   pw.autocomplete=uid?'new-password':'current-password';
   function button(title,fn,primary=false){
     const b=document.createElement('button');b.type='button';b.textContent=title;b.className='button'+(primary?'':' button-empty');
     form.querySelector('footer').append(b);
     b.onclick=async()=>{
       if(form.inert)return;
       form.inert=true;
       try{await fn()}catch(e){status(e.status===429?t('请稍后再试','請稍後再試','Try again later'):t('请检查邮箱、密码和验证状态','請檢查信箱、密碼和驗證狀態','Check your email, password and confirmation status.'))}
       finally{form.inert=false}
     };return b;
   }
   async function auth(create){
     if(!form.reportValidity())return;
     status(t('正在连接…','正在連線…','Connecting…'));
     const result=await request('/auth/v1/'+(create?'signup':'token?grant_type=password'),{email:email.value.trim(),password:pw.value});
     pw.value='';
     if(!result.access_token)return status(t('请在邮箱中确认后登录','請在信箱中確認後登入','Confirm your email, then sign in.'));
     localStorage.setItem(key,json(result));location.reload();
   }
   let action;
   if(uid){
     button(t('立即同步','立即同步','Sync now'),async()=>{if(await sync()&&(changed||incomingEndgames))location.reload()},true);
     action=button(t('修改密码','修改密碼','Change password'),async()=>{
       if(!form.reportValidity())return;
       await lock(async()=>request('/auth/v1/user',{password:pw.value},await token(),'PUT'));
       pw.value='';status(t('密码已修改','密碼已修改','Password updated'));
     });
     button(t('退出登录','登出','Sign out'),async()=>{
       if(!await sync()&&!confirm(t('还有数据未同步，保留在本机并退出？','還有資料未同步，保留在本機並登出？','Keep pending data locally and sign out?')))return;
       check();localStorage.removeItem(key);
       try{await request('/auth/v1/logout?scope=local',{},session.access_token)}finally{location.reload()}
     });
   }else{
     const provider=button(t('使用 Google 登录','使用 Google 登入','Continue with Google'),async()=>{try{await google()}catch{status(t('无法连接 Google 登录服务','無法連線 Google 登入服務','Google sign-in unavailable'))}});
     provider.classList.add('google-auth');email.before(provider);const privacy=document.createElement('a');privacy.href='https://prokofievf1.github.io/chess-basics-public/privacy.html';privacy.target='_blank';privacy.rel='noopener';privacy.textContent=t('隐私说明','隱私說明','Privacy');form.append(privacy);
     action=button(t('登录','登入','Sign in'),()=>auth(false),true);
     button(t('注册','註冊','Register'),()=>auth(true));
   }
   form.onsubmit=e=>{e.preventDefault();action.click()};
   button(t('关闭','關閉','Close'),()=>d.close());
   GameReview.accountButtons(form,()=>d.close());
   d.addEventListener('click',e=>{if(e.target===d)d.close()});document.body.append(d);d.onclose=()=>d.remove();d.showModal();status(uid?notice:'');
 }
 // Opening books contain the PGN tree. Send training changes with the small
 // course state, leaving the book payload untouched until the library changes.
 function saveOpeningProgress(state,b,route){
   if(!ready||!b.cloudId||!route)return false;
   check();
   const archive=state.openingPractice??={};
   const key='book-'+b.cloudId;
   const slot=archive[key]??={records:{}};
   if(b.openingSession)slot.cursor=copy(b.openingSession);
   if(b.openingReview)slot.reviewCursor=copy(b.openingReview);
   if(b.progress?.[route]){
     const {paused,...record}=b.progress[route];
     slot.records[route]={updated:Math.max(b.openingSession?.updated||0,b.openingReview?.updated||0,record.readAt||0),record:copy(record)}
   }
   const {reviewLog,...course}=state;
   save('course',course);return true
 }
 let inboundBooks=false,inboundPractice=false;
 function takeOpenings(state,data){
   if(!uid||!ready||(!inboundBooks&&!inboundPractice))return;
   check();
   if(inboundBooks&&cache.books.value){
     shown.books=copy(cache.books.value);data=copy(shown.books)
   }
   if(inboundPractice&&cache.course.value?.openingPractice){
     const current=cache.course.value.openingPractice;
     const merged=merge(shown.course?.openingPractice,state.openingPractice||{},current,'course.openingPractice');
     state.openingPractice=copy(merged);
     shown.course??={};shown.course.openingPractice=copy(current)
   }
   inboundBooks=inboundPractice=false;
   return applyPractice(data,state.openingPractice)
 }
 function books(){return applyPractice(copy(shown.books),shown.course?.openingPractice)}
 function applyPractice(data,practice){
   for(const b of data?.books||[]){
     const slot=practice?.['book-'+b.cloudId];
     if(!slot)continue;
     b.openingSession=newer(slot.cursor,b.openingSession,'updated');
     b.openingReview=newer(slot.reviewCursor,b.openingReview,'updated');
     for(const [route,v] of Object.entries(slot.records||{})){
       if(!/^\d+\.\d+$/.test(route))continue;
       const known=b.progress?.[route];
       if((known?.last||0)>v.updated)continue;
       (b.progress??={})[route]={...copy(v.record),paused:!!known?.paused}
     }
   }
   return data
 }
 return {active:!!uid,userId:uid,storage,panel,label,sync,takeCards,takeEndgames,takeSeminars,takeMatches,books,saveOpeningProgress,takeOpenings,
 async commitBooks(data){
   check();
   if(!ready||!db)throw Error('Storage unavailable');
   for(const book of data.books)if(!book.cloudId)book.cloudId=crypto.randomUUID();
   const c=cache.books,prior=c.value,local=copy(data);
   c.value=merge(shown.books,local,c.value,'books');
   try{await persist('books')}catch(error){c.value=prior;throw error}
   shown.books=local;
   clearTimeout(timer);timer=setTimeout(sync,1200)
 },
 saveBooks(data){
   for(const book of data?.books||[])book.cloudId||=crypto.randomUUID();
   save('books',data);
 }};
})();

