// Both clocks are monotonic but their origins differ on each computer.
// Use the least-delayed recent round trip to estimate the clock offset.
export function linkClock(){
 const samples=[];
 let rtt=null,offset=0;
 function record(sent,remote,now){
   const ms=now-sent;
   if(!Number.isFinite(ms)||ms<0||ms>4000||!Number.isFinite(remote))return;
   rtt=rtt===null?ms:.65*rtt+.35*ms;
   samples.push({ms,offset:remote-(now+sent)/2});
   if(samples.length>6)samples.shift();
   offset=samples.reduce((a,b)=>a.ms<b.ms?a:b).offset;
 }
 return {record,get rtt(){return rtt===null?null:Math.round(rtt)},
   age(stamp,now){
     if(rtt===null||!Number.isFinite(stamp))return 0;
     return Math.max(0,Math.min(500,now+offset-stamp));
   }};
}

// The room never queues an action farther ahead than the clock shown to a guest.
export const maxViewAdvance=rate=>.5*rate;
export const viewPeriod=1000/30;
export function publishAt(now,last,running){
 if(!last)return now;
 const period=running?viewPeriod:600;
 const gap=now-last;
 // Keep the fractional time left over at 60, 90, 120 or 144 Hz.
 if(gap<period-.5)return null;
 return gap>=period*2?now:last+period;
}

// Advance presentation only. Never resolve a hit, activate a skill or
// award a clear here. Stop extrapolating if snapshots cease to arrive.
export function displayTime(frame,steps,now,prior){
 let {idx,lead,elapsed,beat,stageBase=0}=frame;
 let step=steps[idx];
 if(frame.state!=='run')return {idx,lead,elapsed,beat,stageBase};
 const delta=Math.min(maxViewAdvance(frame.rate),Math.max(0,now-frame.anchor)*frame.rate/1000);
 elapsed+=Math.max(0,delta-lead);
 lead=Math.max(0,lead-delta);
 // Only cross scheduled, deterministic boundaries before host confirmation.
 const next=steps[idx+1];
 if(elapsed>=step.sec&&((step.lines&&next?.lines)||
   (step.kind==='tower'&&next?.kind==='tower')||(step.wave&&next?.wave))){
   elapsed-=step.sec;stageBase+=step.sec;idx++;step=next;beat=0;
 }
 elapsed=Math.min(step.sec,elapsed);
 if(prior){
   if(prior.idx>idx)return prior;
   if(prior.idx===idx){
     lead=Math.min(prior.lead,lead);
     elapsed=Math.max(prior.elapsed,elapsed);
     beat=Math.max(prior.beat,beat);
   }
 }
 if(step.wave&&elapsed>=step.sec*step.wave.split)beat=1;
 if(step.kind==='tower'&&step.line!=null&&elapsed>=step.impact)beat=1;
 return {idx,lead,elapsed,beat,stageBase};
}
