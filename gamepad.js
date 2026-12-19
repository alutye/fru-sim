import {defaults,chordBase,isChord} from './bindings.js?v=45';
// Gamepad API standard mapping. Digital actions fire on a rising edge.
// Movement has a radial dead zone; diagonals never exceed full run speed.
export function stick(x=0,y=0,dead=.19){
 const n=Math.hypot(x,y);
 if(!Number.isFinite(n)||n<=dead)return [0,0];
 const f=Math.min(1,(n-dead)/(.91-dead))/n;
 return [x*f,y*f];
}
// Use the same tab order as mouse navigation, including both P4 drills.
export function nextPracticeTab(tabs,mode){
 const i=tabs.findIndex(tab=>tab.dataset.mode===mode);
 return tabs[i+1]??tabs[0];
}
export function padReader(){
 let active=-1,held=[],last=0;
 return (list,now,enabled=true,map=defaults.pad,lbStage=false)=>{
   const pads=Array.from(list||[]).filter(p=>p&&p.connected!==false&&p.mapping==='standard');
   const pad=pads.find(p=>p.index===active)||pads[0];
   const elapsed=Math.max(0,Math.min(.08,(now-last)/1000));last=now;
   const result={connected:!!pad,unsupported:!pad&&Array.from(list||[]).some(Boolean),dir:[0,0],yaw:0,zoom:1};
   if(!pad){active=-1;held=[];return result}
   const buttons=Array.from(pad.buttons,(b,i)=>{
     // Hysteresis keeps an analog trigger near the threshold from double firing.
     if((i===6||i===7)&&typeof b?.value==='number'&&b.value>0)return b.value>(held[i] ? .32 : .55);
     return !!b?.pressed||b?.value>.55;
   });
   // Use the face-button edge only. Releasing L2 first cannot trigger a
   // retry / pause / phase change while the face button is still down.
   const modified=buttons[6]&&Object.values(map).some(codes=>codes.some(isChord));
   const press=code=>{
     const combo=isChord(code),i=combo?code-chordBase:code;
     if(i<4&&combo!==!!modified)return false;
     return !!buttons[i]&&!held[i];
   };
   if(enabled&&active===pad.index){
     result.dir=stick(pad.axes[0],pad.axes[1]);
     // Ignore vertical input even when applying the rotation dead zone.
     const [pan]=stick(pad.axes[2],0,.21);
     result.yaw=pan*elapsed*3.25;
     const cameraDown=i=>Number(i>=4&&i<chordBase&&!!buttons[i]);
     const zoom=cameraDown(map.zoomNear[0])-cameraDown(map.zoomFar[0]);
     result.zoom=Math.exp(zoom*elapsed*1.35);
     for(const action of ['go','pause','retry','phase','sprint'])result[action]=map[action].some(press);
     for(const action of ['reset','focus'])result[action]=map[action].some(i=>i>=4&&i<chordBase&&press(i));
     result.lb=lbStage&&map.lb.some(press);
     result.guard=!result.lb&&map.guard.some(press);
     result.skill=lbStage?result.lb:result.guard;
   }
   active=pad.index;held=buttons;
   return result;
 };
}
