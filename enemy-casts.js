import {bladeClock,bladeTimes,warningSeconds} from './p5.js?v=36';

// The drill omits downtime. Use its clock, not wall time or a second timer.
// Cast order and delays before impacts are based on the P4/P5 timeline at
// https://jp.finalfantasyxiv.com/lodestone/character/13895279/blog/5490317/
// Offsets may be negative when a cast began in the preceding checkpoint.
const song='光と闇の竜詩',crystal='時間結晶',taker='スピリットテイカー';
const akh='アク・モーン',afah='モーン・アファー',wing='ホーリーウィング',dance='宵闇の舞踏技';
const strike='星霊の剣',blade='光塵の剣';
const bladeEnd=bladeTimes[0]-warningSeconds;
export function enemyCasts(s,elapsed,lead=0,next){
 const result=[];
 const t=lead?-lead:s.lines?bladeClock(s,elapsed/s.sec):elapsed;
 function add(name,from,to){
   if(t<from-1e-8||t>=to-1e-8)return;
   result.push({name,left:to-t,progress:Math.max(0,(t-from)/(to-from))});
 }
 if(lead){
   // A direct start shows only the tail of a pre-debuff cast.
   if(s.id==='chain')add(song,-4,0);
   if(s.id==='clocks')add(crystal,-10,0);
   if(s.lines&&s.tick===0)add(blade,bladeEnd-6,bladeEnd);
   return result;
 }
 if(s.p5){
   if(s.lines){
     add(blade,bladeEnd-6,bladeEnd);
     add(akh,19,bladeTimes.at(-1));
   }else if(s.kind==='tower'&&s.n===0){
     // The tower drill combines the opening cast and the wing telegraph.
     add('パラダイス・リゲインド',0,2);
     add('光と闇の片翼',2,s.sec);
   }else if(s.kind==='strike'){
     add(strike,s.n?-1.2:0,s.sec-1);
   }else if(s.kind==='dodge'&&next?.kind==='strike'){
     add(strike,s.sec-1.2,s.sec+next.sec-1);
   }else if(s.lb)add(s.label,0,s.sec);
   return result;
 }
 switch(s.id){
   case 'open':add(song,s.sec-4,s.sec);break;
   case 'chain':add('光の波動',1,s.sec);break;
   case 'take':
     add(taker,0,2.5);
     add(wing,s.sec-1,s.sec+4);
     break;
   case 'water':
     add(wing,-1,4);
     add(dance,s.sec-2,s.sec+2);
     break;
   case 'dance':add(dance,-2,2);break;
   case 'akh1':case 'akh2':add(akh,0,4);break;
   case 'afah1':case 'afah2':
     // In a full run the pre-debuff countdown is folded into the last stack.
     if(next?.id==='clocks'){
       add(afah,0,s.sec-1.5);
       if(t>=s.sec-1.5-1e-8)add(crystal,s.sec-10,s.sec);
     }else add(afah,0,s.sec);
     break;
   case 'take2':
     add(taker,0,3);
     add(wing,3,8);
     break;
   case 'return':add(wing,-1,4);break;
   case 'wings':add(wing,-4,1);break;
 }
 return result;
}
