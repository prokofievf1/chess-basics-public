// Android 11 devices may ship WebView 83. Scope shims to the packaged app.
(()=>{
 if(!Element.prototype.replaceChildren)Object.defineProperty(Element.prototype,'replaceChildren',{
  configurable:true,writable:true,value:function(...nodes){
   const fragment=document.createDocumentFragment();
   fragment.append(...nodes);
   this.textContent='';
   this.appendChild(fragment);
  }
 });
 if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{
  configurable:true,writable:true,value:function(index){
   const i=Math.trunc(Number(index)||0);
   return this[i<0?this.length+i:i];
  }
 });
 if(!crypto.randomUUID)Object.defineProperty(crypto,'randomUUID',{value:()=>{
  const bytes=crypto.getRandomValues(new Uint8Array(16));
  bytes[6]=(bytes[6]&15)|64;
  bytes[8]=(bytes[8]&63)|128;
  return Array.from(bytes,(v,i)=>([4,6,8,10].includes(i)?'-':'')+v.toString(16).padStart(2,'0')).join('');
 }});
})();
