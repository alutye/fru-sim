// North-up at yaw zero. All offsets are in arena units, independent of DPR.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function turn(x,y,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return [x*c-y*s,x*s+y*c];
}
export function viewport(){
 let yaw=0,zoom=1,center=[0,0];
 const dir=(x,y)=>turn(x,y,yaw);
 const project=([x,y])=>turn(x-center[0],y-center[1],-yaw).map(v=>v*zoom);
 const pick=([x,y])=>dir(x/zoom,y/zoom).map((v,i)=>v+center[i]);
 function anchor(world,screen){
   center=dir(screen[0]/zoom,screen[1]/zoom).map((v,i)=>world[i]-v);
   const d=Math.hypot(...center);
   if(d>100)center=center.map(x=>x*100/d);
 }
 function spin(delta){yaw=(yaw+delta)%(2*Math.PI)}
 function scale(mult,point=[0,0]){
   const fixed=pick(point);
   zoom=clamp(zoom*mult,.8,3.5);
   anchor(fixed,point);
 }
 function pan(dx,dy){anchor(center,[dx,dy])}
 function reset(){yaw=0;zoom=1;center=[0,0]}
 return {get yaw(){return yaw},get zoom(){return zoom},get center(){return center},
   dir,project,pick,spin,scale,pan,reset,anchor};
}
const mouseKey='fru-mouse-v1';
export const sensitivitySteps=[50,75,100,125,150,200];
export const mouseDefaults=Object.freeze({speed:100,invert:false,circular:false,clickMove:false});
function preferences(value){
 const speed=sensitivitySteps.includes(value?.speed)?value.speed:mouseDefaults.speed;
 return {speed,invert:value?.invert===true,circular:value?.circular===true,clickMove:value?.clickMove===true};
}
// In circular mode use the signed short arc, including across the atan2 seam.
// Ignore chords through the centre where the angle is ill-defined.
function arc([x,y],[u,v]){
 const dx=u-x,dy=v-y;
 const t=clamp(-(x*dx+y*dy)/(dx*dx+dy*dy||1),0,1);
 return Math.hypot(x+t*dx,y+t*dy)<15?0:-Math.atan2(x*v-y*u,x*u+y*v);
}
export function createCamera(){
 const view=viewport(),screen=document.querySelector('#game');
 const needle=document.querySelector('#resetCam i');
 const fingers=new Map();
 let pointer=null,gesture=null,heading=0,settings=mouseDefaults,follow=true;
 try{settings=preferences(JSON.parse(localStorage.getItem(mouseKey)))}catch{}
 function configure(value){
   settings=preferences(value);
   try{localStorage.setItem(mouseKey,JSON.stringify(settings))}catch{}
 }
 const coords=e=>{
   const r=screen.getBoundingClientRect();
   return [((e.clientX-r.left)/r.width-.5)*232,((e.clientY-r.top)/r.height-.5)*232];
 };
 const world=e=>view.pick(coords(e));
 function reset(){view.reset();follow=true}
 function focus(point){follow=false;view.anchor(point,[0,0])}
 function dir(x,y){
   // Looking around with the left button must not steer an ongoing movement.
   const d=turn(x,y,pointer?.basis??view.yaw);
   if((x||y)&&!(pointer?.buttons&2))heading=Math.atan2(d[0],-d[1]);
   return d;
 }
 function controls(move,forward=()=>{}){
   function clear(){
     const chord=pointer?.buttons===3;
     pointer=gesture=null;fingers.clear();screen.style.cursor='';
     if(chord)forward(false);
   }
   const pair=()=>{
     const [[x,y],[u,v]]=[...fingers.values()];
     return {angle:Math.atan2(v-y,u-x),length:Math.hypot(u-x,v-y),mid:[(x+u)/2,(y+v)/2]};
   };
   const taps={resetCam:reset,zoomFar:()=>view.scale(1/1.2),zoomNear:()=>view.scale(1.2),
     turnLeft:()=>view.spin(-Math.PI/4),turnRight:()=>view.spin(Math.PI/4)};
   for(const [id,fn] of Object.entries(taps))document.getElementById(id).onclick=e=>{fn();e.currentTarget.blur()};
   for(const name of ['contextmenu','auxclick'])screen.addEventListener(name,e=>e.preventDefault());
   screen.addEventListener('wheel',e=>{
     if(e.ctrlKey)return;
     e.preventDefault();
     view.scale(Math.exp(clamp(-e.deltaY*(e.deltaMode?15:1)*.0016,-.36,.36)));
   },{passive:false});
   // Additional mouse buttons change the buttons mask on pointermove. Only
   // the first press and the last release reliably fire pointerdown/up.
   function buttons(mask){
     const prev=pointer.buttons;
     if(prev===mask)return;
     if(prev)pointer.clicked=false;
     pointer.buttons=mask;
     pointer.basis=mask===1?view.yaw:null;
     if(mask===3){heading=view.yaw;forward(true)}
     else if(prev===3)forward(false);
   }
   screen.addEventListener('pointerdown',e=>{
     if(e.button<0||e.button>2)return;
     const touch=e.pointerType==='touch';
     if(touch&&pointer&&!pointer.touch||!touch&&fingers.size)return;
     e.preventDefault();screen.setPointerCapture(e.pointerId);
     const point=coords(e);
     if(touch){
       fingers.set(e.pointerId,point);
       if(fingers.size>1){gesture=pair();pointer=null;return}
     }
     if(pointer?.id===e.pointerId){buttons(e.buttons&7);return}
     pointer={id:e.pointerId,point,x:e.clientX,y:e.clientY,touch,buttons:0,clicked:true};
     if(!touch)buttons(e.buttons&7);
   });
   function drag(e){
     const p=pointer,dx=e.clientX-p.x,dy=e.clientY-p.y;
     if(p.clicked&&Math.hypot(dx,dy)<4)return;
     p.clicked=false;
     const point=coords(e);
     if(p.buttons===4){
       follow=false;view.pan(point[0]-p.point[0],point[1]-p.point[1]);
       screen.style.cursor='grabbing';
     }else if(p.buttons&3){
       // Horizontal sensitivity is per CSS pixel regardless of zoom, board size or DPR.
       const delta=settings.circular?arc(p.point,point):dx*Math.PI/900;
       view.spin(delta*settings.speed/100*(settings.invert?-1:1));
       if(p.buttons&2)heading=view.yaw;
       screen.style.cursor=settings.circular?'grabbing':'ew-resize';
     }
     p.x=e.clientX;p.y=e.clientY;p.point=point;
   }
   screen.addEventListener('pointermove',e=>{
     if(!pointer&&!gesture)return;
     if(fingers.has(e.pointerId))fingers.set(e.pointerId,coords(e));
     if(gesture&&fingers.size>=2){
       const next=pair(),fixed=view.pick(gesture.mid);
       if(next.length>1&&gesture.length>1){
         follow=false;view.spin(gesture.angle-next.angle);
         view.scale(next.length/gesture.length);
         view.anchor(fixed,next.mid);
       }
       gesture=next;return;
     }
     if(pointer?.id!==e.pointerId)return;
     if(pointer.touch){if(e.buttons&1)move(e);return}
     if(!(e.buttons&7)){clear();return}
     buttons(e.buttons&7);
     drag(e);
   });
   function release(e){
     fingers.delete(e.pointerId);
     if(fingers.size<2)gesture=null;
     if(pointer?.id!==e.pointerId)return;
     if(e.type==='pointerup'){
       if(pointer.touch)move(e);
       else{
         drag(e);
         if(pointer.clicked&&pointer.buttons===1&&settings.clickMove)move(e);
         if(pointer.clicked&&pointer.buttons===4)forward('toggle');
       }
     }
     clear();
   }
   for(const name of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(name,release);
   window.addEventListener('blur',clear);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
   document.addEventListener('keydown',e=>{
     if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.tagName==='SELECT')return;
     if(e.code==='KeyC')reset();
     if(e.code==='KeyQ'||e.code==='KeyE')view.spin((e.code==='KeyE'?1:-1)*Math.PI/12);
     if(e.code==='Minus'||e.code==='NumpadSubtract')view.scale(1/1.12);
     if(e.code==='Equal'||e.code==='NumpadAdd')view.scale(1.12);
   });
 }
 let prev;
 function begin(player){
   if(prev!==view.yaw){prev=view.yaw;needle.style.transform='rotate('+(-prev)+'rad)'}
   if(player&&follow){
     // Ease from the full arena to a player-centred view as zoom increases.
     const factor=clamp((view.zoom-1)*2,0,1);
     view.anchor(player.map(v=>v*factor),[0,0]);
   }
   return {yaw:view.yaw,zoom:view.zoom,center:view.center,heading};
 }
 return {view,begin,world,dir,controls,configure,reset,focus,get settings(){return settings},
   get dragging(){return !!pointer||!!gesture},get forward(){return turn(0,-1,heading)}};
}
