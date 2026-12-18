import {allowedJob,jobList} from './jobs.js?v=16';

// One shared, cached rendering for both the HUD and the arena.
// Only the inset gold motif in the supplied 76px job tiles is used.
const pins=new Map();
const size=160;
function surface(n){
 const c=document.createElement('canvas');
 c.width=c.height=n;
 return c;
}
function symbol(image){
 const mask=surface(76),ctx=mask.getContext('2d');
 ctx.drawImage(image,0,0,76,76);
 const pixels=ctx.getImageData(0,0,76,76),data=pixels.data;
 let radius=26;
 for(let y=0;y<76;y++)for(let x=0;x<76;x++){
   const i=(y*76+x)*4,[r,g,b]=[data[i],data[i+1],data[i+2]];
   const dx=Math.abs(x-37.5),dy=Math.abs(y-37.5);
   const inside=dx<25&&dy<25&&dx+dy<44;
   // The gold has a stronger red component than either the blue or green
   // backgrounds, and a stronger green component than the red background.
   const a=inside?Math.max(0,Math.min(1,(r-69)/61,(g-53)/42,(r-b+3)/30)):0;
   data[i]=data[i+1]=data[i+2]=255;
   data[i+3]=Math.round(255*a);
   if(a>.45)radius=Math.max(radius,dx+dy);
 }
 ctx.putImageData(pixels,0,0);
 return {mask,radius};
}
function enamel(code,image){
 const pin=surface(size),ctx=pin.getContext('2d');
 const {mask,radius}=symbol(image);
 const palette=allowedJob(0,code)?['#588dff','#153cdf','#092291']:allowedJob(2,code)?
   ['#36d995','#02a55b','#087244']:['#ff6660','#e71d23','#a10e17'];
 ctx.translate(80,80);
 function gradient(colors,angle=0){
   const g=ctx.createLinearGradient(-angle,-60,angle,60);
   colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
 }
 const gold=gradient(['#fffad2','#ffd266','#fff1a1','#ffd878','#e89a33'],22);
 function diamond(r,paint){
   ctx.save();ctx.rotate(Math.PI/4);ctx.beginPath();ctx.roundRect(-r,-r,2*r,2*r,10);ctx.restore();
   ctx.fillStyle=paint;ctx.fill();
 }
 diamond(57,'#391e0d');
 diamond(55.5,gradient(['#fff4b4','#f6c563','#ab550a','#ffe7a0','#c37e1e'],42));
 diamond(52.7,gold);
 diamond(49.4,'#864916');
 diamond(48.1,gradient(palette,18));
 // Size by distance to the diagonal edge. Spears and broad crests fit
 // different boxes, and the full symbol needs to clear the metal rim.
 const span=76*60/radius;
 const art=surface(size),a=art.getContext('2d');
 a.imageSmoothingQuality='high';
 a.drawImage(mask,80-span/2,80-span/2,span,span);
 a.globalCompositeOperation='source-in';
 a.translate(80,80);a.fillStyle=gold;a.fillRect(-80,-80,160,160);
 ctx.shadowColor='#411000b0';ctx.shadowBlur=4;ctx.shadowOffsetY=3;
 ctx.drawImage(art,-80,-80);
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.shadowColor='transparent';
 ctx.drawImage(art,-80,-80);
 return pin;
}
export function jobArt(code){
 if(pins.has(code))return pins.get(code);
 if(!Object.hasOwn(jobList,code))throw Error('Unknown job');
 const img=new Image(),item={image:img};
 pins.set(code,item);
 item.ready=new Promise(resolve=>{
   img.onload=()=>{
     try{item.image=enamel(code,img)}catch{item.image=img}
     resolve(item.image);
   };
   img.onerror=()=>resolve(null);
 });
 img.src='./jobs/'+code+'.png';
 return item;
}

// The list refreshes on state changes, not on every frame. Reusing the
// cached canvas avoids a network request or pixel processing for each row.
export function installJobPins(){
 customElements.define('job-pin',class extends HTMLElement{
   connectedCallback(){
     const code=this.dataset.job;
     if(!Object.hasOwn(jobList,code))return;
     jobArt(code).ready.then(art=>{
       if(!art||!this.isConnected)return;
       const canvas=surface(size);
       canvas.getContext('2d').drawImage(art,0,0,size,size);
       this.replaceChildren(canvas);
     });
   }
 });
}
