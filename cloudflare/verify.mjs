// Node >=22, no Cloudflare credentials required.
import assert from 'node:assert/strict';
import {chainPhase,dragonAt,dragonReach,assess} from '../drill.js?v=56';
import {Encounter} from './engine.mjs';
import {towerAim,towerCue} from '../p5.js?v=47';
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
 assert.ok(r.state==='done'||(r.active&&stop(r.step)),JSON.stringify([mode,method,r.idx,r.step.id,r.failure]));
 assert.ok(!r.results.includes('hurt'),JSON.stringify([mode,method,r.results]));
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
// A room must stop between snapshots and retry the same layout.
for(const shape of ['0','1','2']){
 const r=practice('song',{shape});
 cmd(r,0,'start');
 const edges=r.data.l.edges.slice(),[a,b,c,d]=edges;
 const place=(i,p)=>{r.humans.get(i).p=p};
 r.lead=0;r.elapsed=6.98;
 place(a,[-66,0]);place(b,[0,-30]);place(c,[0,30]);place(d,[66,0]);
 r.advance(.01);assert.equal(r.state,'run');
 r.advance(.05);assert.equal(r.state,'fail');
 assert.ok(Math.abs(r.elapsed-7)<1e-8);
 assert.deepEqual(r.failure.brokenChains,[[d,a]]);
 for(const id of r.players.keys())assert.deepEqual(r.view(id,0,r.poses(),[]).failure,r.failure);
 cmd(r,0,'start');
 assert.ok(r.active);assert.equal(r.failure,null);assert.deepEqual(r.data.l.edges,edges);
 r.elapsed=7.1;
 for(const i of r.roster)place(i,r.step.pos[i].slice());
 const moving=r.data.l.towers[2];
 cmd(r,moving,'move',{seq:1,dest:[-7,98]});
 r.advance(1);
 assert.equal(r.state,'fail');
 assert.ok(r.elapsed<r.deadline&&r.failure.brokenChains.some(pair=>pair.includes(moving)));
}
// The NPC end is evaluated at its current position. Practice jumps get the
// clock of the selected checkpoint, including the last part of Somber Dance.
const solo=new Encounter({mode:'song',opts:{line:'yes',shape:'0'}});
solo.join('lead',4);
cmd(solo,'lead','start');
solo.lead=0;solo.elapsed=7.5;
solo.humans.get(4).p=[0,98];
solo.advance(.02);assert.equal(solo.state,'fail');
assert.ok(solo.failure.brokenChains.every(pair=>pair.includes(4)));
const late=practice('all');
for(const [phase,time,expected] of [['take',.2,'fail'],['water',.2,'fail'],['water',4.48,'fail'],['dance',0,'run'],['dance',1.98,'run'],['dance',2,'run']])for(const spacing of [0,90]){
 cmd(late,0,'jump',{idx:late.steps.findIndex(s=>s.id===phase)});
 cmd(late,0,'start');late.elapsed=time;
 const [i,j]=late.data.l.edges;
 late.humans.get(i).p=[-spacing,0];late.humans.get(j).p=[spacing,0];
 late.advance(.01);assert.equal(late.state,expected);
 if(expected==='fail')assert.ok(late.failure.brokenChains.length);
 if(phase==='dance'&&time<2)assert.equal(chainPhase(late.step,late.elapsed),'released');
}
// Move all seven players to center immediately. While the lines are still
// visible, overlapping partners must neither snap nor delay NPC movement.
for(const shape of ['0','1','2']){
 const r=new Encounter({mode:'song',opts:{shape,line:'yes'}});
 r.join('lead',4);
 cmd(r,'lead','jump',{idx:r.steps.findIndex(s=>s.id==='water')});
 cmd(r,'lead','start');
 r.elapsed=r.step.sec-.02;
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
 assert.ok(r.active&&!r.failure);
 for(let n=0;n<4;n++)r.advance(1);
 assert.equal(r.step.id,'akh1');
 assert.ok(r.active&&!r.failure);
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
 r.advance(.03);assert.equal(r.state,'fail');
 assert.deepEqual(r.failure.brokenChains,[[d,a]]);
 assert.match(r.failure.error,/近すぎ/);
 cmd(r,0,'start');r.elapsed=7.12;
 set(a,-20,0);set(b,-30,60);set(c,30,60);set(d,20,0);
 r.advance(.07);assert.ok(r.active);
 cmd(r,d,'move',{dest:[0,0],seq:1});
 r.advance(.07);assert.deepEqual(r.failure.brokenChains,[[d,a]]);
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
 r.fail(0,'retry');const data=r.data;
 cmd(r,0,'countdown',{seconds:3});
 assert.ok(cmd(r,3,'cancelCount',{pullId:r.pullId}));
 assert.equal(r.state,'fail');assert.equal(r.failure.error,'MT　retry');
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
 const r=practice('crystal');
 const idx=r.steps.findIndex(s=>s.id===phase);
 const jump=()=>{cmd(r,0,'jump',{idx});cmd(r,0,'start')};
 jump();
 const s=r.step,i=s.intercept.find(j=>Math.sign(s.aim[j][0])===sign);
 const other=s.intercept.find(j=>j!==i);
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
 assert.equal(r.state,'fail');
 assert.match(r.failure.error,/竜頭/);
 cmd(r,0,'start');
 assert.ok(!r.marks.heads.size&&r.step.id===phase);
 const endpoint=at(s.sec);
 assert.equal(assess(s,offset(endpoint,sign*dragonReach,0),i,false),'');
 assert.match(assess(s,offset(endpoint,sign*(dragonReach+.01),0),i,false),/竜頭/);
}
console.log('Moving dragon noses, both assignments and sides, near misses, room views and retry reset passed.');
