import {roomKeys} from './relay.js?v=48';
import {linkClock} from './net-sync.js?v=48';
import {validCode,roomCode} from './room.js?v=48';

// Public Workers endpoint. Invitations carry only a random room code.
export const cloudEndpoint='https://fru-sim-rooms.alutye.workers.dev';
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const cloudCode=value=>/^CF/.test(roomCode(value))&&validCode(roomCode(value).slice(2));
const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>alphabet[n&31]).join('');
export function openCloud({code,endpoint=cloudEndpoint,role,mode,jobs,rate,opts,method,receive,status,drop}){
 const create=!code,secret=create?makeCode():roomCode(code).slice(2);
 const clock=linkClock();
 let closed=false,connected=false,owner=create,ws,timer,pulse,latest=0,probe=null;
 const label=()=>owner?'Cloudflare 接続済み ・ 進行役':'Cloudflare 接続済み';
 function send(_,packet){
  if(closed||ws?.readyState!==1||ws.bufferedAmount>65536)return false;
  try{ws.send(JSON.stringify(packet));return true}catch{return false}
 }
 function close(){
  if(closed)return;
  send('host',{type:'bye'});closed=true;
  clearTimeout(timer);clearInterval(pulse);
  try{ws?.close()}catch{}
 }
 function failed(reason){
  if(closed)return;
  close();
  if(connected)drop('host');
  else status(reason||'Cloudflare に接続できません。自動を選んでルームを作成し直してください。',true);
 }
 function ping(){
  if(connected&&performance.now()-latest>16000)return failed();
  probe=performance.now();send('host',{type:'ping',stamp:probe});
 }
 async function start(){
  if(!validCode(secret)||!endpoint)return failed();
  const {channel}=await roomKeys(secret);
  if(closed)return;
  const url=new URL('/v1/'+channel.slice(4),endpoint);
  url.protocol=url.protocol==='http:'?'ws:':'wss:';
  ws=new WebSocket(url);
  ws.onopen=()=>{
   send('host',{type:'join',v:1,create,role,...(create?{mode,rate,jobs,opts,method}:{})});
  };
  ws.onclose=()=>failed();
  ws.onerror=()=>failed();
  ws.onmessage=e=>{
   if(closed)return;
   let m;try{m=JSON.parse(e.data)}catch{return}
   const now=performance.now();latest=now;
   if(m.type==='ping')return send('host',{type:'pong',stamp:m.stamp,remote:now});
   if(m.type==='pong'&&probe!==null&&m.stamp===probe){clock.record(probe,m.remote,now);probe=null;return}
   if(m.type==='refuse')return failed(({missing:'ルームが見つかりません。招待コードを確認してください。',full:'満員です。',busy:'時間をおいてもう一度参加してください。',exists:'別のコードでルームを作成し直してください。'})[m.reason]);
   if(m.type!=='view')return;
   const changed=connected&&owner!==m.owner;
   owner=m.owner;
   if(!connected){
    connected=true;clearTimeout(timer);ping();pulse=setInterval(ping,2500);status(label());
   }else if(changed)status(label());
   receive('host',m);
  };
 }
 timer=setTimeout(()=>failed(),12000);
 start().catch(()=>failed());
 return {host:false,cloud:true,room:'CF-'+secret,send,close,get owner(){return owner},
  get online(){return connected&&!closed},stats:()=>({via:'cloud',rtt:clock.rtt}),age:(at,now)=>clock.age(at,now)};
}
