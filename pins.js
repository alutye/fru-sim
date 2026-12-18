import {jobList} from './jobs.js?v=19';

// Frame just the enamel inside the metal rim. Source rectangles use the
// original JPEG coordinates, and never modify the supplied files.
const pins=new Map();
const size=160;
const classic=[170,167,266,265];
const dawntrail=[225,230,379,372];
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
// Use the photographed metal as a translucent sprite. Its warm tone separates
// it from all three enamel colors, even in the reflection at the top left.
function isolateEmblem(ctx,code){
 const darkBlue=code==='war'||code==='pld'||code==='drk';
 const pixels=ctx.getImageData(0,0,size,size),rgba=pixels.data;
 const coverage=new Float32Array(size*size);
 for(let p=0;p<coverage.length;p++){
   const i=p*4,r=rgba[i],g=rgba[i+1],b=rgba[i+2];
   const chroma=r-b,warmth=g-b-.32*chroma;
   const a=darkBlue?Math.min(1,(chroma-4)/15,(g-24)/18):
     Math.min(1,(chroma-12)/20,(warmth-1)/11,(r-g+7)/10,(g-40)/23);
   coverage[p]=Math.max(0,a)*rgba[i+3]/255;
 }
 for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){
   const p=y*size+x,i=4*p;
   if(!rgba[i+3])continue;
   const adjacent=coverage[p-1]+coverage[p+1]+coverage[p-size]+coverage[p+size];
   // Retain small specular highlights inside the metal; suppress JPEG specks.
   const alpha=adjacent>3.4?1:adjacent<.55?0:Math.min(1,coverage[p]*1.35);
   rgba[i+3]=Math.round(255*alpha);
   if(alpha){
     // Lift the shadows of the brass so thin strokes stay readable on the floor.
     const light=Math.max(0,Math.min(1,(rgba[i+1]-55)/177));
     rgba[i]=Math.min(255,237+light*63);
     rgba[i+1]=198+light*55;
     rgba[i+2]=118+light*107;
   }
 }
 ctx.putImageData(pixels,0,0);
}
function framePin(code,image,fallback=false){
 const canvas=surface(size),ctx=canvas.getContext('2d');
 const [x,y,w,h]=fallback?[13,13,50,50]:framing[code]||classic;
 const scale=146/Math.max(w,h),width=w*scale,height=h*scale;
 const left=(size-width)/2,top=(size-height)/2;
 ctx.imageSmoothingEnabled=true;
 ctx.imageSmoothingQuality='high';
 ctx.beginPath();
 ctx.roundRect(left,top,width,height,Math.min(width,height)*.17);
 ctx.clip();
 ctx.drawImage(image,x,y,w,h,left,top,width,height);
 isolateEmblem(ctx,code);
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
