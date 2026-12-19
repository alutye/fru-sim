// A set is ordered by physical position, always ↑ ← → ↓ then △ □ ○ ×.
export const slots=['↑','←','→','↓','△ / Y','□ / X','○ / B','× / A'];
export const padSlots=[12,14,15,13,3,2,1,0];
export const setNames={L:'L2',R:'R2',LR:'L2 → R2',RL:'R2 → L2',LL:'L2 ×2',RR:'R2 ×2'};
export const intervals=[200,250,300,350,400,500];
export const barActions={
 sprint:'スプリント',guard:'アムレン・堅実魔',lb:'リミットブレイク',
 guide:'移動ガイド切替',sound:'効果音切替',statuses:'盤面デバフ切替',self:'自分のデバフ',all:'全員のデバフ',off:'デバフ非表示',
 go:'開始・停止・手動判定',pause:'一時停止',none:'未設定'
};
const tools=['self','sound','all','off'];
const combat=['sprint','guard','lb','guide'];
export const idleBar=[...tools,...combat];
export const defaultBar={
 interval:300,
 L:[...idleBar],R:[...idleBar],
 LR:[...tools,'guard','sprint','lb','guide'],
 RL:[...tools,'lb','guard','sprint','guide'],
 LL:[...combat,...tools],
 RR:['self','guide','all','off','sprint','guard','lb','sound']
};
const storageKey='fru.xhb.bindings.v1';
export function loadBar(){
 const value=structuredClone(defaultBar);
 let saved;
 try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{return value}
 if(intervals.includes(saved?.interval))value.interval=saved.interval;
 for(const id of Object.keys(setNames)){
   const row=saved?.[id];
   if(Array.isArray(row)&&row.length===slots.length&&row.every((a,i)=>
     typeof a==='string'&&Object.hasOwn(barActions,a)&&(a==='none'||row.indexOf(a)===i)))value[id]=row;
 }
 return value;
}
export function saveBar(profile){
 try{localStorage.setItem(storageKey,JSON.stringify(profile));return true}catch{return false}
}
export function assignSlot(row,index,action){
 const from=action==='none'?-1:row.indexOf(action);
 if(from!==-1)row[from]=row[index];
 row[index]=action;
 return from;
}

// One tap may start a double tap only if no slot or other trigger was used.
// The first trigger owns the order until either is released. A simultaneous
// sample selects LR, independent of how Gamepad.buttons is enumerated.
export function triggerReader(){
 let page='',tap='',start=0;
 return (left,right,used,now,interval)=>{
   if(left&&right){
     if(page!=='RL'&&page!=='LR')page=page.startsWith('R')?'RL':'LR';
     tap='';
   }else if(left||right){
     const side=left?'L':'R';
     if(!page){
       const twice=tap===side&&now-start<=interval;
       page=twice?side+side:side;
       tap=twice?'':side;
       start=now;
     }else if(page!==side&&page!==side+side){
       page=side;
       tap='';
     }
   }else page='';
   if(used||now-start>interval)tap='';
   return page;
 };
}
