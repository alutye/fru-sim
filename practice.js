import {arenaRadius,wingTarget,wingTiming,areaHits,assess,dist,mix,orbs,orbRadius,dragonAt,dragonReach,windRunPose} from './drill.js?v=60';
import {blocksFirstWing} from './effects.js?v=58';

import {approach,moveSpeed} from './walk.js?v=55';

// Only NPCs assigned to a player-held stack follow it. Carry their actual
// positions into the next checkpoint and never teleport on a late movement.
export function followStacks(s,start,followers,human,elapsed,dt){
 if(!s.shares||s.knock&&elapsed<.42)return;
 for(const {target,ids} of s.shares){
   const center=human(target);
   if(!center)continue;
   for(const j of ids){
     if(human(j))continue;
     const offset=s.pos[j].map((x,k)=>x-s.pos[target][k]);
     const goal=center.map((x,k)=>x+offset[k]*.65);
     const limit=Math.min(1,98/(Math.hypot(...goal)||1));
     const time=followers[j]?dt:Math.min(dt,Math.max(0,elapsed-(s.knock?.includes(j)?.42:0)));
     followers[j]=approach(followers[j]??start[j],goal.map(x=>x*limit),moveSpeed*time);
   }
 }
}

// Closest distance in relative motion. Both player and nose move between
// samples, so neither endpoint alone is enough to detect a crossing.
function touches(from,to,center,next,radius){
 const x=from[0]-center[0],y=from[1]-center[1];
 const dx=to[0]-next[0]-x,dy=to[1]-next[1]-y;
 const t=Math.min(1,Math.max(0,-(x*dx+y*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(x+t*dx,y+t*dy)<=radius+1e-6;
}

// Use the same four assignments for the badges, movement and white circles.
// A retry resets pickups but preserves the original draw.
export function createMarkers(c,me){
 const slots=c.numbers,blue=slots.includes(me),taken=new Set();
 // Ice and Wind have disjoint assignments. A new pull, retry or jump
 // constructs fresh markers, without altering the shared step definitions.
 const heads=new Set();
 function takeHead(s,i,from,p,t0,t1){
   if(!s.intercept?.includes(i)||heads.has(i))return false;
   const side=Math.sign(s.aim[i][0]);
   const start=dragonAt(s,t0/s.sec,side),end=dragonAt(s,t1/s.sec,side);
   if(!start||!end||!touches(from,p,start.point,end.point,dragonReach))return false;
   heads.add(i);
   return true;
 }
 function botWind(s,starts,t0,t1){
   const i=s.earlyWind;
   if(i==null||heads.has(i))return false;
   return takeHead(s,i,windRunPose(s,starts[i],t0),windRunPose(s,starts[i],t1),t0,t1);
 }
 function collect(id,i,p,from=p){
   const n=slots.indexOf(i);
   if(n<0||taken.has(i)||!orbVisible(id,n))return false;
   if(!touches(from,p,orbs[n],orbs[n],orbRadius))return false;
   taken.add(i);
   return true;
 }
 return {blue,slots,taken,collect,heads,takeHead,botWind};
}
export const marking=id=>['clocks','aero','holy','head','wave1','cross1','wave2','place','take2','return'].includes(id);
export const orbVisible=(id,n)=>['holy','head'].includes(id)?n===0||n===3:['wave1','cross1','wave2','place','take2','return'].includes(id);

// A late arrival takes the NPC's seat, never its checkpoint starting point.
// The NPC uses immunity at the 2s cue and takes the second push normally.
export function takeOverNpc(actor,position,steps,index,stageBase,elapsed,c,marks,since){
 const s=steps[index],role=actor.role;
 actor.p=position.slice();
 actor.since=since;
 actor.midPull=true;
 if(s.returnIn)actor.back=steps.find(x=>x.id==='place').pos[role].slice();
 if(s.skill&&elapsed>=s.returnIn-2)actor.casts.guard=stageBase+s.returnIn-2;
 if(s.back){
   actor.back=s.back[role].slice();
   actor.flight=wingPath(actor.back,c,wingTiming.hits[0]);
   actor.casts.guard=stageBase-2;
 }
 if(s.id==='akh2'||s.id==='afah2'){
   const before=steps[index-1];
   actor.casts.guard=stageBase-wingTiming.end-2-(s.id==='afah2'?before.sec:0);
 }
 actor.guard=actor.casts.guard!=null&&actor.casts.guard+wingTiming.immunity>stageBase+elapsed;
 if(s.intercept?.includes(role))marks.takeHead(s,role,actor.p,actor.p,elapsed,elapsed);
 marks.collect(s.id,role,actor.p);
 return actor;
}
export function personalMiss(event,me){
 if(event.brokenChains)return event.brokenChains.some(pair=>pair.includes(me));
 return event.failedRole===me;
}

// Keep the first observation of a continuous failure. A tether is checked
// over several checkpoints, and a fall is visible across multiple frames.
export function rememberMiss(log,index,beat,elapsed,info){
 const repeated=info.brokenChains?log.some(e=>e.brokenChains):
   log.some(e=>e.index===index&&e.beat===beat&&e.failedRole===info.failedRole&&e.error===info.error);
 if(repeated)return null;
 const event={...info,index,beat,elapsed,failedPoint:info.failedPoint?.slice()??null};
 log.push(event);
 return event;
}

export function resolve(s,p,i,guard,beat,marks,damage,group,stackParty){
 // The stored point is independent of when the blue player cleanses.
 if(s.skill&&marks.slots.includes(i)&&!marks.taken.has(i)){
   const wrong=orbs.some(center=>dist(center,p)<=orbRadius+1e-6);
   return {error:wrong?'白円の番号が違います':'担当の白円を踏んでいません',retry:'wave2'};
 }
 // Without immunity the player still rewinds, then takes both pushes.
 if(s.skill&&!guard)return {};
 // The left/right stack is sampled just before the ninth exaline. Only
 // the stack uses those positions. The strips use the next live positions.
 const stack=s.kind==='stack'&&stackParty;
 if(s.p5&&(s.kind==='tower'||s.kind==='stack')){
   const wrong=assess(s,stack?stack[i]:p,i,guard,beat,[],stack||group);
   if(wrong)return {error:wrong};
 }
 if(i===s.earlyWind&&!marks?.heads?.has(i))return {error:'竜頭の鼻先に届いていません'};
 const hits=areaHits(s,p,i,beat,group);
 if(hits.length>1)return {error:hits.length+'枚同時に被弾',cause:hits.join(' ＋ ')};
 if(hits.length&&damage)return {error:'ダメ低中に再被弾',cause:hits[0]};
 if(hits.length)return {hit:{source:hits[0],point:[...p],step:s.label,role:i}};
 if(stack)return {};
 return {error:assess(s,p,i,guard,beat,hits,group,marks?.heads?.has(i))};
}

// XIVJP describes roughly half a field. One arena radius is the drill estimate.
// Use the full displacement for collision, but keep the impact visible at the rim.
export function immunityAfterReturn(secondsBefore){
 return Math.max(0,wingTiming.immunity-secondsBefore);
}
export function wingPath(start,{x,n},guardUntil=0){
 const segments=[];
 let from=[...start];
 for(const [j,axis] of [x,n].entries()){
   // Only the first push can be blocked, regardless of the activation time.
   const blocked=j===0&&blocksFirstWing(guardUntil);
   const to=blocked?[...from]:wingTarget(from,j,axis);
   const out=Math.hypot(...to)>=arenaRadius;
   const end=[...to];
   if(out)end[j]=-axis*Math.sqrt(Math.max(0,arenaRadius**2-from[1-j]**2));
   segments.push({from,to,end,out,blocked,source:j?(axis>0?'南':'北'):(axis>0?'東':'西')});
   if(out)break;
   from=to;
 }
 return segments;
}
export function wingIndex(t){
 return t>=wingTiming.hits[0]+wingTiming.travel?1:0;
}
export function wingProgress(t,index){
 const progress=Math.max(0,Math.min(1,(t-wingTiming.hits[index])/wingTiming.travel));
 return 1-(1-progress)**2;
}
export function wingFrame(path,t){
 const index=Math.min(wingIndex(t),path.length-1);
 const segment=path[index],progress=wingProgress(t,index);
 const point=mix(segment.from,segment.end,progress);
 return {index,point,fall:segment.out&&progress===1,source:segment.source};
}
