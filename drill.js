import {buildFinal,rollFinal,finalHits,finalError} from './p5.js?v=60';
import {guardName,defaultJobs} from './jobs.js?v=35';
import {bindTimers,wingTiming} from './effects.js?v=58';
// Coordinates are arena-relative, east and south positive.
export const roles=['MT','ST','H1','H2','D1','D2','D3','D4'];
// FRU: arena radius 20m. All eight waymarks lie on a 10m circle.
// https://tuufless.github.io/xivjp/ultimates/fru/#markers
export const arenaRadius=100;
export {wingTiming};
export function wingTarget(p,axis,source){
 const to=[...p];
 to[axis]-=source*arenaRadius;
 return to;
}
export const waymarkOrder='A1B2C3D4';
const w=arenaRadius*10/20,diagonal=w*Math.SQRT1_2;
export const waymarks={
 A:[0,-w],1:[diagonal,-diagonal],B:[w,0],2:[diagonal,diagonal],
 C:[0,w],3:[-diagonal,diagonal],D:[-w,0],4:[-diagonal,-diagonal]
};
export const kinds=['赤ブリザガ','赤ブリザガ','赤エアロガ','赤エアロガ','青エラプション','青ウォタガ','青ホーリー','青ブリザガ'];
export const priorities=[2,0,1,4,5,6,7,3];
export const shapes=['リボン','四角','砂時計'];
export const defaults={cardinal:'any',source:'any',blade:'any',firstTower:'any',wing:'any',secondTower:'any',line:'any',shape:'any',adjust:'any',safe:'any',effect:'any',purple:'any',number:'any',waveX:'any',waveY:'any',spawn:'any',tank:'0'};
// Six etched circles on the supplied 1440px floor: centres 396px from the middle,
// radii 432px. Their positions rotate around the centre of the arena.
const metre=arenaRadius/20;
// Practice dimensions estimated from the XIVJP Darklit Dragonsong diagrams.
// The spread margin deliberately covers any of the eight possible jump targets.
export const coneHalfAngle=Math.PI/6;
export const takerRadius=6*metre;
export const fragment=[0,-16*metre],fragmentRadius=3.5*metre;
export const spreadTolerance=1.5*metre;
// Refulgent Chain lasts 7s, followed by 14s of Refulgent Fate.
// https://ffxiv.consolegameswiki.com/wiki/Futures_Rewritten_(Ultimate)
// Approximate distance limits from https://ffxiv.tuufless.com/static/fru/04_gaia_and_shiva/
export const chainMin=8,chainLimit=26;
const chainGrace=7,chainDuration=14;
// Towers resolve ~4s after activation. Dark Water hits at 19s, 2s before Fate expires.
// https://naurffxiv.com/ultimate/fru/guide/p4
const towerAt=chainGrace+4;
// Preserve the original NPC movement in seconds so everyone is in position at activation.
export function chainPose(start,end,elapsed){
 const f=Math.min(1,Math.max(0,(elapsed-2.07)/4.41));
 return mix(start,end,f*f*(3-2*f));
}
// Split a slow frame at activation so moving back inside after 7s cannot
// erase an invalid distance that was already present as the chains armed.
export function untilChain(s,elapsed){
 if(s.chainAt==null)return Infinity;
 const wait=chainGrace-s.chainAt-elapsed;
 return wait>1e-9?wait:Infinity;
}
export function chainPhase(s,elapsed){
 if(s.chainAt==null)return null;
 const age=s.chainAt+elapsed;
 if(age<chainGrace-1e-9)return 'pending';
 if(age>=chainGrace+chainDuration-1e-9)return null;
 // Dark Water ends distance checks at impact. Only the visual persists
 // into Somber Dance, including on direct jumps and manual resolution.
 if(s.id==='dance'||(s.id==='water'&&elapsed>=s.sec-1e-9))return 'released';
 return 'active';
}
// Only the four visible edges count. The last player connects back to the first.
export function chainLinks(l,poses){
 return l.edges.map((a,i)=>{
  const b=l.edges[(i+1)%l.edges.length];
  const length=dist(poses[a],poses[b])/metre;
  const short=length<chainMin-1e-9,long=length>chainLimit+1e-9;
  return {a,b,length,short,long,warn:length<=chainMin+2||length>=chainLimit-2};
 });
}
export function chainFailure(l,poses){
 const broken=chainLinks(l,poses).filter(edge=>edge.short||edge.long);
 if(!broken.length)return null;
 const short=broken.some(edge=>edge.short),long=broken.some(edge=>edge.long);
 const error=short?(long?'鎖切れ（近・遠）':'鎖切れ（近すぎ）'):'鎖切れ（遠すぎ）';
 const detail=broken.map(({a,b,length,short})=>{
  const measured=length.toFixed(1);
  // Do not display a rounded 7.99m or 26.01m as an allowed distance.
  const distance=short&&Number(measured)>=chainMin?'<'+chainMin+'m':
    !short&&Number(measured)<=chainLimit?'>'+chainLimit+'m':measured+'m';
  return roles[a]+' ↔ '+roles[b]+' ('+distance+')';
 }).join(' / ');
 return {brokenChains:broken.map(({a,b})=>[a,b]),error,
  cause:detail+'。鎖の相手とはそれぞれ'+chainMin+'〜'+chainLimit+'mを保ってください。'};
}
export function fanTargets(positions){
 return positions.map(([x,y],i)=>({i,r:x*x+y*y,angle:Math.atan2(y,x)}))
   .sort((a,b)=>a.r-b.r||a.i-b.i).slice(0,4);
}
function angleGap(a,b){
 return Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
}
// Individual checks must not report another pair's cone to all eight seats.
function fanError(s,positions,seat){
 const targets=fanTargets(positions);
 for(const {i,r,angle} of targets){
   const mine=seat==null||seat===i;
   if(!s.fans.includes(i)){
     if(mine)return roles[i]+' が塔と扇の両方の対象です';
     continue;
   }
   if(mine&&r<1)return '中央から離れて扇を誘導';
   if(mine&&angleGap(angle,-Math.PI/2)<=coneHalfAngle+Math.asin(fragmentRadius/Math.abs(fragment[1])))return '扇が北の欠片に当たります';
   for(const [j,[x,y]] of positions.entries()){
     if((mine||seat===j)&&i!==j&&angleGap(Math.atan2(y,x),angle)<=coneHalfAngle+1e-8)
       return roles[i]+' の扇が '+roles[j]+' に重なります';
   }
 }
 return '';
}
export function takerError(positions,target){
 const p=positions[target];
 if(dist(p,fragment)<=takerRadius+fragmentRadius)return 'テイカーが北の欠片に当たります';
 const j=positions.findIndex((other,i)=>i!==target&&dist(p,other)<=takerRadius+1e-6);
 return j<0?'':roles[target]+' のテイカーに '+roles[j]+' が巻き込まれます';
}
export const maelstromRadius=12*metre;
export const towerRadius=15,shareRadius=21,waterRadius=18,holyRadius=20,aeroRadius=23;
// Each wait/cross step contains two hits of the same travelling wave.
// The renderer and the judge must use the same band, including on pause.
function wavePair(axis,source,first){
 return {axis,source,first,split:first===1?1/3:1/2};
}
export function waveBand(wave,beat){
 const {axis,source,first}=wave;
 const width=arenaRadius/2;
 const centre=source*(arenaRadius-(first+beat-.5)*width);
 return {axis,source,width,centre};
}
function glassPairs(u){
 const r=11*metre,dx=u*r*Math.sqrt(3)/2,dy=r/2;
 return {
   yellow:{label:'黄線',points:[[0,-r],[0,r]]},
   plain:{label:'無色',points:[[-dx,-dy],[dx,dy]]},
   purple:{label:'紫線',points:[[dx,-dy],[-dx,dy]]}
 };
}
// One continuous practice orbit. The point being followed is the nose.
// Clockwise is east from north. White circles stay at the contact points.
export const dragonRadius=12*metre;
// Practice allowance around the moving nose, independent of the orbit radius.
export const dragonReach=2.5*metre;
const iceAngle=Math.PI/2,windAngle=3*Math.PI/4;
const atAngle=(side,angle,radius=dragonRadius)=>[side*radius*Math.sin(angle),-radius*Math.cos(angle)];
export const orbs=[atAngle(1,iceAngle),atAngle(1,windAngle),atAngle(-1,windAngle),atAngle(-1,iceAngle)];
export const orbRadius=6;
export const orbLabels=['B（東）','2（南東）','3（南西）','D（西）'];
function bindCrystalSteps(list,u){
 const {yellow,plain,purple}=glassPairs(u);
 const byId=id=>list.find(s=>s.id===id);
 const clocks=byId('clocks'),aero=byId('aero'),holy=byId('holy'),head=byId('head'),wave=byId('wave1');
 clocks.blast=yellow;holy.blast=plain;wave.blast=purple;
 // Six physical clocks stay on the field through the final Maelstrom.
 // Derive state from the step, so a timeline jump or retry needs no history.
 const resolved=new Set();
 for(const s of [clocks,aero,holy,head,wave]){
   s.glasses=Object.entries({yellow,plain,purple}).flatMap(([kind,pair])=>
     pair.points.map(point=>({point,kind,spent:resolved.has(pair),firing:s.blast===pair})));
   if(s.blast)resolved.add(s.blast);
 }
 const spawn=3;
 const ice=clocks.sec+aero.sec,wind=ice+holy.sec+head.sec;
 let start=0;
 for(const s of [clocks,aero,holy,head]){
   s.orbit={start,spawn,ice,wind};
   start+=s.sec;
 }
 // The group-side Wind takes the shrinking head between Aero and the
 // unlinked blasts. The solo Wind stays south until those blasts finish.
 const side=Math.sign(holy.pos[holy.earlyWind][0]);
 holy.catchPoint=dragonAt(holy,.5,side).point;
}
// The NPC and demonstration turn at the nose, without waiting there.
export function windRunPose(s,from,elapsed){
 const turn=along(s.catchPoint,from,10),q=Math.min(1,elapsed/s.sec);
 return q<.5?mix(from,turn,2*q):mix(turn,s.pos[s.earlyWind],2*q-1);
}
export function dragonAt(s,q,side){
 if(!s.orbit)return null;
 const {start,spawn,ice,wind}=s.orbit;
 const t=start+s.sec*Math.max(0,Math.min(1,q));
 if(t<spawn)return null;
 const small=start>=ice;
 const angle=small?iceAngle+(windAngle-iceAngle)*(t-ice)/(wind-ice):iceAngle*(t-spawn)/(ice-spawn);
 return {point:atAngle(side,angle),angle,small,heading:side===1?angle:Math.PI-angle};
}
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
// The south and adjacent hourglass arcs meet on the 5/7 o'clock rays
// just beyond the arena. Aim just inside the rim (XIVJP, steps 14–15).
const petalTip=side=>atAngle(side,5*Math.PI/6,arenaRadius-3);
const along=(from,to,length)=>mix(from,to,length/Math.max(dist(from,to),1e-6));
// Practice distance chosen to reach the opposite Holy group from the petal.
const push=(red,blue)=>along(blue,red,-158);
export function aeroLanding(s,i,p,group){
 const red=i===s.caster?p:group?.[s.caster]??s.aim[s.caster];
 const blue=s.riders.includes(i)?p:s.launch;
 return push(red,blue);
}
// The check still uses the full vector. Recover an invalid landing inside
// the rim so the next mechanic remains playable and poses stay on the board.
export function resumeLanding(s,i,p,group){
 const point=aeroLanding(s,i,p,group);
 return Math.hypot(...point)>arenaRadius?along([0,0],point,arenaRadius-2):point;
}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const sign=v=>v==='any'?pick([-1,1]):Number(v);
const all=f=>roles.map((r,i)=>f(i));
export const ew=x=>x<0?'西':'東',ns=y=>y<0?'北':'南';
// H1 H2 MT ST above D1 D2 D3 D4. The middle pair bows outward so
// horizontal tethers clear the two inner players instead of running through them.
const lineStart=[[12,-30],[36,-19],[-36,-19],[-12,-30],[-36,19],[-12,30],[12,30],[36,19]];

const pairs=(indices)=>indices.flatMap((a,i)=>indices.slice(i+1).map(b=>[a,b]));
const possibleLines=[2,3].flatMap(h=>[0,1].flatMap(t=>pairs([4,5,6,7]).map(ds=>[h,t,...ds])));
function drawLines(opts,me){
 const lines=pick(possibleLines.filter(group=>opts.line==='any'||group.includes(me)===(opts.line==='yes')));
 const fans=[2,3,0,1,4,5,6,7].filter(i=>!lines.includes(i));
 const shape=opts.shape==='any'?pick([0,1,2]):Number(opts.shape);
 const towers=lines.slice();
 if(shape){const j=shape===1?3:2;[towers[1],towers[j]]=[towers[j],towers[1]]}
 const adjust=opts.adjust==='any'?pick([false,true]):opts.adjust==='yes';
 const ta=pick([0,1,2,3]);
 const fa=pick([0,1])+((ta<2)===adjust?0:2);
 const water=[towers[ta],fans[fa]], before=fans.slice();
 if(adjust)[fans[fa],fans[fa^2]]=[fans[fa^2],fans[fa]];
 const edges=[[0,2,1,3],[0,1,3,2],[0,1,2,3]][shape].map(j=>lines[j]);
 return {lines,shape,towers,fans,before,water,edges,adjust,safe:sign(opts.safe),taker:pick([0,1,2,3,4,5,6,7]),tank:Number(opts.tank),spawn:sign(opts.spawn)};
}
function drawEffects(opts,me){
 let u=sign(opts.purple);
 const n=sign(opts.waveY),x=sign(opts.waveX);
 const fixedRoutes={rush:0,hold:0,solo:2,group:2};
 const set=fixedRoutes[opts.effect]??(opts.effect==='any'&&opts.number!=='any'?pick([4,5,6,7]):opts.effect);
 const available=shuffle([0,1,2,3,4,5,6,7].filter(i=>i!==me));
 const order=shuffle([...available,me]);
 if(set!=='any'){
   const fixed=Number(set),prior=order.indexOf(me);
   [order[fixed],order[prior]]=[me,order[fixed]];
 }
 for(const a of [0,2]){
   if(priorities.indexOf(order[a])>priorities.indexOf(order[a+1]))[order[a],order[a+1]]=[order[a+1],order[a]];
 }
 if(opts.effect in fixedRoutes){
   const side=order.indexOf(me)%2?1:-1;
   u=(opts.effect==='rush'||opts.effect==='group')?-side:side;
 }
 let numbers=shuffle(order.slice(4));
 if(opts.number!=='any'&&numbers.includes(me)){
   const idx=Number(opts.number)-1,prior=numbers.indexOf(me);
   [numbers[idx],numbers[prior]]=[me,numbers[idx]];
 }
 const quietus=shuffle(order).slice(0,3);
 return {u,n,x,order,numbers,quietus,taker:pick([0,1,2,3,4,5,6,7])};
}
export function generate(opts,me){
 return {l:drawLines(opts,me),c:drawEffects(opts,me),p5:rollFinal(opts)};
}
const compass=([x,y])=>(Math.abs(y)>5?ns(y):'')+(Math.abs(x)>5?ew(x):'')||'中央';
function stack(ids,[cx,cy],spacing=7){
 // Separate labels in a shared stack while keeping all members near its center.
 const radius=ids.length<=2?spacing:ids.length===4?10:ids.length===5?11:ids.length===6?12:ids.length===7?13.6:14.9;
 return i=>{
   const j=ids.indexOf(i);
   if(j<0)return [cx,cy];
   const a=(j+.5)*Math.PI*2/ids.length-Math.PI/2;
   return [cx+radius*Math.cos(a),cy+radius*Math.sin(a)]
 };
}
const spread=(ids,points)=>i=>points[ids.indexOf(i)];
const center=all(stack([0,1,2,3,4,5,6,7],[0,0]));
function makeStep(id,label,sec,pos,guide,radius=11,more={}){
 return {id,label,sec,pos,guide,radius,aim:pos,...more};
}
// NPC waypoints are examples. Stack checks and rings follow the carrier,
// including when a human brings the whole group to a different safe spot.
function share(s,target,ids,radius,error){
 s.pos=s.pos.slice();
 s.pos[target]=s.aim[target];
 (s.shares??=[]).push({target,ids,radius,error});
 return s;
}
export const shareFor=(s,i)=>s.shares?.find(g=>g.ids.includes(i));
function shareError(s,p,i,positions){
 const mine=shareFor(s,i);
 const at=j=>j===i?p:positions[j];
 // Either group can move. Count actual occupants, allowing players to
 // trade positions if both stacks still have four and nobody is double-hit.
 if(s.id==='water'){
   const groups=s.shares.filter(g=>dist(p,at(g.target))<=g.radius+1e-6);
   if(groups.length>1)return '別の頭割りに重なっています';
   if(!groups.length)return mine.error;
   const g=groups[0];
   const count=positions.filter((_,j)=>dist(at(j),at(g.target))<=g.radius+1e-6).length;
   // Assign a 3/5 split to the player who joined the overloaded stack.
   // A player outside both circles already receives their own miss above.
   if(count===1||count>4&&!g.ids.includes(i))return 'ウォタガを4人ずつで受けてください';
   return '';
 }
 if(!mine)return '';
 const inRange=j=>dist(at(j),at(mine.target))<=mine.radius+1e-6;
 // If one person leaves an otherwise intact stack, flag the straggler,
 // not the carrier as well. A carrier isolated from the majority still fails.
 if(!inRange(i)||i===mine.target&&mine.ids.filter(inRange).length*2<=mine.ids.length)return mine.error;
 return '';
}
// Preserve real bait positions across a transition. A direct jump uses the
// NPC layout, without reusing a previous pull's snapshot.
export function afterBait(next,group){
 return {...next,drops:group.map(p=>p.slice())};
}
const akhSpot=mark=>mark+'と中央の中間';
const nearMark=p=>p[0]>0?'B':'D';
const baitPoint=side=>[side*87,0];
const onBaitEdge=([x,y])=>Math.abs(x)>64&&Math.hypot(x,y)>75;
// The tank can bait either side. Keep the suggested side until the tank
// reaches the edge, then follow the actual bait for the next stack.
export function danceTarget(s,p){
 return onBaitEdge(p)?baitPoint(Math.sign(p[0])):s.aim[s.baitTank];
}
// The anchor is a world-space snapshot, independent of camera rotation.
// A timeline jump uses the planned bait/landing. A live run uses the actual one.
export function akhMorn(num,anchor){
 const first=num===1,tank=first?0:1,soloMark=nearMark(anchor);
 const groupMark=first?null:soloMark==='B'?'D':'B';
 // I: MT moves inward from the edge to the marker, the party stays put.
 // II: split halfway out from center, based on ST's actual landing.
 const solo=first?[...waymarks[soloMark]]:mix([0,0],waymarks[soloMark],.5);
 const party=first?[0,0]:mix([0,0],waymarks[groupMark],.5);
 const gather=stack(all(i=>i).filter(i=>i!==tank),party);
 const pos=all(i=>i===tank?[...solo]:gather(i));
 const aim=all(i=>[...(i===tank?solo:party)]);
 const soloSpot=first?soloMark+'マーカー上':akhSpot(soloMark);
 const groupSpot=first?'中央':akhSpot(groupMark);
 const guide=i=>i===tank?'味方から離れて4連撃を単独受け。':
   roles[1-tank]+'を中心に7人で頭割り。単独受けの円を避ける。';
 return share(makeStep('akh'+num,'アク・モーン '+(first?'Ⅰ':'Ⅱ'),4.5,pos,guide,15,
   {aim,tank,soloMark,groupMark,soloSpot,groupSpot,stackCenters:[solo,party]}),
   1-tank,all(i=>i).filter(i=>i!==tank),shareRadius,'7人で頭割りしてください');
}
export function build(mode,caseData,method){
 if(mode==='p5')return buildFinal(caseData.p5,method);
 const list=[],{l,c}=caseData;
 const add=(...a)=>list.push(makeStep(...a));
 const slot=i=>l.towers.includes(i)?l.towers.indexOf(i):l.fans.indexOf(i);
 const tier=i=>slot(i)<2?-1:1;
 const flank=i=>slot(i)%2===0?-1:1;
 const line=i=>l.lines.includes(i);
 const group=y=>all(i=>i).filter(i=>tier(i)===y);
 const unity=(num,anchor)=>{
   const akh=akhMorn(num,anchor);
   const afah=share(makeStep('afah'+num,'モーン・アファー '+(num===1?'Ⅰ':'Ⅱ'),3.5,center,()=> 'MTを中心に8人頭割り。実戦では2体のHP差にも注意。',15,{aim:all(()=>[0,0])}),0,all(i=>i),shareRadius,'MTと8人で頭割りしてください');
   return [akh,afah];
 };
 if(mode==='all'){
   const y=l.spawn;
   const marks=y<0?['4','1']:['3','2'];
   const mark=i=>marks[i%2];
   const bait=i=>{
     const [x,z]=waymarks[mark(i)];
     return [x,z+(y<0?3.5:0)];
   };
   add('bait','アク・ラーイ誘導',5,all(i=>stack([0,2,4,6].includes(i)?[0,2,4,6]:[1,3,5,7],bait(i))(i)),
    ()=>'北の欠片を避けて足元に円を捨てる。',13,{aim:all(bait),marks:all(mark)});
   add('open','南北整列',4.5,lineStart,i=>'設置した円を離れる。'+(i<4?'北で左から H1・H2・MT・ST':'南で左から D1・D2・D3・D4')+' の順に整列。',9,{drops:list.at(-1).pos});
 }
 if(mode!=='crystal'){
  const tower=i=>[flank(i)*7,tier(i)*53];
  const fan=i=>[flank(i)*17,tier(i)*12];
  const sameSide=l.lines[2]>=6||l.lines[3]<=5;
  const lead=i=>{
   const sides=sameSide&&(i===5||i===6)?(l.lines[2]===4?'D1・D2に線。':'D3・D4に線。'):'';
   const prefix=sides+shapes[l.shape]+'型。';
   if(line(i)){
     const swapped=l.lines.indexOf(i)!==slot(i);
     const partner=l.towers[l.lines.indexOf(i)];
     return prefix+(swapped?roles[partner]+' と入れ替わり、':'タンクとDPSの交代なし。')+ns(tier(i))+'の塔の'+(flank(i)<0?'左':'右')+'に入る。';
   }
   const other=l.fans[l.before.indexOf(i)];
   return sides+(other===i?'頭割りの調整なし。':'水が偏るので '+roles[other]+' と交代。')+'中央の'+compass(fan(i))+'側で扇を誘導。';
  };
  const chainStart=list.length;
  add('chain','塔踏み・扇誘導',towerAt,all(i=>line(i)?tower(i):fan(i)),lead,9.5,{initial:lineStart,fans:l.fans});
  // Stagger the four rows to the south and widen the flanks. All placements
  // clear the fragment and the other seven centres, including player tolerance.
  const take=all(i=>[flank(i)*(line(i)?22:56),12+tier(i)*(line(i)?40:20)]);
  add('take','スピリットテイカー',3.5,take,()=> '味方と北の欠片を巻き込まないように散開。鎖の距離にも注意。',spreadTolerance,{taker:l.taker});
  const water=i=>[l.safe*19,tier(i)*36];
  const together=all(i=>stack(group(tier(i)),water(i),9)(i));
  add('water','ウィング＋ウォタガ',4.5,together,i=>ew(-l.safe)+'半面を避ける。'+'ウォタガ対象者を中心に4人ずつ頭割り。',14,{aim:all(water)});
  for(const target of l.water)share(list.at(-1),target,group(tier(target)),waterRadius,'担当するウォタガの頭割りへ');
  const far=take[l.taker][0]*l.safe>30?-l.safe:l.safe;
  const baitTank=l.tank,edge=baitPoint(far);
  const gather=stack(all(i=>i).filter(i=>i!==baitTank),[0,0]);
  const wait=all(i=>i===baitTank?edge:gather(i));
  const aim=all(i=>i===baitTank?edge:[0,0]);
  add('dance','宵闇の舞踏技',4.5,wait,i=>i===baitTank?
    '味方より遠くで無敵を使い、2回受ける。':
    roles[baitTank]+'の誘導を邪魔せず、円範囲を避ける。',
    i=>i===baitTank?14:15,{aim,baitTank,far});
  // Keep the tether clock aligned even on retries or a direct checkpoint jump.
  let age=0;
  for(const step of list.slice(chainStart)){
    step.chainAt=age;
    age+=step.sec;
  }
  list.push(...unity(1,edge));
 }
 if(mode!=='song'){
   const {u,n,x,order,numbers}=c;
   const k=i=>order.indexOf(i), blue=i=>k(i)>=4, ice=i=>k(i)<2, wind=i=>k(i)===2||k(i)===3;
   const side=i=>k(i)%2===0?-1:1, waiting=i=>ice(i)&&side(i)===u;
   const eruption=[65*u,-65],waterStack=[-66*u,61];
   const pos0=[orbs[3],orbs[0],[-68,66],[68,66],eruption,[-63*u,69],[-63*u,57],[-74*u,56]];
   const west=petalTip(-1),east=petalTip(1);
   const caster=order[u===1?2:3],soloWind=order[u===1?3:2],riders=order.slice(5);
   const origin=u===1?west:east;
   const launch=along(origin,eruption,16),land=push(origin,launch),holy=[62*u,-51];
   const pos1=[orbs[3],orbs[0],west,east,eruption,launch,launch,launch];
   const set0=all(spread(order,pos0)),set1=all(spread(order,pos1));
   const rush=order.find(i=>ice(i)&&!waiting(i));
   const hgroup=[order[6],order[4],order[5],order[7],order[u===1?1:0]];
   const ht=stack(hgroup,holy,7);
   const firstHint=i=>ice(i)?'黄線の砂時計を避けて竜頭に備える。':
     i===caster||riders.includes(i)?'ウォタガ対象者を中心に4人で頭割り。黄線の砂時計を避ける。':
     '黄線の砂時計を避ける。次のデバフ処理に備える。';
   // Seconds since the status effects appear, excluding the two-second prep.
   // https://naurffxiv.com/ultimate/fru/guide/p4 (Crystallize Time Timeline)
   // Water 12, Aero 14, Holy 17. The dragons finish before the first stripe.
   add('clocks','時間結晶・初期配置',12,set0,firstHint,i=>ice(i)?8:12,{aim:all(i=>k(i)>4?waterStack:set0[i])});
   share(list.at(-1),order[5],[caster,...riders],waterRadius,'担当するウォタガの頭割りへ');
   add('aero','エアロガ・ブリザガ',2,set1,i=>ice(i)?(waiting(i)?'竜頭に当たったらホーリーへ。':'竜頭に当たったら無色の砂時計を避ける。'):
    wind(i)?(i===caster?'黄線の範囲が消えたら'+(side(i)<0?'7':'5')+'時の外周へ。ラグビーボール模様の先端で青3人が飛ぶまで止まる。飛ばしたらすぐ竜頭へ。':'味方を巻き込まずに一人で受ける。'):
    k(i)===4?'味方と北の欠片を避けてエラプを捨てる。':'黄線の範囲が消えたら'+(u===1?'7':'5')+'時の赤風の少し内側へ。赤風と北'+ew(u)+'のエラプを結ぶ直線上に重なる。',
    i=>wind(i)||riders.includes(i)?5:ice(i)?dragonReach:10,
    {caster,riders,winds:order.slice(2,4),land,launch,intercept:order.slice(0,2),eruption,eruptionRole:order[4]});
   const pre=all(i=>wind(i)?[12*side(i),86]:i===rush?[0,-86]:ht(i));
   add('holy','ホーリー・砂時計',3,pre,i=>i===caster?'青3人を飛ばしたらすぐに自分側の竜頭を取る。無色の砂時計を避ける。':
     i===soloWind?'無色の砂時計を避けてから竜頭を取る。':
     i===rush?'無色の砂時計を避ける。':'ホーリー対象者と頭割り。無色の砂時計を避ける。',14,
    {aim:all(i=>hgroup.includes(i)?holy:pre[i]),knock:riders,land,holy,rush,earlyWind:caster,soloWind,intercept:[caster]});
   share(list.at(-1),order[6],hgroup,holyRadius,'ホーリーの頭割りへ');
   const north=stack(hgroup,[u*4,-80],7);
   const avoid=all(i=>i===caster?pre[i]:i===soloWind?orbs[side(i)>0?1:2]:hgroup.includes(i)?north(i):[-u*9,-80]);
   add('head','竜頭処理',2,avoid,i=>i===soloWind?'無色の着弾後、南'+ew(side(i))+'の'+(side(i)>0?'2':'3')+'の外側で小さい竜頭の鼻先に当たる。':'竜頭を避けて次の大波の向きを確認。',i=>i===soloWind?dragonReach:16,
    {aim:all(i=>wind(i)?avoid[i]:[0,-80]),returnedWind:caster,intercept:[soloWind]});
   const safeSide=(i,lead)=>[lead,wind(i)?84:-86];
   const lane=(i,v)=>{
     const group=wind(i)?order.slice(2,4):[...order.slice(0,2),...order.slice(4)];
     const target=safeSide(i,v);
     // Keep bot labels on the safe side of the purple detonation in the narrow lane.
     const point=stack(group,target,7)(i);
     return wind(i)?point:mix(target,point,.7);
   };
   // E/W hits at 20, 22, 24, 26. Only NPCs and the demo follow the waypoints.
   add('wave1','東西の大波・待機',3,all(i=>lane(i,-10*x)),()=>ew(x)+'から大波。オレンジの帯を避ける。2列目は紫の砂時計にも注意。',null,
    {wave:wavePair(0,x,1),aim:all(i=>safeSide(i,-10*x))});
   // After purple, use the cleared half to start walking toward the four
   // puddles. Approaches stay on the source side until the last E/W stripe.
   const number=i=>numbers.indexOf(i);
   // Approach the orbs after purple,
   // staying on the cleared half until the last east/west hit.
   const approach=i=>{
     if(!blue(i))return [x*(ice(i)?18:9),wind(i)?55:-55];
     const j=number(i),eastWest=j===0||j===3;
     const near=Math.sign(orbs[j][0])===x;
     return [x*(near?(eastWest?43:24):6),eastWest?-25:12];
   };
   add('cross1','東西の大波・回避',4,all(approach),i=>blue(i)?
     '通過した帯に入り、攻撃'+(number(i)+1)+'の白円に近づく。次の波の向きも確認。':
     '通過した帯に入り、南北の波に備えて中央寄りへ。',null,
    {wave:wavePair(0,x,3)});
   // N/S hits at 27, 29, 31, 33. White-circle pickup and the Y formation
   // happen during these waves, with no additional time after the fourth hit.
   const column=i=>blue(i)?[46,32,-32,-46][number(i)]:[-19,19,-7,7][k(i)];
   const second=i=>[column(i),-n*(wind(i)?12:13)];
   add('wave2','南北の大波・白円回収',3,all(second),i=>ns(n)+'から大波。'+
     (blue(i)?'帯を避けながら攻撃'+(number(i)+1)+'の白円（'+orbLabels[number(i)]+'）を踏む。':'白円と帯を避け、2列目が通過したらY字へ。'),null,
     {wave:wavePair(1,n,1),pickup:all(i=>blue(i)?orbs[number(i)]:null)});
   const tank=i=>i<2;
   const ysite=i=>tank(i)?[(i===0?1:-1)*n*53,n*51]:[0,n*17];
   const yform=all(i=>tank(i)?ysite(i):stack([2,3,4,5,6,7],ysite(i),6)(i));
   add('place','Y字リターン設置',4,yform,i=>ns(n)+'を正面に'+
     (tank(i)?(i===0?'左':'右')+'前方の数字マーカーを越えて外周側へ。':'中央から少し前へ。')+
     '南北の大波4列目と同時に位置を記録。',13,{aim:all(ysite),wave:wavePair(1,n,3)});
   const spread2=all(i=>tank(i)?ysite(i):[[0,0],[0,0],[-61,3],[61,3],[-38,38],[38,38],[-25,-22],[25,-22]][i].map(v=>v*(-n)));
   add('take2','テイカー散開',4,spread2,()=> '味方と北の欠片を巻き込まないように散開。',spreadTolerance,{taker:c.taker});
   add('return','リターン・ノックバック',3,spread2,(i,key='F',guard=guardName(defaultJobs[i]))=>'残り2秒から「'+guard+'」を使う。操作は '+key+'。',16,
    {yform,skill:true});
   const landings=yform.map(p=>wingTarget(p,1,n));
   add('wings','ホーリーウィング',wingTiming.end,landings,()=>ew(x)+'からの1発目だけを無効化。2発目は'+ns(n)+'から'+ns(-n)+'へ吹き飛ぶ。',18,{back:yform});
   list.push(...unity(2,landings[1]));
   bindCrystalSteps(list,u);
 }
 bindTimers(list);
 return list;
}
// Count each resolving shape exactly once, even when a wave overlaps a clock.
export function areaHits(s,p,i,beat=1,group){
 if(s.p5)return finalHits(s,p,i,group||s.pos.map((v,j)=>j===i?p:v));
 const hits=[];
 if(s.blast&&(!s.wave||beat===1)){
   for(const center of s.blast.points){
     if(dist(p,center)<=maelstromRadius+1e-6)hits.push(s.blast.label+'の砂時計');
   }
 }
 if(s.wave){
   const {axis,centre,width}=waveBand(s.wave,beat);
   if(Math.abs(p[axis]-centre)<=width/2)hits.push((axis?'南北':'東西')+'の大波 '+(s.wave.first+beat)+'列目');
 }
 if(s.id==='water'&&p[0]*s.aim[i][0]<0)hits.push('ウィング');
 if(s.taker!==undefined&&i!==s.taker&&dist(p,(group||s.pos)[s.taker])<=takerRadius+1e-6)hits.push(roles[s.taker]+'のテイカー');
 return hits;
}
// The guide is one example. Judge the assigned tower, the actual cleaves,
// the real jump target and the projected launch without a waypoint fallback.
function formationError(s,p,i,group,headTaken){
 const aim=s.aim[i];
 const sameSide=p[0]*aim[0]>0,sameRow=p[1]*aim[1]>0;
 if(s.fans){
   const positions=(group||s.pos).slice();positions[i]=p;
   const error=fanError(s,positions,group?i:null);
   if(error)return error;
   if(s.fans.includes(i)){
     if([-53,53].some(y=>dist(p,[0,y])<=towerRadius))return '扇を塔の外で誘導';
     return '';
   }
   return dist(p,[0,aim[1]])<=towerRadius?'':sameRow?'担当する塔の中に入れていません':'南北の担当が逆です';
 }
 if(s.taker!==undefined){
   const positions=(group||s.pos).slice();positions[i]=p;
   // Non-targets are already checked against the real circle by areaHits.
   if(group&&i!==s.taker)return '';
   return takerError(positions,s.taker);
 }
 if(s.earlyWind===i&&!headTaken)return '竜頭の鼻先に届いていません';
 if(s.intercept?.includes(i))return headTaken||dist(p,aim)<=dragonReach+1e-6?'':'竜頭の鼻先に届いていません';
 if(s.id==='aero'&&(i===s.caster||s.riders.includes(i))){
   const red=i===s.caster?p:group?.[s.caster]??s.aim[s.caster];
   // Check each actual launch vector, including riders controlled by NPCs.
   for(const rider of i===s.caster?s.riders:[i]){
     const blue=i===rider?p:group?.[rider]??s.launch;
     if(dist(red,blue)>aeroRadius||Math.hypot(...red)<=Math.hypot(...blue))return '赤風の少し内側で青3人が重なる';
     const landing=push(red,blue);
     if(Math.hypot(...landing)>arenaRadius)return 'エアロガの着地点が場外です';
     if(landing[0]*s.eruption[0]<=0||landing[1]>=0)return '対角に飛ぶように赤風と並ぶ';
   }
   return '';
 }
 if(s.id==='return')return '';
 // Wings resolve from the recorded position. Any on-field landing is valid.
 if(s.id==='wings')return '';
 if(s.id==='place'){
   const n=Math.sign(aim[1]);
   const ok=i<2?sameSide&&Math.abs(p[0])>=32&&p[1]*n>=30:Math.abs(p[0])<=23&&p[1]*n>=-3&&p[1]*n<=36;
   return ok?'':'リターンの設置位置を確認';
 }
 const positions=group||s.pos;
 if(s.id==='dance'){
   const tank=s.baitTank,edge=i===tank?p:positions[tank];
   const unsafe=pt=>Math.hypot(...pt)>=Math.hypot(...edge)||dist(pt,edge)<=18;
   const bad=i===tank?positions.some((pt,j)=>j!==tank&&unsafe(pt)):unsafe(p);
   return bad?'誘導タンクを最遠にして円範囲を離してください':'';
 }
 if(s.soloMark){
   const solo=i===s.tank?p:positions[s.tank];
   if(i===s.tank?positions.some((pt,j)=>j!==i&&dist(pt,p)<=shareRadius):dist(p,solo)<=shareRadius)
     return '単独受けの円が味方に重なっています';
 }
 if(s.shares){
   const g=shareFor(s,i);
   if(i===g?.target&&dist(p,fragment)<=g.radius+fragmentRadius)return '北の欠片に近すぎます';
   return shareError(s,p,i,positions);
 }
 if(s.id==='bait')return dist(p,fragment)<=19+fragmentRadius?'北の欠片に近すぎます':'';
 if(s.id==='aero'){
   const wind=s.winds.includes(i),radius=wind?aeroRadius:18;
   if(!wind&&dist(p,fragment)<=radius+fragmentRadius)return '北の欠片に近すぎます';
   if(positions.some((pt,j)=>j!==i&&dist(pt,p)<=radius))return wind?'赤風が味方に重なっています':'エラプが味方に重なっています';
 }
 // Setup, waiting and dodge-only checkpoints have no assigned coordinates.
 return '';
}
export function assess(s,p,i,guard,beat=1,hits,group,headTaken=false){
 hits??=areaHits(s,p,i,beat,group);
 if(s.skill&&!guard) return 'ノックバック対策が未発動';
 if(Math.hypot(...p)>arenaRadius+1e-6)return 'フィールドの外です';
 if(hits.length&&s.taker===undefined)return hits[0]+'に被弾';
 if(s.p5)return finalError(s,p,i,group);
 if(s.wave&&(s.id!=='place'||beat===0))return '';
 return formationError(s,p,i,group,headTaken);
}
export function startPoint(s,i,prev){
 if(s.initial)return s.initial[i];
 if(s.knock?.includes(i))return s.land;
 if(s.back)return s.back[i];
 return (prev?.pos||center)[i];
}
