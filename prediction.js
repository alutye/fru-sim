import {acceptInput} from './room.js?v=48';
import {distanceBudget} from './actions.js?v=40';
import {approach,moveSpeed} from './walk.js?v=30';
import {arenaRadius} from './drill.js?v=47';
import {bladeSpeed} from './p5.js?v=47';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const zero=()=>[0,0];
export const movementSpeed=s=>s.lines||s.kind==='tower'?bladeSpeed:moveSpeed;
export function boundPoint(p,s){
 const limit=s.lines?arenaRadius-1e-6:98;
 const d=Math.hypot(...p);return d>limit?[p[0]*limit/d,p[1]*limit/d]:p;
}
// Hosts and predicting clients share world-space movement and sprint budgets.
export function moveActor(a,budget,s){
 const [x,y]=a.dir,d=Math.hypot(x,y);
 if(d){
   const v=budget/Math.max(d,1);
   a.p=boundPoint([a.p[0]+v*x,a.p[1]+v*y],s);
   a.dest=null;
 }else if(a.dest){
   a.p=approach(a.p,a.dest,budget);
   if(a.p===a.dest)a.dest=null;
 }
}
export const motionMessage=m=>m.type==='move'||m.type==='keys'||m.type==='stop';

// Store only local controls that the host has not yet acknowledged.
// Replaying from the latest authoritative snapshot bounds accumulated error.
// Predicted coordinates never travel upstream and never decide an outcome.
export function createPrediction(){
 let sequence=0,base=null,history=[],correction=zero();
 function reset(){
   base=null;history=[];correction=zero();
 }
 function record(packet,now){
   if(!base)return;
   history.push({packet,now});
   if(history.length>128)history.shift();
 }
 function sample(now){
   if(!base)return null;
   const a={p:base.point,dir:base.dir,dest:base.dest};
   const end=clamp(now,base.start,base.start+650);
   let t=base.start;
   function advance(next){
     if(next<=t)return;
     const begin=base.clock+(t-base.start)*base.rate/1000;
     const dt=(next-t)*base.rate/1000;
     moveActor(a,distanceBudget(movementSpeed(base.step),dt,base.casts,begin,begin+dt),base.step);
     t=next;
   }
   for(const event of history){
     if(event.now>end)break;
     advance(event.now);
     acceptInput(a,event.packet);
   }
   advance(end);
   const weight=clamp(1-(now-base.arrived)/90,0,1);
   a.p=boundPoint([a.p[0]+correction[0]*weight,a.p[1]+correction[1]*weight],base.step);
   return a;
 }
 function reconcile(m,step,now,age,rtt,snap){
   if(m.state!=='run'||m.flight||!Number.isSafeInteger(m.ack)||
      (step.knock?.includes(m.me)&&m.elapsed<.42)){reset();return}
   if(snap)reset();
   const before=sample(now);
   history=history.filter(e=>e.packet.seq>m.ack);
   // A command issued locally becomes visible at the host roughly half an
   // RTT later. Align its playback with the host snapshot on that timeline.
   const horizon=clamp(age+(rtt??0)/2,0,500);
   base={step,arrived:now,start:now-horizon,point:m.poses[m.me],dir:m.dir||zero(),
     dest:m.dest,rate:m.rate,clock:m.stageBase+m.elapsed-m.lead,casts:m.casts};
   correction=zero();
   if(before){
     const next=sample(now);
     const dx=before.p[0]-next.p[0],dy=before.p[1]-next.p[1];
     if(Math.hypot(dx,dy)<12)correction=[dx,dy];
   }
 }
 return {reset,record,sample,reconcile,next:()=>++sequence};
}
