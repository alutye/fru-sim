import {jobList} from './jobs.js?v=19';

// Frame just the enamel inside the metal rim. Source rectangles use the
// original JPEG coordinates, and never modify the supplied files.
const pins=new Map();
const size=160;
const classic=[170,167,266,265];
const dawntrail=[218,230,386,372];
const stormblood=[161,159,268,267];
const framing={
 pct:dawntrail,vpr:dawntrail,rpr:[175,173,251,250],sge:[178,175,251,250],
 dnc:[171,174,246,246],gnb:[175,172,245,243],blu:[168,173,250,250],
 rdm:stormblood,sam:stormblood
};
function surface(n){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=n;
 return canvas;
}
function framePin(code,image,fallback=false){
 const canvas=surface(size),ctx=canvas.getContext('2d');
 const [x,y,w,h]=fallback?[13,13,50,50]:framing[code]||classic;
 const scale=136/Math.max(w,h),width=w*scale,height=h*scale;
 const left=(size-width)/2,top=(size-height)/2;
 ctx.imageSmoothingEnabled=true;
 ctx.imageSmoothingQuality='high';
 ctx.beginPath();
 ctx.roundRect(left,top,width,height,Math.min(width,height)*.17);
 ctx.clip();
 ctx.drawImage(image,x,y,w,h,left,top,width,height);
 return canvas;
}
export function jobArt(code){
 if(pins.has(code))return pins.get(code);
 if(!Object.hasOwn(jobList,code))throw Error('Unknown job');
 const img=new Image(),item={image:img};
 pins.set(code,item);
 item.ready=new Promise(resolve=>{
   img.onload=()=>{
     item.image=framePin(code,img);
     resolve(item.image);
   };
   img.onerror=()=>{
     if(code==='blu'){resolve(null);return}
     img.onload=()=>{item.image=framePin(code,img,true);resolve(item.image)};
     img.onerror=()=>resolve(null);
     img.src='./jobs/'+code+'.png';
   };
 });
 img.src='./pins/'+code+'.jpg';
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
