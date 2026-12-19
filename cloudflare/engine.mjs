// One headless encounter per room. Clients can submit controls, never results.
import {windRunPose,chainPose,chainPhase,chainFailure,untilChain,build,defaults,generate,roles,akhMorn,afterBait,mix,resumeLanding,startPoint,wingTiming} from '../drill.js?v=60';
import {setBladeGuide,faceParty,bladeCast,bladeSample,bladeSpeed,bladeMethods,lbOpen,towerActor,towerDeadline,wingCheck} from '../p5.js?v=60';
import {takeOverNpc,advanceStackNpcs,createMarkers,rememberMiss,resolve,wingPath,wingFrame,wingProgress} from '../practice.js?v=61';
import {approach,moveSpeed,createWalk,isWalkStep} from '../walk.js?v=55';
import {freshCasts,remaining,castInRoom,distanceBudget,skills} from '../actions.js?v=59';
import {moveActor,movementSpeed,boundPoint,motionMessage} from '../prediction.js?v=48';
import {acceptInput,chooseSeat,validPoint} from '../room.js?v=48';
import {defaultJobs,changeSeatJob,validJobs} from '../jobs.js?v=35';

const modes=['song','crystal','all','p5'],rates=[.5,.75,1,1.25,1.5];
const options={cardinal:'0 1 2 3',source:'0 1 2 3',blade:'-1 1',firstTower:'0 1 2',wing:'-1 1',secondTower:'-1 1',
 line:'yes no',shape:'0 1 2',adjust:'yes no',safe:'-1 1',effect:'0 2 4 5 6 7 rush hold solo group',purple:'-1 1',number:'1 2 3 4',
 waveX:'-1 1',waveY:'-1 1',spawn:'-1 1',tank:'0 1'};
function settings(raw){
 const result={...defaults};
 for(const [key,allowed] of Object.entries(options)){
  const v=raw?.[key];
  if((typeof v==='string'||Number.isInteger(v))&&allowed.split(' ').includes(String(v)))result[key]=String(v);
 }
 return result;
}
const idle=()=>({dir:[0,0],dest:null});
export class Encounter{
 constructor(config={}){
  this.players=new Map();
  this.jobs=validJobs(config.jobs)?config.jobs.slice():defaultJobs.slice();
  this.opts=settings(config.opts);
  this.mode=modes.includes(config.mode)?config.mode:'song';
  this.rate=rates.includes(config.rate)?config.rate:1;
  this.method=bladeMethods.includes(config.method)?config.method:bladeMethods[0];
  this.round=0;
  this.state='ready';this.countdown=0;this.pullId=0;
 }
 get owner(){return this.players.keys().next().value}
 get roster(){return [...this.players.values()].map(p=>p.role)}
 get clock(){return this.stageBase+this.elapsed-this.lead}
 get step(){return this.steps[this.idx]}
 get active(){return this.state==='run'}
 get ticking(){return this.active||this.countdown>0}
 get lbOwner(){return this.step.lb?.ids.find(i=>this.humans.has(i))??-1}
 get deadline(){
  const s=this.step;
  return s.kind==='tower'?towerDeadline(s,this.beat):s.wave&&!this.beat?s.sec*s.wave.split:s.sec;
 }
 join(id,wanted){
  if(this.players.has(id))return false;
  const role=chooseSeat(this.roster,wanted);
  if(role<0)return false;
  const position=this.players.size&&this.state!=='ready'?this.poses()[role]:null;
  this.players.set(id,{role});
  if(this.players.size===1)this.reset(0,true,false);
  else{
   const actor=this.players.get(id);
   this.initPlayer(actor);
   if(position)takeOverNpc(actor,position,this.steps,this.idx,this.stageBase,this.elapsed,this.data.c,this.marks,this.misses.length);
  }
  return true;
 }
 leave(id){
  const a=this.players.get(id);if(!a)return;
  if(id===this.owner)this.countdown=0;
  if(this.walk)this.walk.poses[a.role]=a.p.slice();
  if(this.step.shares?.some(g=>g.ids.includes(a.role)))this.stackNpcs[a.role]=a.p.slice();
  this.players.delete(id);this.humans.delete(a.role);
 }
 initPlayer(a,retry=false){
  const s=this.step,point=this.start[a.role],back=retry&&a.back?a.back:null;
  Object.assign(a,{...idle(),since:0,midPull:false,ack:0,p:point.slice(),casts:freshCasts(!!s.back),damage:retry&&a.damage?.index<this.idx?a.damage:null,
   back:s.returnIn?back||this.steps.find(x=>x.id==='place').aim[a.role]:null,
   flight:s.back?wingPath(point,this.data.c,skills.guard.duration-2):null});
  this.humans.set(a.role,a);
 }
 reset(at,roll,repeat,retry=false){
  const old=this.steps?.[this.idx],leader=this.players.get(this.owner).role;
  if(roll||!this.data)this.data=generate(this.opts,leader);
  if(!retry)this.steps=build(this.mode,this.data,this.method);
  if(!Number.isInteger(at)||!this.steps[at])at=0;
  if(retry&&old?.soloMark&&this.idx===at)this.steps[at]=old;
  const s=this.steps[at];
  this.round++;
  Object.assign(this,{countdown:0,state:retry?'run':'ready',idx:at,elapsed:0,stageBase:0,beat:0,repeatPattern:!!repeat,
    lead:retry?0:s.tick===0?bladeCast:(at===0||s.id==='chain'||s.id==='clocks')?2:0,
    lbUsed:-1,results:retry?this.results.slice(0,at):[],streak:0,fullAttempt:false,
    marks:createMarkers(this.data.c,leader),misses:[],stack:null,facing:retry?this.facing:null,guideSince:0});
  if(s.id==='place'||s.returnIn)for(const i of this.marks.slots)this.marks.taken.add(i);
  if(s.lines&&!retry)faceParty(this.steps,s.round,null);
  this.stackNpcs=[];
  this.start=roles.map((_,i)=>startPoint(s,i,this.steps[at-1]));
  this.humans=new Map();
  for(const a of this.players.values())this.initPlayer(a,retry);
  this.walk=isWalkStep(s)?this.beginWalk():null;
 }
 beginWalk(){return createWalk(this.start,-1,true,this.marks,i=>this.humans.has(i))}
 command(id,m){
  const a=this.players.get(id);
  if(!a||typeof m?.type!=='string')return false;
  const owner=id===this.owner,s=this.step;
  if(this.countdown){
   if(m.round!==this.round||m.type!=='cancelCount')return false;
   // Guests may cancel this timer only. Older hosts sent no timer ID.
   if(m.pullId!==this.pullId&&!(owner&&m.pullId===undefined))return false;
   this.countdown=0;
   return true;
  }
  if(m.type==='job'){
   this.jobs=changeSeatJob(this.jobs,a.role,m);return true;
  }
  if(m.type==='seat'&&this.state==='ready'&&chooseSeat(this.roster,m.role)===m.role){
   this.humans.delete(a.role);a.role=m.role;
   if(owner&&this.mode!=='p5'&&['line','effect','number'].some(k=>this.opts[k]!=='any'))this.reset(0,true,false);
   else this.initPlayer(a);
   return true;
  }
  if(m.round!==this.round)return false;
  if(owner){
   switch(m.type){
    case 'countdown':
     if(this.active||!Number.isInteger(m.seconds)||m.seconds<1||m.seconds>60)return false;
     this.pullId++;this.countdown=m.seconds;
     return true;
    case 'jobs':
     if(validJobs(m.jobs))this.jobs=this.jobs.map((v,i)=>i===a.role||!this.humans.has(i)?m.jobs[i]:v);
     return true;
    case 'setup':
     if(modes.includes(m.mode))this.mode=m.mode;
     if(m.opts)this.opts=settings(m.opts);
     this.reset(0,m.roll===true,m.repeat===true);return true;
    case 'jump':
     if(!Number.isInteger(m.idx)||!this.steps[m.idx])return false;
     this.reset(m.idx,false,m.repeat===true);return true;
    case 'speed':
     if(rates.includes(m.rate))this.rate=m.rate;
     return true;
    case 'route':
     if(!bladeMethods.includes(m.method)||this.method===m.method)return false;
     this.method=m.method;
     if(s.kind==='blade'){this.start=this.poses();this.guideSince=this.elapsed}
     // Preserve the current layout while changing the NPC guide.
     setBladeGuide(this.steps,this.method);
     return true;
    case 'pause':
     if(!this.active)return false;
     this.state='pause';for(const p of this.players.values())p.dir=[0,0];return true;
    case 'start':
     if(this.active)return false;
     if(this.state==='done')this.reset(0,true,true);
     if(this.state==='ready'){
      if(this.lead&&!this.repeatPattern)this.reset(this.idx,true,false);
      this.fullAttempt=this.idx===0;
     }
     this.state='run';return true;
   }
  }
  if(!this.active)return false;
  if(m.type==='sprint'||m.type==='guard'){
   if(!castInRoom(a.casts,m,s,this.idx,this.stageBase,this.clock,this.rate))return false;
   if(a.flight&&m.type==='guard'&&this.elapsed<wingTiming.hits[0])a.flight=wingPath(a.flight[0].from,this.data.c,this.elapsed+skills.guard.duration);
   return true;
  }
  if(a.flight)return false;
  if(m.type==='lb'){
   if(m.idx!==this.idx||a.role!==this.lbOwner||this.lbUsed>=0||!lbOpen(s,this.elapsed/s.sec))return false;
   this.lbUsed=a.role;return true;
  }
  if(!motionMessage(m)||!Number.isSafeInteger(m.seq)||m.seq<=a.ack)return false;
  if(m.type==='move'){
   if(!validPoint(m.dest))return false;
   m={...m,dest:boundPoint(m.dest,s)};
  }
  if(m.type==='keys'&&!validPoint(m.dir))return false;
  a.ack=m.seq;acceptInput(a,m);return false;
 }
 poses(){
  const s=this.step,t=this.elapsed,q=t/s.sec;
  return this.start.map((p,i)=>{
   const a=this.humans.get(i);if(a)return a.p;
   if(this.stackNpcs[i])return this.stackNpcs[i];
   if(this.walk)return this.walk.poses[i];
   if(i===s.earlyWind)return windRunPose(s,p,t);
   if(s.id==='chain')return chainPose(p,s.pos[i],t);
   if(s.id==='dance')return approach(p,s.pos[i],moveSpeed*t);
   if(s.back)return mix(p,s.pos[i],wingProgress(t,1));
   if(s.kind==='tower')return towerActor(s,this.steps[this.idx+1],this.beat,t,i,p,approach);
   if(s.lines)return approach(p,s.pos[i],bladeSpeed*Math.max(0,t-this.guideSince-.07));
   let ratio=q;
   if(s.knock?.includes(i)){
    if(t<.42)return mix(this.steps[this.idx-1].launch,p,1-Math.pow(1-t/.42,3));
    ratio=(t-.42)/(s.sec-.42);
   }
   const f=Math.min(1,Math.max(0,(ratio-.105-(i%3)*.018)/.59));
   return mix(p,s.pos[i],f*f*(3-2*f));
  });
 }
 miss(role,error,extra={}){
  const info={...extra,failedRole:role,failedPoint:this.humans.get(role)?.p??null,error};
  if(!rememberMiss(this.misses,this.idx,this.beat,this.elapsed,info))return;
  this.results[this.idx]='bad';this.streak=0;
 }
 sample(){
  const s=this.step;
  if(s.kind==='stack'&&!this.stack)this.stack=s.pos.map((p,i)=>(this.humans.get(i)?.p??p).slice());
  if(s.tick===4&&this.facing===null){
   const mt=this.humans.get(0)?.p??s.pos[0];
   this.facing=Math.hypot(...mt)>1?Math.atan2(-mt[0],mt[1]):s.nominal;
   faceParty(this.steps,s.round,this.facing);
  }
 }
 advance(seconds){
  // Wall time, independent of the selected playback speed. Do not roll
  // assignments, advance debuffs or consume a retry until the pull fires.
  if(this.countdown){
   const used=Math.min(this.countdown,Math.max(0,seconds));
   this.countdown-=used;
   if(this.countdown>1e-9)return;
   this.countdown=0;
   seconds-=used;
   const fresh=this.state==='ready'||this.state==='done';
   this.command(this.owner,{type:'start',round:this.round});
   // Replace only the generic preparation, never the actual P5 cast.
   if(fresh&&this.step.tick!==0)this.lead=0;
  }
  let budget=Math.min(1,Math.max(0,seconds))*this.rate;
  while(this.active&&budget>1e-9){
   const s=this.step;
   const remainingTime=this.lead||this.deadline-this.elapsed;
   if(remainingTime<=1e-9){this.judge();continue}
   const untilSample=bladeSample(s)-this.elapsed;
   const dt=Math.min(budget,.05,remainingTime,this.lead?Infinity:untilChain(s,this.elapsed),!this.lead&&untilSample>1e-8?untilSample:Infinity);
   const from=this.clock,previousTime=this.elapsed,preparing=this.lead>0;
   if(preparing)this.lead=this.lead-dt<1e-9?0:this.lead-dt;
   else this.elapsed+=dt;
   budget-=dt;
   if(this.walk&&!preparing)this.walk.advance(s,dt);
   if(s.lb&&this.lbOwner<0&&this.elapsed/s.sec>=s.lb.min+.05&&this.lbUsed<0)this.lbUsed=s.lb.ids[0];
   for(const a of this.players.values()){
    if(a.flight){
     const f=wingFrame(a.flight,this.elapsed);this.beat=f.index;a.p=f.point;
     if(f.fall)this.miss(a.role,(f.index+1)+'発目で場外へ',{cause:a.flight[0].blocked?
      '2発目は防げません。リターンの設置位置を確認してください。':
      a.casts.guard==null?'ノックバック対策が未発動':'1発目までに効果切れ'});
    }else if(!s.knock?.includes(a.role)||this.elapsed>=.42){
     const before=a.p;
     moveActor(a,distanceBudget(movementSpeed(s),dt,a.casts,from,this.clock),s);
     if(!preparing){
      this.marks.takeHead(s,a.role,before,a.p,previousTime,this.elapsed);
      this.marks.collect(s.id,a.role,a.p,before);
     }
    }
   }
   if(preparing)continue;
   if(s.shares)advanceStackNpcs(s,this.start,this.stackNpcs,i=>this.humans.has(i),this.elapsed,dt);
   if(s.earlyWind!=null&&!this.humans.has(s.earlyWind))this.marks.botWind(s,this.start,previousTime,this.elapsed);
   if(chainPhase(s,this.elapsed)==='active'&&!this.misses.some(e=>e.brokenChains)){
    const positions=this.poses(),broken=chainFailure(this.data.l,positions);
    if(broken)this.miss(null,broken.error,{...broken,positions:positions.map(p=>p.slice())});
   }
   if(this.elapsed>=bladeSample(s)-1e-8)this.sample();
   if(this.elapsed>=this.deadline-1e-9)this.judge();
  }
 }
 judge(){
  const s=this.step,group=this.poses();
  if(s.lb&&this.lbUsed<0&&this.lbOwner>=0)this.miss(this.lbOwner,s.lb.job+'LB3が未発動');
  this.sample();
  if(!s.back){
   for(const a of this.players.values()){
    const check=resolve(wingCheck(s,this.beat),a.p,a.role,remaining(a.casts,'guard',this.clock)>0,this.beat,this.marks,a.damage,group,this.stack);
    if(check.error)this.miss(a.role,check.error,check);
    if(check.hit)a.damage={...check.hit,index:this.idx};
   }
  }
  if((s.wave||s.kind==='tower'&&s.line!=null)&&!this.beat){this.beat=1;return}
  const hurt=[...this.players.values()].some(a=>a.damage?.index===this.idx);
  if(this.results[this.idx]!=='bad')this.results[this.idx]=hurt?'hurt':'good';
  this.streak=this.results[this.idx]==='good'?this.streak+1:0;
  if(this.idx===this.steps.length-1){this.state='done';return}
  this.stageBase+=s.sec;
  this.idx++;
  this.stackNpcs=[];
  let next=this.step;
  if(s.id==='bait')next=this.steps[this.idx]=afterBait(next,group);
  if(next.soloMark){
   next=akhMorn(next.tank+1,group[s.id==='dance'?s.baitTank:1]);
   this.steps[this.idx]=next;
  }
  if(next.tick===0){
   this.lead=bladeCast;this.stageBase+=this.lead;this.facing=null;
   faceParty(this.steps,next.round,null);
  }
  this.start=group.map(p=>p.slice());
  if(next.knock)for(const i of next.knock)this.start[i]=resumeLanding(s,i,group[i],group);
  if(next.back)this.start=next.back;
  this.walk=isWalkStep(next)?this.walk||this.beginWalk():null;
  this.beat=0;this.elapsed=0;this.stack=null;this.lbUsed=-1;this.guideSince=0;
  for(const a of this.players.values()){
   if(s.id==='place')a.back=a.p.slice();
   if(!(s.strips&&next.strips)&&!(s.kind==='tower'&&next.kind==='tower')&&!(s.wave&&next.wave))a.dest=null;
   if(next.initial&&s.id!=='open')a.p=next.initial[a.role].slice();
   if(next.knock?.includes(a.role))a.p=this.start[a.role].slice();
   if(next.back){
    a.p=(a.back||next.back[a.role]).slice();
    a.flight=wingPath(a.p,this.data.c,remaining(a.casts,'guard',this.stageBase));
    Object.assign(a,idle());
   }else a.flight=null;
  }
 }
 view(id,at,poses,links,reported=0){
  const a=this.players.get(id);
  reported=Math.max(reported,a.since);
  return {type:'view',at,links,round:this.round,mode:this.mode,fullAttempt:this.fullAttempt&&!a.midPull,midPull:a.midPull,jobs:this.jobs,
   idx:this.idx,lbUsed:this.lbUsed,facing:this.facing,soloMark:this.step.soloMark,drops:this.step.drops,elapsed:this.elapsed,beat:this.beat,
   rate:this.rate,lead:this.lead,countdown:this.countdown,pullId:this.pullId,state:this.state,results:this.results,streak:this.streak,poses,stageBase:this.stageBase,
   roster:this.roster,taken:[...this.marks.taken],heads:this.step.intercept?[...this.marks.heads]:undefined,misses:this.misses.length>reported?this.misses.slice(reported):undefined,repeatPattern:this.repeatPattern,
   downs:[...this.players.values()].filter(p=>p.damage).map(p=>p.role),
   me:a.role,guard:remaining(a.casts,'guard',this.clock)>0,casts:a.casts,damage:a.damage,
   returnPoint:a.back,flight:a.flight,dest:a.dest,ack:a.ack,dir:a.dir,data:this.data,owner:this.owner===id};
 }
}
