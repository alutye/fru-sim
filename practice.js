import {arenaRadius,wingTarget,wingTiming,areaHits,assess,dist,mix,orbs,orbRadius} from './drill.js?v=43';

// Use the same four assignments for the badges, movement and white circles.
// A retry resets pickups but preserves the original draw.
export function createMarkers(c,me){
 const slots=c.numbers,blue=slots.includes(me),taken=new Set();
 function collect(id,i,p,from=p){
   const n=slots.indexOf(i);
   if(n<0||taken.has(i)||!orbVisible(id,n))return false;
   // Swept contact prevents a low frame rate from skipping a small circle.
   const [x,y]=orbs[n],dx=p[0]-from[0],dy=p[1]-from[1];
   const t=Math.min(1,Math.max(0,((x-from[0])*dx+(y-from[1])*dy)/(dx*dx+dy*dy||1)));
   if(dist(mix(from,p,t),orbs[n])>orbRadius+1e-6)return false;
   taken.add(i);
   return true;
 }
 return {blue,slots,taken,collect};
}
export const marking=id=>['clocks','aero','holy','head','wave1','cross1','wave2','place','take2','return'].includes(id);
export const orbVisible=(id,n)=>['holy','head'].includes(id)?n===0||n===3:['wave1','cross1','wave2','place','take2','return'].includes(id);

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
 const hits=areaHits(s,p,i,beat,group);
 if(hits.length>1)return {error:hits.length+'枚同時に被弾',cause:hits.join(' ＋ ')};
 if(hits.length&&damage)return {error:'ダメ低中に再被弾',cause:hits[0]};
 if(hits.length)return {hit:{source:hits[0],point:[...p],step:s.label,role:i}};
 if(stack)return {};
 return {error:assess(s,p,i,guard,beat,hits,group)};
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
   const blocked=j===0&&guardUntil>=wingTiming.hits[0];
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
