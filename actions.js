import {maxViewAdvance} from './net-sync.js?v=59';
import {wingTiming,secondsLeft,blocksFirstWing,canProtect} from './effects.js?v=58';

// Cast timestamps are in encounter seconds, including the lead-in. They do
// not restart at a mechanic boundary, and freeze with the simulation.
export const skills={
 sprint:{duration:10,recast:60},
 guard:{duration:wingTiming.immunity,recast:120}
};
export const freshCasts=(wings=false)=>({sprint:null,guard:wings?-2:null});
export function remaining(casts,id,now){
 const at=casts[id];
 if(at===null||now<at)return 0;
 const end=at+skills[id].duration;
 const left=(id==='guard'?Math.min(end,casts.guardLimit??Infinity):end)-now;
 return left>1e-8?left:0;
}
// Evaluate an already-cast skill at the start of Wings, just as wingPath does.
export function guardCoversReturn(casts,stageBase,step){
 return blocksFirstWing(remaining(casts,'guard',stageBase+step.returnIn));
}
export function cooldown(casts,id,now){
 const at=casts[id];
 // A queued guard reserves the button, but its recast begins at activation.
 return at===null?0:secondsLeft(at+skills[id].recast,Math.max(now,at));
}
export function cast(casts,id,now,wingStart=null){
 if(cooldown(casts,id,now))return false;
 casts[id]=now;
 // A late immunity must expire on the second wing hit, including in the HUD.
 // Preserve the original cast timestamp for the full recast timer.
 if(id==='guard')casts.guardLimit=wingStart===null?null:wingStart+wingTiming.hits[1];
 return true;
}
// Clients send the checkpoint they saw, never an authoritative cast time.
// A real early press (Return still shows 3) follows the normal instant path.
export function roomAction(type,step,idx,elapsed){
 return type==='guard'&&canProtect(step,elapsed)?{type,returnCue:idx}:{type};
}
export function castInRoom(casts,packet,step,idx,stageBase,now,rate){
 const id=packet.type;
 if(id!=='guard'&&id!=='sprint')return false;
 if(id==='guard'&&step.skill&&packet.returnCue===idx){
   const open=stageBase+step.returnIn+wingTiming.hits[0]-skills.guard.duration;
   // An asymmetric connection can put the guest's display ahead of the room.
   // Reserve only until the first safe instant. No backdating or extra duration.
   if(now<open&&open-now<=maxViewAdvance(rate)+1e-8){
     if(cooldown(casts,id,now))return false;
     return cast(casts,id,open);
   }
 }
 return cast(casts,id,now,step.back?stageBase:null);
}
// Integrate only the part of the movement frame covered by Sprint.
export function distanceBudget(speed,dt,casts,start,end){
 const left=remaining(casts,'sprint',start);
 const fraction=left<=0?0:end<=start?1:Math.min(1,left/(end-start));
 return speed*dt*(1+.3*fraction);
}
