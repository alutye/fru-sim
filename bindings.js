// Guard and LB can share a key. LB has priority on LB checkpoints.
export const actions={
 up:'前進',left:'左へ移動',down:'後退',right:'右へ移動',
 guard:'アムレン・堅実魔',lb:'リミットブレイク',sprint:'スプリント',
 go:'開始・停止・手動判定',pause:'一時停止',restart:'最初から',retry:'同じ配置でやり直し',phase:'P4・P5 切替',
 turnLeft:'左に回転',turnRight:'右に回転',reset:'北向きに戻す',focus:'自分を中央に',
 zoomFar:'ズームアウト',zoomNear:'ズームイン'
};
export const groups=[
 ['移動',['up','left','down','right']],
 ['アクション',['guard','lb','sprint']],
 ['練習',['go','pause','restart','retry','phase']],
 ['カメラ',['turnLeft','turnRight','reset','focus','zoomFar','zoomNear']]
];
export const vectors=new Map([['up',[0,-1]],['down',[0,1]],['left',[-1,0]],['right',[1,0]]]);
export const padNames=['× / A','○ / B','□ / X','△ / Y','L1 / LB','R1 / RB','L2 / LT','R2 / RT','SHARE / View','OPTIONS / Menu','L3 / LS','R3 / RS',
 'L2+× / LT+A','L2+○ / LT+B','L2+□ / LT+X','L2+△ / LT+Y'];
// The last four entries are logical bindings. They are never D-pad indices.
export const chordBase=12;
export const isChord=code=>Number.isInteger(code)&&code>=chordBase&&code<padNames.length;
export function shortPadName(code){
 return padNames[code].split(' / ')[isChord(code)?0:1];
}
export const defaults={
 keyboard:{
   up:['KeyW','ArrowUp'],left:['KeyA','ArrowLeft'],down:['KeyS','ArrowDown'],right:['KeyD','ArrowRight'],
   guard:['KeyF'],lb:['KeyF'],sprint:['Shift'],go:['Space'],pause:['Escape'],restart:['KeyR'],
   turnLeft:['KeyQ'],turnRight:['KeyE'],reset:['KeyC'],zoomFar:['Minus','NumpadSubtract'],zoomNear:['Equal','NumpadAdd']
 },
 pad:{go:[0,9],pause:[1],retry:[2],phase:[3],guard:[chordBase+2],lb:[chordBase+3],sprint:[chordBase+1],zoomFar:[4],zoomNear:[5],focus:[10],reset:[11]}
};
const symbols={
 ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'Space',Escape:'Esc',Shift:'Shift',
 Enter:'Enter',Backspace:'Backspace',Delete:'Del',Insert:'Ins',PageUp:'PgUp',PageDown:'PgDn',Home:'Home',End:'End',
 Minus:'−',Equal:'=',Backquote:'`',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',
 IntlRo:'ろ',IntlYen:'¥',IntlBackslash:'Intl \\',NumpadAdd:'Num +',NumpadSubtract:'Num −',NumpadEnter:'Num ↵',
 NumpadDivide:'Num /',NumpadMultiply:'Num ×',NumpadDecimal:'Num .',NumpadEqual:'Num ='
};
export function keyName(code){
 if(Object.hasOwn(symbols,code))return symbols[code];
 if(typeof code!=='string')return '';
 if(/^Key[A-Z]$|^Digit[0-9]$/.test(code))return code.at(-1);
 if(/^Numpad[0-9]$/.test(code))return 'Num '+code.at(-1);
 return /^F([1-9]|1[0-2])$/.test(code)?code:'';
}
export function keyCode(e){
 return e.code==='ShiftLeft'||e.code==='ShiftRight'?'Shift':e.code;
}
function shared(a,b){
 return (a==='guard'&&b==='lb')||(a==='lb'&&b==='guard');
}
export function allowedPadButton(id,code){
 return Number.isInteger(code)&&code>=0&&code<padNames.length&&
   ((code>=4&&code<chordBase)||!['reset','focus','zoomFar','zoomNear'].includes(id));
}
function valid(profile,device){
 const schema=defaults[device];
 if(!profile||Object.keys(profile).length!==Object.keys(schema).length)return false;
 const owners=new Map();
 for(const id of Object.keys(schema)){
   const codes=profile[id];
   if(!Array.isArray(codes)||!codes.length||codes.length>(device==='keyboard'?2:schema[id].length))return false;
   for(const code of codes){
     if(device==='keyboard'){
       if(typeof code!=='string'||!keyName(code)||id==='restart'&&code==='Shift')return false;
     }else if(!allowedPadButton(id,code))return false;
     const other=owners.get(code);
     if(other&&!shared(id,other))return false;
     owners.set(code,id);
   }
 }
 // L2 can be bound directly in profiles that don't use L2 combinations.
 return device!=='pad'||!owners.has(6)||![...owners.keys()].some(isChord);
}
const storageKey='fru.keybinds.v1';
export function loadBindings(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
 // Upgrade only the previous default skill layout, preserving personal assignments.
 if(saved?.format!==2&&saved?.pad?.guard?.[0]===6&&saved.pad.lb?.[0]===6&&saved.pad.sprint?.[0]===7){
   for(const id of ['guard','sprint','lb'])saved.pad[id]=[...defaults.pad[id]];
 }
 // Older profiles bound X and Y to skills. Reserve ABXY for practice
 // controls on migration and keep non-conflicting custom shoulder mappings.
 if(saved?.pad&&typeof saved.pad==='object'&&!Object.hasOwn(saved.pad,'phase')){
   const old=saved.pad,next=structuredClone(defaults.pad);
   for(const id of ['zoomFar','zoomNear','focus','reset','guard','lb','sprint']){
     const code=old[id]?.[0];
     if(!Number.isInteger(code)||code<4||code===9)continue;
     const change=propose(next,'pad',id,0,code);
     if(change.next)Object.assign(next,change.next);
   }
   saved.pad=next;
 }
 return Object.fromEntries(Object.keys(defaults).map(device=>[device,
   structuredClone(valid(saved?.[device],device)?saved[device]:defaults[device])]));
}
export function saveBindings(value){
 try{localStorage.setItem(storageKey,JSON.stringify({...value,format:2}));return true}catch{return false}
}
// Build a proposal without touching the current draft. Swaps require confirmation.
export function propose(profile,device,id,slot,code){
 const next=structuredClone(profile),old=next[id][slot],conflicts=[];
 if(code===old)return {next,conflicts};
 next[id][slot]=code;
 for(const [other,keys] of Object.entries(profile)){
   const index=keys.indexOf(code);
   if(index<0||shared(id,other))continue;
   if(old===undefined)next[other].splice(index,1);
   else next[other][index]=old;
   if(other!==id)conflicts.push(other);
 }
 const ok=valid(next,device);
 return {next:ok?next:null,conflicts};
}
export function keyboardMap(profile,p5){
 const map=new Map();
 for(const [id,codes] of Object.entries(profile)){
   if(id===(p5?'guard':'lb'))continue;
   for(const code of codes)map.set(code,id);
 }
 return map;
}
