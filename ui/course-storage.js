'use strict';

function isCourseRecord(value){
  return value!==null&&typeof value==='object'&&!Array.isArray(value);
}

function createCourseStorage(key,onSaveError){
  const pending=new Map();
  // Keep the guest checkpoint separate from puzzle history and authenticated data.
  const checkpointId='@endgames-v1';
  let previousSnapshot;
  function checkpoint(current){
    if(!current.endgames||!database)return;
    const snapshot=JSON.stringify(current.endgames);
    if(snapshot===previousSnapshot)return;
    const tx=database.transaction('records','readwrite');
    tx.objectStore('records').put({id:checkpointId,endgames:current.endgames});
    previousSnapshot=snapshot;
    tx.onabort=()=>{previousSnapshot=undefined};
  }
  let database, state, flushing=false, scheduled=false, saveError=false;

  function read(){
    let value;
    try {value=JSON.parse(localStorage.getItem(key));}catch{}
    if(!isCourseRecord(value))value={};
    for(const field of ['best','attempts','reviewLog']){
      if(!isCourseRecord(value[field]))value[field]={};
    }
    return value;
  }

  function save(current=state){
    try{checkpoint(current)}catch{previousSnapshot=undefined}
    try{
      // Keep new records in the checkpoint until their database write commits.
      const payload=database?{...current,reviewLog:Object.fromEntries(pending)}:current;
      localStorage.setItem(key,JSON.stringify(payload));
      if(saveError){saveError=false;onSaveError(false);}
    }catch{
      if(!saveError){saveError=true;onSaveError(true);}
    }
  }

  function fallback(db){
    if(database!==db)return;
    database=undefined;
    db.close();
    pending.clear();
    save();
  }

  function schedule(){
    if(!database||flushing||scheduled||!pending.size)return;
    scheduled=true;
    queueMicrotask(()=>{
      scheduled=false;
      if(!database||flushing||!pending.size)return;
      const db=database;
      const batch=new Map(pending);
      let transaction;
      try{
        transaction=db.transaction('records','readwrite');
        const store=transaction.objectStore('records');
        for(const [id,record] of batch)store.put({id,record});
      }catch{fallback(db);return;}
      flushing=true;
      transaction.oncomplete=()=>{
        flushing=false;
        if(database!==db)return;
        for(const [id,record] of batch)if(pending.get(id)===record)pending.delete(id);
        save();
        schedule();
      };
      transaction.onabort=()=>{
        flushing=false;
        fallback(db);
      };
    });
  }

  function initialize(current){
    state=current;
    return new Promise(resolve=>{
      let settled=false, connection;
      const finish=()=>{
        if(settled)return;
        settled=true;
        clearTimeout(timeout);
        resolve();
      };
      const timeout=setTimeout(()=>{
        connection?.close();
        finish();
      },1500);
      let request;
      try{request=indexedDB.open(key+'.history',1);}
      catch{finish();return;}
      request.onupgradeneeded=()=>request.result.createObjectStore('records',{keyPath:'id'});
      request.onblocked=request.onerror=finish;
      request.onsuccess=()=>{
        const db=connection=request.result;
        if(settled){db.close();return;}
        const transaction=db.transaction('records','readonly');
        const rows=transaction.objectStore('records').getAll();
        transaction.oncomplete=()=>{
          if(settled)return;
          const backup=rows.result.find(row=>row.id===checkpointId)?.endgames;
          if(isCourseRecord(backup)&&(!state.endgames||
            (backup.session?.updated||0)>(state.endgames.session?.updated||0))){
            state.endgames=backup;
          }
          const local=state.reviewLog;
          const history=Object.fromEntries(rows.result.filter(row=>typeof row.id==='string'&&isCourseRecord(row.record))
            .map(row=>[row.id,row.record]));
          for(const [id,record] of Object.entries(local)){
            if(!isCourseRecord(record))continue;
            if(history[id]&&(history[id].updated??0)>(record.updated??0))continue;
            history[id]=record;
            pending.set(id,record);
          }
          state.reviewLog=history;
          database=db;
          db.onversionchange=()=>fallback(db);
          schedule();
          finish();
        };
        transaction.onabort=()=>{
          db.close();
          finish();
        };
      };
    });
  }

  return {
    read,save,initialize,
    queue(id,record){
      if(!database)return;
      // Store a snapshot so an edit during a write stays in the pending journal.
      pending.set(id,{...record});
      schedule();
    },
  };
}
