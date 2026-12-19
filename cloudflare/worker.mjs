import {DurableObject} from 'cloudflare:workers';
import {Encounter} from './engine.mjs';
import {linkClock} from '../net-sync.js?v=48';

const sites=new Set(['https://alutye.github.io','https://eden-p4-practice-k7x2.flashybun9.chatgpt.site']);
const local=/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const error=(status,message)=>new Response(message,{status,headers:{'cache-control':'no-store'}});
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/health'&&request.method==='GET')return Response.json({service:'fru-sim-rooms',protocol:1});
  const room=url.pathname.match(/^\/v1\/([a-f0-9]{36})$/);
  if(!room||request.method!=='GET')return error(404,'Not found');
  const origin=request.headers.get('Origin');
  if(!sites.has(origin)&&!(local.test(url.origin)&&local.test(origin)))return error(403,'Origin denied');
  if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return error(426,'WebSocket required');
  const id=env.ROOMS.idFromName(room[1]);
  const obj=env.ROOMS.get(id,{locationHint:'apac-ne'});
  return obj.fetch(request);
 }
};

// No recordings or database writes. A room lives only while people are present.
export class PracticeRoom extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);this.members=new Map();this.room=null;this.timer=null;
 }
 async fetch(){
  if(this.members.size>=8)return error(409,'Full');
  const pair=new WebSocketPair(),client=pair[0],ws=pair[1],now=Date.now();
  ws.accept();
  const entry={clock:linkClock(),last:now,joined:false,window:now,count:0,probe:null};
  this.members.set(ws,entry);
  ws.addEventListener('message',e=>this.incoming(ws,e.data));
  ws.addEventListener('close',()=>this.remove(ws));
  ws.addEventListener('error',()=>this.remove(ws));
  entry.timeout=setTimeout(()=>this.remove(ws,1008),8000);
  return new Response(null,{status:101,webSocket:client});
 }
 send(ws,payload){
  try{ws.send(JSON.stringify(payload))}catch{this.remove(ws)}
 }
 refuse(ws,reason){
  this.send(ws,{type:'refuse',reason});this.remove(ws,1008);
 }
 remove(ws,code=1000){
  const c=this.members.get(ws);if(!c)return;
  clearTimeout(c.timeout);this.members.delete(ws);
  try{ws.close(code,'Room closed')}catch{}
  if(!c.joined)return;
  this.room.leave(ws);
  if(!this.room.players.size){
   clearTimeout(this.timer);this.timer=null;this.room=null;return;
  }
  this.dirty=true;this.schedule();
 }
 incoming(ws,raw){
  const c=this.members.get(ws);if(!c)return;
  const now=Date.now();
  if(now-c.window>=1000){c.count=0;c.window=now}
  if(typeof raw!=='string'||raw.length>2048||++c.count>60){this.remove(ws,1008);return}
  let m;try{m=JSON.parse(raw)}catch{this.remove(ws,1008);return}
  if(!m||typeof m.type!=='string')return;
  c.last=now;
  if(!c.joined){
   if(m.type!=='join'||m.v!==1)return this.refuse(ws,'version');
   if(m.create===true){
    if(this.room)return this.refuse(ws,'exists');
    this.room=new Encounter(m);this.last=now;this.due=now;this.heartbeat=now+2500;
   }else if(!this.room)return this.refuse(ws,'missing');
   // Resolve the NPC's movement and any earlier hits before transferring it.
   this.tick(now);
   if(!this.room.join(ws,m.role))return this.refuse(ws,'full');
   clearTimeout(c.timeout);c.joined=true;
   this.probe(ws,c,now);this.dirty=true;this.schedule();return;
  }
  if(m.type==='bye')return this.remove(ws);
  if(m.type==='ping'&&Number.isFinite(m.stamp))return this.send(ws,{type:'pong',stamp:m.stamp,remote:now});
  if(m.type==='pong'){
   if(c.probe!==null&&c.probe===m.stamp){c.clock.record(c.probe,m.remote,now);c.probe=null;this.dirty=true}
   return;
  }
  // Resolve elapsed time before applying any control, even between frames.
  this.tick(now);
  if(this.room.command(ws,m))this.dirty=true;
  if(this.dirty)this.schedule();
 }
 probe(ws,c,now){
  c.probe=now;this.send(ws,{type:'ping',stamp:now});
 }
 tick(now){
  if(this.room.ticking){
   const counting=this.room.countdown>0;
   this.room.advance((now-this.last)/1000);
   if(!this.room.ticking||counting&&!this.room.countdown)this.dirty=true;
  }
  this.last=now;
 }
 schedule(){
  if(this.timer!==null)clearTimeout(this.timer);
  if(!this.room)return;
  const now=Date.now(),wait=this.dirty?0:this.room.ticking?Math.max(1,this.due-now):Math.max(1,this.heartbeat-now);
  this.timer=setTimeout(()=>this.flush(),wait);
 }
 flush(){
  this.timer=null;
  if(!this.room)return;
  const now=Date.now();this.tick(now);
  if(now>=this.heartbeat){
   this.heartbeat=now+2500;
   for(const [ws,c] of this.members)if(c.joined){
    if(now-c.last>20000)this.remove(ws);
    else this.probe(ws,c,now);
   }
  }
  const r=this.room;if(!r)return;
  if(this.dirty||r.ticking){
   const links=Array(8).fill(null),poses=r.poses();
   for(const [ws,a] of r.players)links[a.role]=['cloud',this.members.get(ws).clock.rtt];
   this.dirty=false;
   // WebSockets deliver in order. Send new incidents once per member
   // instead of replaying the entire pull in every movement snapshot.
   for(const ws of r.players.keys()){
    const c=this.members.get(ws);
    this.send(ws,r.view(ws,now,poses,links,c.round===r.round?c.reported:0));
    c.round=r.round;c.reported=r.misses.length;
   }
   // During a countdown clients interpolate the display. Wake on zero.
   this.due=r.countdown?now+Math.min(250,Math.ceil(r.countdown*1000)):
     this.due<=now&&this.due>now-34?this.due+1000/30:now+1000/30;
  }
  this.schedule();
 }
}
