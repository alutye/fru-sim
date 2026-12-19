// Node >=22, no Cloudflare credentials required.
import assert from 'node:assert/strict';
import {chainPhase,dragonAt,dragonReach,assess,dist,aeroLanding} from '../drill.js?v=60';
import {personalMiss} from '../practice.js?v=61';
import {Encounter} from './engine.mjs';
import {canProtect,secondsLeft,wingTiming} from '../effects.js?v=58';
import {guardCoversReturn,remaining,cooldown,roomAction} from '../actions.js?v=59';
import {linkClock,displayTime} from '../net-sync.js?v=59';
import {towerAim,towerCue} from '../p5.js?v=60';
function practice(mode,options={}){
 const room=new Encounter({mode,opts:options});
 for(let i=0;i<8;i++)assert.ok(room.join(i,i));
 assert.equal(room.join(8,1),false);
 return room;
}
const cmd=(room,id,type,extra={})=>room.command(id,{type,round:room.round,...extra});
const party=practice('p5');
cmd(party,1,'start');assert.equal(party.state,'ready');
cmd(party,1,'job',{role:0,code:'war'});assert.equal(party.jobs[0],'drk');
cmd(party,1,'job',{role:1,code:'pld'});assert.equal(party.jobs[1],'pld');
cmd(party,0,'start');assert.ok(party.active);
const before=party.poses()[2].slice();
cmd(party,2,'keys',{dir:[1,0],seq:1});
cmd(party,2,'keys',{dir:[-1,0],seq:1});
party.advance(.1);assert.ok(party.poses()[2][0]>before[0]);
cmd(party,0,'pause');const lead=party.lead;
party.advance(1);assert.equal(party.lead,lead);
party.leave(0);assert.equal(party.owner,1);
cmd(party,1,'start');assert.ok(party.active);
cmd(party,1,'setup',{mode:'crystal',opts:{effect:'invalid'},roll:true});assert.equal(party.mode,'crystal');
assert.equal(party.opts.effect,'any');
assert.ok(party.join(8,0));
const check=(mode,initial,stop,opts,method)=>{
 const r=practice(mode,opts);
 cmd(r,0,'route',{method});
 const start=r.steps.findIndex(initial);assert.ok(start>=0);
 cmd(r,0,'jump',{idx:start});
 cmd(r,0,'start');
 const seen=new Set();
 let seq=0,tag='';
 for(let n=0;n<15000&&r.active&&!stop(r.step);n++){
  const s=r.step;
  const nextTag=[r.idx,r.beat,!!r.lead,towerCue(s,r.elapsed)].join('/');
  if(tag!==nextTag){
   tag=nextTag;
   if(!r.lead&&!s.back)for(let i=0;i<8;i++){
    const target=s.kind==='tower'?towerAim(s,r.steps[r.idx+1],r.beat,r.elapsed,i):s.id==='dance'?s.aim[i]:s.pos[i];
    if(target)cmd(r,i,'move',{dest:target,seq:++seq});
   }
  }
  if(s.skill&&s.returnIn-r.elapsed<1.9&&!seen.has(r.idx)){
   seen.add(r.idx);for(let i=0;i<8;i++)cmd(r,i,'guard');
  }
  if(s.lb&&r.elapsed/s.sec>.51&&r.lbUsed<0)cmd(r,r.lbOwner,'lb',{idx:r.idx});
  r.advance(1/30);
 }
 assert.ok(r.state==='done'||(r.active&&stop(r.step)),JSON.stringify([mode,method,r.idx,r.step.id,r.misses]));
 assert.ok(!r.results.includes('hurt'),JSON.stringify([mode,method,r.results]));
 assert.deepEqual(r.misses,[]);
};
for(const method of ['nukemaru','idyll','fixed'])for(const wing of [1,-1]){
 const opts={wing,firstTower:1,blade:-1,source:3,cardinal:1,secondTower:1};
 check('song',x=>x.id==='chain',x=>x.id==='akh1',opts,method);
 check('crystal',x=>x.id==='take2',x=>x.id==='akh2',opts,method);
 check('p5',x=>x.tick===0,x=>x.kind==='tail',opts,method);
 check('p5',x=>x.kind==='tower'&&!x.n,x=>x.kind==='strike',opts,method);
 check('p5',x=>x.lb?.job==='タンク',x=>x.round===2&&x.tick===0,opts,method);
 check('p5',x=>x.lb?.job==='近接',()=>false,opts,method);
}
console.log('Headless P4/P5, all 8 roles, controls, host migration, route variants, wings and LB passed.');

// Deliberately stretch a real tether across the 7s boundary on a guest.
// Log the first bad instant between snapshots. Explicit reset keeps the layout.
for(const shape of ['0','1','2']){
 const r=practice('song',{shape});
 cmd(r,0,'start');
 const edges=r.data.l.edges.slice(),[a,b,c,d]=edges;
 const place=(i,p)=>{r.humans.get(i).p=p};
 r.lead=0;r.elapsed=6.98;
 place(a,[-66,0]);place(b,[0,-30]);place(c,[0,30]);place(d,[66,0]);
 r.advance(.01);assert.equal(r.state,'run');
 r.advance(.05);assert.ok(r.active);
 assert.ok(Math.abs(r.misses[0].elapsed-7)<1e-8);
 assert.ok(r.elapsed>7);
 assert.deepEqual(r.misses[0].brokenChains,[[d,a]]);
 for(const id of r.players.keys()){
  assert.deepEqual(r.view(id,0,r.poses(),[]).misses,r.misses);
  assert.equal(r.view(id,0,r.poses(),[],r.misses.length).misses,undefined);
 }
 r.advance(.2);assert.equal(r.misses.length,1);
 cmd(r,0,'jump',{idx:r.idx,repeat:true});cmd(r,0,'start');r.lead=0;
 assert.ok(r.active);assert.equal(r.misses.length,0);assert.deepEqual(r.data.l.edges,edges);
 r.elapsed=7.1;
 for(const i of r.roster)place(i,r.step.pos[i].slice());
 const moving=r.data.l.towers[2];
 cmd(r,moving,'move',{seq:1,dest:[-7,98]});
 r.advance(1);
 assert.ok(r.active);
 assert.ok(r.elapsed<r.deadline&&r.misses[0].brokenChains.some(pair=>pair.includes(moving)));
}
// The NPC end is evaluated at its current position. Practice jumps get the
// clock of the selected checkpoint, including the last part of Somber Dance.
const solo=new Encounter({mode:'song',opts:{line:'yes',shape:'0'}});
solo.join('lead',4);
cmd(solo,'lead','start');
solo.lead=0;solo.elapsed=7.5;
solo.humans.get(4).p=[0,98];
solo.advance(.02);assert.ok(solo.active);
assert.ok(solo.misses[0].brokenChains.every(pair=>pair.includes(4)));
const late=practice('all');
for(const [phase,time,expected] of [['take',.2,'fail'],['water',.2,'fail'],['water',4.48,'fail'],['dance',0,'run'],['dance',1.98,'run'],['dance',2,'run']])for(const spacing of [0,90]){
 cmd(late,0,'jump',{idx:late.steps.findIndex(s=>s.id===phase)});
 cmd(late,0,'start');late.elapsed=time;
 const [i,j]=late.data.l.edges;
 late.humans.get(i).p=[-spacing,0];late.humans.get(j).p=[spacing,0];
 late.advance(.01);assert.ok(late.active);
 assert.equal(late.misses.length,expected==='fail'?1:0);
 if(expected==='fail')assert.ok(late.misses[0].brokenChains.length);
 if(phase==='dance'&&time<2)assert.equal(chainPhase(late.step,late.elapsed),'released');
}
// Move all seven players to center immediately. While the lines are still
// visible, overlapping partners must neither snap nor delay NPC movement.
for(const shape of ['0','1','2']){
 const r=new Encounter({mode:'song',opts:{shape,line:'yes'}});
 r.join('lead',4);
 cmd(r,'lead','jump',{idx:r.steps.findIndex(s=>s.id==='water')});
 cmd(r,'lead','start');
 // This test skips directly to the last frame. Put the NPCs at
 // their actual stack positions too, as in a full-speed run.
 r.elapsed=r.step.sec-.02;
 r.stackNpcs=r.step.pos.map(p=>p.slice());
 r.humans.get(4).p=r.step.aim[4].slice();
 r.advance(.02);
 assert.equal(r.step.id,'dance');
 const initial=r.poses(),npc=r.data.l.lines.find(i=>i!==4&&i!==r.step.baitTank);
 cmd(r,'lead','move',{seq:1,dest:[0,0]});
 r.advance(.1);
 assert.ok(Math.hypot(...r.poses()[npc])<Math.hypot(...initial[npc]));
 r.advance(1);
 assert.equal(chainPhase(r.step,r.elapsed),'released');
 assert.deepEqual(r.poses()[4],[0,0]);
 assert.ok(r.active&&!r.misses.length);
 for(let n=0;n<4;n++)r.advance(1);
 assert.equal(r.step.id,'akh1');
 assert.ok(r.active&&!r.misses.length);
}
console.log('Darklit range checks end on Dark Water. NPC movement, shared failures, checkpoints and retries passed.');

for(const shape of ['0','1','2']){
 const r=practice('song',{shape});
 cmd(r,0,'start');
 const [a,b,c,d]=r.data.l.edges;
 r.lead=0;r.elapsed=6.95;
 const set=(i,x,y)=>{r.humans.get(i).p=[x,y]};
 set(a,-20,0);set(b,-30,60);set(c,30,60);set(d,19,0);
 r.advance(.03);assert.equal(r.state,'run');
 r.advance(.03);assert.ok(r.active);
 assert.deepEqual(r.misses[0].brokenChains,[[d,a]]);
 assert.match(r.misses[0].error,/近すぎ/);
 cmd(r,0,'jump',{idx:r.idx,repeat:true});cmd(r,0,'start');r.lead=0;r.elapsed=7.12;
 set(a,-20,0);set(b,-30,60);set(c,30,60);set(d,20,0);
 r.advance(.07);assert.ok(r.active&&!r.misses.length);
 cmd(r,d,'move',{dest:[0,0],seq:1});
 r.advance(.07);assert.deepEqual(r.misses[0].brokenChains,[[d,a]]);
}
for(const rate of [.5,1.5]){
 const r=practice('song'),time=r.clock,layout=r.data;
 cmd(r,0,'speed',{rate});
 for(const seconds of [0,1.5,61,'5',null])assert.equal(cmd(r,0,'countdown',{seconds}),false);
 assert.equal(cmd(r,1,'countdown',{seconds:3}),false);
 assert.ok(cmd(r,0,'countdown',{seconds:3}));
 r.advance(1);
 assert.equal(r.countdown,2);assert.equal(r.clock,time);assert.equal(r.data,layout);
 for(const id of r.players.keys())assert.equal(r.view(id,0,r.poses(),[]).countdown,2);
 assert.equal(cmd(r,0,'start'),false);
 const cancel={pullId:r.view(1,0,r.poses(),[]).pullId};
 assert.equal(cmd(r,9,'cancelCount',cancel),false);
 assert.equal(cmd(r,1,'cancelCount',{...cancel,round:r.round-1}),false);
 assert.equal(cmd(r,1,'countdown',{seconds:15}),false);
 assert.equal(cmd(r,1,'speed',{rate:1}),false);
 assert.ok(cmd(r,1,'cancelCount',cancel));
 assert.equal(r.ticking,false);assert.equal(r.state,'ready');assert.equal(r.rate,rate);
 assert.equal(r.clock,time);assert.equal(r.data,layout);
 assert.ok(cmd(r,0,'countdown',{seconds:3}));
 assert.equal(cmd(r,1,'cancelCount',cancel),false);
 assert.equal(r.countdown,3);
 assert.ok(cmd(r,0,'cancelCount'));assert.equal(r.countdown,0);assert.equal(r.state,'ready');
 cmd(r,0,'countdown',{seconds:3});r.advance(2.9);assert.equal(r.state,'ready');
 r.advance(.2);assert.ok(r.active);assert.equal(r.lead,0);
 assert.ok(Math.abs(r.elapsed-rate*.1)<1e-7);
 cmd(r,0,'pause');const freeze=r.elapsed;
 cmd(r,0,'countdown',{seconds:2});r.advance(1);assert.equal(r.elapsed,freeze);
 assert.ok(cmd(r,7,'cancelCount',{pullId:r.pullId}));
 r.advance(3);assert.equal(r.state,'pause');assert.equal(r.elapsed,freeze);
 cmd(r,0,'countdown',{seconds:1});
 r.advance(1);assert.ok(r.active);assert.equal(r.elapsed,freeze);
 r.miss(0,'retry');cmd(r,0,'pause');const data=r.data;
 cmd(r,0,'countdown',{seconds:3});
 assert.ok(cmd(r,3,'cancelCount',{pullId:r.pullId}));
 assert.equal(r.state,'pause');assert.ok(r.misses.some(e=>e.error==='retry'));
 cmd(r,0,'countdown',{seconds:3});r.advance(3);assert.ok(r.active);assert.equal(r.data,data);
 cmd(r,0,'pause');cmd(r,0,'countdown',{seconds:5});r.leave(0);
 assert.equal(r.countdown,0);assert.equal(r.owner,1);
 assert.ok(cmd(r,1,'countdown',{seconds:1}));
}
const casting=practice('p5'),castTime=casting.lead;
cmd(casting,0,'countdown',{seconds:3});casting.advance(3);
assert.ok(casting.active&&castTime>0);assert.equal(casting.lead,castTime);
console.log('Minimum range, host controls, wall-clock countdown, guest cancellation, stale message rejection, resume, retry, migration and P5 cast passed.');

// Red Ice and Red Wind may leave their side as soon as their head is taken.
// Test a real moving player, a spectator's view, jumps, misses and retries.
for(const phase of ['aero','head'])for(const sign of [-1,1]){
 const r=practice('crystal',{purple:String(sign)});
 const idx=r.steps.findIndex(s=>s.id===phase);
 const jump=()=>{cmd(r,0,'jump',{idx});cmd(r,0,'start')};
 jump();
 const s=r.step,i=s.intercept.find(j=>Math.sign(s.aim[j][0])===sign);
 const other=s.intercept.find(j=>j!==i)??s.returnedWind;
 assert.ok(i!=null&&other!=null&&other!==i);
 for(const j of r.roster)r.humans.get(j).p=s.pos[j].slice();
 const at=(time,side=sign)=>dragonAt(s,time/s.sec,side).point;
 const start=at(.4),finish=at(.45),marks=r.marks;
 const outsider=r.roster.find(j=>!s.intercept.includes(j));
 assert.equal(marks.takeHead(s,outsider,start,finish,.4,.45),false);
 assert.equal(marks.takeHead(s,other,start,finish,.4,.45),false);
 // Both sampled endpoints can miss even when a path crosses the nose.
 const offset=(p,x,y)=>[p[0]+x,p[1]+y];
 assert.equal(marks.takeHead(s,i,offset(start,-2,dragonReach+.1),offset(finish,2,dragonReach+.1),.4,.45),false);
 assert.equal(marks.takeHead(s,i,offset(start,-2,dragonReach-.05),offset(finish,2,dragonReach-.05),.4,.45),true);
 assert.equal(marks.takeHead(s,i,start,finish,.4,.45),false);
 jump();
 assert.ok(!r.marks.heads.size);
 for(const j of r.roster)r.humans.get(j).p=r.step.pos[j].slice();
 r.humans.get(i).p=at(0);
 r.advance(.05);
 assert.ok(r.marks.heads.has(i));
 assert.ok(r.view(other,0,r.poses(),[]).heads.includes(i));
 cmd(r,i,'move',{seq:1,dest:[0,0]});
 r.advance(1);r.advance(.9);
 assert.ok(r.active&&r.idx===idx&&r.marks.heads.has(i));
 assert.deepEqual(r.poses()[i],[0,0]);
 r.advance(.1);
 assert.ok(r.active&&r.idx===idx+1);
 jump();
 for(const j of r.roster)r.humans.get(j).p=r.step.pos[j].slice();
 r.humans.get(i).p=[0,0];
 r.advance(1);r.advance(1);
 assert.ok(r.active&&r.idx===idx+1);assert.equal(r.results[idx],'bad');
 assert.ok(r.misses.some(e=>e.failedRole===i&&/竜頭/.test(e.error)));
 jump();
 assert.ok(!r.marks.heads.size&&r.step.id===phase);
 const endpoint=at(s.sec);
 assert.equal(assess(s,offset(endpoint,sign*dragonReach,0),i,false),'');
 assert.match(assess(s,offset(endpoint,sign*(dragonReach+.01),0),i,false),/竜頭/);
}
console.log('Moving dragon noses, both assignments and sides, near misses, room views and retry reset passed.');

// The Ice runner may overshoot the guide and finish beside the fragment.
// Keep the actual Maelstrom hit and the other Ice player's stack requirement.
for(const mode of ['crystal','all'])for(const purple of ['-1','1']){
 const room=practice(mode,{purple});
 const idx=room.steps.findIndex(s=>s.id==='holy');
 for(const scenario of ['rim','beside','blast','stack']){
  cmd(room,0,'jump',{idx,repeat:true});cmd(room,0,'start');
  const {order,u}=room.data.c,runner=order[u===1?0:1],stackIce=order[u===1?1:0];
  for(const i of room.roster)room.humans.get(i).p=room.step.pos[i].slice();
  const at=room.step.catchPoint;
  assert.ok(room.marks.takeHead(room.step,room.step.earlyWind,at,at,1.5,1.5));
  room.humans.get(runner).p=scenario==='blast'?[0,-60]:scenario==='beside'?[13*u,-80]:[0,-98];
  if(scenario==='stack')room.humans.get(stackIce).p=[0,-80];
  room.elapsed=room.step.sec-.02;room.advance(.03);
  if(scenario==='stack'){
   assert.equal(room.step.id,'head');assert.equal(room.results[idx],'bad');assert.match(room.misses[0].error,/頭割り/);
  }else{
   assert.equal(room.step.id,'head');assert.equal(room.state,'run');
   assert.equal(room.results[idx],scenario==='blast'?'hurt':'good');
   if(scenario==='blast')assert.match(room.humans.get(runner).damage.source,/無色の砂時計/);
  }
 }
}
console.log('Red Ice runner, north rim, hourglass hit and Holy stack checks passed in both P4 modes.');

// Exercise the two Wind routes using normal movement and actual rider vectors.
for(const mode of ['crystal','all'])for(const purple of ['-1','1']){
 const r=practice(mode,{purple}),idx=r.steps.findIndex(s=>s.id==='aero');
 const begin=()=>{cmd(r,0,'jump',{idx,repeat:true});cmd(r,0,'start')};
 begin();
 const [aero,holy,head]=r.steps.slice(idx,idx+3);
 const early=aero.caster,late=holy.soloWind;
 assert.equal(early,holy.earlyWind);
 assert.deepEqual(holy.intercept,[early]);assert.deepEqual(head.intercept,[late]);
 const launch=aero.pos.map(p=>p.slice());
 launch[early][0]+=Number(purple);
 launch[aero.riders[0]][0]-=Number(purple)*.25;
 const miss=launch.map(p=>p.slice());
 miss[aero.riders[1]]=miss[early];
 assert.match(assess(aero,miss[early],early,false,1,[],miss),/青3人/);
 const seq=r.roster.map(()=>0);
 const move=(i,dest)=>cmd(r,i,'move',{dest,seq:++seq[i]});
 for(const i of r.roster)move(i,launch[i]);
 for(let j=0;j<80;j++)r.advance(.025);
 assert.equal(r.step.id,'holy',JSON.stringify(r.misses));
 for(const i of aero.riders){
  const expected=aeroLanding(aero,i,launch[i],launch);
  assert.ok(dist(expected,aero.land)>1);
  assert.ok(dist(r.poses()[i],expected)<1e-6);
 }
 for(const i of r.roster)move(i,i===early?holy.catchPoint:i===holy.rush?[0,-98]:holy.pos[i]);
 let first=false,second=false;
 for(let j=0;j<120;j++){
  r.advance(.025);
  assert.ok(!r.marks.heads.has(late));
  if(!first&&r.marks.heads.has(early)){
   assert.equal(r.step.id,'holy');
   first=true;move(early,holy.pos[early]);
  }
 }
 assert.ok(first);assert.equal(r.step.id,'head',JSON.stringify(r.misses));
 assert.ok(r.poses()[early][1]>60);
 for(const i of r.roster)move(i,head.pos[i]);
 for(let j=0;j<80;j++){
  r.advance(.025);
  if(!second&&r.marks.heads.has(late)){
   assert.equal(r.step.id,'head');
   second=true;move(late,holy.pos[late]);
  }
 }
 assert.ok(second);assert.equal(r.step.id,'wave1',JSON.stringify(r.misses));
 assert.deepEqual(r.results.slice(idx,idx+3),['good','good','good']);
 // Waiting south without taking the group-side head must not pass.
 cmd(r,0,'jump',{idx:idx+1,repeat:true});cmd(r,0,'start');
 for(const i of r.roster)r.humans.get(i).p=holy.pos[i].slice();
 for(let j=0;j<3;j++)r.advance(1);
 assert.equal(r.step.id,'head');assert.equal(r.results[idx+1],'bad');assert.match(r.misses[0].error,/竜頭/);
 cmd(r,0,'jump',{idx:idx+1,repeat:true});cmd(r,0,'start');assert.equal(r.marks.heads.size,0);assert.equal(r.misses.length,0);
 const bot=new Encounter({mode,opts:{purple,effect:'solo'}});
 assert.ok(bot.join(0,0));
 cmd(bot,0,'jump',{idx:idx+1,repeat:true});cmd(bot,0,'start');
 const st=bot.step;
 assert.equal(st.soloWind,0);
 bot.advance(1);bot.advance(.6);
 assert.ok(bot.marks.heads.has(st.earlyWind));
 assert.ok(!bot.marks.heads.has(st.soloWind));
}
console.log('Both Red Wind routes, three live landings, missing head, retry and NPC contact passed.');

// Do not move or use actions. Every missed assignment, fall and LB must be
// survivable, including simultaneous incidents and the final check.
for(const mode of ['song','crystal','all','p5']){
 const r=practice(mode);
 cmd(r,0,'start');
 for(let n=0;n<600&&r.active;n++)r.advance(.8);
 assert.equal(r.state,'done',mode);
 assert.equal(r.results.length,r.steps.length);
 assert.ok(r.results.includes('bad'));
 assert.ok(r.misses.length>1);
 for(const e of r.misses)assert.equal(r.results[e.index],'bad');
 if(mode==='p5'){
  assert.ok(r.misses.some(e=>e.error.includes('LB3')));
  assert.equal(r.results.at(-1),'bad');
 }
 if(mode==='all'||mode==='crystal'){
  const falls=r.misses.filter(e=>e.error.includes('場外へ'));
  assert.ok(falls.length>0);
  assert.equal(new Set(falls.map(e=>e.failedRole)).size,falls.length);
 }
 cmd(r,0,'start');assert.ok(r.active);assert.deepEqual(r.misses,[]);assert.deepEqual(r.results,[]);
}
console.log('All four tabs finish after repeated mistakes, falls, missed LB and final-step failures.');

// Countdown, skill preview and resolution must agree even on a frame
// infinitesimally before the integer boundary. Test real room commands.
for(const mode of ['crystal','all'])for(const rate of [.5,.75,1,1.25,1.5]){
 const r=practice(mode);
 const idx=r.steps.findIndex(s=>s.id==='return');
 cmd(r,0,'speed',{rate});
 cmd(r,0,'jump',{idx,repeat:true});cmd(r,0,'start');
 const s=r.step,at=r.stageBase+s.returnIn;
 const checks=[[3,false],[2.04,false],[2.0001,false],[2+1e-10,true],[2,true],[1.5,true],[1,true],[.05,true]];
 for(const [role,[left,expected]] of checks.entries()){
  r.elapsed=s.returnIn-left;
  assert.equal(canProtect(s,r.elapsed),expected);
  assert.equal(secondsLeft(s.returnIn,r.elapsed,10)<=2,expected);
  assert.equal(secondsLeft(s.returnIn,r.elapsed)<=2,expected);
  if(left===2.04)assert.equal(secondsLeft(s.returnIn,r.elapsed,10),2.1);
  cmd(r,role,'guard');
  const {casts}=r.humans.get(role);
  assert.equal(cooldown(casts,'guard',r.clock),120);
  assert.equal(guardCoversReturn(casts,r.stageBase,s),expected);
  assert.ok(Math.abs(remaining(casts,'guard',r.clock)-6)<1e-8);
 }
 r.advance(.15);
 assert.equal(r.step.id,'wings');
 assert.equal(r.stageBase,at);
 for(const [role,[,expected]] of checks.entries()){
  const {flight,casts}=r.humans.get(role);
  assert.equal(flight[0].blocked,expected);
  if(expected)assert.equal(flight[1].blocked,false);
  assert.equal(remaining(casts,'guard',at+wingTiming.hits[1]),0);
 }
 for(let n=0;n<24&&r.step.id==='wings';n++)r.advance(.85);
 assert.equal(r.step.id,'akh2');
 for(const [role,[,expected]] of checks.entries())if(expected){
  const [x,y]=r.humans.get(role).back;
  assert.deepEqual(r.poses()[role],[x,y-r.data.c.n*100]);
 }
}
console.log('Return countdown, guard expiry boundary, first block and forced second push passed at all room speeds.');
// Replay eight simultaneous clients. The probe uplink can differ from the
// action uplink. Record the first frame showing 2 and a later reaction.
const links=[[7,6,7],[75,75,75],[170,10,10],[18,18,18],[6,7,6],[10,14,10],[45,45,45],[110,10,10]];
for(const rate of [.5,.75,1,1.25,1.5])for(const delay of [0,200])for(let rotation=0;rotation<8;rotation++){
 const r=practice('crystal'),idx=r.steps.findIndex(s=>s.id==='return');
 cmd(r,0,'speed',{rate});cmd(r,0,'jump',{idx,repeat:true});cmd(r,0,'start');
 const events=links.flatMap(([up,down,send],i)=>{
   const clock=linkClock();clock.record(-3000,-3000+up,-3000+up+down);
   const press=1000/rate-(up-down)/2+delay;
   const packet={clock,role:(i+rotation)%8,press,arrival:press-8};
   return [{view:true,t:packet.arrival-down,packet},{t:press+send,packet}];
 });
 let last=0;
 for(const {view,t,packet:p} of events.sort((a,b)=>a.t-b.t)){
   while(t-last>500){r.advance(.5);last+=500}
   r.advance((t-last)/1000);last=t;
   assert.equal(r.step.id,'return');
   if(view){
     const v=r.view(p.role,t,r.poses(),[]);
     const d=displayTime({...v,anchor:p.arrival-p.clock.age(v.at,p.arrival)},r.steps,p.press);
     assert.equal(secondsLeft(r.step.returnIn,d.elapsed),2);
     p.action=roomAction('guard',r.step,d.idx,d.elapsed);
     assert.equal(p.action.returnCue,idx);
   }else{
     assert.ok(cmd(r,p.role,'guard',p.action));
     assert.ok(!cmd(r,p.role,'guard',p.action));
     const {casts}=r.humans.get(p.role);
     assert.equal(cooldown(casts,'guard',r.clock),120);
     if(r.clock<casts.guard)assert.equal(remaining(casts,'guard',r.clock),0);
   }
 }
 while(r.step.id==='return')r.advance(.1);
 for(const a of r.humans.values())assert.deepEqual(a.flight.map(h=>h.blocked),[true,false]);
}
console.log('All eight seats at the first 2s frame and 200ms later passed under asymmetric latency.');
// A full human party can still move the stack anywhere safe.
for(const mode of ['song','crystal','all']){
 const r=practice(mode);
 for(const [idx,s] of r.steps.entries()){
  if(!s.id.startsWith('afah')&&!s.soloMark)continue;
  for(const split of [false,true]){
   cmd(r,0,'jump',{idx,repeat:true});cmd(r,0,'start');
   for(const i of r.roster)r.humans.get(i).p=i===s.tank?[0,-22]:split&&i===6?[-55,20]:[55,20];
   r.elapsed=s.sec-.01;r.advance(.02);
   assert.equal(r.results[idx],split?'bad':'good');
   if(split)assert.ok(r.misses.some(x=>x.failedRole===6&&x.error.includes('頭割り')));
  }
 }
}
// Changing a carrier's direction must never redirect the NPCs. Compare the
// whole route, not just the last frame, including the forced flight into Holy.
for(const id of ['water','clocks','holy','akh1','afah1','akh2','afah2']){
 const r=new Encounter({mode:'all'});
 r.join('lead',0);
 const idx=r.steps.findIndex(s=>s.id===id);
 const step=r.steps[idx];
 for(const g of step.shares){
  const others=g.ids.filter(i=>i!==g.target);
  const paths=[];
  for(const sign of [-1,1]){
   cmd(r,'lead','jump',{idx,repeat:true});
   if(r.players.get('lead').role!==g.target)assert.ok(cmd(r,'lead','seat',{role:g.target}));
   cmd(r,'lead','start');r.lead=0;
   const path=[];
   let previous=r.poses();
   while(r.elapsed+.05<step.sec-1e-8){
    const t=r.elapsed,dir=t<step.sec*.6?sign:-sign;
    r.humans.get(g.target).p=[65*dir,10];
    r.advance(.05);
    const group=r.poses();
    assert.equal(r.step.id,id);
    for(const j of others){
     if(!step.knock?.includes(j)||t>=.42)assert.ok(dist(group[j],previous[j])<=2+1e-7);
    }
    path.push(others.map(j=>group[j].slice()));
    previous=group;
   }
   for(const j of others)assert.deepEqual(previous[j],step.pos[j]);
   paths.push(path);
  }
  assert.deepEqual(paths[0],paths[1]);
 }
}
{
 const r=new Encounter({mode:'song'});
 r.join('mt',0);
 const idx=r.steps.findIndex(s=>s.id==='afah1');
 for(const far of [true,false]){
  cmd(r,'mt','jump',{idx,repeat:true});assert.deepEqual(r.stackNpcs,[]);
  cmd(r,'mt','start');
  cmd(r,'mt','move',{seq:1,dest:far?[58,20]:[2,1]});
  r.advance(1);r.advance(1);
  const seat=4;
  assert.ok(r.join('guest',seat));
  const initial=r.poses()[seat];
  cmd(r,'guest','move',{seq:1,dest:[0,58]});r.advance(.3);
  const before=r.poses()[seat].slice();assert.ok(dist(before,initial)>5);
  r.leave('guest');
  assert.deepEqual(r.poses()[seat],before);
  r.advance(.1);assert.ok(dist(r.poses()[seat],before)<=4+1e-7);
  r.advance(1);r.advance(.2);
  assert.equal(r.results[idx],far?'bad':'good');
  assert.deepEqual(r.misses.map(m=>m.failedRole),far?[0]:[]);
 }
}
{
 const r=practice('all');
 cmd(r,0,'jump',{idx:0,repeat:true});cmd(r,0,'start');
 r.lead=0;
 const spots=r.roster.map((_,i)=>[-44+i,43]);
 for(const i of r.roster)r.humans.get(i).p=spots[i].slice();
 r.elapsed=r.step.sec-.01;r.advance(.02);
 assert.equal(r.step.id,'open');assert.deepEqual(r.step.drops,spots);
 r.humans.get(3).p[0]=0;assert.deepEqual(r.view(0,0,r.poses(),[]).drops,spots);
 const idx=r.steps.findIndex(s=>s.id==='return');
 cmd(r,0,'jump',{idx,repeat:true});cmd(r,0,'start');
 r.advance(.83);
 assert.ok(cmd(r,2,'guard',roomAction('guard',r.step,idx,1)));
 const round=r.round;
 cmd(r,0,'pause');r.advance(.7);
 assert.equal(remaining(r.humans.get(2).casts,'guard',r.clock),0);
 cmd(r,0,'jump',{idx,repeat:true});cmd(r,0,'start');
 assert.ok(!r.command(2,{type:'guard',round,returnCue:idx}));
 assert.equal(r.humans.get(2).casts.guard,null);
}
console.log('Off-center stacks, party separation, independent NPC routes and seat transfers, live bait snapshots and guard resets passed.');

// In-progress admission transfers the actual NPC position without jumping,
// rerolling, replaying a past incident or counting a partial clear as a full one.
for(const mode of ['song','crystal','all','p5']){
 const r=new Encounter({mode});
 assert.ok(r.join('first',4));
 cmd(r,'first','start');
 r.lead=0;r.advance(.65);
 r.miss(4,'previous');
 const stamp=r.clock,round=r.round,data=r.data,spots=r.poses();
 assert.ok(r.join('second',4));
 assert.equal(r.players.get('second').role,0);
 assert.ok(!r.join('second',3));
 assert.equal(r.clock,stamp);assert.equal(r.round,round);assert.equal(r.data,data);
 assert.deepEqual(r.poses(),spots);
 const view=id=>r.view(id,0,r.poses(),[]);
 assert.equal(view('second').misses,undefined);
 assert.equal(view('second').fullAttempt,false);assert.ok(view('second').midPull);
 assert.equal(view('first').fullAttempt,true);
 r.miss(0,'new');
 assert.deepEqual(view('second').misses.map(e=>e.error),['new']);
 assert.deepEqual(view('first').misses.map(e=>e.error),['previous','new']);
 cmd(r,'first','pause');
 assert.ok(r.join('third',1));assert.equal(r.state,'pause');
 assert.equal(view('third').misses,undefined);
 cmd(r,'first','countdown',{seconds:4});
 assert.ok(r.join('fourth',2));assert.equal(view('fourth').countdown,4);
 assert.ok(cmd(r,'fourth','cancelCount',{pullId:r.pullId}));
 cmd(r,'first','jump',{idx:0,repeat:true});
 assert.equal(view('second').midPull,false);assert.equal(view('second').misses,undefined);
 assert.ok(cmd(r,'first','start'));assert.equal(view('second').fullAttempt,true);
}
for(const [phase,time] of [['wave2',1.25],['return',.35],['return',1.5],['wings',2.5],['wings',8.25]]){
 const r=new Encounter({mode:'crystal'});
 r.join(0,0);
 const idx=r.steps.findIndex(s=>s.id===phase);
 cmd(r,0,'jump',{idx,repeat:true});cmd(r,0,'start');
 for(let t=0;t<time;t++)r.advance(Math.min(1,time-t));
 const slot=r.data.c.numbers.find(i=>i!==0),pos=r.poses()[slot].slice();
 if(phase==='wave2')r.marks.taken.add(slot);
 const picked=r.marks.taken.has(slot);
 if(phase!=='wings')assert.ok(picked);
 assert.ok(r.join('guest',slot));
 const a=r.humans.get(slot);
 assert.deepEqual(a.p,pos);assert.equal(r.marks.taken.has(slot),picked);
 if(phase==='return'){
   assert.equal(a.casts.guard,time<1?null:1);
   assert.deepEqual(a.back,r.steps.find(s=>s.id==='place').pos[slot]);
   if(time<1){
    r.advance(.7);
    assert.ok(cmd(r,'guest','guard',roomAction('guard',r.step,idx,r.elapsed)));
   }
   while(r.step.id==='return')r.advance(.2);
 }
 if(phase!=='wave2'){
  assert.deepEqual(a.flight.map(f=>f.blocked),[true,false]);
  const before=a.p.slice();
  r.advance(.001);
  assert.ok(dist(before,a.p)<.5);
 }else{
  cmd(r,'guest','keys',{dir:[1,0],seq:1});r.advance(.1);
  assert.ok(a.p[0]>pos[0]);
 }
}
{
 const r=practice('song');
 const idx=r.steps.findIndex(s=>s.id==='akh1');
 cmd(r,0,'jump',{idx,repeat:true});cmd(r,0,'start');
 for(const i of r.roster)r.humans.get(i).p=i===0?[57,0]:i===4?[-53,10]:[0,0];
 r.elapsed=r.step.sec-.001;r.advance(.03);
 assert.deepEqual(r.misses.map(e=>e.failedRole),[4]);
 for(const i of r.roster){
  assert.equal(personalMiss(r.misses[0],i),i===4);
  assert.equal(personalMiss({brokenChains:[[1,5]]},i),i===1||i===5);
 }
 const clock=r.clock;
 cmd(r,4,'stop',{seq:1});r.advance(.1);assert.ok(r.active&&r.clock>clock);
 // The five uninvolved players and an unrelated tank never inherit
 // another player's missed jump.
 const t=r.steps.find(s=>s.id==='take');
 const poses=t.pos.map(p=>p.slice());
 const clipped=t.taker^1;
 poses[clipped]=poses[t.taker].slice();
 for(const i of r.roster)if(i!==clipped&&i!==t.taker)assert.equal(assess(t,poses[i],i,false,1,[],poses),'');
 const w=r.steps.find(s=>s.id==='water');
 const under=w.shares[0],over=w.shares[1],lone=under.ids.find(i=>i!==under.target);
 const members=w.pos.map(p=>p.slice());
 members[lone]=members[over.target].slice();
 for(const i of r.roster)assert.equal(!!assess(w,members[i],i,true,1,[],members),i===lone);
}
console.log('Late join in all modes, reserved seats, role fallback, history cutoff, white circles, Return, mid-flight and local-only misses passed.');
