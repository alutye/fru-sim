import {roomKeys,createRelay} from "./relay.js?v=48";
import {linkClock} from "./net-sync.js?v=48";
// Only the room owner advances the encounter. Guests send input, never outcomes.
const protocol='eden-drill-24-';
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>alphabet[n&31]).join('');
export const roomCode=value=>String(value).trim().split('#room=').at(-1).replace(/[\s-]/g,'').toUpperCase();
export const validCode=value=>value.length===10&&[...value].every(c=>alphabet.includes(c));
export function chooseSeat(occupied,wanted){
 return Number.isInteger(wanted)&&wanted>=0&&wanted<8&&!occupied.includes(wanted)?wanted:
        [0,1,2,3,4,5,6,7].find(i=>!occupied.includes(i))??-1;
}
export function validPoint(p){
 return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.hypot(...p)<=100;
}
export function acceptInput(actor,m){
 if(m?.type==='move'&&validPoint(m.dest)){actor.dest=m.dest;actor.dir=[0,0]}
 if(m?.type==='keys'&&validPoint(m.dir)){
   actor.dir=m.dir;
   if(m.dir.some(Boolean))actor.dest=null;
 }
 if(m?.type==='stop'){actor.dir=[0,0];actor.dest=null}
}
// A logical seat belongs to a client, regardless of how it reaches the host.
export function connectRoom({code='',role,receive,drop,status,localOnly=false,transport='auto'}){
 const host=!code,room=code||id(),self=host?'host':id();
 const recipients=new Map(),hello={type:'join',role};
 const auto=transport==='auto',allowRTC=!localOnly&&(auto||transport==='rtc');
 const channel=(auto||localOnly)&&typeof BroadcastChannel==='function'?new BroadcastChannel(protocol+room):null;
 const local=(to,msg)=>channel?.postMessage({from:self,to,msg});
 let peer,relay,keys,closed=false,signaling=false,opening,deadline,fallback,restart;
 let directAttempt=false;
 const current=()=>recipients.get('host');
 const online=()=>!!(relay?.open||signaling);
 const labels={local:'同じブラウザー',relay:'中継',rtc:'直接通信'};
 function hostStatus(){
   if(!host||closed)return;
   const available=[signaling?'直接通信':'',relay?.open?'中継':''].filter(Boolean);
   if(available.length)status('招待できます ・ '+available.join(' / '));
   else status('再接続中…'+(channel?'　同じブラウザー内は利用可能':''));
 }
 function remove(key){
   const c=recipients.get(key);
   if(!c)return;
   clearTimeout(c.warm);
   recipients.delete(key);
   if(!closed)drop(key);
   c.link?.close();
 }
 function send(key,msg){
   const c=recipients.get(key);
   if(!c||closed)return false;
   if(c.via==='local'){local(key,msg);return true}
   if(c.via==='relay')return !!relay?.submit(key,msg);
   if(!c.link.open)return false;
   if(msg.type==='view'&&(c.link.dataChannel?.bufferedAmount||0)>64000)return false;
   try{c.link.send(msg);return true}catch{remove(key);return false}
 }
 function sendViews(shared,personal){
   const group={};
   for(const [key,details] of personal){
     if(recipients.get(key)?.via==='relay')group[key]=details;
     else send(key,{...shared,...details});
   }
   if(Object.keys(group).length)relay?.submit('*',{type:'group',shared,personal:group});
 }
 function probe(key,c){
   if(closed||recipients.get(key)!==c)return;
   c.probe=performance.now();
   send(key,{type:'ping',stamp:c.probe});
 }
 function accept(key,msg,via,link=null){
   if(closed||typeof key!=='string'||(host?!validCode(key):key!=='host')||typeof msg?.type!=='string')return;
   let c=recipients.get(key);
   if(!c){
     if(host?msg.type!=='join':!['view','refuse'].includes(msg.type))return;
     c={via,link,clock:linkClock()};recipients.set(key,c);
     if(host&&recipients.size>7){
       send(key,{type:'refuse',reason:'満員です。'});recipients.delete(key);
       return;
     }
     // Issue the first probe after the join/view exchange, then warm up
     // once more before the first regular heartbeat.
     if(msg.type!=='refuse')queueMicrotask(()=>{
       if(closed||recipients.get(key)!==c)return;
       probe(key,c);c.warm=setTimeout(()=>probe(key,c),1000);
     });
     if(!host){
       clearTimeout(opening);clearTimeout(deadline);clearTimeout(fallback);
       if(via!=='rtc')peer?.destroy();
       if(via!=='relay')relay?.close();
       status('接続済み ・ '+labels[via]);
     }
   }
   if(c.via!==via||c.link!==link){
     if(!host||msg.type!=='join'||Date.now()-c.t<4000)return;
     const old=c.link;c.via=via;c.link=link;c.clock=linkClock();old?.close();
   }
   c.t=Date.now();
   if(msg.type==='bye')return remove(key);
   if(msg.type==='ping')return send(key,{type:'pong',stamp:msg.stamp,remote:performance.now()});
   if(msg.type==='pong'){
     if(c.probe!=null&&msg.stamp===c.probe){
       c.clock.record(c.probe,msg.remote,performance.now());c.probe=null;
     }
     return;
   }
   receive(key,msg);
 }
 if(channel)channel.onmessage=({data})=>{if(data?.to===self)accept(data.from,data.msg,'local')};
 function setup(link){
   const key=host?link.metadata?.client:'host';
   if(host&&(typeof key!=='string'||!validCode(key))){link.close();return}
   link.on('open',()=>{
     if(closed||current()){link.close();return}
     if(!host){
       if(relay){link.close();return}
       link.send(hello);
     }
   });
   link.on('data',m=>accept(key,m,'rtc',link));
   const end=()=>{
     if(recipients.get(key)?.link===link)remove(key);
     else if(!closed&&!host&&auto&&!current())openRelay();
   };
   link.on('close',end);link.on('error',end);
 }
 function direct(){
   if(closed||current()||!allowRTC||!globalThis.Peer||peer)return;
   if(!host)status('直接通信でホストを探しています…');
   try{
     peer=new globalThis.Peer(host?keys.peer:'fru24-guest-'+self,{secure:true,debug:0});
     directAttempt=true;
     peer.on('open',()=>{
       if(closed||current())return;
       signaling=true;
       if(host)hostStatus();
       else setup(peer.connect(keys.peer,{serialization:'json',reliable:true,metadata:{client:self}}));
     });
     peer.on('connection',link=>{if(host)setup(link);else link.close()});
     peer.on('error',e=>{
       if(closed||current()||e.type==='peer-unavailable'&&host)return;
       if(!host&&auto){openRelay();return}
       if(!host&&transport==='rtc'&&e.type==='peer-unavailable')status('直接通信のホストが見つかりません。コードと接続方法を確認してください。',true);
       if(host){signaling=peer.open;hostStatus()}
     });
     peer.on('disconnected',()=>{
       if(closed||current())return;
       signaling=false;hostStatus();
       if(host&&!peer.destroyed)restart=setTimeout(()=>{if(!closed&&peer.disconnected&&!peer.destroyed)peer.reconnect()},2600);
     });
   }catch{if(!host&&auto)openRelay();else hostStatus()}
 }
 function openRelay(){
   if(closed||current()||relay||!keys||localOnly||!(auto||transport==='relay'))return;
   clearTimeout(fallback);
   // Do not send a second join over WebRTC once we have committed to relay.
   relay=createRelay({self,keys,onPacket:(key,m)=>accept(key,m,'relay'),onStatus:up=>{
     if(closed)return;
     if(host){hostStatus();return}
     if(current()&&current().via!=='relay')return;
     if(!up&&current())current().clock=linkClock();
     status(up?(current()?'中継に再接続しました':'中継でホストを探しています…'):'中継に再接続中…');
     if(up)relay.submit('host',hello);
   }});
   if(!host)peer?.destroy();
 }
 async function openNetwork(){
   if(closed||current()||localOnly)return;
   try{keys=await roomKeys(room)}catch{
     if(!closed&&!current())status('オンライン接続には HTTPS が必要です。',!host);
     return;
   }
   if(closed||current())return;
   direct();
   // Owners listen on both paths. A guest tries RTC first and only
   // opens a relay socket if signalling fails or connectivity times out.
   if(host||!auto||!directAttempt)openRelay();
   else if(!relay)fallback=setTimeout(openRelay,2800);
 }
 if(!host)local('host',hello);
 opening=setTimeout(openNetwork,host||!channel?0:220);
 deadline=setTimeout(()=>{
   if(closed||current()||localOnly)return;
   if(!host)status(relay?.open?'ホストから応答がありません。コードとホストの接続方法を確認してください。':'接続できません。ホストと同じ接続方法を選び、通信環境を確認してください。',true);
   else if(!online())status('外部に接続できません。再試行中…'+(channel?'（同じブラウザー内は利用可能）':''));
 },host?10000:16500);
 const pulse=setInterval(()=>{
   if(!host&&!current()){local('host',hello);relay?.submit('host',hello)}
   for(const [key,c] of recipients){
     if(Date.now()-c.t>18000)remove(key);
     else probe(key,c);
   }
 },2400);
 function close(){
   if(closed)return;
   for(const [key,c] of recipients){clearTimeout(c.warm);send(key,{type:'bye'})}
   closed=true;
   for(const timer of [opening,deadline,fallback,restart])clearTimeout(timer);
   clearInterval(pulse);channel?.close();relay?.close();peer?.destroy();recipients.clear();
 }
 function stats(key='host'){
   const c=recipients.get(key);
   return c?{via:c.via,rtt:c.clock.rtt}:null;
 }
 const age=(stamp,now)=>current()?.clock.age(stamp,now)??0;
 return {host,room,send,sendViews,close,remove,stats,age,get online(){return online()}};
}
