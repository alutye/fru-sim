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
export function createCamera(){
 const view=viewport(),screen=document.querySelector('#game');
 const needle=document.querySelector('#resetCam i');
 const fingers=new Map();
 let pointer=null,gesture=null;
 const coords=e=>{
   const r=screen.getBoundingClientRect();
   return [((e.clientX-r.left)/r.width-.5)*232,((e.clientY-r.top)/r.height-.5)*232];
 };
 const world=e=>view.pick(coords(e));
 function controls(move){
   const clear=()=>{pointer=gesture=null;fingers.clear();screen.style.cursor=''};
   const pair=()=>{
     const [[x,y],[u,v]]=[...fingers.values()];
     return {angle:Math.atan2(v-y,u-x),length:Math.hypot(u-x,v-y),mid:[(x+u)/2,(y+v)/2]};
   };
   const taps={resetCam:view.reset,zoomFar:()=>view.scale(1/1.2),zoomNear:()=>view.scale(1.2),
     turnLeft:()=>view.spin(-Math.PI/4),turnRight:()=>view.spin(Math.PI/4)};
   for(const [id,fn] of Object.entries(taps))document.getElementById(id).onclick=e=>{fn();e.currentTarget.blur()};
   screen.addEventListener('contextmenu',e=>e.preventDefault());
   screen.addEventListener('wheel',e=>{
     if(e.ctrlKey)return;
     e.preventDefault();
     view.scale(Math.exp(clamp(-e.deltaY*(e.deltaMode?15:1)*.0016,-.36,.36)),coords(e));
   },{passive:false});
   screen.addEventListener('pointerdown',e=>{
     if(e.button<0||e.button>2)return;
     e.preventDefault();screen.setPointerCapture(e.pointerId);
     const touch=e.pointerType==='touch',point=coords(e);
     if(touch){
       fingers.set(e.pointerId,point);
       if(fingers.size>1){gesture=pair();pointer=null;return}
     }
     const mode=e.button===1||e.button===2&&e.shiftKey?'pan':e.button===2?'spin':'move';
     pointer={id:e.pointerId,mode,point,touch};
     if(mode!=='move')screen.style.cursor=mode==='spin'?'ew-resize':'grabbing';
     else if(!touch)move(e);
   });
   screen.addEventListener('pointermove',e=>{
     if(!pointer&&!gesture)return;
     const point=coords(e);
     if(fingers.has(e.pointerId))fingers.set(e.pointerId,point);
     if(gesture&&fingers.size>=2){
       const next=pair(),fixed=view.pick(gesture.mid);
       if(next.length>1&&gesture.length>1){
         view.spin(gesture.angle-next.angle);
         view.scale(next.length/gesture.length);
         view.anchor(fixed,next.mid);
       }
       gesture=next;return;
     }
     if(pointer?.id!==e.pointerId)return;
     const dx=point[0]-pointer.point[0],dy=point[1]-pointer.point[1];
     if(pointer.mode==='pan')view.pan(dx,dy);
     else if(pointer.mode==='spin')view.spin(dx*Math.PI/104);
     else if(e.buttons&1)move(e);
     pointer.point=point;
   });
   function release(e){
     fingers.delete(e.pointerId);
     if(fingers.size<2)gesture=null;
     if(pointer?.id!==e.pointerId)return;
     if(e.type==='pointerup'&&pointer.touch)move(e);
     pointer=null;screen.style.cursor='';
   }
   for(const name of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(name,release);
   window.addEventListener('blur',clear);
   document.addEventListener('keydown',e=>{
     if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.tagName==='SELECT')return;
     if(e.code==='KeyC')view.reset();
     if(e.code==='KeyQ'||e.code==='KeyE')view.spin((e.code==='KeyE'?1:-1)*Math.PI/12);
     if(e.code==='Minus'||e.code==='NumpadSubtract')view.scale(1/1.12);
     if(e.code==='Equal'||e.code==='NumpadAdd')view.scale(1.12);
   });
 }
 let prev;
 function begin(){
   if(prev!==view.yaw){prev=view.yaw;needle.style.transform='rotate('+(-prev)+'rad)'}
   return view;
 }
 return {view,begin,world,dir:view.dir,controls};
}
