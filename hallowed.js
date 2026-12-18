// An original top-down light effect. The local emitter is always above the
// field and the impulse travels downwards. No wall clock or random state.
import {wingIndex} from './practice.js?v=30';
import {wingTiming} from './drill.js?v=30';

const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const tau=Math.PI*2;
export function wingState(s,data,q){
 const t=q*s.sec;
 if(s.id==='water')return {half:-data.l.safe,angle:0,age:t,delta:t-s.sec};
 const index=wingIndex(t),{x,n}=data.c;
 return {half:0,angle:index?(n>0?Math.PI:0):x*Math.PI/2,
   age:index?t-wingTiming.hits[0]-wingTiming.travel:t,delta:t-wingTiming.hits[index]};
}
function gradient(g,x1,y1,x2,y2,stops){
 const ink=g.createLinearGradient(x1,y1,x2,y2);
 for(const [u,c] of stops)ink.addColorStop(u,c);
 return ink;
}
function halo(g,x,y,r,color){
 const ink=g.createRadialGradient(x,y,0,x,y,r);
 ink.addColorStop(0,color);ink.addColorStop(1,'#79bcff00');
 g.fillStyle=ink;g.fillRect(x-r,y-r,2*r,2*r);
}
function spark(g,x,y,r){
 g.beginPath();
 for(let i=0;i<8;i++){
   const a=i*tau/8,d=i%2?r*.16:r;
   const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d*1.36;
   if(i)g.lineTo(u,v);else g.moveTo(u,v);
 }
 g.closePath();g.fillStyle='#fffee9';g.fill();
}
// Long primary feathers sweep around the rim. Two rows of shorter
// coverts brighten towards the joint, with a separate silver shaft.
function pinion(g,side,open,t,charge){
 g.save();g.scale(side,1);g.rotate((1-open)*.4-.06*Math.sin(t*3)-charge*.09);
 const shades=[
   gradient(g,4,10,46,-8,[[0,'#7755cf'],[.37,'#668cda'],[.73,'#93dfff'],[1,'#f2fffe']]),
   gradient(g,3,12,34,-5,[[0,'#6c8cff'],[.58,'#c2f3ff'],[1,'#fffefa']]),
   gradient(g,3,9,21,-8,[[0,'#a0c8f8'],[.5,'#fffef4'],[1,'#fff9d5']])
 ];
 for(let layer=0;layer<3;layer++){
   const count=10-2*layer;
   for(let i=count-1;i>=0;i--){
     const f=i/(count-1),k=1-layer*.22;
     const x=(6+16*(1-f))*k,y=3+f*7-layer*2.3;
     const u=(56-41*f**1.45)*k,v=(-14+39*f+3*Math.sin(t*3.4+i*.36))*k-layer*3;
     const mid=x+(u-x)*.52,bow=(v-y)*.28-3.7*k;
     g.beginPath();g.moveTo(x-4,y);
     g.bezierCurveTo(x+1,y-6*k,mid,y+bow-2,u,v);
     g.quadraticCurveTo(mid+1,y+bow+7*k,x-4,y);
     g.fillStyle=shades[layer];g.fill();
     g.lineWidth=.36;g.strokeStyle=layer?'#f7ffffca':'#b4e9ffcc';g.stroke();
     g.beginPath();g.moveTo(x-3,y);g.quadraticCurveTo(mid,y+bow-1,u,v);
     g.strokeStyle='#fffee6de';g.lineWidth=.32;g.stroke();
   }
 }
 g.beginPath();g.moveTo(0,5);g.bezierCurveTo(13,8,13,-10,27,-5);
 g.quadraticCurveTo(15,-4,10,7);g.quadraticCurveTo(5,10,0,5);
 g.fillStyle='#ffedb5';g.fill();g.strokeStyle='#fff';g.lineWidth=.45;g.stroke();
 g.restore();
}
function source(g,half,age,delta){
 const charge=smooth((delta+1.45)/1.45),open=smooth(age/.65),flash=Math.exp(-Math.abs(delta)*9);
 g.save();
 g.translate(0,-84);
 g.globalAlpha=(.62+.38*open)*(1-smooth((delta-.06)/.51));
 halo(g,half*16,0,36+charge*11,'#80ceffdd');
 g.save();g.scale(.8+.2*open,1);
 for(const side of [-1,1])if(!half||side===half)pinion(g,side,open,age,charge);
 g.restore();
 g.globalCompositeOperation='lighter';
 for(const side of [-1,1]){
   if(half&&side!==half)continue;
   for(let i=0;i<19;i++){
     const p=(i*.618+age*.36)%1;
     const x=side*(4+47*p),y=11*Math.sin(i*8.7)-p*12;
     spark(g,x,y,(.32+1.12*charge)*Math.sin(p*Math.PI));
   }
 }
 halo(g,0,2,14+charge*6+flash*27,'#fff7cd');
 g.strokeStyle='#ffeba8';g.lineWidth=.61;
 g.beginPath();g.arc(0,2,6.3+charge*3,0,tau);g.stroke();
 spark(g,0,2,6+charge*3+flash*7);
 g.restore();
}
function lightFront(g,y,alpha){
 g.save();g.globalAlpha=alpha;
 g.fillStyle=gradient(g,0,y-38,0,y+7,[[0,'#7c82ff00'],[.55,'#8cc4ff52'],[.92,'#beffffd1'],[1,'#fffdf300']]);
 g.fillRect(-104,y-38,208,45);
 for(let i=0;i<3;i++){
   const py=y-i*5;
   g.beginPath();g.moveTo(-105,py-12);g.quadraticCurveTo(0,py+12,105,py-12);
   g.lineWidth=i?.48:1.65;g.strokeStyle=i?'#a1e6ffca':'#fffde7';g.stroke();
 }
 g.restore();
}
export function hallowed(g,s,data,q){
 const {half,age,delta,angle}=wingState(s,data,q);
 g.save();g.rotate(angle);
 g.save();g.beginPath();g.arc(0,0,100,0,tau);g.clip();
 if(half){
   // The lit wing and the cleave use the very same unsafe side.
   g.beginPath();g.moveTo(0,-101);g.lineTo(101*half,-101);
   g.lineTo(101*half,101);g.lineTo(0,101);g.closePath();g.clip();
   g.fillStyle=gradient(g,0,-90,0,100,[[0,'#f2cb7855'],[.5,'#ff985041'],[1,'#fb835828']]);
   g.fillRect(-100,-100,200,200);g.fillStyle='#ffda9e';g.fillRect(-.69,-100,1.38,200);
 }
 g.globalCompositeOperation='lighter';
 const power=smooth((delta+1.15)/1.15),fade=1-smooth((delta-.14)/.52);
 g.globalAlpha=(.24+.76*power)*fade;
 // The light radiates from the rim, not from the player's marker.
 for(let i=-12;i<=12;i++){
   if(half&&i*half<=0)continue;
   const x=i*8,u=(age*.67+i*.618+10)%1;
   const y=-89+u*189,w=(.45+power*1.2)*Math.sin(u*Math.PI);
   g.beginPath();g.moveTo(x-w,y);g.lineTo(x+w,y);g.lineTo(x,y-22-power*29);
   g.fillStyle=i%3?'#8fcbff66':'#ffecbd9c';g.fill();
 }
 if(!half&&delta<0){
   // Small moving chevrons show the impulse without hiding the party.
   g.strokeStyle='#dcfaff';g.lineWidth=1.15;
   for(const x of [-37,0,37])for(let i=0;i<2;i++){
     const y=-56+(age*14%12)+i*5;
     g.beginPath();g.moveTo(x-4.5,y);g.lineTo(x,y+3);g.lineTo(x+4.5,y);g.stroke();
   }
 }
 if(delta>-.28&&delta<.6){
   const travel=half?(delta+.28)/.28:delta<0?(delta+.28)/.56:.5+delta/1.2;
   lightFront(g,-104+208*clamp(travel),fade);
   halo(g,half*38,-12,96,'#c8e1ff42');
 }
 g.restore();
 source(g,half,age,delta);
 g.restore();
}
