import {paradise,towerVisible,wingPending,bladeWidth,guideYaw,fixedWindow,bladeClock,akhStart,akhHit,bandsAt,stackRadius,cleave,tether,warningSeconds,towerSize,lineWidth,burstSize} from './p5.js?v=47';
const pi=Math.PI,o=[0,0],gold='#ffdb86',purple='#c89aff';
export function finalFloor({g,rad,gradient,circle,line,star,poly}){
 // Original radial design. Field coordinates and waymarks are shared with P4.
 circle(o,100,gradient(0,0,100,[0,'#343156'],[.42,'#192744'],[.82,'#0e1d35'],[1,'#302944']));
 for(const r of [18,21,33,35,50,64,66,84,91,96]){
   circle(o,r,null,r%2?'#f0c68085':'#88b9e666',.32);
 }
 for(let i=0;i<16;i++){
   const a=i*pi/8;
   g.save();g.rotate(a);
   const c=i%2?'#ffffff22':'#efd19752';
   line([0,-22],[0,-96],c,.28);
   poly([[0,-17],[-12,-48],[0,-92],[12,-48]],'#7edfff06',c,.36);
   poly([[0,-35],[-4,-50],[0,-80],[4,-50]],null,'#a2e6ff25',.24);
   poly([[0,-67],[-6,-83],[0,-96],[6,-83]],i%2?'#a1dcfe09':'#ebbc7615',c,.25);
   star(0,-84,i%2?1.6:3.3,'#f3e5b690');
   star(0,-34,1.6,'#c1eaff87');
   g.restore();
 }
 for(let i=0;i<64;i++){
   const a=i*pi/32;
   line(rad(94,a),rad(96,a),'#e1c28975',.38);
   const [x,y]=rad(15+(i*47%77),i*2.42);
   star(x,y,.31+(i%4)*.18,'#b5eeff85');
 }
}
export function omenActive(s,b,q){
 const dt=b.at-bladeClock(s,q);
 return dt>1e-8&&dt<=warningSeconds+1e-8;
}
export function warnings(s,q){
 return s.lines?.filter(line=>omenActive(s,line,q)).flatMap(line=>bandsAt(line,0))||[];
}
// Each heading is computed from the same signed normal used in the hit
// test. The label points back to the source, the arrow follows propagation.
export function exaHeading(b,yaw=0,follow=false){
 const [x,y]=b.n;
 const angle=Math.atan2(y,x)-yaw;
 const from=(Math.round(angle*4/pi)+12)%8;
 const names=follow?['右','右手前','手前','左手前','左','左奥','奥','右奥']:['右','右下','下','左下','左','左上','上','右上'];
 return {from:names[from],angle,light:b.light,pair:b.pair};
}
export function incoming(s,q){
 if(!s.strips||s.tick>5)return [];
 return s.strips.filter(b=>b.inward&&b.pair===Math.floor(s.tick/2)&&(b.age>0||omenActive(s,b,q)||q===1));
}
// Only the first sweep has an omen. Subsequent forecasts are practice aids.
export function forecastBands(s,q,show){
 if(q>=1)return s.strips;
 return show?s.strips.filter(b=>b.age>0):[];
}
// The gold dashed marker is a preview. The solid cyan destination is the
// only current recommendation. Both use the same route as demonstration.
function routeOverlay(s,q,me,{g,poly,line,circle,rad}){
 if(s.kind!=='blade'||s.tick===7)return;
 const [cx,cy]=s.base,w=bladeWidth;
 g.save();g.translate(cx,cy);
 if(s.method==='fixed'&&fixedWindow(s,q)){
   g.rotate(guideYaw(s));
   const [x,y]=s.aim[me??0],a=guideYaw(s);
   const sx=Math.sign((x-cx)*Math.cos(a)+(y-cy)*Math.sin(a));
   const sy=Math.sign((y-cy)*Math.cos(a)-(x-cx)*Math.sin(a));
   const dx=15*sx,dy=15*sy;
   poly([[0,0],[dx,0],[dx,dy],[0,dy]],'#61fcea27','#9dfcf5be',.45);
   for(const [x,y] of [[18,0],[0,18]]){
     line([-x,-y],[x,y],'#051429ce',1.45);
     line([-x,-y],[x,y],'#fff2b3',.56);
   }
 }else if(s.method==='idyll'&&s.preview){
   const point=[s.preview[0]-cx,s.preview[1]-cy];
   g.setLineDash([2,1.3]);
   circle(point,4.2,'#d6991330','#211a0c',1.7);
   circle(point,4.2,null,'#ffd76a',.88);
 }else if(s.method==='nukemaru'&&s.tick>0){
   // Odd beats: the sector opposite both inward fronts. Even beats: the
   // intersection of the two second sweeps that have just resolved.
   const j=2*Math.floor((s.tick-1)/2),[a,b]=s.lines[j].n,[c,d]=s.lines[j+1].n;
   if(s.tick%2){
     const mid=Math.atan2(-b-d,-a-c),r=3*pi/8;
     const points=Array.from({length:25},(_,i)=>rad(19,mid-r+i*r/12));
     poly([o,...points],'#5ee9d327','#b1ffedb0',.42);
   }else{
     const det=a*d-b*c;
     const vertex=(u,v)=>[(d*u-b*v)/det,(a*v-c*u)/det];
     const rhombus=[o,vertex(w,0),vertex(w,w),vertex(0,w)];
     poly(rhombus,'#7ffae21c','#102132bc',1.1);
     poly(rhombus,null,'#9bf9dec9',.48);
   }
 }
 g.restore();
}
export function finalHazards({s,q,me,poses,show,realMode,beat},tools){
 const {g,circle,poly,text,line,glow,unglow,waterStack,rad}=tools;
 const elapsed=q*s.sec;
 const pulse=.5+.5*Math.sin(q*pi*6);
 const locked=s.lines&&bladeClock(s,q)>=akhStart-1e-8;
 // All distances below follow the same perpendicular axis as the hit test.
 function band(b,kind){
   const [x,y]=b.n,light=b.light,color=light?'#ffcc74':'#bd8aff',hot=light?'#fff8d1':'#f4deff';
   const edge=light?'#ec7923':'#9948ed',shade=light?'#763c10':'#3a185d';
   const w=b.h;
   g.save();g.rotate(Math.atan2(y,x));g.translate(b.d,0);
   if(kind==='origin'){
     line([0,-101],[0,101],'#20133395',1.6);
     line([-.38,-101],[-.38,101],color,.79);
     line([.38,-101],[.38,101],light?purple:gold,.79);
     line([0,-101],[0,101],hot+'ee',.22);
     g.restore();return;
   }
   if(kind==='flash'){
     g.globalAlpha=Math.max(0,1-elapsed/.32);
     poly([[-w,-102],[w,-102],[w,102],[-w,102]],hot+'93');
     for(const d of [-1,0,1])line([w*d,-102],[w*d,102],hot,1.15);
     g.restore();return;
   }
   const warn=kind==='omen',future=warn&&b.pair*2>s.tick;
   const fill=g.createLinearGradient(-w,0,w,0);
   for(const [k,c] of [[0,edge],[.16,color],[.5,hot],[.84,color],[1,edge]]){
     fill.addColorStop(k,c+(future?'19':warn?(k===.5?'27':'73'):(q>.84?'54':'25')));
   }
   poly([[-w,-102],[w,-102],[w,102],[-w,102]],fill,future?color+'60':warn?hot:color+'cc',warn?.58:.38);
   if(!future)for(const d of [-1,1])line([d*(w-.8),-102],[d*(w-.8),102],color+'be',.34);
   if(!warn&&Math.abs(b.d)<100+w){
     // Repeat the arrow after the initial warning, including in manual mode.
     const step=elapsed*1.55%1;
     const tip=2.8+step*5.2;
     g.save();g.globalAlpha=b.age<2?.9:.48;
     for(let y=-88;y<=88;y+=22){
       g.save();g.translate(tip,y);
       const shaft=[[0,0],[-5.1,-4.3],[-5.1,-1.85],[-10,-1.85],[-10,1.85],[-5.1,1.85],[-5.1,4.3]];
       poly(shaft,shade,shade,1.45);
       poly(shaft,edge,hot,.7);
       poly([[-3.8,-2.3],[-1.2,0],[-3.8,2.3]],null,hot,.85,false);
       g.restore();
     }
     g.restore();
   }
   if(warn){
     const age=warningSeconds+bladeClock(s,q)-b.at;
     // The head moves only forward. The trail dissolves before the next pass.
     const cycle=(age*1.6)%1;
     const a=.52+.48*Math.sin(cycle*pi);
     const tip=-5+cycle*10;
     for(let y=-90;y<=90;y+=18){
       g.save();g.translate(tip,y);
       const bevel=[[0,0],[-5.3,-4.9],[-3.15,-.88],[-3.15,.88],[-5.3,4.9]];
       g.globalAlpha=a*(future?.29:.55);
       poly([[-1,0],[-7,-3.6],[-10,0],[-7,3.6]],color);
       poly([[-4.2,0],[-8,-3.7],[-6.9,0],[-8,3.7]],hot,edge,.22);
       g.globalAlpha=(.58+.42*a)*(future?.61:1);
       poly(bevel,shade,shade,1.8);
       poly(bevel,hot,color,.55);
       poly([[-4.7,-4.2],[0,0],[-4.7,4.2]],null,'#ffffff',.66,false);
       poly([[-3.35,0],[-4.8,-.95],[-6.1,0],[-4.8,.95]],'#fff');
       g.restore();
     }
   }
   g.restore();
 }
 g.save();circle(o,s.lines?100:99.5);g.clip();
 if(s.lines){
   for(const b of s.lines)if(bladeClock(s,q)<b.at-1e-8)band(b,'origin');
   const alerts=warnings(s,q);
   for(const b of alerts)if(b.pair*2>s.tick)band(b,'omen');
   for(const b of forecastBands(s,q,show))band(b,'next');
   if(elapsed<.32)for(const b of s.previous)band(b,'flash');
   for(const b of alerts)if(b.pair*2===s.tick)band(b,'omen');
   if(show&&s.tick<7){
     routeOverlay(s,q,me,tools);
     const [x,y]=s.base;
     circle(s.base,1.85,'#0c1725','#fdf1b2',.48);
     line([x-3,y],[x+3,y],'#fdf1b2',.32);line([x,y-3],[x,y+3],'#fdf1b2',.32);
   }
   if(!realMode&&locked&&s.tick<=8){
     line(o,rad(93,s.angle+pi/2),'#fff3cebd',.52);
     const p=rad(34,s.angle+pi/2);
     g.save();g.translate(...p);g.rotate(s.angle);
     poly([[-4,-2],[4,-2],[0,5]],'#ffd99c','#382841',.7);g.restore();
   }
 }
 if(s.kind==='tower'){
   const now=s.start+elapsed,burst=wingPending(s,beat);
   for(const t of s.towers){
     if(!towerVisible(t,now)&&!(t.index===s.n&&!burst&&Math.abs(elapsed-s.impact)<1e-8))continue;
     const active=t.index===s.n,color=active?'#ffcd7d':'#80bfff';
     const [x,y]=t.p;
     circle(t.p,towerSize,color+(active?'37':'18'),color,active?.85:.46);
     circle(t.p,towerSize-2,null,color+'ad',.3);
     const remaining=Math.max(0,Math.min(1,(t.hit-now)/paradise.towerLead));
     circle(t.p,towerSize-1,null,active?'#fff4ca':'#cae7ff',active?1.35:.85,-pi/2,-pi/2+2*pi*remaining);
     for(const dx of [-3.1,3.1])poly([[x+dx,y-7],[x+dx+1.9,y-4],[x+dx,y-1],[x+dx-1.9,y-4]],color);
     if(!realMode)text(String(t.index+1),[x,y+5],7.5,color);
   }
   if(s.tank!=null&&now>=paradise.wingStart-1e-8){
     const target=burst?s.line:tether(s,poses),c=s.light?gold:purple;
     const [x,y]=poses[target];
     if(!burst){
       const {start,end}=cleave(s,poses);
       g.beginPath();g.moveTo(0,0);g.arc(0,0,101,start,end);g.closePath();
       g.fillStyle=c+(s.impact-elapsed<.8?'5d':'29');g.fill();g.strokeStyle=c+'b9';g.lineWidth=.6;g.stroke();
       line(o,poses[s.tank],'#ff9277',.78);
     }
     line(o,[x,y],'#150d28',1.9);line(o,[x,y],c,1.15);
     circle([x,y],burstSize,c+(burst?'68':'2f'),c,burst?1.1:.7);
     if(burst)circle([x,y],burstSize*Math.max(0,(s.sec-elapsed)/paradise.burstDelay),null,'#fff3da',.7);
     text(s.light?'光':'闇',[0,-14],6.2,c);
     if(show){
       const v=rad(80,s.rot+pi/2);
       text('6時',v,5.2,'#fff2d6');
     }
   }
 }
 if(s.kind==='strike'||s.kind==='dodge'){
   const evade=s.kind==='dodge';
   for(const k of [-1,1]){
     const color=k<0?gold:purple;
     g.save();g.rotate(-k*pi/4);
     const w=lineWidth;
     poly([[-w,0],[w,0],[w,103],[-w,103]],color+(evade?'52':'29'),color,.62);
     for(let y=12;y<=96;y+=11){
       const off=evade?1+3*pulse:1;
       for(const d of [-1,1])poly([[d*w,y-3],[d*(w-off),y],[d*w,y+3]],color+'e0');
     }
     if(!evade)circle([0,25],8,color+'2b',color,.48);
     g.restore();
     text(k<0?'光':'闇',[k*57,57],6,color);
   }
 }
 if(s.kind==='lb'){
   for(let j=0;j<3;j++)circle(o,95-11*j-q*10,null,'#ffe8af77',.6);
 }
 g.restore();
 // A compass emblem indicates the locked orientation without obscuring the floor.
 const tank=s.lines&&!locked?0:s.tank;
 const heading=tank!=null?Math.atan2(poses[tank][1],poses[tank][0]):(s.angle||0)+pi/2;
 g.save();g.rotate(heading);
 circle(o,s.lines?35:34,null,'#d7e7ff70',.45);
 circle(o,6.8,'#111729d9','#e2cf99',.5);
 glow('#e1c997',1.5);
 poly([[8.4,0],[-3.3,-4.5],[-.7,0],[-3.3,4.5]],'#f5dfa7');
 unglow();g.restore();
 if(s.kind==='stack'&&bladeClock(s,q)<akhHit)for(const p of s.bases){
   circle(p,stackRadius,'#ffce7329','#ffe18d',.53);
   waterStack(p,akhHit-bladeClock(s,q));
 }
}
