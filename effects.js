// Icons follow practice checkpoints, including when the player jumps or retries.
export const names={
  blizzard:'ブリザガ',aero:'エアロガ',eruption:'エラプション',water:'ウォタガ',
  holy:'ホーリー',claw:'赤爪',fang:'青牙',rewind:'リターン設置',quietus:'クワイタス'
};
const spells=['blizzard','blizzard','aero','aero','eruption','water','holy','blizzard'];
const phases=['clocks','aero','holy','head','wave1','cross1','wave2','place','take2','return'];
export function effects(id,{l,c},i,beat=0,cleared=false){
  if(['chain','take','water'].includes(id))return l.water.includes(i)?['water']:[];
  const phase=phases.indexOf(id);
  if(phase<0)return [];
  const k=c.order.indexOf(i),spell=spells[k],blue=k>=4;
  const live=[];
  const lastSpell=spell==='water'?'clocks':spell==='holy'?'holy':'aero';
  const lastMark=blue?'return':k<2?'aero':k===(c.u===1?2:3)?'holy':'head';
  if(phase<=phases.indexOf(lastSpell))live.push(spell);
  if(!(blue&&cleared)&&phase<=phases.indexOf(lastMark))live.push(blue?'fang':'claw');
  live.push('rewind');
  if((phase<phases.indexOf('place')||(id==='place'&&beat===0))&&c.quietus.includes(i))live.push('quietus');
  return live;
}
// Derive the timers from practice checkpoints, including direct jumps.
// Return changes from recording a position to counting down to the rewind.
export function bindTimers(steps){
 const until={};
 const place=steps.find(s=>s.id==='place');
 // Quietus resolves on the third north/south hit. Claw and Fang can
 // disappear from contact sooner than the KO countdown on their icons.
 const afterQuietus=place?place.sec*(1-place.wave.split):0;
 for(const s of [...steps].reverse()){
   for(const id in until)until[id]+=s.sec;
   until[s.id]=s.sec;
   if(s.id==='take2'||s.id==='return'){
     s.returnIn=until.return;
     s.timers={rewind:s.returnIn,fang:until.return};
   }else if(phases.includes(s.id)){
     s.timers={water:until.clocks,aero:until.aero,eruption:until.aero,blizzard:until.aero,
       holy:until.holy,claw:until.return,iceClaw:until.holy,fang:until.return,
       quietus:until.place-afterQuietus,rewind:until.place};
   }else if(['chain','take','water'].includes(s.id)){
     s.timers={water:until.water};
   }
 }
}
// Approximate resolution times after Return. The first attack is E/W, then N/S.
// https://naurffxiv.com/ultimate/fru/guide/p4
export const wingTiming={hits:[4,8],travel:.6,end:9,immunity:6};
// A countdown must never show that a cast is safe before the same
// instant on the encounter clock. Use one tolerance at all precisions.
const epsilon=1e-8;
export const secondsLeft=(end,elapsed,scale=1)=>Math.max(0,Math.ceil((end-elapsed-epsilon)*scale)/scale);
export const blocksFirstWing=guardUntil=>guardUntil+epsilon>=wingTiming.hits[0];
export function canProtect(s,elapsed){
 const left=s.returnIn-elapsed;
 return !!s.skill&&left>epsilon&&blocksFirstWing(wingTiming.immunity-left);
}
