import {defaultBar,padSlots,triggerReader} from './xhb.js?v=37';
import {defaults} from './bindings.js?v=37';
// Gamepad API standard mapping. Digital actions fire on a rising edge.
// Sticks have a radial dead zone; diagonals never exceed full run speed.
export function stick(x=0,y=0,dead=.19){
 const n=Math.hypot(x,y);
 if(!Number.isFinite(n)||n<=dead)return [0,0];
 const f=Math.min(1,(n-dead)/(.91-dead))/n;
 return [x*f,y*f];
}
export function padReader(){
 let active=-1,held=[],last=0,trigger=null;
 const consumed=new Set();
 return (list,now,enabled=true,map=defaults.pad,lbStage=false,cross=false,profile=defaultBar)=>{
   const pads=Array.from(list||[]).filter(p=>p&&p.connected!==false&&p.mapping==='standard');
   const pad=pads.find(p=>p.index===active)||pads[0];
   const elapsed=Math.max(0,Math.min(.08,(now-last)/1000));last=now;
   const result={connected:!!pad,unsupported:!pad&&Array.from(list||[]).some(Boolean),dir:[0,0],yaw:0,zoom:1,page:'',slots:[]};
   if(!pad||!enabled||active!==pad.index||!cross)trigger=null;
   if(!pad||active!==pad.index)consumed.clear();
   if(!pad){active=-1;held=[];return result}
   const buttons=Array.from(pad.buttons,(b,i)=>{
     // Hysteresis keeps an analog trigger near the threshold from double firing.
     if(cross&&(i===6||i===7)&&typeof b?.value==='number'&&b.value>0)return b.value>(held[i] ? .32 : .55);
     return !!b?.pressed||b?.value>.55;
   });
   const press=i=>buttons[i]&&!held[i];
   for(const i of consumed)if(!buttons[i])consumed.delete(i);
   if(enabled&&active===pad.index){
     if(cross){
       trigger??=triggerReader();
       const page=trigger(buttons[6],buttons[7],padSlots.some(press),now,profile.interval);
       result.page=page;
       if(page)padSlots.forEach((i,slot)=>{
         if(buttons[i])consumed.add(i);
         if(press(i)&&profile[page][slot]!=='none')result.slots.push(profile[page][slot]);
       });
     }
     // Never turn a held XHB slot into movement or a normal button on release.
     const free=i=>!consumed.has(i)&&!(cross&&(i===6||i===7));
     const normal=i=>free(i)&&press(i);
     // Left stick moves the actor. Only the right stick controls continuous
     // camera rotation and zoom, even while a trigger layer is selected.
     result.dir=stick(pad.axes[0],pad.axes[1]);
     const [pan,tilt]=stick(pad.axes[2],pad.axes[3],.21);
     result.yaw=pan*elapsed*3.25;
     const cameraDown=i=>Number(i>=4&&i<12&&free(i)&&!!buttons[i]);
     const zoom=cameraDown(map.zoomNear[0])-cameraDown(map.zoomFar[0])-tilt;
     result.zoom=Math.exp(Math.max(-1,Math.min(1,zoom))*elapsed*1.35);
     for(const action of ['go','pause','retry','phase','sprint'])result[action]=map[action].some(normal);
     for(const action of ['reset','focus'])result[action]=map[action].some(i=>i>=4&&i<12&&normal(i));
     result.lb=lbStage&&map.lb.some(normal);
     result.guard=!result.lb&&map.guard.some(normal);
     result.skill=lbStage?result.lb:result.guard;
   }
   active=pad.index;held=buttons;
   return result;
 };
}
