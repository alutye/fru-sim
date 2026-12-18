// The public WebSocket service forwards envelopes only. The channel name
// and message key are derived separately; the invitation stays in the URL fragment.
const encoder=new TextEncoder(),decoder=new TextDecoder();
const bytes=s=>encoder.encode(s);
const b64=a=>btoa(String.fromCharCode(...a));
const binary=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const digest=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(s)));
export async function roomKeys(code){
 const [path,key,peer]=await Promise.all(['stream','packet','peer'].map(p=>digest('fru-practice-v24/'+p+'/'+code)));
 return {
   channel:'fru-'+Array.from(path.slice(0,18),n=>n.toString(16).padStart(2,'0')).join(''),
   peer:'fru24-'+Array.from(peer.slice(0,16),n=>n.toString(16).padStart(2,'0')).join(''),
   key:await crypto.subtle.importKey('raw',key,{name:'AES-GCM'},false,['encrypt','decrypt'])
 };
}
export async function seal(key,payload){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const data=bytes(JSON.stringify(payload));
 if(data.length>48000)throw new Error('Large packet');
 const content=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data);
 return JSON.stringify({v:1,iv:b64(iv),box:b64(new Uint8Array(content))});
}
export async function unseal(key,p){
 if(p?.v!==1||typeof p.iv!=='string'||p.iv.length!==16||typeof p.box!=='string'||p.box.length>65000)return;
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:binary(p.iv)},key,binary(p.box));
 return JSON.parse(decoder.decode(data));
}
// One host broadcast per frame regardless of party size. Movement events are
// coalesced, while clicks, changes of seat and guard presses stay ordered.
export function createRelay({self,keys,onStatus,onPacket}){
 let socket,closing=false,seq=0,retryTimer,attempts=0,flushTimer,watch;
 let queue=[],outgoing=Promise.resolve(),incoming=Promise.resolve(),lastSent=-Infinity;
 const recent=new Map();
 const ready=()=>socket?.readyState===1;
 function flush(){
   clearTimeout(flushTimer);flushTimer=null;
   if(!ready()||!queue.length)return;
   const ws=socket,packet={from:self,seq:++seq,events:queue};
   queue=[];lastSent=performance.now();
   outgoing=outgoing.then(async()=>{
     const value=await seal(keys.key,packet);
     if(ws.readyState===1)ws.send(value);
   }).catch(()=>{if(!closing)ws.close()});
 }
 function submit(to,msg){
   if(closing||!ready())return false;
   if(socket.bufferedAmount>48000&&['view','group'].includes(msg.type))return false;
   if(['move','view','group'].includes(msg.type))queue=queue.filter(e=>e[0]!==to||e[1].type!==msg.type);
   if(queue.length>=48)return false;
   queue.push([to,msg]);
   if(!flushTimer)flushTimer=setTimeout(flush,Math.max(0,lastSent+35-performance.now()));
   return true;
 }
 async function read(raw){
   if(typeof raw!=='string'||raw.length>100000||closing)return;
   const packet=await unseal(keys.key,JSON.parse(raw)?.message);
   if(!packet||closing||packet.from===self||typeof packet.from!=='string'||!Number.isSafeInteger(packet.seq)||!Array.isArray(packet.events))return;
   const source=packet.from;
   if((recent.get(source)||0)>=packet.seq)return;
   if(recent.size>=64&&!recent.has(source))recent.delete(recent.keys().next().value);
   recent.set(source,packet.seq);
   for(const e of packet.events){
     if(!Array.isArray(e)||closing)continue;
     const [to,msg]=e;
     if(to===self)onPacket(source,msg);
     if(to==='*'&&source==='host'&&msg?.type==='group'&&Object.hasOwn(msg.personal||{},self)){
       onPacket(source,{...msg.shared,...msg.personal[self],type:'view'});
     }
   }
 }
 function retry(){
   if(closing)return;
   onStatus(false);
   if(!closing)retryTimer=setTimeout(open,Math.min(10000,1200*2**Math.min(attempts++,3)));
 }
 function open(){
   if(closing)return;
   let ws;
   try{ws=socket=new WebSocket('wss://itty.ws/c/'+keys.channel)}catch{retry();return}
   watch=setTimeout(()=>{if(ws.readyState===0)ws.close()},6500);
   ws.onopen=()=>{
     clearTimeout(watch);
     if(closing){ws.close();return}
     attempts=0;onStatus(true);
   };
   ws.onmessage=e=>{
     if(ws!==socket||closing)return;
     incoming=incoming.then(()=>read(e.data)).catch(()=>{});
   };
   ws.onerror=()=>{if(ws.readyState===1)ws.close()};
   ws.onclose=()=>{if(ws===socket){clearTimeout(watch);queue=[];retry()}};
 }
 function close(){
   if(closing)return;
   closing=true;clearTimeout(retryTimer);clearTimeout(watch);
   flush();outgoing.finally(()=>socket?.close());
 }
 queueMicrotask(open);
 return {get open(){return ready()&&!closing},submit,close};
}
