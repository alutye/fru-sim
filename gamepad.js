import {defaults} from './bindings.js?v=36';
// Gamepad API standard mapping. Digital actions fire on a rising edge.
// Sticks have a radial dead zone; diagonals never exceed full run speed.
export function stick(x=0,y=0,dead=.19){
 const n=Math.hypot(x,y);
 if(!Number.isFinite(n)||n<=dead)return [0,0];
 const f=Math.min(1,(n-dead)/(.91-dead))/n;
 return [x*f,y*f];
}
export function padReader(){
 let active=-1,held=[],last=0;
 return (list,now,enabled=true,map=defaults.pad,p5=false)=>{
   const pads=Array.from(list||[]).filter(p=>p&&p.connected!==false&&p.mapping==='standard');
   const pad=pads.find(p=>p.index===active)||pads[0];
   const elapsed=Math.max(0,Math.min(.08,(now-last)/1000));last=now;
   const result={connected:!!pad,unsupported:!pad&&Array.from(list||[]).some(Boolean),dir:[0,0],yaw:0,zoom:1};
   if(!pad){active=-1;held=[];return result}
   const buttons=Array.from(pad.buttons,b=>!!b?.pressed||b?.value>.55);
   const press=i=>buttons[i]&&!held[i];
   if(enabled&&active===pad.index){
     const axis=(a,b)=>Number(!!buttons[b])-Number(!!buttons[a]);
     const x=axis(14,15),y=axis(12,13);
     result.dir=x||y?stick(x,y):stick(pad.axes[0],pad.axes[1]);
     result.yaw=stick(pad.axes[2],0,.21)[0]*elapsed*3.25;
     result.zoom=Math.exp(axis(map.zoomFar[0],map.zoomNear[0])*elapsed*1.35);
     for(const action of ['go','pause','sprint','reset','focus'])result[action]=map[action].some(press);
     result.skill=map[p5?'lb':'guard'].some(press);
   }
   active=pad.index;held=buttons;
   return result;
 };
}
