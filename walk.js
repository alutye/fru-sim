import {dist,mix} from './drill.js?v=52';

// Movement uses simulated seconds, independently of the manual judgment clock.
export const moveSpeed=40;
export const isWalkStep=s=>!!s.wave;
export function approach(start,end,budget){
 const d=dist(start,end);
 return d<=budget?end:mix(start,end,budget/d);
}

// Use the same walk for solo NPCs, demos and the authoritative room.
// Finish the first leg before the release, then approach the central stack
// at normal speed. The next checkpoint inherits the position actually reached.
export function chainWalk(s,t,i,start,end){
 const hold=s.chainWait[i];
 if(t<=s.chainRelease)return approach(start,hold,moveSpeed*t);
 return approach(hold,end,moveSpeed*(t-s.chainRelease));
}

// Positions persist from the E/W waves to the Y formation. Advancing a beat
// never supplies distance or replaces a participant with their future position.
export function createWalk(start,me,demo,marks,human=()=>false){
 const poses=start.map(p=>[...p]);
 const runners=poses.map((_,i)=>i).filter(i=>i!==me||demo);
 const hold=poses.map(()=>0);
 function advance(s,dt){
   let changed=false;
   for(const i of runners){
     if(human(i))continue;
     const from=poses[i],collecting=s.pickup?.[i]&&!marks.taken.has(i);
     const goal=collecting?s.pickup[i]:s.pos[i];
     const moving=Math.max(0,dt-hold[i]);
     hold[i]=Math.max(0,hold[i]-dt);
     if(!moving)continue;
     poses[i]=approach(from,goal,moveSpeed*moving);
     if(collecting&&marks.collect(s.id,i,poses[i],from)){
       // A brief stop makes the actual contact readable before turning back.
       hold[i]=.18;
       changed=true;
     }
   }
   return changed;
 }
 const pending=()=>marks.slots.some(i=>(demo||i!==me)&&!marks.taken.has(i));
 return {poses,advance,pending};
}
