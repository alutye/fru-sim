import {localized} from './english.js?v=59';
import {hallowed} from './hallowed.js?v=33';
import {turn} from './camera.js?v=43';
import {fixedWindow,guideYaw,towerAim} from './p5.js?v=59';
import {finalFloor,finalHazards,exaHeading,incoming} from './p5-draw.js?v=47';
import {marking,orbVisible,wingIndex} from './practice.js?v=59';
import {chainLinks,chainPhase,roles,orbs,orbRadius,wingTiming,towerRadius,waterRadius,shareRadius,aeroRadius,dist,mix,arenaRadius,waymarks,waymarkOrder,dragonAt,dragonRadius,maelstromRadius,
        coneHalfAngle,fanTargets,takerRadius,takerError,fragment,fragmentRadius,aeroLanding,waveBand} from './drill.js?v=59';
import {jobArt} from './pins.js?v=22';
const sprites=new Map();
let partyJobs=[];
export function setJobIcons(ids){
 if(partyJobs.length===ids.length&&ids.every((code,i)=>code===partyJobs[i]))return;
 partyJobs=ids.slice();
 sprites.clear();
 for(const code of new Set(ids))jobArt(code).ready.then(()=>sprites.clear());
}
const floorArt=document.getElementById('floor-art'),lastArt=document.getElementById('floor-p5');
const TAU=Math.PI*2,rad=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];
const paper=document.getElementById('floor'),space=document.getElementById('space'),game=document.getElementById('game');
let g,scale=1,yaw=0,playerHeading=0,smallParty=false,liveCanvas=null,lastFloor='';
const colors=['#ff7a83','#ff8386','#ffcf61','#f6d06a','#78bcff','#71bdff','#ce98fc','#cb99ff'];
let seed=215;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function stroke(c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function fill(c){g.fillStyle=c;g.fill()}
function glow(c,b=0){g.shadowColor=c;g.shadowBlur=b*scale}
function unglow(){g.shadowBlur=0}
function circle([x,y],r,f,s,w=.3,a=0,b=TAU){
 g.beginPath();g.arc(x,y,r,a,b);if(f)fill(f);if(s)stroke(s,w)
}
function poly(points,f,s,w=.3,closed=true){
 g.beginPath();for(let i=0;i<points.length;i++){let [x,y]=points[i];if(i)g.lineTo(x,y);else g.moveTo(x,y)}
 if(closed)g.closePath();if(f)fill(f);if(s)stroke(s,w)
}
const line=(a,b,s,w)=>poly([a,b],null,s,w,false);
function gradient(x,y,r,...stops){const gr=g.createRadialGradient(x,y,0,x,y,r);stops.forEach(([a,c])=>gr.addColorStop(a,c));return gr}
function text(str,[x,y],size,c,font='bold',face='Arial, sans-serif'){
 if(typeof str==='string')str=localized(str);
 const adjust=yaw&&g===liveCanvas;
 if(adjust){g.save();g.translate(x,y);g.rotate(yaw);x=y=0}
 g.textAlign='center';g.textBaseline='middle';g.font=font+' '+size+'px '+face;g.fillStyle=c;g.fillText(str,x,y+size*.046);
 if(adjust)g.restore();
}
function star(x,y,r,color){
 const points=Array.from({length:8},(_,i)=>{let [dx,dy]=rad(i%2?r*.19:r,TAU*i/8);return [x+dx,y+dy]});
 poly(points,color)
}
// A seeded mist texture, rendered once when the surface changes size.
function mist(w,h){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const ctx=cv.getContext('2d'),img=ctx.createImageData(w,h),buf=img.data;
 const table=Float32Array.from({length:65536},rand);
 const lerp=(a,b,t)=>a+(b-a)*t;
 function noise(x,y){
   let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
   u*=u*(3-2*u);v*=v*(3-2*v);
   let a=(i+256*j)&65535;
   return lerp(lerp(table[a],table[(a+1)&65535],u),lerp(table[(a+256)&65535],table[(a+257)&65535],u),v)
 }
 let p=0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i/w-.5,y=j/h-.5;
  let u=i/h*4,v=j/h*4,a=.55,q=0;
  u+=noise(u*1.4,v*1.4);v+=noise(u,v);
  for(let k=0;k<7;k++){q+=noise(u,v)*a;u=u*2.1+2;v=v*2.07+3;a*=.54}
  const d=Math.hypot(x,y),m=rand()*2.2;
  const sw=Math.max(0,q-.28)**2;
  const f=Math.exp(-Math.pow((y+.12*Math.cos(x*8)+x*.47)*2.8,2));
  const t=(.34+.9*f)*Math.max(.28,1-d)*sw*95+m;
  buf[p++]=5+t*.42;buf[p++]=11+t*1.1;buf[p++]=23+t*2.05;
  buf[p++]=255
 }
 ctx.putImageData(img,0,0);return cv
}
function backdrop(){
 const w=innerWidth,h=innerHeight,ratio=Math.min(2,devicePixelRatio||1);
 space.width=w*ratio;space.height=h*ratio;
 g=space.getContext('2d');g.scale(ratio,ratio);scale=ratio;
 seed=122;g.drawImage(mist(Math.round(w*.64),Math.round(h*.64)),0,0,w,h);
 const r=Math.min(w*.48,h*.62);
 circle([w*.5,h*.5],r,gradient(w*.5,h*.5,r,[0,'#265ca626'],[.6,'#388cc82e'],[1,'#3c81c500']));
 for(let i=0;i<w*h/840;i++){
  let x=rand()*w,y=rand()*h,s=rand();
  g.globalAlpha=.15+rand()*.65;
  if(s>.977){glow('#a6dbff',5);star(x,y,2+rand()*2.7,'#b0deff');unglow()}
  else circle([x,y],.27+.85*s,'#a3d8ff')
 }
 g.globalAlpha=1;
}
let finalPhase=false;
const finalTools=()=>({g,rad,gradient,circle,line,star,poly,text,glow,unglow,waterStack});
function floor(){
 const o=[0,0];
 // The supplied square spans one arena diameter. Clip only the scenery outside the rim.
 g.save();
 circle(o,arenaRadius,'#121834');
 g.clip();
 const art=finalPhase?lastArt:floorArt;
 if(art.complete&&art.naturalWidth>0){
   g.imageSmoothingEnabled=true;
   g.imageSmoothingQuality='high';
   g.drawImage(art,-arenaRadius,-arenaRadius,2*arenaRadius,2*arenaRadius);
 }else if(finalPhase)finalFloor(finalTools());
 g.restore();
 // Layered brass and cyan bezel.
 glow(finalPhase?'#ffc871':'#58e7fa',3.5);circle(o,98.8,null,finalPhase?'#efc68680':'#8af3ffba',.62);unglow();
 circle(o,100,null,finalPhase?'#efc98f':'#44899b',finalPhase?.72:1.25);
 circle(o,101.6,null,'#9acbdf7d',.37);
 circle(o,104.7,null,'#ccb57f8f',.28);
 circle(o,106,null,'#aeeeff33',.22);
 for(let i=0;i<192;i++){
   const a=i*TAU/192;
   line(rad(99.6,a),rad(i%6===0?104:i%2===0?102.4:101.3,a),i%6===0?'#e3c486':'#99c6d4a6',i%6===0?.52:.27)
 }
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  circle(o,101,null,'#62c8de',.65,a+.094,a+.69);
  circle(o,103.9,null,'#edcc90cd',.45,a+.212,a+.573);
  g.save();g.rotate(a);
  poly([[-8,-101.5],[0,-107.8],[8,-101.5],[0,-96.4]],'#0e2b40','#beab84',.48);
  poly([[-3.5,-102],[0,-106],[3.5,-102],[0,-98]],'#548595','#e9ce9d',.4);
  star(0,-102,3,'#dfffff');
  g.rotate(TAU/16);poly([[-4,-99.5],[0,-104.6],[4,-99.5],[0,-97.4]],'#123046','#7fc6d3',.32);
  poly([[0,-102.3],[-1.2,-100.5],[0,-99],[1.2,-100.5]],'#9ae4ef');
  g.restore()
 }

 for(let i=0;i<waymarkOrder.length;i++){
  const label=waymarkOrder[i], [x,y]=waymarks[label], color=colors[i];
  g.save();g.translate(x,y);glow(color,3.5);
  if(i%2){
   g.beginPath();g.roundRect(-5.8,-5.8,11.6,11.6,1);fill('#091727e0');stroke(color,.58);
  }else {
   poly([[0,-8.2],[8.2,0],[0,8.2],[-8.2,0]],'#0c1526ea',color,.55);
  }
  unglow();circle(o,8,gradient(0,0,8,[0,color+'50'],[1,color+'00']));
  g.restore()
 }
 if(!finalPhase){
 g.save();g.translate(...fragment);glow('#a9f6ff',4);
 poly([[-3.7,-1],[0,-7],[3.7,-1],[0,6]],'#5eaeec','#cdffff',.45);
 poly([[0,-7],[-1,0],[3.7,-1]],'#e1ffff');poly([[-3.7,-1],[-1,0],[0,6]],'#b5e4f7');unglow();g.restore();
 }
}
function fieldLabels(){
 for(const [i,name] of [...waymarkOrder].entries()){
   g.save();g.translate(...waymarks[name]);text(name,[0,0],7.35,colors[i]);g.restore();
 }
 text('N',[0,-111.4],5.1,'#f4d898','bold','Georgia,serif');
}
// A late image load must redraw only the static layer, even during a timed drill.
function repaintField(){
 const liveContext=g;
 try {
   g=paper.getContext('2d');
   g.clearRect(-116,-116,232,232);
   floor();
 } finally {
   g=liveContext;
 }
}
export function resize(){
 backdrop();sprites.clear();lastFloor='';
 scale=Math.max(1,Math.ceil(game.clientWidth*Math.min(2.5,Math.max(1.5,devicePixelRatio||1)))/232);
 for(const el of [paper,game]){
  el.width=el.height=Math.round(232*scale);g=el.getContext('2d',{willReadFrequently:true});g.setTransform(scale,0,0,scale,el.width/2,el.height/2);g.lineJoin='round';g.lineCap='round';
 }
 repaintField();
 for(const art of [floorArt,lastArt])if(!art.complete)art.addEventListener('load',repaintField,{once:true});
}
function ring(p,r,c,alpha='1e'){
 circle(p,r,c+alpha,c+'b5',.5);circle(p,r-.9,null,c+'53',.26)
}
function tower(s,t){
 const y=s*53;
 g.save();g.translate(0,y);
 circle([0,0],towerRadius,gradient(0,0,towerRadius,[0,'#f8cd6814'],[.8,'#fde89b26'],[1,'#ffce6448']));
 glow('#ffd384',2);circle([0,0],towerRadius,null,'#ffd996',.52);unglow();
 g.setLineDash([1,1.6]);circle([0,0],13.4,null,'#ffebb1cd',.43);g.setLineDash([]);
 for(let i=0;i<8;i++){
   const [x,v]=rad(15,i*Math.PI/4);
   star(x,v,1.3,'#ffecbf')
 }
 g.translate(0,s*9);
 for(let x of [-2.3,2.3]){
   poly([[x,-2.2],[x+1.42,0],[x,2.2],[x-1.42,0]],'#ffdd95','#ffe6b8',.24)
 }
 g.restore();
}
const glassColors={yellow:'#ffcf47',plain:'#ddf4ff',purple:'#e190ff'};
function clockTethers(glasses){
 for(const {point,kind,spent} of glasses){
   if(spent||kind==='plain')continue;
   const color=glassColors[kind];
   // Leave the letters on the A and C waymarks unobscured.
   const end=kind==='yellow'?[0,Math.sign(point[1])*(waymarks.C[1]-8.2)]:point;
   line([0,0],end,'#100e29b0',2.05);
   glow(color,1.7);line([0,0],end,color,1.12);unglow();
   line([0,0],end,'#ffffffc9',.29);
 }
}
function drawHourglass({point,kind,spent,firing},q){
 const [x,y]=point,ink=spent?'#98a5b9':glassColors[kind];
 const bright=spent?'#b0bdd2':'#fffbed',navy='#080d24';
 const progress=spent?1:firing?q:0;
 g.save();
 if(spent)g.globalAlpha=.62;
 // Anchor each base on the actual AoE centre. Stand the north/south
 // clocks on the outer side of their bases to keep both waymarks legible.
 circle(point,1.16,ink,navy,.36);
 g.translate(x,y+(x===0?Math.sign(y)*6.35:0));
 if(!spent){
   const halo=firing?10:8;
   circle([0,0],halo,gradient(0,0,halo,[0,ink+'a0'],[.55,ink+'4a'],[1,ink+'00']));
 }
 // Metal rails, glass chambers and hourglass neck.
 for(const side of [-1,1]){
   const rail=[[side*4.3,-5.1],[side*5,0],[side*4.3,5.1]];
   poly(rail,null,navy,1.48,false);poly(rail,null,ink,.58,false);
   poly([[side*5,-1.2],[side*5.75,0],[side*5,1.2],[side*4.25,0]],ink,navy,.22);
 }
 const body=[[-3.74,-5],[3.74,-5],[3.4,-3.32],[2.45,-1.94],[.66,0],[2.45,1.94],[3.4,3.32],[3.74,5],[-3.74,5],[-3.4,3.32],[-2.45,1.94],[-.66,0],[-2.45,-1.94],[-3.4,-3.32]];
 poly(body,navy,navy,1.6);
 poly(body,gradient(-1,-1,6,[0,'#30446c'],[1,navy]),bright,.49);
 const top=1-progress;
 if(top>0)poly([[-3.07*top,-.4-3.65*top],[3.07*top,-.4-3.65*top],[0,0]],ink);
 const base=.16+.84*progress;
 poly([[-3.08,4.55],[0,4.55-base*3.35],[3.08,4.55]],ink);
 if(!spent){
   line([0,-.45],[0,4.55-base*3.35],ink,.4);
   star(0,0,1.13,bright);
 }
 for(const side of [-1,1]){
   const z=side*5.4;
   const cap=[[-4.66,z],[-4.07,z-.73],[4.07,z-.73],[4.66,z],[4.07,z+.73],[-4.07,z+.73]];
   if(firing)glow(ink,1.7);
   poly(cap,ink,navy,.52);unglow();
   line([-3.72,z-.23],[3.72,z-.23],bright,.32);
 }
 g.restore();
}
function dragonHead({point,heading,small}){
 // Local origin is the nose. Horns and trail follow behind the contact point.
 g.save();g.translate(...point);g.rotate(heading);
 if(small)g.scale(.73,.73);
 glow('#58cbff',2.3);
 poly([[-1,0],[-6,-4.1],[-13,-3],[-18,-6],[-14,-1],[-21,0],[-14,1],[-18,6],[-13,3],[-6,4.1]],'#3877b1b5');
 unglow();
 for(const j of [-1,1]){
   g.save();g.scale(1,j);
   poly([[-5,2.4],[-10,2.2],[-15,7],[-12,2.1],[-15,1],[-8,.5]],'#63cef5','#c4f8ff',.43);
   poly([[-1,0],[-1,1.8],[-4.4,2.3],[-6,4.2],[-10,4],[-12,1.5],[-9,0]],'#184379','#b4efff',.53);
   poly([[-4,1.9],[-8,3.1],[-6.6,1.4]],'#fff1a3');
   poly([[-2,.8],[-8,1.1],[-13,0],[-3,0]],'#88ddff');
   g.restore()
 }
 circle([0,0],1.45,'#eaffff','#298bbb',.4);
 g.restore()
}
function dragonPaths(s,q,show,marks){
 if(!s.orbit)return;
 for(const side of [-1,1]){
  if(s.returnedWind!=null&&Math.sign(s.pos[s.returnedWind][0])===side)continue;
  if(s.earlyWind!=null&&marks?.heads?.has(s.earlyWind)&&Math.sign(s.catchPoint[0])===side)continue;
  if(s.id==='head'&&marks?.heads?.has(s.intercept[0]))continue;
  const head=dragonAt(s,q,side);
  const angle=head?.angle??0;
  const arc=(from,to,color,width)=>{
    g.beginPath();
    g.arc(0,0,dragonRadius,side*from-Math.PI/2,side*to-Math.PI/2,side<0);
    stroke(color,width);
  };
  g.save();
  if(show){
    g.setLineDash([1,2.2]);
    arc(angle,Math.PI*.75,'#bcefff9c',.58);
    g.setLineDash([]);
    if(!head){
     g.save();g.translate(0,-dragonRadius);g.scale(side,1);
     poly([[4,-2.6],[9,.7],[4,3]],null,'#bde9ff',.82,false);g.restore()
    }
  }
  if(head){
    arc(Math.max(0,angle-.44),angle,'#6bbffa63',2.5);
    arc(Math.max(0,angle-.35),angle,'#a6eeffae',.62);
    dragonHead(head);
  }
  g.restore()
 }
}
// NAUR Crystallize Time timeline: two seconds from each orange omen
// to its snapshot. The six glass models and their links remain visible.
function maelstrom(s,q,beat){
 if(!s.blast||(s.wave&&beat===0))return;
 const remaining=(1-q)*s.sec;
 if(remaining>2+1e-8)return;
 g.save();circle([0,0],arenaRadius);g.clip();
 for(const p of s.blast.points){
   const strong=remaining<=.55;
   circle(p,maelstromRadius,strong?'#ff712942':'#ff842727',strong?'#ffca87':'#ffaa61',.64);
   circle(p,maelstromRadius-1.05,null,'#ffbc7d77',.34);
 }
 g.restore()
}
function stripe(axis,v,color,wide=50){
 g.save();circle([0,0],99);g.clip();if(axis===1)g.rotate(Math.PI/2);
 g.translate(v,0);g.fillStyle=color+'43';g.fillRect(-wide/2,-100,wide,200);
 for(let i=-wide/2;i<=wide/2;i+=2.8)line([i,-100],[i,100],color+'33',.36);
 for(const p of [-wide/2,wide/2])line([p,-100],[p,100],color,.6);
 g.restore()
}
// These chevrons belong to the travelling attack, not to the route guide.
// Positive sources (east/south) always move toward negative coordinates.
export function waveArrows(axis,source,centre){
 const points=[];
 for(const lateral of [-65,-32,0,32,65]){
   if(Math.hypot(Math.abs(centre)+10,lateral)>96)continue;
   points.push({point:axis?[lateral,centre]:[centre,lateral],angle:(axis?Math.PI/2:0)+(source>0?Math.PI:0)});
 }
 return points;
}
function waveDirection(axis,source,centre,q){
 for(const {point,angle} of waveArrows(axis,source,centre)){
   g.save();g.translate(...point);g.rotate(angle);
   for(const dx of [-7,-1,5]){
     const rise=Math.sin(q*Math.PI*6-dx*.26);
     const chevron=[[dx-2,-5.4],[dx+3.3,0],[dx-2,5.4],[dx-4.2,5.4],[dx+.5,0],[dx-4.2,-5.4]];
     poly(chevron,'#542408c7','#4b1d08e6',1.1);
     glow('#ffac4b',1.25);g.globalAlpha=.87+.13*rise;
     poly(chevron,'#ffcd64','#fff4c5',.52);unglow();g.globalAlpha=1;
   }
   g.restore();
 }
}
function drawFans(s,poses,q,show){
 const live=q>.72;
 if(!live&&!show)return;
 g.save();
 if(!live)g.setLineDash([1.7,2.1]);
 for(const {angle} of fanTargets(live?poses:s.pos)){
   g.beginPath();g.moveTo(0,0);
   g.arc(0,0,arenaRadius,angle-coneHalfAngle,angle+coneHalfAngle);
   g.closePath();
   fill(live?'#ffae3a50':'#ffbc4a0b');stroke(live?'#ffcb6eee':'#fad38d69',live?.65:.35);
 }
 g.restore()
}
function drawTaker(s,poses,q,realMode){
 const live=q>.58,points=poses,target=s.taker;
 g.save();circle([0,0],arenaRadius);g.clip();
 if(!realMode){
   g.setLineDash([1.5,1.6]);
   circle(fragment,fragmentRadius+takerRadius,'#fa365021','#ff728bb0',.46);
 }
 circle(fragment,fragmentRadius,null,'#d4faff9e',.36);
 g.setLineDash([]);
 if(live){
   const hit=takerError(points,target);
   ring(points[target],takerRadius,hit?'#ff3c57':'#ffa55a',hit?'65':'43');
 }else if(!realMode){
   g.setLineDash([2,1.4]);
   circle(points[target],takerRadius,'#ffae4117','#ffbe79da',.53);
 }
 g.restore();
}
function drawAero(s,me,q,poses,show,realMode){
 g.save();
 circle([0,0],arenaRadius);g.clip();
 for(const i of s.winds)ring(poses[i],aeroRadius,'#59ccff');
 if(realMode){g.restore();return}
 // Show the planned line on approach, then project each actual pair.
 const at=i=>q>.72||dist(poses[i],s.aim[i])<=aeroRadius?poses[i]:s.aim[i];
 const group=poses.slice();group[s.caster]=at(s.caster);
 const riders=s.riders.includes(me)?[me]:s.riders;
 const drawn=[];
 for(const i of riders){
   const start=at(i),end=aeroLanding(s,i,start,group);
   if(drawn.some(p=>dist(p,end)<1))continue;
   drawn.push(end);
   const color='#89ffbd';
   if(show){
     const angle=Math.atan2(end[1]-start[1],end[0]-start[0]);
     line(start,end,'#042c35aa',1.3);
     g.setLineDash([2.4,1.6]);line(start,end,color,.55);g.setLineDash([]);
     for(const t of [.26,.55,.82]){
       g.save();g.translate(...mix(start,end,t));g.rotate(angle);
       poly([[-1.6,-1.7],[.8,0],[-1.6,1.7]],null,color,.83,false);
       g.restore();
     }
   }
   circle(end,3.4,'#092838c0',color,.5);
   circle(end,1.15,color);
 }
 g.restore();
}
function drawChains(phase,l,poses,show,broken){
 for(const {a,b,warn:nearLimit} of chainLinks(l,poses)){
  const p=poses[a],end=poses[b];
  const cut=broken?.some(([i,j])=>i===a&&j===b);
  const warn=show&&phase==='active'&&nearLimit;
  const color=cut?'#ff3450':warn?'#ff7829':'#f9ca6b';
  const parts=cut?[[p,mix(p,end,.45)],[mix(p,end,.55),end]]:[[p,end]];
  glow(color,2);
  for(const [u,v] of parts)line(u,v,color,cut?2:warn?1.5:1.08);
  unglow();
  for(const [u,v] of parts)line(u,v,cut?'#ffd4d9':'#fff7ca',.39);
 }
}
// Short tethers can snap under overlapping actors. Keep the cross visible.
function chainBreakMarks(poses,broken){
 for(const [a,b] of broken){
   const [x,y]=mix(poses[a],poses[b],.5);
   circle([x,y],4.2,'#650e24','#ff6374',.65);
   line([x-1.8,y-1.8],[x+1.8,y+1.8],'#fff',.9);
   line([x+1.8,y-1.8],[x-1.8,y+1.8],'#fff',.9);
 }
}
function hazards({s,me,data,q,poses,idx,steps,time,show,beat=1,marks,returnPoint,realMode,brokenChains}){
 const {l,c}=data,{u,x,n}=c;
 const id=s.id,a='#fc9865',blue='#59ccff',lit='#f7db8e';
 if(id==='open'||id==='bait'&&!realMode){
  const targets=id==='bait'?poses:s.drops;
  g.save();
  if(id==='open')g.globalAlpha=Math.max(0,1-q*2);
  for(const [j,target] of targets.entries())if(!targets.some((p,k)=>k<j&&dist(p,target)<1))ring(target,19,id==='open'?a:lit);
  g.restore()
 }
 if(id==='chain'){
   drawFans(s,poses,q,show);
   tower(-1,time);tower(1,time);
 }
 if(id==='take'||id==='take2'){
   drawTaker(s,poses,q,realMode);
 }
 if(id==='water'){
   hallowed(g,s,data,q);
 }
 if(id==='dance'&&!realMode)ring(poses[s.baitTank],18,a);
 const phase=chainPhase(s,q*s.sec);
 if(phase)drawChains(phase,l,poses,show,brokenChains);
 if(!realMode&&s.soloMark)ring(poses[s.tank],shareRadius,a);
 for(const {target,radius} of s.shares??[]){
   if(realMode&&id!=='holy')continue;
   const pt=poses[target],color=radius===waterRadius?blue:lit;
   ring(pt,radius,color);
   circle(pt,radius-(q*4%1)*15,null,color+'a9',.5);
 }
 if(s.glasses){
  maelstrom(s,q,beat);
  clockTethers(s.glasses);
  if(id==='aero'){
   drawAero(s,me,q,poses,show,realMode);
   if(q>.5)ring(poses[s.eruptionRole],18,a);
  }
  dragonPaths(s,q,show,marks);
 }
 if(id==='head'||id==='cross1'){
  // Show the next wave source before it starts to move.
  g.save();g.rotate(id==='head'?(x<0?Math.PI:0):n*Math.PI/2);
  glow('#ffd98a',2);
  for(const z of [0,4])poly([[92+z,-4],[88+z,0],[92+z,4]],null,'#ffdc9a',1.15,false);
  unglow();g.restore()
 }
 if(s.wave){
  const {axis,source:v,centre,width}=waveBand(s.wave,beat);
  stripe(axis,centre,'#ff9968',width);
  waveDirection(axis,v,centre,q);
  let side=axis?[0,v*102]:[v*102,0];
  g.save();g.translate(...side);g.rotate(axis?Math.PI/2:0);
  poly([[-10*v,0],[0,-4.5],[0,4.5]],'#ffc898');g.restore()
 }
 if(s.glasses)for(const glass of s.glasses)drawHourglass(glass,q);
 orbs.forEach((pt,j)=>{
   if(!orbVisible(id,j)||marks?.taken.has(marks.slots[j]))return;
   const mine=marks?.slots[j]===me;
   if(mine&&!realMode){
     glow('#ffdc70',2.4);circle(pt,8.1+.45*Math.sin(time*.005),null,'#ffe385',.9);unglow();
   }
   glow('#deefff',2.5);circle(pt,orbRadius,'#e5f5ffcb','#faffff',.72);unglow();
   if(show)text(j+1,pt,5.6,'#183451');
 });
 if(!realMode&&id==='place'){
   for(const v of [-1,1])line([-n*53*v,n*51],[0,n*17],'#a2e6e880',.65);
   line([0,n*17],[0,0],'#a2e6e880',.65);
   star(0,85*n,4.2,lit)
 }
 // Show the player's real saved point even after they leave it to spread.
 if(returnPoint&&s.returnIn){
   const r=10+Math.sin(time*.006)*.6;
   glow('#5ab4ff',1.8);
   circle(returnPoint,r,'#4f9ce836','#bceaff',.78);
   circle(returnPoint,r-2,null,'#5ebfff',.52);
   star(...returnPoint,3.7,'#d1efff');
   unglow();
 }
 if(id==='wings')hallowed(g,s,data,q);
}
function destination(p,m,time,inside,limit,toOrb,show){
 let color=inside?'#81ffae':'#69fff2',r=Math.min(8.6+.65*Math.sin(time*.004),limit-1.25);
 const [x,y]=m;
 if(show&&dist(p,m)>10){
  let b=Math.atan2(y-p[1],x-p[0]);
  g.save();g.lineCap='round';g.setLineDash([1.8,2]);g.lineDashOffset=-time/240;
  let end=[x-Math.cos(b)*8.2,y-Math.sin(b)*8.2];
  line(p,end,'#061322',1.68);line(p,end,color,1);g.restore();
  g.save();g.translate(...end);g.rotate(b);poly([[1,0],[-3.2,-2.3],[-2.3,0],[-3.2,2.3]],color);g.restore();
 }
 if(toOrb)return;
 glow(color,2.8);circle(m,r,color+'20',color,.65);unglow();
 circle(m,r+1.25,null,color+'77',.29);
 g.save();g.translate(x,y);for(let i=0;i<4;i++){g.rotate(Math.PI/2);line([0,r-1.55],[0,r+1.3],color,.54)}
 circle([0,0],2,'#0a4545',color,.64);circle([0,0],.68,color);
 g.restore()
}
// A stack marker follows the real target, not the recommended meeting point.
// Count down from the shared debuff clock so the pulse also freezes on pause.
function waterStack([x,y],seconds){
 const phase=(seconds*1.15)%1;
 const inner=8.6+3.4*phase;
 const light=.72+.28*Math.sin(Math.PI*phase);
 g.save();g.translate(x,y);
 g.lineJoin='round';g.lineCap='round';
 g.globalAlpha=light;
 glow('#30b9ff',1.4);
 for(let i=0;i<4;i++){
   const angle=i*Math.PI/2;
   circle([0,0],inner+.7,null,'#8beaff',.52,angle-.39,angle+.39);
 }
 unglow();
 g.rotate(Math.PI/4);
 for(let j=0;j<4;j++){
   g.save();g.translate(inner,0);
   // Inward-pointing arrowhead with a bright trailing chevron.
   glow('#ff9e1b',1.35);
   poly([[0,0],[4.6,-3.45],[3.55,0],[4.6,3.45]],'#ffc14a','#653319',.48);
   unglow();
   poly([[3.65,-2.5],[.58,0],[3.65,2.5]],null,'#fffad4',.8,false);
   poly([[6.9,-2.8],[5.85,0],[6.9,2.8]],null,'#ffde80',.9,false);
   g.restore();g.rotate(Math.PI/2);
 }
 g.restore();
}
// Cache the glowing labels separately from the animated geometry.
function actor(p,id,self,miss,protectedNow){
 const key=[id,+!!self,+!!miss,+!!protectedNow].join('.');
 if(!sprites.has(key)){
   const tmp=document.createElement('canvas');
   const scene=g;
   tmp.width=tmp.height=Math.ceil(35*scale);
   g=tmp.getContext('2d');
   g.setTransform(scale,0,0,scale,tmp.width/2,tmp.height/2);
   paintActor([0,0],id,self,miss,protectedNow);
   g=scene;sprites.set(key,tmp)
 }
 const image=sprites.get(key),w=image.width/scale;
 g.save();g.translate(...p);g.rotate(yaw);
 if(smallParty&&!self){g.scale(.67,.67);g.globalAlpha=.68}
 if(smallParty&&self){g.scale(.83,.83);circle([0,0],.85,'#ffe79e')}
 g.drawImage(image,-w/2,-w/2,w,w);
 // Keep the glyph upright. Only the local heading arrow turns with the player.
 if(self){
   g.rotate(playerHeading-yaw);
   const gold=miss?'#ff886e':'#ffda84';
   glow(gold,1.65);
   poly([[0,-14.5],[-3.65,-8.6],[0,-9.7],[3.65,-8.6]],gold,'#2b2108',.38);unglow();
 }
 g.restore();
}
function paintActor(p,id,self,miss,protectedNow){
 const r=self?6.95:6.15;
 const [edge,high,low]=id<2?['#94caff','#397fe1','#113570']:id<4?['#88f3c4','#2aab81','#0b553f']:['#ffa0a2','#d65367','#82243d'];
 g.save();g.translate(...p);
 if(!partyJobs[id]){glow('#000716',2.25);circle([0,0],r+.55,'#020b17');unglow()}
 const code=partyJobs[id],img=code&&jobArt(code).image;
 if(img?.getContext||img?.complete&&img.naturalWidth){
   const side=2.32*r;
   // Bloom follows only the transparent symbol. Cache the layered light
   // with the actor, so the moving party never blurs the live scene.
   const aura=id<2?'#248aff':id<4?'#00e794':'#ff2649';
   const stamp=()=>g.drawImage(img,-side/2,-side/2,side,side);
   glow('#040519',1.4);stamp();
   glow(aura,self?4.7:3.7);stamp();stamp();
   glow(aura,1.55);stamp();stamp();
   glow('#fff5c8',.42);stamp();
   unglow();
   if(partyJobs.indexOf(code)!==partyJobs.lastIndexOf(code)){
     g.beginPath();g.roundRect(-9,1.6,8.5,5.4,1.3);fill('#08152b');stroke(edge,.36);
     text(roles[id],[-4.75,4.35],3.69,'#fff');
   }
 }else{
   circle([0,0],r,gradient(-1.7,-3,10,[0,high],[1,low]),edge,.56);
   glow('#000c27',1);text(roles[id],[0,0],self?5.65:5.1,'#fff');unglow();
 }
 if(protectedNow)ring([0,0],9.5,'#8bfaff');
 g.restore()
}
// Only offset the labels. The three blue players share the same launch point.
function stackedLabels(s,poses,me){
 const group=s.riders||s.knock;
 if(!group)return null;
 const ids=group.filter(i=>i!==me);
 const anchor=poses[ids[0]];
 if(ids.some(i=>dist(poses[i],anchor)>6))return null;
 const offsets=ids.length===3?[[0,5],[-4.5,-2.7],[4.5,-2.7]]:[[-7.5,-8],[7.5,-8]];
 for(const [j,i] of ids.entries()){
   g.save();g.translate(...anchor);g.translate(...offsets[j]);g.scale(.65,.65);
   actor([0,0],i,false);g.restore();
 }
 return ids;
}
function attackBadge([x,top],number,mine){
 const edge=mine?'#fff0bb':'#f9c8a1';
 g.save();g.translate(x,top);g.rotate(yaw);g.scale(mine?1:.82,mine?1:.82);
 glow('#040512',1.6);
 poly([[-4.6,-5],[4.6,-5],[4.6,2.1],[0,5.3],[-4.6,2.1]],mine?'#96410d':'#733340',edge,.62);
 unglow();g.rotate(-yaw);text(number,[0,-.48],6.5,'#ffffff');
 g.restore();
}
function tetherBadge([x,y],self){
 const r=self?9.4:7.4;
 g.save();g.translate(x,y);g.rotate(yaw);
 glow('#ffb53a',1.2);circle([0,0],r,null,'#ffdf87',.72);unglow();
 // The link at the feet distinguishes a tether from the player's own ring.
 g.translate(0,r);
 g.beginPath();g.roundRect(-4.4,-2.5,8.8,5,2.45);fill('#422308');stroke('#ffdf87',.44);
 for(const dx of [-1.35,1.35])circle([dx,0],1.48,null,'#fff1bf',.58);
 g.restore();
}
function damagePin([x,y]){
 g.save();g.translate(x,y);
 glow('#29100f',1.6);circle([0,0],4.2,'#522120f7','#ffba7b',.65);unglow();
 for(const d of [-1,1])line([-1.9,1.9*d],[1.9,-1.9*d],'#ffe4a5',1.1);
 g.setLineDash([1.8,1.25]);circle([0,0],10.3,null,'#ffb36b',.62);g.restore();
}
function flightTrace(path,point,t){
 const last=Math.min(wingIndex(t),path.length-1);
 for(let i=0;i<=last;i++){
   const {from,end}=path[i];
   const tip=i===last?point:end;
   if(path[i].blocked||t<wingTiming.hits[i])continue;
   line(from,tip,'#331024',2.1);line(from,tip,'#ffb079',1.05);
   circle(from,2.1,'#371825','#ffe1aa',.72);
   if(dist(from,tip)>14){
     g.save();g.translate(...mix(from,tip,.58));g.rotate(Math.atan2(tip[1]-from[1],tip[0]-from[0]));
     poly([[-3,-2.7],[2,0],[-3,2.7]],'#ffd197','#672433',.45);g.restore();
   }
 }
}
const signals=document.getElementById('exaDir');
let lastSignal='';
function updateSignals({s,q,camera,preparing,show}){
 if(!preparing&&show&&fixedWindow(s,q)){
   const delta=guideYaw(s)-(camera?.yaw||0);
   const degrees=Math.round(Math.atan2(Math.sin(delta),Math.cos(delta))*180/Math.PI);
   const turn=degrees>0?'右':'左';
   const aligned=Math.abs(degrees)<=4;
   const label=aligned?(s.first>0?'右始動':'左始動')+'　'+['待機','待機',s.first>0?'↗ 右上':'↖ 左上','↓ 下',s.first>0?'↖ 左上':'↗ 右上',s.first>0?'→ 右':'← 左',s.first>0?'↙ 左下':'↘ 右下','もう1発待機'][s.tick]:
    '視点を'+turn+'へ '+Math.abs(degrees)+'°';
   if(lastSignal!==label){
     signals.textContent=label;signals.hidden=false;lastSignal=label;
   }
   return;
 }
 const active=preparing||!show?[]:incoming(s,q);
 if(!active.length){
   if(lastSignal){signals.hidden=true;lastSignal=''}
   return;
 }
 const tags=active.map(b=>exaHeading(b,camera?.yaw||0,false));
 const signature=tags.map(t=>[t.pair,t.light,t.from,t.angle.toFixed(3)].join('/')).join('|');
 if(lastSignal===signature)return;
 lastSignal=signature;
 const title='<b>'+(tags[0].pair+1)+'組目・内</b>';
 signals.innerHTML=title+tags.map(t=>'<span class="'+(t.light?'light':'dark')+'">'+(t.light?'光':'闇')+' '+t.from+'から'+
   '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate('+t.angle+'rad)"><path d="M2 10h12V5l9 7-9 7v-5H2z" fill="currentColor"/></svg></span>').join('');
 signals.hidden=false;
}
// Keep NPC paths and player guidance separate. An absent destination hides
// both the route and its dot, even when the line-only toggle is off.
export function guidePoint(s,i,beat,q,next,cleared=false){
 if(s.kind==='tower'){
   const need=s.active.ids.includes(i)||i===s.tank||i===s.line;
   const pending=beat===1&&s.line!=null;
   if(pending){
     if(!s.n&&next?.active.ids.includes(i))return towerAim(s,next,beat,q*s.sec,i);
     return null;
   }
   return need?towerAim(s,next,beat,q*s.sec,i):null;
 }
 if(s.p5)return ['blade','stack','strike'].includes(s.kind)?s.aim[i]:null;
 if(s.pickup?.[i])return s.pickup[i];
 if(s.id==='chain'||s.id==='place')return s.aim?.[i]??null;
 if(s.intercept?.includes(i)){
   if(cleared)return null;
   return i===s.earlyWind?dragonAt(s,Math.max(.5,q),Math.sign(s.catchPoint[0])).point:s.aim[i];
 }
 if(s.id==='aero'&&(s.caster===i||s.riders.includes(i)))return s.aim[i];
 return null;
}
export function render(v){
 // One gate for local play, demonstration and guests. Keep movement input
 // intact; hide only the click marker, both target layers and all forecasts.
 if(v.realMode)v={...v,show:false,target:false,dest:null};
 updateSignals(v);
 const {s,data,me,poses,idx,time,miss,show,dest,inside,guard}=v;
 if(finalPhase!==!!s.p5){finalPhase=!!s.p5;repaintField()}
 liveCanvas=g;
 yaw=v.camera?.yaw||0;playerHeading=v.camera?.heading??yaw;smallParty=!!s.lines&&!v.preparing;
 const z=v.camera?.zoom||1,[cx,cy]=v.camera?.center||[0,0];
 const transform='rotate('+(-yaw)+'rad) scale('+z+') translate('+(-cx*100/232)+'%,'+(-cy*100/232)+'%)';
 if(paper.style&&lastFloor!==transform){lastFloor=transform;paper.style.transform=transform}
 g.setTransform(scale,0,0,scale,game.width/2,game.height/2);
 g.clearRect(-117,-117,234,234);
 g.rotate(-yaw);g.scale(z,z);g.translate(-cx,-cy);
 fieldLabels();
 if(v.preparing){
   // Hide all tethers, status icons and hints until the assignment is revealed.
   for(let i=0;i<8;i++)if(i!==me)actor(poses[i],i,false);
   actor(poses[me],me,true);
   if(dest){circle(dest,3,null,'#fff',.4);circle(dest,1,'#fff')}
   return;
 }
 if(s.p5)finalHazards(v,finalTools());else hazards(v);
 const {marks,damage,flight}=v;
 const cleared=s.intercept?.includes(me)&&marks?.heads?.has(me);
 const aim=guidePoint(s,me,v.beat,v.q,v.steps?.[idx+1],cleared);
 if(flight&&!v.realMode)flightTrace(flight,poses[me],v.q*s.sec);
 if(damage)damagePin(damage.point);
 const pickup=s.pickup?.[me]&&marks&&!marks.taken.has(me)?s.pickup[me]:null;
 if((v.target??true)&&!flight&&(pickup||!s.wave||s.id==='place')&&aim){
   if(pickup){
     if(dist(poses[me],pickup)>10)destination(poses[me],pickup,time,false,orbRadius,true,show);
   }else destination(poses[me],aim,time,inside,typeof s.radius==='function'?s.radius(me):s.radius,false,show);
 }
 if(dest){circle(dest,3,null,'#fff',.4);circle(dest,1,'#fff')}
 if(['chain','take','water'].includes(s.id)){
   const remaining=Math.max(0,s.timers.water-v.q*s.sec);
   for(const i of data.l.water)waterStack(poses[i],remaining);
 }
 const stacked=stackedLabels(s,poses,me);
 for(let i=0;i<8;i++)if(i!==me&&!stacked?.includes(i))actor(poses[i],i,false);
 actor(poses[me],me,true,miss,guard);
 if(s.strips&&v.target&&aim&&dist(poses[me],aim)>s.radius){
   // Keep the safe-spot cue readable when the NPC group reaches it first.
   circle(aim,s.radius-1.25,null,'#032632',1.2);
   circle(aim,s.radius-1.25,null,'#84fff3',.65);
   circle(aim,1.85,'#98fff3','#08272c',.48);
 }
 if(s.id==='chain')for(const i of data.l.lines)tetherBadge(poses[i],i===me);
 if(v.brokenChains)chainBreakMarks(poses,v.brokenChains);
 if(marks&&marking(s.id)){
   // Give the player's marker first choice. Offset the other numbers when
   // several players share the same position, without changing hitboxes.
   const placed=[];
   const ids=[me,...marks.slots.filter(i=>i!==me)];
   for(const i of ids){
     const n=marks.slots.indexOf(i);
     if(n<0||marks.taken.has(i))continue;
     const [x,y]=turn(...poses[i],-yaw),top=Math.max(-110,y-14);
     const candidates=[0,-10,10,-20,20,-30,30].map(dx=>[x+dx,top]);
     const spot=candidates.find(p=>Math.abs(p[0])<=110&&placed.every(q=>dist(p,q)>=9.7)&&dist(p,turn(...poses[me],-yaw))>=12)
       ??candidates.find(p=>Math.abs(p[0])<=110&&placed.every(q=>dist(p,q)>=9.7))
       ??candidates[0];
     placed.push(spot);
     attackBadge(turn(...spot,yaw),n+1,i===me);
   }
 }
}
