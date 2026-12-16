'use strict';
importScripts('vendor/rules.js','opening-core.js');
const parser=OpeningCore(Chess);
self.onmessage=async({data:{file,text,settings}})=>{
 try{
  const source=file?await parser.readPGN(file,settings.encoding):text;
  const result=settings.preview?parser.previewBook(source,settings):await parser.importBook(source,settings,(done,total,ticks,fraction)=>postMessage({done,total,ticks,fraction}));
  postMessage({result});
 }catch(error){postMessage({error:error.message||'PGN'})}
};
