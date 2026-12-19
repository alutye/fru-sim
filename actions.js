import {wingTiming} from './drill.js?v=36';
import {secondsLeft} from './effects.js?v=14';

// Cast timestamps are in encounter seconds, including the lead-in. They do
// not restart at a mechanic boundary, and freeze with the simulation.
export const skills={
 sprint:{duration:10,recast:60},
 guard:{duration:wingTiming.immunity,recast:120}
};
export const freshCasts=(wings=false)=>({sprint:null,guard:wings?-2:null});
export function remaining(casts,id,now){
 const at=casts[id];
 return at===null?0:Math.max(0,at+skills[id].duration-now);
}
export function cooldown(casts,id,now){
 return casts[id]===null?0:secondsLeft(casts[id]+skills[id].recast,now);
}
export function cast(casts,id,now){
 if(cooldown(casts,id,now))return false;
 casts[id]=now;
 return true;
}
// Integrate only the part of the movement frame covered by Sprint.
export function distanceBudget(speed,dt,casts,start,end){
 const left=remaining(casts,'sprint',start);
 const fraction=left<=0?0:end<=start?1:Math.min(1,left/(end-start));
 return speed*dt*(1+.3*fraction);
}
