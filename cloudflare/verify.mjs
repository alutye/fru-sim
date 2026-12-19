// Node >=22, no Cloudflare credentials required.
import assert from 'node:assert/strict';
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
    const target=s.kind==='tower'?towerAim(s,r.steps[r.idx+1],r.beat,r.elapsed,i):s.pos[i];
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
 check('song',x=>x.id==='chain',x=>x.id==='dance',opts,method);
 check('crystal',x=>x.id==='take2',x=>x.id==='akh2',opts,method);
 check('p5',x=>x.tick===0,x=>x.kind==='tail',opts,method);
 check('p5',x=>x.kind==='tower'&&!x.n,x=>x.kind==='strike',opts,method);
 check('p5',x=>x.lb?.job==='タンク',x=>x.round===2&&x.tick===0,opts,method);
 check('p5',x=>x.lb?.job==='近接',()=>false,opts,method);
}
console.log('Headless P4/P5, all 8 roles, controls, host migration, route variants, wings and LB passed.');
