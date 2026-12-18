// Only the room owner advances the encounter. Guests send input, never outcomes.
const protocol='eden-drill-14-';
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
// Invite codes are local to a room. Same-browser tabs also work without a network.
export function connectRoom({code='',role,receive,drop,status,localOnly=false}){
 const host=!code,room=code||id(),self=host?'host':id();
 const recipients=new Map();
 let peer=null,closed=false,online=false,connected=false,opening,deadline;
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel(protocol+room):null;
 const local=(to,msg)=>channel?.postMessage({from:self,to,msg});
 function remove(key){
   const c=recipients.get(key);
   if(!c)return;
   recipients.delete(key);
   if(!closed)drop(key);
   c.link?.close();
 }
 function send(key,msg){
   const c=recipients.get(key);
   if(!c||closed)return;
   if(!c.link){local(key,msg);return true}
   if(!c.link.open)return;
   if(msg.type==='view'&&(c.link.dataChannel?.bufferedAmount||0)>64000)return;
   try{c.link.send(msg);return true}catch{remove(key)}
 }
 function accept(key,msg,link=null){
   if(closed||!msg||typeof msg.type!=='string')return;
   if(!recipients.has(key)){
     if(host&&msg.type!=='join')return;
     if(!host&&key!=='host')return;
     if(host&&recipients.size>=7){
       const nope={type:'refuse',reason:'満員です。'};
       if(link)link.send(nope);else local(key,nope);
       return;
     }
     recipients.set(key,{link,t:Date.now()});
   }
   if(!host&&!connected){
     connected=true;clearTimeout(opening);clearTimeout(deadline);
     status(link?'オンライン':'同じブラウザーで接続');
   }
   const c=recipients.get(key);
   if(c.link!==link)return;
   c.t=Date.now();
   if(msg.type==='bye')return remove(key);
   if(msg.type==='ping')return send(key,{type:'pong'});
   if(msg.type!=='pong')receive(key,msg);
 }
 if(channel)channel.onmessage=({data})=>{
   if(data?.to===self&&(host?validCode(data.from):data.from==='host'))accept(data.from,data.msg);
 };
 const hello={type:'join',role};
 function setup(link){
   const key=host?link.peer:'host';
   link.on('open',()=>{
     if(closed||(!host&&connected)){link.close();return}
     if(!host){status('ホストに参加を申請中…');link.send(hello)}
   });
   link.on('data',m=>accept(key,m,link));
   const end=()=>{if(recipients.get(key)?.link===link)remove(key)};
   link.on('close',end);link.on('error',end);
 }
 function offline(reason){
   if(closed)return;
   online=false;
   if(host)status('外部未接続・このブラウザー内のみ');
   else if(!connected)status(reason==='peer-unavailable'?'ルームが見つかりません。コードとホストの接続状態をご確認ください。':reason==='timeout'&&peer?.open?'ホストと直接通信できません。ネットワークを確認して、もう一度参加してください。':'接続できません。ネットワークを確認してください。'+(reason?'（'+reason+'）':''),true);
 }
 function openNetwork(){
   if(closed||connected||localOnly)return;
   try{
     if(!globalThis.Peer)return offline();
     peer=new globalThis.Peer(host?protocol+room:protocol+'guest-'+self,{secure:true,debug:0});
     peer.on('open',()=>{
       if(closed)return;
       online=true;
       if(host){clearTimeout(deadline);status('オンライン・招待できます')}
       else if(!connected){
         status('ホストとの通信を確立中…');
         setup(peer.connect(protocol+room,{serialization:'json',reliable:true}));
       }
     });
     peer.on('connection',link=>{if(host)setup(link);else link.close()});
     peer.on('error',e=>{
       if(!host||e.type!=='peer-unavailable')offline(e.type);
     });
     peer.on('disconnected',()=>{
       if(closed)return;
       offline();
       if(host&&!peer.destroyed)setTimeout(()=>{if(!closed&&peer.disconnected&&!peer.destroyed)peer.reconnect()},2200);
     });
   }catch{offline()}
 }
 if(!host)local('host',hello);
 opening=setTimeout(openNetwork,host?1:350);
 deadline=setTimeout(()=>{if(!online||!host&&!connected)offline('timeout')},24000);
 const pulse=setInterval(()=>{
   for(const [key,c] of recipients){
      if(Date.now()-c.t>14000)remove(key);
      else send(key,{type:'ping'});
   }
 },2400);
 function close(){
   if(closed)return;
   for(const key of recipients.keys())send(key,{type:'bye'});
   closed=true;clearTimeout(opening);clearTimeout(deadline);clearInterval(pulse);
   channel?.close();peer?.destroy();recipients.clear();
 }
 return {host,room,send,close,remove,get online(){return online}};
}
