import {cloudEndpoint,cloudCode,openCloud} from './cloud-room.js?v=60';
import {displayTime,publishAt} from './net-sync.js?v=59';
import {boundPoint,createPrediction,motionMessage,moveActor,movementSpeed} from './prediction.js?v=48';
import {installLanguage,isEnglish,localized} from './english.js?v=60';
import {createRecords} from './records.js?v=57';
import {showReport} from './report.js?v=57';
import {englishHelp} from './help-en.js?v=61';
import {enemyCasts} from './enemy-casts.js?v=47';
import {skills,freshCasts,remaining,cooldown,cast,distanceBudget,guardCoversReturn,roomAction,castInRoom} from './actions.js?v=59';
import {loadBindings,keyCode,keyName,keyboardMap,vectors,padNames,shortPadName} from './bindings.js?v=45';
import {editBindings} from './key-settings.js?v=45';
import {padReader,nextPracticeTab} from './gamepad.js?v=45';
import {createCamera,mouseDefaults,sensitivitySteps} from './camera.js?v=43';
import {wingCheck,wingPending,towerDeadline,towerCue,towerDestination,towerActor,lbOpen,bladeSpeed,bladeCast,bladeSample,faceParty,bladeMethods,setBladeGuide,guideYaw,fixedWindow} from './p5.js?v=60';
import {installJobPins} from './pins.js?v=22';
import {connectRoom,roomCode,validCode,chooseSeat,acceptInput} from './room.js?v=48';
import {windRunPose,chainPose,chainPhase,chainFailure,untilChain,roles,kinds,shapes,orbLabels,defaults,build,generate,assess,areaHits,wingTiming,startPoint,mix,ns,ew,resumeLanding,akhMorn,waymarks,afterBait} from './drill.js?v=60';
import {effects,names,secondsLeft,canProtect} from './effects.js?v=58';
import {resize,render,setJobIcons} from './draw.js?v=59';
import {defaultJobs,jobName,shortName,guardName,choices,allowedJob,validJobs,changeSeatJob} from './jobs.js?v=35';
import {takeOverNpc,personalMiss,advanceStackNpcs,createMarkers,rememberMiss,marking,resolve,wingPath,wingFrame,wingProgress} from './practice.js?v=61';
import {isWalkStep,createWalk,approach,moveSpeed} from './walk.js?v=55';
const $=s=>document.querySelector(s);
const icons={
 gamepad:'<path d="M8 5h8c3 0 4 2 5 6l1 6a2.5 2.5 0 0 1-4 2l-3-3H9l-3 3a2.5 2.5 0 0 1-4-2l1-6c1-4 2-6 5-6Z"/><path d="M6 11h4M8 9v4m7-1h.3M18 10h.3" stroke-linecap="round"/>',
 focus:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>',
 run:'<circle cx="15" cy="4" r="2"/><path d="m4 11 4-4 5 1 3 5 5-1M13 8l-3 6 5 3-1 5M10 14l-4 5H2"/>',
 keyboard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M6 12h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M8 15.5h8"/>',
 north:'<circle cx="12" cy="12" r="9.5"/><path d="M12 5 8 17l4-3 4 3Z" fill="currentColor" stroke="none"/>',
 sword:'<path d="m6 18 4-4m-7 2 5 5m-1-9 5 5m-3-3 8-10 5-2-2 6-9 8M3 21l2-2"/>',
 group:'<circle cx="9" cy="7" r="3.4"/><path d="M2 20v-2a6.8 6.8 0 0 1 13.6 0v2zM16 4a3.5 3.5 0 0 1 0 6.7M17.5 14a5 5 0 0 1 4 5.7"/>',
 chain:'<path d="M3 4v16L21 4v16L3 4Z"/><path d="m12 9 3 3-3 3-3-3z"/>',
 hour:'<path d="M5 3h14M5 21h14M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4M9 6h6M9 18h6"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 mute:'<path d="M11 4 6 9H3v6h3l5 5zM16 10l5 5m0-5-5 5"/>',
 sound:'<path d="M11 4 6 9H3v6h3l5 5zM15 8c2 2 2 6 0 8M18 5c4 4 4 10 0 14"/>',
 book:'<path d="M2 5q5-2.5 10 .7Q17 2.5 22 5v15q-5-2.5-10-.2-5-2.3-10 .2zM12 6v13"/>',
 tune:'<path d="M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11"/><circle cx="10" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="3" transform="rotate(-16 12 12)"/><path stroke-width="2.6" d="M7.6 9.5h.1M12 12h.1m4.3 2.5h.1"/>',
 shuffle:'<path d="M3 6h2c7 0 7 12 14 12h2M18 15l3 3-3 3M3 18h2c2 0 3-1 5-3M14 9q2-3 5-3h2M18 3l3 3-3 3"/>',
 clock:'<circle cx="12" cy="13.5" r="8"/><path d="M12 9v5l3 1M9 2h6M12 2v3M18.5 7l1.5-1.5"/>',
 timeline:'<path d="M5 8v8M10 5h11M10 12h8M10 19h11"/><circle cx="5" cy="5" r="2"/><circle cx="5" cy="19" r="2"/>',
 reset:'<path d="M3 10a9 9 0 1 1 1.5 7M3 4v6h6"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 4.2c0-1 1-1.6 2-1l13 7.7c1 .6 1 1.6 0 2.2L7 20.8c-1 .6-2 0-2-1Z"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 link:'<path d="m8 13 8-8a4 4 0 0 1 5 6l-5 5M16 11l-8 8a4 4 0 0 1-5-6l5-5"/>',
 fan:'<path d="M12 20 3 8q9-8 18 0zM12 20 9 6M12 20l3-14"/>'
};
const svg=id=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>';
const icon=id=>'<i>'+svg(id)+'</i>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
const missPrompt=$('#missPrompt');
const dialog=$('#dialog'),game=$('#game'),list=$('#list'),btn=$('#go');
const camera=createCamera();
const fieldStatus=$('#fieldStatus');
const fieldChoice=$('#fieldDebuffs'),fieldKey='fru-field-debuffs-v1';
try{
 const saved=localStorage.getItem(fieldKey);
 if(['all','self','off'].includes(saved))fieldChoice.value=saved;
}catch{}
let bindings=loadBindings(),p4Keys,p5Keys;
const key=id=>keyName(bindings.keyboard[id][0]);
const padKey=id=>bindings.pad[id].map(code=>padNames[code]).join(' または ');
// Abbreviated labels keep the board legible. The full assignments are
// available in the guide cells, including the alternate keyboard shortcuts.
const padCap=id=>shortPadName(bindings.pad[id][0]);
const shortcut=id=>key(id)+' / '+padCap(id);
function renderGuide(){
 const keyboard=$('#keyboardGuide'),pad=$('#padGuide');
 function cell(row,labels,description){
   const td=document.createElement('td');
   const names=Array.isArray(labels)?labels:[labels];
   td.title=description||names.join(' ');
   for(const label of names){
     const cap=document.createElement('kbd');
     cap.textContent=label;td.append(cap);
   }
   row.append(td);
 }
 for(const row of [keyboard,pad])row.replaceChildren(row.firstElementChild);
 const keyboardNames=id=>bindings.keyboard[id].map(keyName).join(' / ');
 cell(keyboard,directions.map(key),directions.map(keyboardNames).join(' ・ '));
 cell(keyboard,['turnLeft','turnRight'].map(key),'視点回転　'+key('turnLeft')+' / '+key('turnRight')+'　ズーム　'+key('zoomFar')+' / '+key('zoomNear'));
 cell(pad,'左','左スティックで移動');
 cell(pad,'右','右スティックの左右でカメラ回転');
 for(const id of ['go','pause','retry','phase']){
   if(id==='phase')cell(keyboard,'上部タブ','上部のタブで練習する場面を選択');
   else if(id==='retry')cell(keyboard,'Shift+'+key('restart'),key('restart')+' でリセット、Shift+'+key('restart')+' で同じ配置');
   else cell(keyboard,key(id),keyboardNames(id));
   cell(pad,padCap(id),padKey(id)+(id==='phase'?'　光と闇の竜詩 → 時間結晶 → P4通し → P5 → 光と闇の竜詩':''));
 }
}
let padHint;
const directions=['up','left','down','right'];
function showBindings(){
 p4Keys=keyboardMap(bindings.keyboard,false);
 p5Keys=keyboardMap(bindings.keyboard,true);
 const zoom=['zoomFar','zoomNear'].map(id=>padKey(id).split(' ')[0]).join('・');
 padHint='左スティックで移動 ／ 右スティックで回転 ／ '+zoom+' ズーム';
 renderGuide();
 $('#useLB').setAttribute('aria-label','リミットブレイク LB3 ['+shortcut('lb')+']');
 $('#sprint').setAttribute('aria-label','スプリント ['+shortcut('sprint')+']');
 for(const [selector,id] of [['#useLB','lb'],['#sprint','sprint'],['#protect','guard'],['#go','go']]){
   const codes=bindings.keyboard[id].map(code=>code.replace(/^(Key|Digit)/,''));
   $(selector).setAttribute('aria-keyshortcuts',codes.join(' '));
   if(id!=='go'){
     $(selector+' kbd').textContent=key(id).replace('Backspace','BS').replace('Num ','N');
     $(selector+' .padCap').textContent=padCap(id);
   }
 }
 for(const [name,id] of [['turnLeft','turnLeft'],['turnRight','turnRight'],['resetCam','reset'],['zoomNear','zoomNear'],['zoomFar','zoomFar']]){
   const button=$('#'+name);
   button.title=button.getAttribute('aria-label')+'（'+key(id)+'）';
 }
 $('#reset').title='最初から（'+key('restart')+'）／ 同じ配置でやり直す（Shift＋'+key('restart')+'）';
 game.setAttribute('aria-label','練習盤面。左ドラッグで視点、右ドラッグで向きと視点を回転。左右同時押しで前進。'+directions.map(key).join('・')+' または左スティックで移動、'+key('reset')+'で北に戻す');
}
// Each screen can learn a different route in the same room. Never attach this
// preference to the encounter draw, guest inputs, or the host's hit checks.
const routeChoice=$('#bladeGuide'),lockChoice=$('#bladeLock'),routeKey='fru-exa-guide-v1';
let bladeMethod=bladeMethods[0],guideSince=0;
try{
 const stored=JSON.parse(localStorage.getItem(routeKey));
 if(bladeMethods.includes(stored?.method))bladeMethod=stored.method;
 lockChoice.checked=stored?.auto!==false;
}catch{}
routeChoice.value=bladeMethod;
function saveGuide(){
 try{localStorage.setItem(routeKey,JSON.stringify({method:bladeMethod,auto:lockChoice.checked}))}catch{}
}
function syncBladeView(){
 const active=!realMode&&!lead&&s.method==='fixed'&&fixedWindow(s,elapsed/s.sec);
 camera.lockYaw(active&&lockChoice.checked?guideYaw(s):null);
}
let mode=new URLSearchParams(location.search).get('phase')==='5'?'p5':'song',me=4,opts={...defaults},data=generate(opts,me),steps=build(mode,data,bladeMethod);
// Display preferences belong to this browser, even when another player hosts.
const realKey='fru-rehearsal-v1';
let realMode=false,guide=true;
try{
 const saved=JSON.parse(localStorage.getItem(realKey));
 realMode=saved?.realMode===true;
 guide=saved?.guide!==false;
}catch{}
function saveDisplay(){
 try{localStorage.setItem(realKey,JSON.stringify({realMode,guide}))}catch{}
}
const practiceTabs=Array.from(document.querySelectorAll('[data-mode]'));
let practiceStart=0;
let state='ready',idx=0,s,elapsed=0,beat=0,rate=1,sound=false,guard=false,demo=false;
let counters=[],lbUsed=-1;
const keys=new Map();
let results=[],live,origin,botStart,dest=null,last=performance.now(),tock=-1,returnPoint=null,flyFrom=null,flyTo=null,groupFrom=null,streak=0,audio,toastId;
const current=()=>s.id;
let marks,damage=null,failure=null,flight=null;
let walk=null,lastPoses=null,awaitingParty=false;
const leadSeconds=2;
let lead=0,repeatPattern=false;
let pullUntil=0,pullNumber=0,pullDuration=0,pullId=0;
let facing=null,stackParty=null,casts=freshCasts(),stageBase=0,frameStart=0;
const skillTime=()=>stageBase+elapsed-lead;
const usable=()=>!missPrompt.open&&!pullUntil&&!demo&&(state==='run'||state==='ready'&&!visitor());
function shieldPath(path){
 // Once the first push has started, neither push can be changed.
 return path&&elapsed<wingTiming.hits[0]?wingPath(path[0].from,data.c,elapsed+skills.guard.duration):path;
}
function useAction(id){
 if(dialog.open||!usable()||cooldown(casts,id,skillTime()))return;
 if(state==='ready')action();
 if(state!=='run')return;
 if(visitor()){input(roomAction(id,s,idx,elapsed));return}
 if(!cast(casts,id,skillTime(),flight?stageBase:null))return;
 if(id==='guard'){guard=remaining(casts,id,skillTime())>0;flight=shieldPath(flight);if(flight)update()}
 clockText();ping(id==='guard'?960:760)
}
$('#sprint').onclick=()=>useAction('sprint');
$('#protect').onclick=()=>useAction('guard');
function runBudget(dt,actorCasts){
 return distanceBudget(movementSpeed(s),dt,actorCasts,frameStart,skillTime());
}
function sampleBlade(){
 if(s.kind==='stack'&&!stackParty){
   stackParty=s.pos.map((p,i)=>[...(i===me?live:occupant(i)?.p??p)]);
 }
 if(s.tick!==4||facing!==null)return;
 const mt=me===0?live:occupant(0)?.p||s.pos[0];
 facing=Math.hypot(...mt)>1?Math.atan2(-mt[0],mt[1]):s.nominal;
 faceParty(steps,s.round,facing);
}
function beginWalk(){
 return createWalk(botStart,me,demo,marks,i=>!!occupant(i));
}
const historyKey='p4-damage-v1';
let historyLog=[],misses=[];
const records=createRecords();
let fullAttempt=false;
function beginStats(full){
 fullAttempt=full;
 if(realMode&&!demo)records.begin(mode,full);
 else records.stop();
}
function showStreak(){
 if(missPrompt.open)return;
 $('#raidStats').hidden=!realMode;
 if(!realMode)return;
 const stats=records.read(mode);
 $('#raidCurrent').textContent=stats.current;
 $('#raidBest').textContent=stats.best;
}
function logMistake(reason,fatal,point=live,owner=me,index=idx,detail=''){
 if(!realMode||demo)return;
 const stage=steps[index]??s;
 const role=Array.isArray(owner)?owner.map(i=>roles[i]).join('・'):roles[owner]||roles[me];
 const located=Array.isArray(point)&&point.length===2&&point.every(Number.isFinite);
 records.record({index,label:stage.label,round:stage.round,role,fatal,
   reason:String(reason).slice(0,240),detail:String(detail).slice(0,240),located,point:located?[...point]:[0,0]});
 showStreak();
}
function logFailure(info,index=idx){
 if(!info)return;
 const detail=info.cause==='パーティの位置を確認して、同じ配置でもう一度。'?'':info.cause;
 if(info.brokenChains){
   const linked=[...new Set(info.brokenChains.flat())];
   const point=linked.includes(me)?info.positions?.[me]??live:null;
   logMistake(info.error,true,point,linked,index,detail);
   return;
 }
 const owner=info.failedRole??(visitor()?roster[0]:me);
 const seat=Number.isInteger(owner)?owner:me;
 logMistake(info.error,true,info.failedPoint??(seat===me?live:null),seat,index,detail);
}
try{
 const saved=JSON.parse(localStorage.getItem(historyKey)||'[]');
 historyLog=saved.filter(row=>Array.isArray(row?.point)&&row.point.length===2&&row.point.every(v=>Number.isFinite(v)&&Math.abs(v)<=100)&&
   Number.isInteger(row.role)&&roles[row.role]&&typeof row.source==='string'&&typeof row.step==='string').slice(0,20);
}catch{}
function addHit(hit){
 logMistake(hit.source,false,hit.point,hit.role,hit.index??idx);
 damage={...hit,index:hit.index??idx};
 historyLog=[hit,...historyLog].slice(0,20);
 try{localStorage.setItem(historyKey,JSON.stringify(historyLog))}catch{}
 ping(225,.22);toast('ダメ低　'+hit.source+'に被弾');
}
function pickUp(from,t0=elapsed){
 if(state!=='run'||lead)return;
 if(marks.takeHead(s,me,from,live,t0,elapsed)){
   ping(1080,.12);update();return;
 }
 if(!marks.collect(s.id,me,live,from))return;
 ping(1080,.18);toast('白円を回収　青牙解除');update();
}
function resetRun(){
 damage=null;marks=null;results=[];streak=0;
}
function ping(hz,len=.1){
 if(!sound||missPrompt.open)return;
 try{
  if(!audio)audio=new AudioContext();
  if(audio.state==='suspended')audio.resume();
  let node=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime;
  node.type='sine';node.frequency.value=hz;
  a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(.08,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+len);
  node.connect(a);a.connect(audio.destination);node.start();node.stop(t+len+.02)
 }catch{sound=false}
}
function toast(str){
 if(missPrompt.open)return;
 clearTimeout(toastId);$('#notice').textContent=str;
 if(str)toastId=setTimeout(()=>$('#notice').textContent='',1550)
}
let stackNpcs=[];
function ready(at=0,run=false,keep=false){
 closeMiss();
 stackNpcs=[];
 records.stop();fullAttempt=false;misses=[];
 if(run)beginStats(false);
 if(!run)practiceStart=at;
 const retryReturn=!!flight&&run&&steps[at].skill;
 // A retry keeps the actual landing. A fresh timeline jump uses the planned one.
 const checkpoint=run&&at===idx&&s?.soloMark?s:steps[at];
 resetMotion();lbUsed=-1;idx=at;s=checkpoint;elapsed=0;beat=0;guard=s.id==='wings';tock=-1;
 flight=null;failure=null;stageBase=0;casts=freshCasts(guard);
 lead=run?0:s.tick===0?bladeCast:(at===0||s.id==='chain'||s.id==='clocks')?leadSeconds:0;
 stackParty=null;guideSince=0;
 repeatPattern=keep;
 facing=null;
 if(s.lines&&!run)faceParty(steps,s.round,null);
 if(damage&&at<=damage.index)damage=null;
 results.length=Math.min(results.length,at);
 marks=createMarkers(data.c,me);
 // A direct jump starts from the expected outcome of the preceding beat.
 if(s.id==='place'||s.returnIn)for(const i of marks.slots)marks.taken.add(i);
 const prev=steps[idx-1];
 if(!retryReturn)returnPoint=s.returnIn?[...steps.find(step=>step.id==='place').aim[me]]:null;
 flyFrom=null;groupFrom=null;
 botStart=roles.map((_,i)=>startPoint(s,i,prev));
 lastPoses=botStart;awaitingParty=false;
 walk=isWalkStep(s)?beginWalk():null;
 live=[...botStart[me]];origin=[...live];state=run?'run':'ready';
 if(s.back)flight=wingPath(live,data.c,remaining(casts,'guard',stageBase));
 stageActors(retryReturn);toast('');update();
}
let mouseForward=false,autoRun=false;
function stopMouse(){
 mouseForward=false;autoRun=false;$('#autoRunState').hidden=true;
}
function clearInput(){keys.clear();stopMouse()}
function resetMotion(){clearInput();dest=null}
function runMouse(next){
 if(next===false){
   if(mouseForward){mouseForward=false;sendKeys()}
   return;
 }
 if(missPrompt.open||dialog.open||demo||flight||awaitingParty)return;
 if(state==='ready'&&!visitor())action();
 if(state!=='run')return;
 dest=null;
 if(next==='toggle'){
   autoRun=!autoRun;
   $('#autoRunState').hidden=!autoRun;
 }else{
   stopMouse();mouseForward=true;
 }
 sendKeys();
}
function newSet(msg,roll=true,keep=false){
 if(net?.cloud){
  if(net.owner)input({type:'setup',mode,opts,roll,repeat:keep});
  if(msg)toast(msg);
  return;
 }
 if(roll)data=generate(opts,me);
 steps=build(mode,data,bladeMethod);resetRun();ready(0,false,keep);
 if(msg)toast(msg)
}
function startAttempt(counted){
 // Starting from a mechanic is a fresh draw. Timeline practice mid-mechanic
 // keeps the visible assignment, just like retrying a missed checkpoint.
 if(lead&&!repeatPattern){
   data=generate(opts,me);
   steps=build(mode,data,bladeMethod);resetRun();ready(idx);
 }
 if(counted&&s.tick!==0)lead=0;
 beginStats(idx===0);
 last=performance.now();state='run';update();ping(560);
}
function setRole(i){
 if(i===me)return;
 me=i;
 const changed=mode!=='p5'&&(opts.line!=='any'||opts.effect!=='any'||opts.number!=='any');
 resetRun();
 if(changed)newSet('担当条件を反映しました');
 else{ready(idx);toast(roles[me]+' に交代')}
}
const hitAt=()=>s.kind==='tower'?towerDeadline(s,beat):s.wave&&!beat?s.sec*s.wave.split:s.sec;
const guideCue=()=>towerCue(s,elapsed);
const currentGuide=i=>towerDestination(s,steps[idx+1],beat,i);
function lbWho(){
 const humans=net?seats():[me];
 return demo?-1:s.lb.ids.find(i=>humans.includes(i))??-1;
}
function limitMeter(){
 const panel=$('#limit'),button=$('#useLB'),info=$('#limitInfo');
 const active=s.lb&&state!=='done'&&state!=='fail';
 if(!active){
   info.hidden=true;button.disabled=true;
   button.title='LB3 ['+shortcut('lb')+']　パンドラの櫃でタンク、パラダイスロストで近接が発動';
   panel.dataset.ready=false;
   return;
 }
 const q=elapsed/s.sec,owner=lbWho(),used=lbUsed>=0;
 const open=state==='run'&&!used&&lbOpen(s,q);
 const canUse=open&&owner===me;
 const who=owner<0?'NPC':roles[owner];
 const status=used?roles[lbUsed]+' 発動済み':who+(open?' 発動！':q>s.lb.max?' 受付終了':' 待機');
 const text=s.lb.job+'LB3 ・ '+status;
 if($('#limitName').textContent!==localized(text))$('#limitName').textContent=localized(text);
 panel.style.setProperty('--lo',(s.lb.min*100)+'%');
 panel.style.setProperty('--hi',(s.lb.max*100)+'%');
 panel.style.setProperty('--now',(q*100)+'%');
 if(panel.dataset.ready!==String(canUse))panel.dataset.ready=canUse;
 if(button.disabled===canUse)button.disabled=!canUse;
 const title=canUse?s.lb.job+'LB3を発動 ['+shortcut('lb')+']':text;
 if(button.title!==localized(title))button.title=localized(title);
}
function issueLB(i){
 if(!s.lb||lbUsed>=0||state!=='run'||i!==lbWho())return;
 if(!lbOpen(s,elapsed/s.sec)){toast('ゲージの点灯中に発動してください');return}
 lbUsed=i<0?s.lb.ids[0]:i;
 lastSend=0;limitMeter();ping(1100,.2);
}
function actionDisplay(id,button,now){
 const cd=cooldown(casts,id,now),effect=Math.ceil(remaining(casts,id,now)-1e-8);
 const enabled=usable()&&!cd;
 if(button.disabled===enabled)button.disabled=!enabled;
 const counter=button.querySelector('.cooldown'),timer=button.querySelector('.activeTime');
 const next=cd?String(cd):'',label=effect?effect+'s':'';
 if(counter.textContent!==next){
   counter.textContent=next;
   button.style.setProperty('--wait',cd/skills[id].recast+'turn');
 }
 if(timer.textContent!==label)timer.textContent=label;
 const name=id==='guard'?protectName():'スプリント';
 const title=name+' ['+shortcut(id)+']　'+(cd?(effect?'効果 '+effect+'秒 ／ ':'')+'再使用まで '+cd+'秒':'効果 '+skills[id].duration+'秒 ／ リキャスト '+skills[id].recast+'秒');
 if(button.title!==localized(title))button.title=localized(title);
 return enabled;
}
const castBars=Array.from(document.querySelectorAll('.enemyCast'),row=>({
 row,name:row.querySelector('strong'),seconds:row.querySelector('span'),
 track:row.querySelector('.castTrack'),fill:row.querySelector('i')
}));
function showEnemyCasts(){
 const active=state==='run'||state==='pause'?enemyCasts(s,elapsed,lead,steps[idx+1]):[];
 castBars.forEach(({row,name,seconds,track,fill},i)=>{
   const current=active[i];
   if(!current){if(!row.hidden)row.hidden=true;return}
   if(row.hidden)row.hidden=false;
   if(name.textContent!==localized(current.name)){
     name.textContent=localized(current.name);
     track.setAttribute('aria-label',current.name+'の詠唱');
   }
   const text=(Math.ceil(current.left*10-1e-8)/10).toFixed(1)+(isEnglish()?'s':'秒');
   if(seconds.textContent!==text){
     seconds.textContent=text;
     track.setAttribute('aria-valuetext',isEnglish()?text+' left':'残り'+text);
   }
   const progress=String(Math.round(current.progress*100));
   if(track.getAttribute('aria-valuenow')!==progress)track.setAttribute('aria-valuenow',progress);
   fill.style.transform='scaleX('+current.progress+')';
 });
}
function showWingStatus(ready,now){
 const msg=$('#wingStatus');
 if(msg.hidden)return;
 let text,warning;
 if(flight){
   const blocked=flight[0].blocked;
   warning=beat===1||!blocked;
   text=beat?'2発目　'+ns(data.c.n)+' → '+ns(-data.c.n)+'（無効化不可）':
     !blocked?'1発目　'+ew(data.c.x)+' → '+ew(-data.c.x):
     elapsed>=wingTiming.hits[0]?'1発目を無効化':'1発目を防げます';
 }else if(cooldown(casts,'guard',now)){
   warning=!guardCoversReturn(casts,stageBase,s);
   text=warning?'1発目までに効果切れ':'1発目を防げます';
 }else{
   warning=!ready;
   text=ready?protectName()+'を今発動':'リターン残り2秒で発動';
 }
 const label=localized(text);
 if(msg.textContent!==label)msg.textContent=label;
 if(msg.dataset.push!==String(warning))msg.dataset.push=warning;
}
function clockText(){
 if(missPrompt.open)return;
 syncBladeView();
 const now=skillTime();
 actionDisplay('sprint',$('#sprint'),now);
 const ready=actionDisplay('guard',$('#protect'),now)&&state==='run'&&canProtect(s,elapsed);
 $('#protect').classList.toggle('recommended',!realMode&&ready);
 showEnemyCasts();
 if(s.lb)limitMeter();
 if(pullUntil){paintPull(performance.now());return}
 if(lead){
   const display=lead.toFixed(1);
   if($('#timer').textContent!==display)$('#timer').textContent=display;
   $('#sec').hidden=false;
   $('#bar').style.transform='scaleX('+(lead/(s.tick===0?bladeCast:leadSeconds))+')';
   return;
 }
 const deadline=flight?wingTiming.hits[beat]:hitAt();
 const remain=Math.max(0,deadline-elapsed);
 const duration=flight?deadline-(beat?wingTiming.hits[0]+wingTiming.travel:0):deadline-(wingPending(s,beat)?s.impact:s.wave&&beat?s.sec*s.wave.split:0);
 showWingStatus(ready,now);
 const display=rate||flight?(s.skill||flight?secondsLeft(deadline,elapsed,10):remain).toFixed(1):'∞';
 if($('#timer').textContent!==display)$('#timer').textContent=display;
 $('#sec').hidden=!rate&&!flight;
 $('#bar').style.transform='scaleX('+(!rate&&!flight?1:remain/duration)+')';
 for(const {node,end} of counters){
   const left=secondsLeft(end,elapsed);
   if(node.textContent!==String(left)){
     node.textContent=left;
     node.classList.toggle('urgent',left<=3);
   }
 }
 if(s.returnIn||s.wave?.axis===1){
   const left=secondsLeft(s.timers.rewind,elapsed);
   if($('#returnSec').textContent!==String(left))$('#returnSec').textContent=left;
   if($('#shield').dataset.ready!==String(!realMode&&ready))$('#shield').dataset.ready=!realMode&&ready;
 }
}
function statusImages(active,i){
 return active.map(name=>{
   const label=name==='rewind'&&s.returnIn?'リターン':names[name];
   const img='<img class="effect" src="./status/'+name+'.png" alt="'+label+'" title="'+label+'" width="20" height="19">';
   if(i===undefined)return img;
   const key=name==='claw'&&data.c.order.indexOf(i)<2?'iceClaw':name;
   const end=s.timers?.[key];
   return end?'<span class="timed">'+img+'<small data-expiry="'+end+'"></small></span>':img;
 }).join('');
}
function badge(i,active,showIcons=true){
 if(realMode)return showIcons?statusImages(active,i):'';
 if(lead)return '—';
 if(s.p5){
   if(!guide&&!demo&&s.kind!=='dodge')return '';
   const cue=towerCue(s,elapsed);
   if(!cue||cue===1&&(i===1||i>=4))return '';
   if(s.kind==='tower'&&!s.n&&cue===2&&i>=4)return '';
   if(cue===1)return i===0?'12時':'1塔目';
   if(wingPending(s,beat))return i===s.line?'線の着弾':i<2?'扇処理済み':currentGuide(i).badge(i);
   return s.badge(i);
 }
 const {l,c}=data,id=current(),pictures=showIcons?statusImages(active,i):'';
 if(['chain','take','water'].includes(id)){
  let tether=l.lines.includes(i);
  return pictures+
    (tether?'<i class="link">'+svg('link')+'</i>線あり':icon('fan')+'扇誘導')
 }
 if(id==='dance')return i===s.baitTank?'無敵受け':'範囲回避';
 if(s.soloMark)return i===s.tank?'単独受け':'7人受け';
 if(id.startsWith('afah'))return '頭割り';
 if(id==='bait')return '誘導';
 if(id==='open')return i<4?'北組':'南組';
 if(id==='place'&&!active.includes('fang'))return pictures+(i<2?(i===0?'左前':'右前'):'中央組');
 // Attack markers belong on the arena and in the personal prompt.
 return '<span class="effects">'+pictures+'</span>'
}
// Fixed gauge samples. Job choices do not modify any mechanic or hitbox.
const sampleHP=[192340,191880,128430,129210,146250,148920,136480,130380];
const settingsKey='eden-p4-jobs-v1';
let localJobs=defaultJobs.slice();
try{
 const saved=JSON.parse(localStorage.getItem(settingsKey));
 if(validJobs(saved))localJobs=saved;
}catch{}
installJobPins();
let jobs=localJobs.slice();
setJobIcons(jobs);
function setJobs(ids,persist=false){
 if(!validJobs(ids))return;
 jobs=ids.slice();setJobIcons(jobs);
 if(persist){
   localJobs=jobs.slice();
   try{localStorage.setItem(settingsKey,JSON.stringify(localJobs))}catch{}
 }
}
function jobIcon(i,numbered=false,id=jobs[i]){
 const title=jobName(id);
 return '<span class="job" title="'+title+'"><job-pin role="img" data-job="'+id+'" aria-label="'+title+'"></job-pin>'+(numbered?'<em aria-hidden="true">'+(i+1)+'</em>':'')+'</span>';
}
function jobOptions(i,selected){
 return choices(i).map(([title,ids])=>'<optgroup label="'+title+'">'+ids.map(code=>
   '<option value="'+code+'" '+(selected===code?'selected':'')+'>'+jobName(code)+'</option>').join('')+'</optgroup>').join('');
}
function members(){
 if(missPrompt.open)return;
 const a=data.c.order.indexOf(me),partner=data.c.order[a^1];
 const mate=!realMode&&!lead&&a<4&&['clocks','aero','holy','head'].includes(s.id)?'<div class="minor">相方 '+roles[partner]+'</div>':'';
 const human=seats();
 const fieldRows=[];
 const active=roles.map((_,i)=>{
   if(lead)return [];
   const list=effects(s.id,data,i,beat,marks.taken.has(i));
   return marks.heads.has(i)?list.filter(k=>k!=='claw'):list;
 });
 const showEffects=active[0].includes('rewind')&&!s.returnIn&&s.id!=='place';
 $('#mini').innerHTML='<b>'+roles[me]+'</b><div class="status">'+badge(me,active[me],false)+'</div>'+mate;
 $('#members').innerHTML=roles.map((r,i)=>{
  const type=i<2?'tank':i<4?'heal':'dps';
  const name=jobName(jobs[i]),short=isEnglish()?jobs[i].toUpperCase():shortName(jobs[i]),hp=sampleHP[i],k=data.c.order.indexOf(i);
  const isDown=i===me?!!damage:visitor()?remoteDown.includes(i):!!occupant(i)?.damage;
  if(!lead&&(fieldChoice.value==='all'||fieldChoice.value==='self'&&i===me)&&(active[i].length||isDown)){
    const hurt=isDown?'<span class="fieldDown">↓低</span>':'';
    const row='<div class="fieldRow'+(i===me?' mine':'')+'"><b>'+r+'</b>'+statusImages(active[i],i)+hurt+'</div>';
    if(i===me)fieldRows.unshift(row);else fieldRows.push(row);
  }
  const mark=isDown?'<span class="down" title="与ダメージ低下">↓低</span>':i===me?'<span class="you">自分</span>':human.includes(i)?'<span class="partyDot" title="参加者">●</span>':'';
  const caption=!realMode&&showEffects&&(guide||demo)?'<span class="assignment '+(k>=4?'blue':'red')+'">'+kinds[k].replace('ション','')+'</span>':'';
  const gauge='<span class="gauge" aria-hidden="true" title="HP・MPは表示例です"><span>'+hp+'</span><span>10000</span></span>';
  const level=human.includes(i)?'<small data-ping="'+i+'">…</small>':'<small>Lv100</small>';
  const ident='<span class="identity"><span class="who">'+level+'<b>'+r+'</b><span>'+short+'</span></span>'+gauge+'<span class="detail">'+caption+mark+'</span></span>';
  const description=name+' '+active[i].map(key=>key==='rewind'&&s.returnIn?'リターン':names[key]).join('、')+(isDown?' 与ダメージ低下':'');
  return '<button class="member '+type+(showEffects?' crystal':'')+'" data-role="'+i+'" aria-pressed="'+(i===me)+'" aria-label="'+r+'を操作" aria-description="'+description+'" title="'+r+' '+name+'">'+jobIcon(i,true)+ident+'<span class="status">'+(lead?'':badge(i,active[i]))+'</span></button>'
 }).join('');
 // The dock shares the party timers and is independent of the camera and guide.
 fieldStatus.classList.toggle('partyView',fieldRows.length>1);
 fieldStatus.innerHTML=fieldRows.join('');
 paintLinks();
 counters=Array.from(document.querySelectorAll('[data-expiry]'),node=>({node,end:Number(node.dataset.expiry)}));
}
// Preserve checkpoint navigation without coaching the next move.
function stageName(step){
 if(!realMode)return step.label;
 if(step.kind==='blade'||step.kind==='tail')return '光塵の剣　'+(step.tick+1)+'発目';
 if(step.kind==='dodge')return '星霊の剣・再発動 '+(step.n+1);
 return ({bait:'アク・ラーイ',open:'アク・ラーイ・着弾',chain:'光と闇の竜詩',
   clocks:'時間結晶',head:'竜頭',wave1:'大波 ①',cross1:'大波 ②',wave2:'大波 ③',
   place:'大波 ④',take2:'スピリットテイカー',return:'リターン'})[step.id]||step.label;
}
function timeline(){
 const chapters=$('#chapter');
 chapters.hidden=!s.p5;
 if(s.p5){
   const points=steps.map((st,j)=>[j,st.tick===0?'光塵 '+st.round:st.kind==='tower'&&!st.n?'片翼 '+st.round:st.kind==='strike'&&!st.n?'星霊 '+st.round:st.lb?.job==='タンク'?'櫃':st.lb?'時間切れ':'']).filter(([,label])=>label);
   if(!chapters.options.length)chapters.innerHTML=points.map(([j,label])=>'<option value="'+j+'">'+label+'</option>').join('');
   chapters.value=String(points.filter(([j])=>j<=idx).at(-1)[0]);
 }
 $('#stepCount').innerHTML='<b>'+String(idx+1).padStart(2,'0')+'</b> / '+String(steps.length).padStart(2,'0');
 const top=list.scrollTop;
 list.innerHTML=steps.map((step,j)=>'<button class="entry '+(results[j]||'')+'" data-jump="'+j+'" aria-current="'+(idx===j)+'" title="この場面から練習"><span class="node"></span><span>'+stageName(step)+'</span><small>'+step.sec.toFixed(1)+'s</small></button>').join('');
 list.scrollTop=top;
 const el=list.children[idx],diff=el.getBoundingClientRect().top-list.getBoundingClientRect().top;
 if(diff<0)list.scrollTop+=diff-9;
 if(diff+el.offsetHeight>list.clientHeight)list.scrollTop+=diff+el.offsetHeight-list.clientHeight+9
}
function neutral(){
 if(s.p5)return s.lb?s.guide(me,shortcut('lb')):({blade:'2本ずつ発動する帯の外で判定を迎えます。',stack:'残る帯を避け、ボスの左右で4人ずつ頭割り。',tail:'外周の帯に注意して次の攻撃に備えます。',tower:'塔の順番と光った翼を確認。扇と線を分けます。',strike:'左右の直線で頭割り。先頭の順番に注意。',dodge:'残った直線を避けてから次の列へ。'})[s.kind];
 const {l,c}=data,id=current();
 if(id==='chain')return '線とウォタガの位置を確認し、塔と扇に分かれてください。';
 if(id==='water')return '光った半面を避け、ウォタガ対象者を中心に4人ずつ頭割り。';
 if(s.taker!==undefined||s.shares||['bait','dance','aero','head','open'].includes(id))return s.guide(me);
 if(id==='place')return '南北の大波を避け、4列目の着弾時にY字で設置。';
 if(id==='return')return 'リターン前にノックバック対策を使ってください。';
 if(s.wave)return 'オレンジの帯を避けてください。'+(s.blast&&beat?'紫の砂時計も同時に発動します。':'');

 return '移動先の点と円が目安です。判定までに担当の処理をしてください。';
}
const protectName=()=>guardName(jobs[me]);
function hint(){
 if(realMode)return '本番モード'+(demo?'　お手本再生':'');
 if(lead){
   if(s.p5){
     const draw=state!=='ready'?'':repeatPattern?'同じ配置で開始。':'開始時に配置を抽選。';
     if(!guide&&!demo)return draw+'白線の位置と最初に光る2本を確認します。';
     if(bladeMethod==='fixed')return draw+(lockChoice.checked?'最初の2本が光ると視点を自動で合わせます。十字の4区画を使います。':'縦の線が左右どちらか、斜めの線が奥になるように視点を合わせます。');
     return draw+(bladeMethod==='idyll'?'次の2本の矢印が進む方向を見て、待機位置を先読みします。':'床が光ったら交点のひし形に入り、広い角度の方へ下がります。');
   }
   const what=s.id==='chain'?'線とウォタガ':s.id==='clocks'?'デバフと攻撃番号':'最初の誘導位置';
   if(state==='ready')return (repeatPattern?'同じ配置で開始します。':'開始時に担当を抽選します。')+'2秒後に'+what+'が表示されます。';
   return 'まもなく'+what+'が表示されます。';
 }
 if(s.kind==='tower'){
   const cue=towerCue(s,elapsed);
   if(!cue)return '最初の塔が出たら、その方向を6時と見ます。';
   if(cue===1){
     if(me===0)return '最初の塔の反対、12時へ。';
     if(me===2||me===3)return '最初の塔へ。翼の発光を確認します。';
     return '最初の塔を6時にして、光る翼を確認します。';
   }
   if(wingPending(s,beat)){
     if(!guide&&!demo)return '線の着弾';
     if(me===s.line)return '線の円範囲を単独で受けてから移動。';
     if(me<2)return '扇処理済み。線の円範囲を避けます。';
     if(!s.n&&me<4)return '線の円範囲が消えたら第1塔の対角へ移動。';
     if(s.n&&me<4)return '線の円範囲を避けます。';
     if(s.n)return s.active.ids.includes(me)?'塔処理済み。線の円範囲を避けます。':'最後の塔が消えるまで中で待機。';
     return currentGuide(me).guide(me);
   }
 }
 if(s.lb){
   const owner=lbWho();
   if(owner<0)return s.lb.job+'LB3はNPCが自動発動。詠唱完了を待ちます。';
   if(owner!==me)return roles[owner]+' が'+s.lb.job+'LB3を担当。詠唱完了を待ちます。';
 }
 if(s.skill&&!rate)return '残り2秒で '+shortcut('guard')+' または「'+protectName()+'」。1発目だけを防ぎます。';
 if(flight){
   if(beat===1)return '2発目は'+protectName()+'が必ず切れ、全員が'+ns(-data.c.n)+'へ吹き飛びます。次はSTの着地点を確認。';
   return flight[0].blocked?'1発目は'+ew(data.c.x)+'から。'+protectName()+'で防ぎます。2発目は'+ns(-data.c.n)+'へ吹き飛びます。':protectName()+(casts.guard===null?'未使用。':'の効果が1発目までに切れます。')+'1発目は'+ew(data.c.x)+'から'+ew(-data.c.x)+'へ、2発目は'+ns(-data.c.n)+'へ吹き飛びます。';
 }
 if(s.intercept?.includes(me)&&marks.heads.has(me)){
   const next=steps[idx+1];
   const where=s.id==='head'?'次の大波に備える。':s.id==='aero'&&me!==next.rush?'ホーリーの頭割りへ。':'無色の砂時計を避ける。';
   return '竜頭処理済み。'+(guide||demo?where:'');
 }
 if(s.id==='wave2'&&marks.taken.has(me))return '青牙は解除済み。南北の大波の2列目を避けてからY字へ。';
 if(s.wave?.axis===0&&marks.taken.has(me))return '青牙は解除済み。オレンジの帯を避ける。'+(s.blast&&beat?'紫の砂時計にも注意。':'');
 return guide||state==='fail'||demo?s.guide(me,shortcut(s.p5?'lb':'guard'),protectName()):neutral();
}
function update(){
 if(missPrompt.open)return;
 $('h1 span').textContent=s.p5?'P5':'P4';
 document.body.classList.toggle('final',!!s.p5);
 document.body.classList.toggle('realMode',realMode);
 practiceTabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 $('#limit').hidden=!s.lb||state==='done'||state==='fail';
 $('#limitInfo').hidden=!s.lb||state==='done'||state==='fail';
 if(!s.lb)limitMeter();
 if(net?.host)lastSend=0;
 const miss=state==='fail',done=state==='done',playing=state==='run',paused=state==='pause';
 const labels={ready:'待機中',run:demo?'お手本':rate?'練習中':'手動練習',pause:'一時停止',fail:'ミス',done:'完了'};
 $('#state').textContent=lead&&playing?'準備中':labels[state]+(s.p5&&!lead&&!done&&!miss?'　'+s.round+'周目':'');
 $('#startLabel').textContent=state==='pause'?'再開':state==='run'&&!rate&&!flight&&!lead?'判定':'開始';
 $('.now').dataset.flag=state;
 $('#title').textContent=miss?failure.error:done?(demo?'お手本終了':'練習終了'):flight?s.label+'　'+(beat+1)+' / 2':s.wave?s.label.split('・')[0]+'　'+(s.wave.first+beat)+' / 4':s.label;
 if(lead)$('#title').textContent=s.p5?(playing?s.label+'　詠唱中':'P5　最終フェーズ'):s.id==='chain'?'光と闇の竜詩':s.id==='clocks'?'時間結晶':'通し練習';
 if(realMode&&!lead&&!miss&&!done)$('#title').textContent=stageName(s);
 if(!miss&&!done&&s.kind==='tower'){
   if(wingPending(s,beat))$('#title').textContent='片翼の線・'+(s.light?'光':'闇');
   else if(!s.n&&towerCue(s,elapsed)>=2)$('#title').textContent='光と闇の片翼・①';
 }
 const passed=results.filter(v=>v==='good').length;
 const checked=results.filter(Boolean).length;
 const summary=misses.length?'ミス記録で原因と位置を確認できます。':damage?'ダメ低あり。被弾記録から場所を確認できます。':streak===steps.length?'一度もミスせずに完走しました。':'同じ配置での再挑戦や、再抽選ができます。';
 $('#detail').textContent=done?(demo?'「お手本設定」で「自分で操作」に切り替えると、同じ配置を練習できます。':passed+' / '+checked+' 場面をノーミスで通過。'+summary):failure?.cause||hint();
 const attack=$('#attack'),slot=marks.slots.indexOf(me);
 attack.hidden=!!lead||!marking(s.id)||!marks.blue||miss||done||((s.returnIn||s.id==='place')&&marks.taken.has(me));
 attack.classList.toggle('taken',marks.taken.has(me));
 attack.innerHTML=attack.hidden?'':'攻撃 <span class="num">'+(slot+1)+'</span>'+(marks.taken.has(me)?'　青牙解除済み':!realMode&&(guide||demo)?'　'+orbLabels[slot]+'の白円':'');
 $('#damage').hidden=!damage;
 $('#damage').title=damage?damage.source+' ／ 被弾記録を確認':'';
 if(pullUntil){
   $('.now').dataset.flag='countdown';
   $('#state').textContent='カウント中';
   const target=done?steps[0]:miss&&failure.retry?steps.find(step=>step.id===failure.retry):s;
   $('#title').textContent=stageName(target||s);
   $('#detail').textContent='立ち位置と担当ロールを確認してください。';
 }
 $('#history').textContent=misses.length?'ミス記録 '+misses.length:'被弾記録'+(historyLog.length?' '+historyLog.length:'');
 $('#float').hidden=!paused&&!done;
 $('#float').textContent=paused?'一時停止':done?(demo?'お手本終了':'練習終了'):'';
 let action=miss?['reset',flight?(flight[0].blocked?'Y字設置から再挑戦':'リターンから再挑戦'):'ここから再挑戦']:done?['reset','もう一度']:paused?['play','再開']:playing?(rate||flight||lead?['pause','一時停止']:['check','位置を判定']):['play',demo?'お手本再生':repeatPattern?'同じ配置で開始':lead?'練習開始':'ここから開始'];
 if(miss&&failure.retry==='wave2')action=['reset','白円回収から再挑戦'];
 if(awaitingParty&&playing)action=['pause','仲間が白円を回収中'];
 btn.innerHTML=icon(action[0])+action[1];
 $('#wingStatus').hidden=realMode||(!flight&&!s.returnIn)||miss||done||!!lead;
 $('#shield').hidden=(!s.returnIn&&s.wave?.axis!==1)||done;
 $('#returnLabel').textContent=s.returnIn?'リターンまで':'リターン設置まで';
 const art=protectName()==='堅実魔'?'surecast':'arms-length';
 const src='./status/'+art+'.png';
 if($('#protectIcon').getAttribute('src')!==src)$('#protectIcon').src=src;
 const protectTitle=protectName()+' ['+shortcut('guard')+']';
 $('#protect').setAttribute('aria-label',protectTitle);
 showStreak();
 $('#realMode').setAttribute('aria-checked',realMode);
 $('#guide').disabled=realMode;
 $('#guide').setAttribute('aria-checked',!realMode&&guide);
 $('#bladePref').hidden=realMode||!s.p5;
 $('#lockPref').hidden=realMode||!s.p5||bladeMethod!=='fixed';
 $('#setup span').textContent=demo?'お手本設定':Object.keys(opts).some(k=>['cardinal','blade','source','firstTower','wing','secondTower'].includes(k)===!!s.p5&&opts[k]!==defaults[k])?'条件を変更':'パターン設定';
 members();timeline();clockText();roomControls();
}
function action(counted=false){
 if(missPrompt.open||pullUntil||dialog.open||follower())return;
 if(net?.cloud){if(state==='run')pause();else input({type:'start'});return}
 if(state==='run'){
  if(lead||rate||flight||awaitingParty){pause();return}
  if(s.skill&&!demo&&!guard&&!canProtect(s,elapsed)){
    elapsed=s.returnIn-2;clockText();return
  }
  if(s.lb&&lbUsed<0&&elapsed<s.sec*(s.lb.min+.06)){
    elapsed=s.sec*(s.lb.min+.06);
    if(lbWho()<0)issueLB(-1);
    else{clockText();toast(shortcut('lb')+' またはボタンでLB3を発動');return}
  }
  elapsed=hitAt();
  if(demo&&!walk)live=(s.kind==='tower'||s.id==='dance')?tween(origin,s.aim[me],elapsed/s.sec,me):[...s.aim[me]];
  judge();return;
 }
 if(state==='fail'){
   const target=failure.retry||(flight&&(flight[0].blocked?'place':'return'));
   const retry=target?steps.findIndex(step=>step.id===target):idx;
   ready(retry,true);return;
 }
 if(state==='done'){resetRun();ready(0)}
 if(state==='ready'){startAttempt(counted===true);return}
 last=performance.now();state='run';update();ping(560)
}
function pause(){
 if(missPrompt.open)return;
 if(net?.cloud&&net.owner){clearInput();if(state==='run')input({type:'pause'});return}
 if(visitor()){clearInput();input({type:'stop'});return}
 if(state==='run'){
   state='pause';clearInput();
   for(const a of guests.values())a.dir=[0,0];
   update();
 }
}
// This dialog is deliberately independent of the settings dialog. The latter
// pauses the host, whereas a local miss must never send a room pause or a retry.
function closeMiss(){
 if(missPrompt.open)missPrompt.close();
}
function missReason(stage,event){
 const group=stage.shares?.find(g=>g.ids.includes(me));
 if(group?.error===event.error){
   if(group.target===me)return '自分の頭割り範囲に必要な人数が集まりませんでした';
   if(stage.id==='water')return 'どちらのウォタガの範囲にも入っていません';
   return roles[group.target]+'の頭割り範囲から外れました';
 }
 return ({
  '担当の塔に入ってください':'担当の塔に入っていません',
  'ウォタガを4人ずつで受けてください':'ウォタガの人数が4人ずつに分かれていません',
  'リターンの設置位置を確認':'リターンの記録位置がY字の担当範囲から外れています',
  '担当する直線の中に入ってください':'担当の直線範囲に入っていません',
  '誘導タンクを最遠にして円範囲を離してください':'誘導タンクが最遠になっていないか、味方が円範囲に入っています'
 })[event.error]??event.error;
}
// Keep sentence boundaries in both languages. Japanese soft breaks are
// presentation-only and never alter the incident log or network message.
function missLines(message){
 const text=message.replace(/。(?=.)/g,'。\n').split('\n').map(localized).join('\n');
 // Keep each tether pair and its measured distance on the same line.
 const lines=text.includes('↔')?text.replace(/。(?=\n|$)/,'').split(' / ').join('\n'):text;
 if(isEnglish())return lines;
 return lines.replace(/(自分の頭割り範囲に|ウォタガの人数が|どちらのウォタガの範囲にも|リターンの記録位置が|鎖の相手とはそれぞれ|の頭割り範囲から|のテイカーに |ゲージの点灯中に|ホットバー中央のLB3ボタンか|、)/g,'$1\u200b')
   .replace(/(\d)〜(\d)/g,'$1\u2060〜\u2060$2');
}
function showMiss(event){
 if(missPrompt.open||demo)return;
 const stage=steps[event.index];
 resetMotion();analog=[0,0];lastDir=[0,0];
 if(visitor()&&state==='run')input({type:'stop'});
 toast('');ping(164,.2);
 $('#missStage').textContent=[roles[me],stageName(stage)].map(localized).join('\u00a0·\u00a0');
 $('#missReason').textContent=missLines(missReason(stage,event));
 const detail=event.cause&&event.cause!==event.error?String(event.cause):'';
 $('#missCause').hidden=!detail;
 $('#missCause').textContent=detail?missLines(detail):'';
 $('#missNote').textContent=missLines(state==='done'||event.index===steps.length-1&&event.elapsed>=stage.sec-1e-7?
   '続けると練習結果を表示します。':net?'自分の画面だけ停止中です。続けるとルームの現在の場面に戻ります。':'一時停止中です。続けるとここから再開します。');
 missPrompt.showModal();
 missPrompt.scrollTop=0;
}
function continueMiss(){
 if(!missPrompt.open)return;
 closeMiss();
 // Discard elapsed wall time in solo. Online, snapshots continued arriving
 // and the peer host continued running the authoritative encounter.
 last=performance.now();lastRender=0;
 if(visitor()){
   syncGuestTime(last);
   visual=lastPoses;
 }
 update();
 if(!dialog.open)game.focus({preventScroll:true});
}
$('#continueMiss').onclick=continueMiss;
missPrompt.addEventListener('cancel',e=>e.preventDefault());
function noteMiss(info,index=idx,part=beat,time=elapsed){
 const event=rememberMiss(misses,index,part,time,info);
 if(!event)return;
 logFailure(event,index);
 results[index]='bad';
 if(!visitor())streak=0;
 if(personalMiss(event,me))showMiss(event);
}
function chainMarks(){
 return chainPhase(s,elapsed)?misses.find(e=>e.brokenChains)?.brokenChains:undefined;
}
// Solo and the room host use the same live NPC positions as the board.
function checkChains(){
 if(demo||lead||state!=='run'||chainPhase(s,elapsed)!=='active'||chainMarks())return;
 const poses=botStart.map((p,i)=>botPose(p,i,elapsed/s.sec));
 const broken=chainFailure(data.l,poses);
 if(broken){noteMiss({...broken,positions:poses.map(p=>p.slice())});update()}
}
function judge(){
 if(state!=='run')return;
 checkChains();
 if(s.lb&&lbUsed<0&&lbWho()>=0){
   noteMiss({failedRole:lbWho(),failedPoint:null,error:s.lb.job+'LB3が未発動',cause:roles[lbWho()]+' がゲージの点灯中にホットバー中央のLB3ボタンか設定したキーで発動します。'});
 }
 sampleBlade();
 if(demo&&s.skill)casts.guard=skillTime()-2;
 guard=remaining(casts,'guard',skillTime())>0;
 pickUp(live);
 const check=wingCheck(s,beat);
 const group=botStart.map((p,i)=>botPose(p,i,elapsed/s.sec));
 if(!demo&&!flight&&!awaitingParty){
   const outcome=resolve(check,live,me,guard,beat,marks,damage,group,stackParty);
   if(outcome.error)noteMiss({...outcome,failedRole:me,failedPoint:live});
   if(outcome.hit)addHit(outcome.hit);
   judgeGuests(group,check);
 }
 // An early manual confirmation must not make uncollected circles vanish.
 if(!rate&&s.pickup&&beat===1&&walk.pending()){
   awaitingParty=true;resetMotion();update();return;
 }
 awaitingParty=false;
 if((s.wave||s.kind==='tower'&&s.line!=null)&&!beat){beat=1;tock=-1;ping(660);update();return}
 if(!demo){
   const hurt=damage?.index===idx||Array.from(guests.values()).some(a=>a.damage?.index===idx);
   if(results[idx]!=='bad')results[idx]=hurt?'hurt':'good';
   streak=results[idx]==='good'?streak+1:0;
 }
 if(idx===steps.length-1){records.complete();state='done';resetMotion();ping(960,.42);update();return}
 const prev=s,lastPos=live;
 stageBase+=s.sec;

 if(prev.id==='place'){
   returnPoint=[...lastPos];
   if(!realMode&&damage?.index!==idx)toast('リターン設置　青い円が戻り先です');
 }
 flyFrom=null;groupFrom=null;
 idx++;s=steps[idx];lbUsed=-1;stackNpcs=[];
 if(prev.id==='bait')s=afterBait(s,group);
 if(s.soloMark){
   // Take the snapshot once. Later movement cannot swap the two stacks.
   const initial=prev.pos.map((p,i)=>[...(i===me?lastPos:group?.[i]??p)]);
   const anchor=prev.id==='dance'?prev.baitTank:1;
   s=akhMorn(s.tank+1,initial[anchor]);
   s.initial=initial;
 }
 stackParty=null;guideSince=0;
 if(s.tick===0){
   // Keep the action clock continuous while the next round casts.
   lead=bladeCast;stageBase+=lead;
   facing=null;faceParty(steps,s.round,null);
 }
 // Carry actual positions across checkpoints, including early manual advances.
 botStart=group.map(p=>[...p]);
 walk=isWalkStep(s)?walk||beginWalk():null;
 elapsed=0;beat=0;guard=remaining(casts,'guard',stageBase)>0;tock=-1;
 if(!(prev.strips&&s.strips)&&!(prev.kind==='tower'&&s.kind==='tower')&&(!walk||!isWalkStep(prev)))dest=null;
 flight=null;
 live=lastPos;
 if(s.initial&&prev.id!=='open')live=[...s.initial[me]];
 if(s.knock){
   groupFrom=prev.launch;
   for(const i of s.knock)botStart[i]=resumeLanding(prev,i,group[i],group);
   if(s.knock.includes(me))live=botStart[me];
 }
 if(s.back){
   live=[...(returnPoint||s.back[me])];
   flight=wingPath(live,data.c,remaining(casts,'guard',stageBase));
   resetMotion();
   if(!flight[0].blocked){toast(protectName()+(casts.guard===null?'未使用':'の効果が1発目までに切れます'));ping(185,.2)}
 }
 if((rate||flight)&&(s.knock?.includes(me)||s.back)){
   flyFrom=lastPos;flyTo=live;
 }
 if(s.back)botStart=s.back;
 nextActors(prev,group);
 origin=[...live];ping(760);update();
}
function activateLB(){
 if(!s.lb||state!=='run'||lbWho()!==me||lbUsed>=0)return;
 if(visitor())input({type:'lb',idx});else issueLB(me);
}
function bounded(p){
 // Grazing sweeps can reach only the outermost part of the arena.
 return boundPoint(p,s);
}
const readPad=padReader();
let analog=[0,0],padConnected=false,padStatus='',padDrift=false;
let lastDir=[0,0],sentAt=0,controllerBlocked=false;
function direction(){
 if(mouseForward||autoRun)return camera.forward;
 if(!keys.size)return camera.dir(...analog);
 let x=0,y=0;
 for(const id of new Set(keys.values())){const [dx,dy]=vectors.get(id);x+=dx;y+=dy}
 const m=Math.max(1,Math.hypot(x,y));
 return camera.dir(x/m,y/m);
}
function controller(now){
 const active=!dialog.open&&!document.hidden&&document.hasFocus();
 let pads=[];
 if(navigator.getGamepads&&!controllerBlocked){
   try{pads=navigator.getGamepads()}catch{controllerBlocked=true}
 }
 const pad=readPad(pads,now,active,bindings.pad,!!s.lb);
 if(missPrompt.open){
   if(pad.go)continueMiss();
   return;
 }
 const status=controllerBlocked?'パッド入力を利用できません':pad.connected?padHint:pad.unsupported?'パッドが標準配列に未対応です':'';
 if(status!==padStatus){
   padStatus=status;
   $('#padGuide').classList.toggle('connected',pad.connected);
   $('#padGuide th').title=status||'コントローラー';
   if(active&&padConnected&&!pad.connected){pause();toast('コントローラーが切断されました')}
   else if(active&&status)toast(status);
   padConnected=pad.connected;
 }
 if(pad.reset)camera.reset();
 if(pad.focus&&live)camera.focus(live);
 if(pad.yaw)camera.view.spin(pad.yaw);
 if(pad.zoom!==1)camera.view.scale(pad.zoom);
 if(pullUntil){
   if(pad.pause)cancelPull();
   return;
 }
 if(pad.pause)pause();
 else if(pad.phase){
   if(follower())toast('練習タブの切り替えはホストが操作します');
   else{
     nextPracticeTab(practiceTabs,mode)?.click();
     // A stick already tilted during a tab change must return to neutral
     // before it can start the newly selected drill.
     padDrift=pad.dir.some(Boolean);analog=[0,0];
     return;
   }
  }else if(pad.retry&&!follower()){
   if(net?.cloud){input({type:'jump',idx:practiceStart,repeat:true});return}
   const start=practiceStart;
   steps=build(mode,data,bladeMethod);resetRun();ready(start,false,true);
   toast('同じ配置でやり直し');
 }else if(pad.go&&(state!=='run'||!rate&&!flight&&!lead&&!awaitingParty))action();
 if(pad.lb)activateLB();
 if(pad.guard)useAction('guard');
 if(pad.sprint)useAction('sprint');
 const moved=pad.dir.some(Boolean);
 if(!demo&&!flight&&!awaitingParty&&!padDrift&&moved&&state==='ready'&&!visitor())action();
 if(moved&&!padDrift)stopMouse();
 padDrift=moved;
 analog=state==='run'&&!demo&&!flight&&!awaitingParty?pad.dir:[0,0];
 if(visitor()&&state==='run'){
   const d=direction(),stop=!d.some(Boolean);
   if((stop||!lastDir.some(Boolean)||now-sentAt>(net?.cloud?100:32))&&(Math.abs(d[0]-lastDir[0])>.006||Math.abs(d[1]-lastDir[1])>.006||stop&&lastDir.some(Boolean)))sendKeys();
 }else lastDir=[0,0];
}
function movement(dt){
 const [x,y]=direction(),speed=runBudget(dt,casts);
 if(x||y){live=bounded([live[0]+x*speed,live[1]+y*speed]);dest=null}
 else if(dest){
   live=approach(live,dest,speed);
   if(live===dest)dest=null;
 }
}
function tween(start,end,t,i){
 if(i===s.earlyWind)return windRunPose(s,start,t*s.sec);
 if(s.id==='chain')return chainPose(start,end,t*s.sec);
 if(s.id==='dance')return approach(start,end,moveSpeed*t*s.sec);
 if(s.kind==='tower')return towerActor(s,steps[idx+1],beat,t*s.sec,i,start,approach);
 if(s.lines){
   // Start on the flash, with the same speed cap as player movement.
   const budget=Math.max(0,t*s.sec-guideSince-.07);
   return approach(start,end,bladeSpeed*budget);
 }
 const f=Math.min(1,Math.max(0,(t-.105-(i%3)*.018)/.59));
 return mix(start,end,f*f*(3-2*f))
}
function botPose(p,i,q){
 if(i===me)return live;
 const remote=occupant(i);if(remote)return remote.p;
 if(stackNpcs[i])return stackNpcs[i];
 if(walk)return walk.poses[i];
 // The other seven players mitigate only the first push and land with us.
 if(flight)return mix(p,s.pos[i],wingProgress(elapsed,1));
 if(groupFrom&&s.knock.includes(i)){
   if(elapsed<.42)return mix(groupFrom,p,1-Math.pow(1-elapsed/.42,3));
   return tween(p,s.pos[i],(elapsed-.42)/(s.sec-.42),i);
 }
 return tween(p,s.pos[i],q,i);
}
function updateFlight(){
 if(elapsed<.42)return;
 const {point,fall,index,source}=wingFrame(flight,elapsed);
 live=point;
 if(index!==beat){beat=index;tock=-1;update()}
 if(fall){
   const reason=flight[0].blocked?'2発目は防げません。Y字の設置位置をもう少し'+ns(data.c.n)+'寄りに。':(casts.guard===null?'':'効果時間が足りません。')+'リターン残り2秒から '+protectName()+'で1発目を防ぎます。';
   noteMiss({failedRole:me,failedPoint:point,error:(index+1)+'発目で場外へ',cause:source+'からのノックバックで落下。'+reason});
 }
}
function advanceSegment(dt){
 frameStart=skillTime();
 if(lead){
   // The lead-in is separate from all mechanic and status timers.
   lead=lead-dt<1e-9?0:lead-dt;
   guard=remaining(casts,'guard',skillTime())>0;
   if(!demo)movement(dt);
   moveGuests(dt);
   if(!lead){origin=[...live];ping(810);update()}else clockText();
 }else{
   const manualLimit=s.kind==='tower'?Math.max(elapsed,hitAt()-.05):s.lb?s.sec*(s.lb.min+.08):s.skill?Math.max(elapsed,s.returnIn-2):Math.min(hitAt(),s.sec*(s.orbit||s.id==='dance'?1:.85));
   const before=live,previousTime=elapsed,oldCue=guideCue();
   elapsed=(rate||flight)?Math.min(hitAt(),elapsed+dt):Math.min(manualLimit,elapsed+dt*(s.returnIn?1:2));
   if(demo&&canProtect(s,elapsed)&&casts.guard===null)casts.guard=stageBase+s.returnIn-2;
   guard=remaining(casts,'guard',skillTime())>0;
   if(s.lb&&lbWho()<0&&elapsed/s.sec>=s.lb.min+.05&&lbUsed<0)issueLB(-1);
   if(walk){
     const changed=walk.advance(s,dt);
     if(demo)live=walk.poses[me];
     else if(!awaitingParty)movement(dt);
     if(changed){if(demo)update();else members()}
   }
   else if(flyFrom&&elapsed<.42)live=mix(flyFrom,flyTo,1-Math.pow(1-elapsed/.42,3));
   else if(flight)updateFlight();
   else if(demo){live=tween(origin,s.aim[me],elapsed/s.sec,me);}
   else{if(flyFrom){live=flyTo;flyFrom=null}movement(dt)}
   if(state==='run')moveGuests(dt,previousTime);
   if(!demo&&s.shares)advanceStackNpcs(s,botStart,stackNpcs,i=>i===me||!!occupant(i),elapsed,dt);
   checkChains();
   if(rate&&elapsed>=bladeSample(s)-1e-8)sampleBlade();
   if(s.earlyWind!=null&&s.earlyWind!==me&&!occupant(s.earlyWind)&&marks.botWind(s,botStart,previousTime,elapsed))members();
   pickUp(before,previousTime);
   if(guideCue()!==oldCue)update();else clockText();
   if(awaitingParty){if(!walk.pending())judge()}
   else if(rate||flight){
    const sec=secondsLeft(flight?wingTiming.hits[beat]:hitAt(),elapsed);
    if(sec<=3&&sec!==tock&&sec>0){ping(sec===1?710:490,.06);tock=sec}
    if(elapsed>=hitAt()-1e-9)judge()
   }
 }
}
function positionOK(poses){
 if(s.intercept?.includes(me))return marks.heads.has(me);
 const target=currentGuide(me);
 if(target!==s)return !assess(target,live,me,guard)&&!areaHits(target,live,me).length;
 return !assess(wingCheck(s,beat),live,me,guard,s.id==='place'?1:beat,undefined,poses);
}
let lastRender=0;
function frame(now){
 controller(now);
 if(pullUntil){
   if(!visitor()&&now>=pullUntil){
     pullUntil=0;
     if(dialog.open)dialog.close();
     action(true);
   }else paintPull(now);
 }
 if(net&&now>=nextLinkPaint){nextLinkPaint=now+500;paintLinks()}
 if(visitor()){if(!missPrompt.open)drawGuest(now);requestAnimationFrame(frame);return}
 // Spend the whole foreground frame budget. Split at each hit so neither a
 // slow frame nor a speed change grants extra time before the snapshot.
 let budget=Math.min(1,Math.max(0,(now-last)/1000))*(rate||1);
 last=now;
 while(state==='run'&&!dialog.open&&(net||!missPrompt.open)&&budget>1e-9){
   const toSample=bladeSample(s)-elapsed;
   const deadline=lead||(rate&&Number.isFinite(toSample)&&toSample>1e-8?toSample:0)||((rate||flight)&&!awaitingParty?hitAt()-elapsed:Infinity);
   // Switching from manual while parked on a hit resolves that beat once.
   if(deadline<=0){judge();continue}
   const dt=Math.min(budget,.1,deadline,lead?Infinity:untilChain(s,elapsed)/(rate?1:2));
   advanceSegment(dt);
   budget-=dt;
 }
 if(!net&&missPrompt.open){requestAnimationFrame(frame);return}
 if(state==='run'||camera.dragging||now-lastRender>30){
  const q=elapsed/s.sec;
  const poses=botStart.map((p,i)=>botPose(p,i,q));
  lastPoses=poses;streamView(now,poses);
  if(missPrompt.open){requestAnimationFrame(frame);return}
  const target=state!=='done'&&!flight;
  const show=target&&(guide||demo);
  const inside=positionOK(poses);
  render({realMode,camera:camera.begin(live),preparing:!!lead,s,me,data,steps,idx,poses,dest,q,beat,time:now,guard,marks,damage,flight,returnPoint,target,miss:state==='fail',brokenChains:chainMarks()??failure?.brokenChains,show,inside});
  lastRender=now;
 }
 requestAnimationFrame(frame)
}
function moveTo(e){
 if(missPrompt.open||pullUntil)return;
 if(flight&&state==='ready'&&!dialog.open){action();return}
 if(demo||flight||awaitingParty||dialog.open||state==='pause'||state==='done'||state==='fail')return;
 const p=camera.world(e);if(!p||Math.hypot(...p)>108)return;
 stopMouse();
 if(visitor()){if(state==='run')input({type:'move',dest:bounded(p)});return}
 if(state==='ready')action();
 if(rate)dest=bounded(p);else{live=bounded(p);dest=null;pickUp(live);checkChains()}
}
camera.controls(moveTo,runMouse);
document.addEventListener('keydown',e=>{
 if(missPrompt.open){
   if(e.code==='Tab')return;
   if(!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&
      (['Enter','NumpadEnter','Space'].includes(e.code)||p4Keys.get(keyCode(e))==='go')){
     e.preventDefault();
     if(!e.repeat)continueMiss();
   }
   return;
 }
 if(dialog.open||e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target.isContentEditable||e.target.closest('input,textarea,select'))return;
 const code=keyCode(e);
 const id=s.lb&&p5Keys.get(code)==='lb'?'lb':p4Keys.get(code);
 if(pullUntil){
   if(id==='pause'&&!e.repeat){e.preventDefault();cancelPull()}
   return;
 }
 if(!id)return;
 if(e.code==='Enter'&&e.target.closest('button:focus-visible'))return;
 e.preventDefault();
 if(vectors.has(id)){
   if(demo||flight||awaitingParty||(e.repeat&&state!=='run'))return;
   if(state==='ready')action();
   if(state==='run'&&!keys.has(e.code)){stopMouse();keys.set(e.code,id);sendKeys()}
   return;
 }
 if(id==='turnLeft'||id==='turnRight')camera.view.spin((id==='turnRight'?1:-1)*Math.PI/12);
 if(id==='zoomFar'||id==='zoomNear')camera.view.scale(id==='zoomNear'?1.12:1/1.12);
 if(e.repeat)return;
 if(id==='reset')camera.reset();
 if(id==='sprint'||id==='guard')useAction(id);
 if(id==='go')action();
 if(id==='lb')activateLB();
 if(!follower()&&id==='restart')newSet(e.shiftKey?'同じ配置でリセット':'練習開始時に再抽選します',false,e.shiftKey);
 if(id==='pause')pause();
});
document.addEventListener('keyup',e=>{if(keys.delete(e.code))sendKeys()});
window.addEventListener('blur',()=>{analog=[0,0];lastDir=[0,0];if(!net||visitor())pause();else clearInput()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('#members').onclick=e=>{const b=e.target.closest('[data-role]');if(b)chooseRole(Number(b.dataset.role))};
function jumpTo(index){
 if(follower())return;
 if(net?.cloud){input({type:'jump',idx:index});return}
 streak=0;ready(index);
}
list.onclick=e=>{const b=e.target.closest('[data-jump]');if(b)jumpTo(Number(b.dataset.jump))};
btn.onclick=action;
$('#reset').onclick=e=>newSet(e.shiftKey?'同じ配置でリセット':'練習開始時に再抽選します',false,e.shiftKey);
$('#roll').onclick=()=>newSet('配置を再抽選しました');
$('#useLB').onclick=activateLB;
$('#chapter').onchange=e=>{e.target.blur();jumpTo(Number(e.target.value))};
$('#speed').onchange=e=>{rate=Number(e.target.value);e.target.blur();if(net?.cloud&&net.owner)input({type:'speed',rate});update()};
fieldChoice.onchange=()=>{
 fieldChoice.blur();
 try{localStorage.setItem(fieldKey,fieldChoice.value)}catch{}
 members();clockText();
};
routeChoice.onchange=()=>{
 routeChoice.blur();
 if(!bladeMethods.includes(routeChoice.value))return;
 bladeMethod=routeChoice.value;
 // Start the next walk at the displayed positions even when switching
 // while paused. A route change never changes a human's position or time.
 if(!visitor()&&s.kind==='blade'){
   botStart=lastPoses.map(p=>[...p]);
   if(demo)origin=[...live];
   guideSince=elapsed;
 }
 setBladeGuide(steps,bladeMethod);
 if(net?.cloud&&net.owner)input({type:'route',method:bladeMethod});
 saveGuide();update();
};
lockChoice.onchange=()=>{lockChoice.blur();saveGuide();update()};
$('#realMode').onclick=()=>{
 realMode=!realMode;
 if(state==='run'||state==='pause')beginStats(false);
 saveDisplay();
 $('#realMode').blur();
 update();
};
$('#guide').onclick=()=>{guide=!guide;saveDisplay();update()};
$('#sound').onclick=()=>{
 sound=!sound;let b=$('#sound');b.innerHTML=icon(sound?'sound':'mute');b.title=sound?'効果音をオフ':'効果音をオン';b.setAttribute('aria-label',b.title);ping(680,.17)
};
practiceTabs.forEach(el=>el.onclick=()=>{
 if(mode===el.dataset.mode)return;
 mode=el.dataset.mode;
 const url=new URL(location.href);
 if(mode==='p5')url.searchParams.set('phase','5');else url.searchParams.delete('phase');
 history.replaceState(null,'',url);
 newSet('',false)
});
function modal(title,content,foot){
 pause();$('#dialogTitle').textContent=title;$('#content').innerHTML=content;$('#dfoot').innerHTML=foot;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}};
function showHistory(){
 modal(misses.length?'ミス記録':'ダメ低の被弾記録',(misses.length?'<h3>今回の練習</h3><div id="pullMisses"></div><h3>ダメ低の被弾記録</h3>':'')+'<p>'+(historyLog.length?'上が北です。オレンジの × が被弾位置です。このブラウザの直近20件を新しい順に表示します。':'ダメ低の記録はまだありません。')+'</p>',
 '<button class="primary" id="back">閉じる</button>');
 $('#back').onclick=()=>dialog.close();
 for(const e of misses){
   const row=document.createElement('div'),stage=steps[e.index];
   row.className='record incident';
   row.innerHTML='<div class="map"><i></i></div><div><small></small><strong></strong><span></span></div>';
   const linked=e.brokenChains?[...new Set(e.brokenChains.flat())]:[e.failedRole];
   const point=e.failedPoint??e.positions?.[linked.includes(me)?me:linked[0]];
   if(Array.isArray(point)&&point.length===2&&point.every(Number.isFinite)){
     const pin=row.querySelector('i');
     pin.style.left=(50+point[0]/2)+'%';pin.style.top=(50+point[1]/2)+'%';
   }else row.querySelector('.map').hidden=true;
   row.querySelector('small').textContent=[linked.map(i=>roles[i]).join(' / '),(stage.round?'P5 #'+stage.round+' · ':'')+localized(stage.label),Number(e.elapsed).toFixed(1)+'s'].join(' · ');
   row.querySelector('strong').textContent=localized(e.error);
   row.querySelector('span').textContent=e.cause?localized(e.cause):'';
   $('#pullMisses').append(row);
 }
 for(const {point:[x,y],role,source,step} of historyLog){
   const row=document.createElement('div');
   row.className='record';
   row.innerHTML='<div class="map"><i></i></div><div><strong></strong><br><small></small></div>';
   const pin=row.querySelector('i');
   pin.style.left=(50+x/2)+'%';pin.style.top=(50+y/2)+'%';
   row.querySelector('strong').textContent=roles[role]+'　'+source;
   row.querySelector('small').textContent=step+' ／ '+(Math.hypot(x,y)<2?'中央':(Math.abs(x)>1?ew(x)+(Math.abs(x)/5).toFixed(1)+'m ':'')+(Math.abs(y)>1?ns(y)+(Math.abs(y)/5).toFixed(1)+'m':''));
   $('#content').append(row);
 }
}
$('#damage').onclick=$('#history').onclick=showHistory;
$('#raidStats').onclick=()=>showReport({
 records,mode,dialog,modal,canJump:!net,
 tab:practiceTabs.find(b=>b.dataset.mode===mode).textContent.trim(),
 jump:index=>{
   if(!steps[index]||net)return;
   dialog.close();streak=0;ready(index,false,true);
 }
});
$('#keySettings').onclick=()=>{
 clearInput();analog=[0,0];
 editBindings(dialog,modal,bindings,(next,stored)=>{
   bindings=next;showBindings();update();
   game.focus({preventScroll:true});
   toast(stored?'キー設定を保存しました':'保存できないため、このページを開いている間だけ反映します');
 });
};
$('#mouseSettings').onclick=()=>{
 const row=(title,id,options)=>'<div class="pref"><label for="'+id+'">'+title+'</label><div class="select"><select id="'+id+'">'+
   options.map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join('')+'</select></div></div>';
 modal('マウス設定',`
 <p>左ドラッグで視点だけを回し、右ドラッグで自分の向きも変えます。左右同時押しで前進し、ホイールクリックでオートランを切り替えます。</p>
 ${row('回転方法','mouseMode',[[0,'左右に動かす'],[1,'円を描く']])}
 ${row('回転感度','mouseSpeed',sensitivitySteps.map(n=>[n,n+'%']))}
 ${row('回転方向','mouseInvert',[[0,'標準'],[1,'反転']])}
 ${row('左クリックで移動','mouseClick',[[0,'オフ'],[1,'オン']])}
 <p>円を描く場合は、盤面の中心を囲むようにドラッグしてください。設定はこのブラウザーに保存されます。</p>`,
 '<button id="defaultMouse" class="fine">初期設定に戻す</button><button class="primary" id="saveMouse">保存</button>');
 function fill({speed,invert,circular,clickMove}){
   $('#mouseSpeed').value=speed;$('#mouseInvert').value=+invert;
   $('#mouseMode').value=+circular;$('#mouseClick').value=+clickMove;
 }
 fill(camera.settings);
 $('#defaultMouse').onclick=()=>fill(mouseDefaults);
 $('#saveMouse').onclick=()=>{
   camera.configure({speed:Number($('#mouseSpeed').value),invert:$('#mouseInvert').value==='1',
     circular:$('#mouseMode').value==='1',clickMove:$('#mouseClick').value==='1'});
   dialog.close();
 };
};
$('#help').onclick=()=>{
 if(isEnglish()){
   modal('How to practice',englishHelp({key,padKey,shortcut,statusImages,names,localized,cloudEndpoint}),'<button class="primary" id="got">Close</button>');
   $('#got').onclick=()=>dialog.close();return;
 }
 modal('練習のしかた',`
 <h3>視点と移動</h3>
 <p>左ドラッグは視点だけ、右ドラッグは自分の向きと視点を回します。金色の矢印が自分の向きです。左右同時押しで前進。ホイールクリックでオートランを開始し、もう一度押すか移動キーで解除します。</p>
 <p>ホイールでズーム、中央ボタンドラッグで表示位置を移動。${key('turnLeft')}・${key('turnRight')} でも視点を回せます。${key('reset')} か方位ボタンで北を上に戻し、全体を表示します。盤面の「マウス設定」で感度、反転、円を描く回転、左クリック移動を変更できます。視点は各自で操作できます。</p>
 <p>タッチ操作ではタップで移動し、2本指で回転・拡大縮小・平行移動ができます。</p>
 <p>光塵の剣で移動ガイドをオンにすると、上部に基準点へ向かう2本の発生方向が出ます。上下左右は現在の画面が基準です。矢印は帯の進む方向を示します。</p>
 <h3>コントローラー</h3>
 <p>標準配列のゲームパッドを接続し、この画面でボタンを押すと認識します。左スティックで移動します。右スティックは左右でカメラを回転します。${padKey('zoomFar')}・${padKey('zoomNear')} で縮小・拡大、${padKey('focus')} で自分を中央に、${padKey('reset')} で北向きに戻せます。</p>
 <p>${padKey('go')} で開始・再開・手動判定、${padKey('pause')} で一時停止、${padKey('retry')} で同じ配置の開始位置に戻ります。${padKey('phase')} を押すたびに、光と闇の竜詩 → 時間結晶 → P4通し → P5 → 光と闇の竜詩の順に切り替わります。ルームではホストが進行を操作します。</p>
 <p>${padKey('guard')} でアムレン・堅実魔、${padKey('lb')} でLB3、${padKey('sprint')} でスプリント。アムレン・堅実魔とLB3が同じボタンの場合、LBの場面ではLB3が優先されます。</p>
 <h3>金色の矢印が付いているのが自分です</h3>
 <p>パーティから担当を選択し、「練習開始」を押してください。ソロではほかの7人が自動で動きます。初期表示は上が北です。</p>
 <p>フィールドマーカーは<a href="https://tuufless.github.io/xivjp/ultimates/fru/#markers" target="_blank" rel="noopener noreferrer">XIVJPの配置</a>に合わせ、中心から10mの円周上に北から時計回りで A・1・B・2・C・3・D・4 と並べています。</p>
 <p><strong>本番モード</strong>　P4とP5で移動先の点・円、ガイド線、先読み表示、担当や動き方のヒントを隠します。視点固定式でもカメラは手動です。敵の詠唱、攻撃予兆、デバフ、頭割りや攻撃番号は残ります。設定はブラウザに保存され、ルームでは自分の画面だけに適用されます。本番モードをオフにすると元のガイド設定に戻ります。</p>
 <p>本番モードで先頭からミスもダメ低もなく完走すると連続成功に加算します。練習設定の「ミス分析」で現在と最高の連続成功数、成功率、場面ごとのミスと位置を確認できます。記録は練習タブごとにブラウザに保存します。</p>
 <p>立ち位置が自由な場面では水色の点や円を表示しません。頭割りの範囲は対象者と一緒に動きます。NPCはそれぞれの集合位置で待ちます。移動ガイドをオフにすると、点と円を残して誘導線と矢印を隠します。円から多少外れても、塔を踏む、扇を重ねない、テイカーに巻き込まれないなどの条件を満たせば成功です。オレンジの帯は大波です。波の進行方向を示す矢印はガイドをオフにしても残ります。</p>
 <p>「ジョブ変更」でロールごとのジョブを選べます。ソロの編成はこのブラウザーに保存します。ルームでは「自分のジョブ」で選ぶと全員の画面に反映されます。ホストは「編成を変更」からNPCのジョブも変更できます。同じジョブがいるときは盤面のアイコンに担当ロールを併記します。青魔道士は表示用で、練習上は魔法DPSとして扱います。ジョブを変更しても、塔・整列・LBの担当はD1・D2が近接枠、D3・D4が遠隔枠のままです。</p>
 <p>盤面上部に敵の詠唱と完了までの秒数を表示します。詠唱完了と着弾はずれることがあります。短縮した区間の秒数は練習用の目安です。途中から練習すると、その時点の詠唱の続きが表示されます。</p>
 <p>盤面左下に自分のデバフと残り秒数が表示されます。「練習設定」の「盤面デバフ」で全員表示や非表示に切り替えられます。金枠は自分です。カメラを回しても表示位置は変わりません。</p>
 <p>パーティ欄の金色の行が自分です。HPとMPは表示例で、デバフとその残り秒数は練習と連動します。</p>
 <h3>操作</h3>
 <p>盤面下の操作ガイドとスキルの上に、キーボードを金色、ゲームパッドを緑色で表示します。左の□はXboxのX、右の○はB、上の△はY、下の×はAです。L2はXboxのLTです。</p>
 <p>盤面の下にあるアイコンは左からアームズレングス（ヒーラー・魔法DPSは堅実魔）、LB3、スプリントです。中央の数字は再使用までの秒数、右下は効果の残り秒数です。アムレン・堅実魔はリターン残り2秒から使用可能な場合に枠が光ります（本番モードを除く）。LBは自分が担当で発動できる間に光ります。</p>
 <p>スプリントは10秒間有効でリキャスト60秒、アムレン・堅実魔は6秒間有効でリキャスト120秒です。待機中に使うと練習を開始します。再生速度と一時停止に連動し、場面の選び直しや再挑戦でリセットします。LBと同じキーを使う場合は、LBの場面でLBを優先します。</p>
 <p>「キー設定」でキーボードとゲームパッドの割り当てを変更できます。キーボードのサブ欄にはもう1つキーを登録できます。</p>
 <p><strong>移動</strong>　${directions.map(id=>bindings.keyboard[id].map(keyName).join(' / ')).join('、')}・左右同時押し・タップ<br><strong>開始／停止</strong>　${key('go')}　　<strong>最初から</strong>　${key('restart')}<br><strong>アムレン／堅実魔</strong>　${key('guard')}（リターン残り2秒が目安）</p>
 <p>再生速度を「手動」にすると制限時間がなくなり、${key('go')} で位置を判定できます。タイムラインを選ぶと、その場面の直前から始まります。</p>
 <p>「練習開始」では固定条件を除いて再抽選します。P4の冒頭・竜詩・時間結晶から始めると2秒の準備時間があり、P5の光塵の剣から始めると6秒の詠唱があります。線やデバフの秒数は付与時から進みます。再開・「ここから開始」では配置を維持します。Shift＋${key('restart')} で同じ配置の先頭に戻れます。</p>
 <h3>P5　最終フェーズ</h3>
 <p>エクサの避け方は「練習設定」で選べます。タイムライン上部から周回とギミックを選べます。攻撃範囲・判定間隔・LBの受付時間は目安です。アク・モーン詠唱開始時のMT位置で正面を固定します。</p>
 <p><strong>光塵の剣</strong>　6本の線は基準点から10m。1本から内外に光と闇が幅5mずつ進みます。6秒詠唱の完了を0秒とし、4.1秒・8.1秒・12.1秒に予兆が出ます。各組は7秒後に着弾し、以後2秒おきに5m進みます。ガイドをオフにすると各組の初弾だけ予兆が出ます。水色の目標点と円は残ります。</p>
 <p><strong>エクサの避け方</strong>　選択はこのブラウザに保存されます。ルームでは各自の画面に選んだガイドが表示され、NPCはホストの方式で動きます。どの方式も被弾判定と発動順は共通です。</p>
 <p><strong>ぬけまる式</strong>　2発目が光ったひし形の中央に入り、次の組が着弾したら広く開いた側に少し下がります。</p>
 <p><strong>イディル式</strong>　交点に入ったら次の矢印に注目。金の点線の円で示す次の待機位置を確認し、水色に変わったら移動します。</p>
 <p><strong>視点固定式</strong>　最初の予兆で視点を合わせ、斜め・下・斜め・横・斜めの順で移動。右始動は左下から、左始動は右下から。自動固定を解除すると手動で視点合わせを練習できます。固定は頭割りへの移動時に解除されます。</p>
 <p><strong>動き出す合図</strong>　各組の2発目が着弾した瞬間（13.1秒・17.1秒・21.1秒）に、光った交点へ入ります。3組目に入ったらもう1発待ち、25.1秒の着弾でボスを見て左にMT・H1・D1・D3、右にST・H2・D2・D4。約27秒で頭割りと帯がほぼ同時に来ます。その後も外周に注意してください。</p>
 <p>光塵の剣とパラダイスリゲインドでの移動速度は毎秒6m。スプリント中は移動速度が1.3倍になります。判定はジョブアイコンの中心です。1枚被弾はダメ低で継続します。中心から7mの基準点、32通りの組み合わせ、光と闇の配色、判定時刻は攻略資料に基づく練習用の設定です。実戦での通信遅延や耐性低下は再現していません。</p>
 <p><strong>パラダイスリゲインド</strong>　第1塔を6時、その対角を北（12時）と見ます。光先は右、闇先は左にDPSが集まります。ヒーラーは第1塔を踏みます。この練習では、特に闇先でSTの円に重ならないよう、線の円範囲が消えてから北へ移動します。1発目の扇が着弾したらすぐにD1・D2は反対側の塔へ渡り、D3・D4は同じ塔の中で北寄りへ移動します。自分の塔が消えるまで中で待機してください。</p>
 <p>練習では詠唱開始から約14.4秒で第1塔が着弾し、以後3.5秒おきに第2塔、第3塔が着弾します。扇は1発目がMT、2発目がSTで、線は逆です。扇担当以外で最も遠い人に光、最も近い人に闇の線が付きます。この練習では扇と塔の判定時に線の対象を固定し、約0.7秒後の立ち位置で円範囲を判定します。対象を固定する時点と時間差は推定です。手動では扇と線を別々に判定します。</p>
 <p><strong>星霊の剣</strong>　第1塔基準を解除します。この練習では北を上に見て南西と南東に整列し、タンク、D1・D2、D3・D4、ヒーラーの順で直線頭割りの先頭に立ちます。残留範囲を避け、先頭で受けた人だけが次から反対の列へ移ります。</p>
 <p><strong>LB3</strong>　パンドラの櫃はタンク、パラダイスロストは近接が担当します。ホットバー中央のLB3ボタンが光ったら、クリックか ${key('lb')} キーで発動します。2人とも操作中ならMT・D1を優先し、両方NPCなら自動発動します。手動モードでは発動後に${key('go')}で判定します。</p>
 <p>参考　<a href="https://jp.finalfantasyxiv.com/lodestone/character/8564933/blog/5520620/" target="_blank" rel="noopener noreferrer">避け方の比較</a>　<a href="https://kanatan.info/archives/38622654.html" target="_blank" rel="noopener noreferrer">イディル式</a>　<a href="https://jp.finalfantasyxiv.com/lodestone/character/36478083/blog/5524151/" target="_blank" rel="noopener noreferrer">視点固定式</a>　<a href="https://jp.finalfantasyxiv.com/lodestone/character/34801907/blog/5506230/" target="_blank" rel="noopener noreferrer">光塵の剣の配置</a>　<a href="https://claude.ai/artifact/HdPrR1ANspxEQpYkNcp73d" target="_blank" rel="noopener noreferrer">練習場の公開仕様</a>　<a href="https://tuufless.github.io/xivjp/ultimates/fru/05_pandora/" target="_blank" rel="noopener noreferrer">P5の処理順</a>　<a href="https://jp.finalfantasyxiv.com/lodestone/character/15884688/blog/5564919/" target="_blank" rel="noopener noreferrer">片翼の塔内移動</a>　<a href="https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5500375/" target="_blank" rel="noopener noreferrer">担当マクロ</a>　<a href="https://naurffxiv.com/ultimate/fru/guide/p5" target="_blank" rel="noopener noreferrer">攻撃の仕組み</a>　<a href="https://thaliak.com/ultimates/fru/" target="_blank" rel="noopener noreferrer">発動時刻</a>　<a href="https://github.com/awgil/ffxiv_bossmod/blob/1391bc42/BossMod/Modules/Dawntrail/Ultimate/FRU/FRUStates.cs#L2797" target="_blank" rel="noopener noreferrer">詠唱と着弾間隔</a></p>
 <h3>ルームでの練習</h3>
 <p>ホストは開始ボタンの上で1〜60秒を指定し、「カウント開始」を押せます。全員の盤面に実時間で残り秒数が表示され、ゼロで開始・再開・再挑戦します。参加者は誰でも「カウント中止」ボタンか一時停止のキー・ボタンで取り消せます。秒数の変更とカウント開始はホストが行います。通常の準備時間はカウントに置き換わります。P5の詠唱時間は変わりません。</p>
 <p>ホストがルームを作成し、招待リンクまたはコードを仲間に渡します。待機中は各自で空いているロールを選べます。緑の点はほかの参加者です。空き枠はNPCが担当します。練習中も、空いているロールのNPCの位置と担当を引き継いで参加できます。</p>
 <p>ホストが範囲・速度・開始位置を決め、練習を開始します。各自で移動とアムレン・堅実魔を操作してください。ミスした本人の画面だけが止まります。「続ける」でルームの現在の場面に復帰できます。手動判定とお手本はソロ専用です。</p>
 ${cloudEndpoint?'<p>「Cloudflare」ではサーバーが進行と判定を担当します。Ping はサーバーとの往復時間です。進行役が退出すると、次に参加した人に操作権が移ります。</p>':''}
 <p>「自動」では別の端末と直接通信を試し、つながらない場合は中継を使います。ルームの数値は各参加者とホスト間の往復時間（Ping）です。自分の移動は入力直後から表示し、判定はホストが行います。直接通信が不安定な場合は全員「中継のみ」で作り直してください。ホストがタブを閉じると終了します。</p>
 <h3>ダメ低と被弾記録</h3>
 <p>大波・砂時計・ウィングの半面攻撃・他人のテイカーを1枚受けるとダメ低が付き、オレンジの × が残ります。同時に複数枚受けた場合やダメ低中の再被弾、塔や竜頭の担当ミスは、タイムラインに赤で記録します。「MISS」に理由が出たら「続ける」を押してください。ソロは停止したところから再開します。「ミス記録」から今回の練習での原因と位置を見返せます。</p>
 <p>「被弾記録」で場所と原因を確認できます。リセットや被弾した場面への巻き戻しでダメ低は解除され、記録はこのブラウザに直近20件まで残ります。保存できない環境ではページを閉じるまで残ります。</p>
 <h3>光と闇の竜詩</h3>
 <p>光の波動は中央に近い4人を狙います。ガイド中の破線は目標位置での扇です。判定直前には実際の立ち位置に向かって開きます。扇を塔や北の欠片に向けず、ほかの扇と重ならないようにします。</p>
 <p>テイカーは攻略図を参考に、練習用に半径6mで判定します。オレンジの破線は着弾予定の円、北の赤い破線は欠片を巻き込む危険がある範囲です。自分が狙われた場合も考えて全員と距離を取ります。</p>
 <p>北は H1・H2・MT・ST、南は D1・D2・D3・D4。中央の2人が少し外側に出るように並びます。足元の金の鎖が線付きの目印です。</p>
 <p><strong>DPSの左右の決め方</strong>　線あり2人と線なし2人に分け、それぞれ番号の小さい方を西、大きい方を東とします。例えばD1・D2に線が付いたら、線ありは西がD1、東がD2。扇を誘導する線なしは西がD3、東がD4です。D3・D4に線が付いたときも、D2が東、D3が西の担当になります。</p>
 <p><strong>鎖の距離</strong>　この練習では線が付いてから7秒後に距離判定が始まり、ウォタガ着弾で終了します。線でつながった相手2人との距離をそれぞれ8〜26mに保ちます。8m未満または26m超で鎖が切れ、パーティのミスとして記録します。距離は攻略資料をもとにした目安です。移動ガイド中は10m以下または24m以上で線がオレンジに変わります。</p>
 <p><strong>塔の決め方</strong>　金の線をリボン型にします。リボンならそのまま、四角なら線付きタンクと東の線付きDPS、砂時計なら線付きタンクと西の線付きDPSが入れ替わります。移動ガイドはこの調整とウォタガの交代を反映した最終位置です。途中でD2とD3が互いの初期位置を踏む必要はありません。</p>
 <p>${statusImages(['water'])} はウォタガ。盤面では対象者2人に向かって、4方向から金色の矢印が集まります。ウィングでは片翼が光った側を避け、反対側で頭割りします。塔の着弾前に南北のウォタガを確認します。2人とも北か南なら、線なしの水持ちが同じ列の扇担当と南北を交代します。宵闇の舞踏技はボスから最も遠い人、続いて最も近い人が対象です。NPCは東か西の外周に誘導して2回受けます。判定は誘導タンクが最遠か、周囲に味方がいないかを見ます。ウォタガ着弾後も線は約2秒残りますが、この練習では距離判定はありません。NPCの待機位置は中央です。</p>
 <p><strong>アク・モーン</strong>　単独受けと7人の頭割りを重ねないようにします。以下はNPCの配置例です。1回目は宵闇を誘導した側のB（東）かD（西）のマーカー上でMTが単独受けし、残り7人は中央で頭割りします。2回目はSTがノックバック後の着地点に近いマーカーと中央の中間で単独受けし、残り7人は反対側のマーカーと中央の中間で頭割りします。続くモーン・アファーはMTを中心に8人で受けます。中央から離れていても構いません。</p>
 <h3>時間結晶</h3>
 <p>初期配置では、パーティ欄の左から魔法、赤爪または青牙、リターンが並び、3人にはクワイタスも付きます。移動ガイドをオフにすると、担当名を隠してアイコンで判断できます。盤面の攻撃番号は白円の担当を示します。</p>
 <div class="legend">${Object.keys(names).map(key=>'<span>'+statusImages([key])+names[key]+'</span>').join('')}</div>
 <p>赤氷と赤風は西から H1・MT・ST・D1・D2・D3・D4・H2 の優先順。北の紫線側にエラプ、対角にほかの青3人。赤氷は竜頭に当たった後、同じ側の北にエラプがいればホーリーの頭割りへ、いなければ北の外周へ走って無色の砂時計を避けます。爆走役はブリザガ着弾後、欠片のそばにいても構いません。</p>
 <p><strong>砂時計</strong>　6個の砂時計が、南北の黄線、線なし、紫線の順に2個ずつ発動します。発動済みの砂時計は最後のペアが終わるまで灰色で残ります。デバフ付与を0秒として、黄線は12秒、線なしは17秒、紫線は22秒で判定します。約2秒前にオレンジの円が出ます。着弾時に半径約12mの円の外へ出てください。</p>
 <p><strong>赤風</strong>　黄線の範囲が消えたら、南東は5時、南西は7時の外周へ。床のラグビーボール模様の先端に立ちます。青3人は赤風の少し内側で、対角のエラプに向けて並びます。緑の破線は赤風と青の位置から予測した経路です。青3人を飛ばす側は、飛ばした直後に自分側の竜頭を取って南へ戻ります。単独側はまず南で無色の砂時計を避け、爆発後に竜頭を取って南へ戻ります。</p>
 <p><strong>竜頭</strong>　北から左右に分かれて円周を進みます。赤氷はB・Dの外側、赤風は担当する側で小さい竜頭の鼻先に当たります。練習では担当の竜頭の鼻先から約2.5m以内に一度入れば赤爪が消え、次の位置へ移動できます。ガイドの水色の点線は竜頭の軌道、矢印は自分の移動先です。</p>
 <p><strong>大波</strong>　東西と南北それぞれ4列。オレンジの帯の矢印は波が進む方向を示します。波自体の判定は、着弾時にオレンジの帯の外にいれば成功です。東西の2列目では紫の砂時計も避けてください。南北の4列目はリターンの設置位置も判定します。手動では1列ごとに位置を判定します。</p>
 <p><strong>デバフの秒数</strong>　時間結晶のデバフ付与から33秒後、南北の大波4列目と同時に足元を記録します。設置後は青い円が戻り先です。4秒後にテイカー、さらに3秒後にリターンが発動します。「リターン設置まで」と「リターンまで」は別のカウントです。「リターンまで」が残り2秒または1秒になったら ${key('guard')} キーか画面下のボタンを押します。手動では残り2秒で止まります。</p>
 <p><strong>ホーリーウィング</strong>　リターンから約4秒後に東西から1発目、約8秒後に南北から2発目が来ます。光る両翼が出た側から反対側へ吹き飛びます。アムレン・堅実魔は6秒間有効で、1発目だけを防ぎます。2発目の着弾時には必ず効果が切れます。全員が南北の大波の進行方向へ、フィールドの半径分ほど吹き飛びます。場外に出るとミスを記録し、外周から次の処理を続けられます。</p>
 <p>手動でもウィング中は自動進行します。タイムラインから直接「ホーリーウィング」を選ぶと、1発目の対策を使用済みの状態から始まります。</p>
 <p><strong>Attack Me</strong>　時間結晶の開始時に、青牙の4人に攻撃1〜4が自動で付きます。頭上の番号を確認してください。自分の番号は「攻撃」欄にも出ます。同じ配置での再挑戦では番号が変わりません。</p>
 <p>攻撃①はB（東）、②は2（南東）、③は3（南西）、④はD（西）。赤が竜頭を処理した白円のうち、自分の担当を踏むと青牙が解除されます。波を避けながら踏んでそのまま移動できます。ガイドがオフのときは白円の数字を隠し、担当の円の縁取りを残します。</p>
 <p>南北の大波の前半で白円を回収し、2列目の通過後、波の起点を正面にMT左・ST右・ほか6人は中央寄りにY字で設置します。設置後も青牙が残っていたら、リターン発動までに担当の白円を踏んでください。</p>
 <p>テイカーの散開は自由です。NPCの例では波の起点を正面に、タンクは設置場所、D3・D4はタンクより内側です。H1左・H2右・D1左後・D2右後・D3左前・D4右前に散開する練習配置です。</p>
 <h3>この練習の範囲</h3>
 <p>非公式の位置取りドリルです。秒数・距離・範囲・ノックバックは練習用の目安です。竜頭は担当の処理中に移動しながらでも取れます。白円は練習用の接触地点に出ます。範囲攻撃は着弾時の位置で判定します。HP・火力・軽減、敵視の操作は判定しません。</p>
 <p>© SQUARE ENIX</p>
 <p>参考　<a href="https://tuufless.github.io/xivjp/ultimates/fru/04_gaia_and_shiva/" target="_blank" rel="noopener noreferrer">P4の配置図</a>　<a href="https://naurffxiv.com/ultimate/fru/guide/p4" target="_blank" rel="noopener noreferrer">ギミックの発動順</a>　<a href="https://note.com/zyoniokun/n/ncf6287dd46e8" target="_blank" rel="noopener noreferrer">処理マクロ</a>　<a href="https://jp.finalfantasyxiv.com/lodestone/character/15884688/blog/5563704/" target="_blank" rel="noopener noreferrer">時間結晶の立ち位置</a>　<a href="https://jp.finalfantasyxiv.com/lodestone/character/4323852/blog/5489153/" target="_blank" rel="noopener noreferrer">テイカー散開</a>　<a href="https://fuucdayo.com/battle/5758/" target="_blank" rel="noopener noreferrer">ギミック解説</a></p>`,'<button class="primary" id="got">閉じる</button>');
 $('#got').onclick=()=>dialog.close()
};
$('#setup').onclick=()=>{
 const currentOpts={...opts,play:demo?'demo':'play'};
 function box(key,title,choices,random=true){
   return '<div class="pref"><label for="'+key+'">'+title+'</label><div class="select"><select id="'+key+'" data-param="'+key+'">'+(random?'<option value="any">ランダム</option>':'')+choices.map(([v,label])=>'<option value="'+v+'" '+(currentOpts[key]===String(v)?'selected':'')+'>'+label+'</option>').join('')+'</select></div></div>'
 }
 const ewOpt=[[-1,'西'],[1,'東']],nsOpt=[[-1,'北'],[1,'南']];
 const song='<h3>光と闇の竜詩</h3>'+box('line','自分の担当',[['yes','線あり・塔'],['no','線なし・扇']])+box('shape','線の形',shapes.map((a,i)=>[i,a]))+box('adjust','扇前の調整',[['yes','あり'],['no','なし']])+box('safe','ウィング安置',ewOpt)+box('tank','宵闇の誘導',[[0,'MT'],[1,'ST']],false);
 const cry='<h3>時間結晶</h3>'+box('effect','自分のデバフ',[[0,'赤ブリザガ'],['rush','赤ブリ・爆走'],['hold','赤ブリ・待機'],[2,'赤エアロガ'],['group','赤風・多人数側'],['solo','赤風・孤独側'],...[4,5,6,7].map(i=>[i,kinds[i]])])+box('purple','紫線',[[-1,'北西・南東'],[1,'北東・南西']])+box('number','自分の青番号',[[1,'① B'],[2,'② 南東'],[3,'③ 南西'],[4,'④ D']])+box('waveX','東西の波の起点',ewOpt)+box('waveY','南北の波の起点',nsOpt);
 const finalOpts='<h3>光塵の剣</h3>'+box('cardinal','基準点',[[2,'北 A'],[3,'東 B'],[0,'南 C'],[1,'西 D']])+box('blade','発光順',[[1,'反時計回り'],[-1,'時計回り']])+box('source','1組目',[[3,'北から'],[0,'東から'],[1,'南から'],[2,'西から']])+'<h3>パラダイスリゲインド</h3>'+box('firstTower','最初の塔',[[0,'南'],[1,'北西'],[2,'北東']])+box('wing','片翼の順番',[[1,'光 → 闇'],[-1,'闇 → 光']])+box('secondTower','2塔目の位置',[[-1,'第1塔基準・左'],[1,'第1塔基準・右']])+'<p>各周で抽選します。固定した条件は全ての周に適用します。お手本と自分で操作を切り替えると配置を維持できます。</p>';
 modal('パターン設定',box('play','操作モード',[['play','自分で操作'],['demo','お手本再生']],false)+(mode==='p5'?finalOpts:(mode==='all'?box('spawn','開幕の出現側',nsOpt):'')+(mode==='crystal'?'':song)+(mode==='song'?'':cry)+'<p>操作モードだけを切り替えると、同じ配置で練習とお手本を切り替えられます。赤の動きを指定すると紫線は優先順に合わせて決まります。青牙の4人には攻撃番号が自動で付きます。自分の青番号を指定すると、その番号で練習できます。</p>'),
 '<button class="fine" id="default">初期設定</button><button class="primary" id="apply">適用して再抽選</button>');
 if(net)$('#play').disabled=true;
 const samePattern=()=>[...document.querySelectorAll('[data-param]')].every(sel=>sel.id==='play'||sel.value===opts[sel.id]);
 const changingMode=()=>$('#play').value!==currentOpts.play&&samePattern();
 function condition(){
   if(!$('#effect'))return;
   const e=$('#effect').value;
   const fix=['rush','hold','group','solo'].includes(e);
   $('#purple').disabled=fix;
   $('#number').disabled=fix||e==='0'||e==='2';
   if(fix)$('#purple').value='any';
   if($('#number').disabled)$('#number').value='any';
 }
 function displayChanges(){
   condition();
   $('#apply').textContent=changingMode()?demo?'同じ配置で練習':'同じ配置で見る':'適用して再抽選';
 }
 document.querySelectorAll('[data-param]').forEach(sel=>sel.onchange=displayChanges);
 displayChanges();
 $('#default').onclick=()=>{document.querySelectorAll('[data-param]').forEach(sel=>sel.value=defaults[sel.dataset.param]??'play');displayChanges()};
 $('#apply').onclick=()=>{
   const keep=changingMode();
   document.querySelectorAll('[data-param]').forEach(sel=>{if(sel.id==='play')demo=sel.value==='demo';else opts[sel.dataset.param]=sel.value});
   dialog.close();newSet(demo?'お手本モード':'設定を反映しました',!keep,keep)
 }
};
// The host resolves impacts and confirms movement for every party member.
let net=null,networkNote='',roomOpen=false,roster=[],viewKey='',lastSend=0,round=0;
const guests=new Map();
const prediction=createPrediction();
let remoteFrame=null,displayed=null,remoteLinks=[],nextLinkPaint=0;
const visitor=()=>!!net&&!net.host;
const follower=()=>visitor()&&!net.owner;
const canManage=()=>!!(net?.host||net?.owner);
const isInvite=code=>validCode(code)||!!cloudEndpoint&&cloudCode(code);
const seats=()=>!net?[]:net.host?[me,...Array.from(guests.values(),a=>a.role)]:roster;
const occupant=i=>Array.from(guests.values()).find(a=>a.role===i);
const newActor=(role,point)=>({role,ack:0,p:[...point],casts:freshCasts(!!s.back),dir:[0,0],dest:null,damage:null,guard:!!s.back,
 flight:s.back?wingPath(point,data.c,skills.guard.duration-2):null,back:null});
function input(m){
 const motion=motionMessage(m);
 const packet=motion?{...m,round,seq:prediction.next()}:{...m,round};
 const sent=net?.send('host',packet);
 if(motion&&sent)prediction.record(packet,performance.now());
 return sent;
}
function linkList(){
 if(!net)return [];
 if(visitor())return remoteLinks;
 const links=roles.map(()=>null);
 links[me]=['host',0];
 for(const [key,a] of guests){
   const c=net.stats(key);
   if(c)links[a.role]=[c.via,c.rtt];
 }
 return links;
}
function paintLinks(){
 if(!net)return;
 const links=linkList();
 for(const node of document.querySelectorAll('[data-ping]')){
   const i=Number(node.dataset.ping),entry=links[i];
   if(!Array.isArray(entry))continue;
   const [via,rtt]=entry;
   const method=(isEnglish()?{local:'Local',relay:'Relay',rtc:'Direct',cloud:'CF'}:{local:'同一端末',relay:'中継',rtc:'直接',cloud:'CF'})[via];
   const ms=Number.isFinite(rtt)?rtt+'ms':'…';
   const title=via==='host'?'HOST':method?method+' '+ms:'…';
   const label=node.hasAttribute('data-method')||via==='host'?title:ms;
   if(node.textContent!==label)node.textContent=label;
   if(node.title!==title)node.title=title;
 }
}
function stageActors(retryReturn=false){
 if(!net?.host)return;
 round++;
 for(const [key,a] of guests){
   const next=newActor(a.role,botStart[a.role]);
   if(a.damage?.index<idx)next.damage=a.damage;
   if(s.returnIn)next.back=retryReturn&&a.back?a.back:steps.find(st=>st.id==='place').aim[a.role];
   guests.set(key,next);
 }
}
function moveGuests(dt,previousTime=elapsed){
 for(const a of guests.values()){
   a.guard=remaining(a.casts,'guard',skillTime())>0;
   if(a.flight){
     const frame=wingFrame(a.flight,elapsed);
     a.p=frame.point;
     if(frame.fall){
       noteMiss({failedRole:a.role,failedPoint:a.p,error:(frame.index+1)+'発目で場外へ',cause:'設置位置とノックバック対策を確認してください。'},idx,frame.index);
     }
     continue;
   }
   if(s.knock?.includes(a.role)&&elapsed<.42)continue;
   const before=a.p;
   moveActor(a,runBudget(dt,a.casts),s);
   if(!lead&&(marks.takeHead(s,a.role,before,a.p,previousTime,elapsed)||marks.collect(s.id,a.role,a.p,before)))members();
 }
}
function nextActors(prev,group){
 for(const a of guests.values()){
   a.guard=remaining(a.casts,'guard',stageBase)>0;
   if(prev.id==='place')a.back=[...a.p];
   if(!(prev.strips&&s.strips)&&!(prev.kind==='tower'&&s.kind==='tower')&&(!walk||!isWalkStep(prev)))a.dest=null;
   if(s.initial&&prev.id!=='open')a.p=[...s.initial[a.role]];
   if(s.knock?.includes(a.role))a.p=resumeLanding(prev,a.role,a.p,group);
   if(s.back){
     a.p=[...(a.back||s.back[a.role])];a.flight=wingPath(a.p,data.c,remaining(a.casts,'guard',stageBase));
     a.dir=[0,0];a.dest=null;
   }else a.flight=null;
 }
}
function judgeGuests(group,check){
 for(const a of guests.values()){
   const outcome=resolve(check,a.p,a.role,a.guard,beat,marks,a.damage,group,stackParty);
   if(outcome.error)noteMiss({...outcome,failedRole:a.role,failedPoint:a.p});
   if(outcome.hit){a.damage={...outcome.hit,index:idx};toast(roles[a.role]+' にダメ低');members()}
 }
}
function roomMessage(key,m){
 if(!net)return;
 if(visitor()){
   if(m.type==='refuse'){
     const retry=net.room;
     leaveRoom();openLobby();$('#joinCode').value=retry;$('#joinError').textContent=String(m.reason);return
   }
   if(m.type==='view')applyView(m);
   return;
 }
 const actor=guests.get(key);
 if(m.type==='join'&&actor){
   actor.dir=[0,0];actor.dest=null;lastSend=0;
   streamView(performance.now(),lastPoses);
   return;
 }
 if(m.type==='join'&&!actor){
   const role=chooseSeat(seats(),m.role);
   if(role<0){
     net.send(key,{type:'refuse',reason:'満員です。'});return;
   }
   const point=botPose(botStart[role],role,elapsed/s.sec);
   const joined=newActor(role,point);
   if(state!=='ready')takeOverNpc(joined,point,steps,idx,stageBase,elapsed,data.c,marks,misses.length);
   guests.set(key,joined);
   toast(roles[role]+' が参加しました');refreshRoom();lastSend=0;
   streamView(performance.now(),botStart.map((p,i)=>botPose(p,i,elapsed/s.sec)));
   return;
 }
 if(!actor)return;
 if(m.type==='cancelCount'){
   if(m.round===round&&m.pullId===pullId&&pullUntil>performance.now())cancelPull();
   return;
 }
 if(pullUntil)return;
 if(m.type==='job'){
   // Only the owner of this seat may change its job. No encounter reset.
   const next=changeSeatJob(jobs,actor.role,m);
   if(next!==jobs){setJobs(next);members();roomControls()}
   sendRoomNow();return;
 }
 if(m.type==='seat'){
   if(state==='ready'&&chooseSeat(seats(),m.role)===m.role){
     guests.set(key,newActor(m.role,botStart[m.role]));refreshRoom();
   }
   sendRoomNow();return;
 }
 if(m.round!==round||state!=='run')return;
 if(m.type==='sprint'||m.type==='guard'){
   if(!castInRoom(actor.casts,m,s,idx,stageBase,skillTime(),rate))return;
   if(m.type==='guard'){actor.guard=remaining(actor.casts,'guard',skillTime())>0;actor.flight=shieldPath(actor.flight)}
   sendRoomNow();return;
 }
 if(flight)return;
 if(m.type==='lb'&&m.idx===idx){issueLB(actor.role);return}
 if(motionMessage(m)&&Number.isSafeInteger(m.seq)){
   if(m.seq<=actor.ack)return;
   actor.ack=m.seq;
 }
 acceptInput(actor,m);
}
// Background tabs can stop rendering. Acknowledge lobby changes immediately.
function sendRoomNow(){
 if(!net?.host||!lastPoses)return;
 lastSend=0;
 streamView(performance.now(),lastPoses);
}
function streamView(now,poses){
 if(!net?.host||!guests.size)return;
 const due=publishAt(now,lastSend,state==='run');
 if(due===null)return;
 lastSend=due;
 const stamp=performance.now();
 const countdown=pullUntil?Math.max(.001,(pullUntil-stamp)/1000):0;
 const recent=e=>e.index>=idx-1||e.brokenChains&&s.chainAt!=null;
 const shared={type:'view',at:stamp,countdown,pullId,links:linkList(),round,mode,fullAttempt,jobs,idx,lbUsed,facing,soloMark:s.soloMark,drops:s.drops,elapsed,beat,rate,lead,state,results,streak,poses,stageBase,
   taken:[...marks.taken],heads:s.intercept?[...marks.heads]:undefined,roster:seats(),failure,misses:misses.filter(recent),repeatPattern,downs:[...(damage?[me]:[]),...Array.from(guests.values()).filter(a=>a.damage).map(a=>a.role)]};
 const personal=new Map();
 for(const [key,a] of guests)personal.set(key,{me:a.role,
     ...(a.midPull?{midPull:true,fullAttempt:false,misses:misses.slice(a.since).filter(recent)}:{}),guard:a.guard,casts:a.casts,damage:a.damage,returnPoint:a.back,
     flight:a.flight,dest:a.dest,ack:a.ack,dir:a.dir});
 net.sendViews({...shared,data},personal);
}
let remoteDown=[],visual=null;
function applyView(m){
 if(!Number.isInteger(m.idx)||!Number.isInteger(m.me)||!roles[m.me]||!['song','all','crystal','p5'].includes(m.mode)||!['ready','run','pause','fail','done'].includes(m.state))return;
 if(!Array.isArray(m.poses)||m.poses.length!==8||!m.poses.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.hypot(...p)<150))return;
 const fresh=!viewKey||round!==m.round||mode!==m.mode;
 const promoted=net.cloud&&net.owner&&roster.length>0&&roster[0]!==m.me;
 const arrival=performance.now(),age=net.age(m.at,arrival);
 const restart=fresh||me!==m.me||state!=='run'||m.state!=='run'||rate!==m.rate;
 const former=remoteFrame;
 if(fresh){
   if(!m.data)return;
   let next;
   try{next=build(m.mode,m.data,bladeMethod)}catch{return}
   if(!next[m.idx])return;
   closeMiss();
   mode=m.mode;data=m.data;steps=next;round=m.round;misses=[];
   if(net.cloud&&m.state==='ready')practiceStart=m.idx;
 }
 if(!steps[m.idx])return;
 const change=m.me!==me||idx!==m.idx||fresh;
 if(validJobs(m.jobs)&&m.jobs.some((code,i)=>code!==jobs[i]))setJobs(m.jobs);
 const prior=state;
 const counting=Number.isFinite(m.countdown)&&m.countdown>0&&m.countdown<=60&&m.state!=='run';
 if(counting){
   closeMiss();
   // Only the host/Worker starts the round. Clients estimate the displayed
   // digit from the snapshot age, never starting early on a delayed link.
   const id=Number.isSafeInteger(m.pullId)?m.pullId:0;
   if(pullId!==id){
     pullId=id;pullUntil=0;pullNumber=0;pullDuration=0;
   }
   const ends=Math.max(1,arrival-age+1000*m.countdown);
   pullUntil=pullUntil?Math.min(pullUntil,ends):ends;
   if(dialog.open)dialog.close();
 }else{
   if(pullUntil&&m.state!=='run')toast('カウントを中止しました');
   pullUntil=0;
 }
 const oldDamage=damage;
 me=m.me;lbUsed=m.lbUsed;idx=m.idx;
 if(change)s=steps[idx];
 if(s.id==='open'&&m.drops?.length===8&&m.drops.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))s=afterBait(steps[idx],m.drops);
 if(s.soloMark&&s.soloMark!==m.soloMark&&(m.soloMark==='B'||m.soloMark==='D')){
   s=akhMorn(s.tank+1,waymarks[m.soloMark]);
 }
 state=m.state;elapsed=m.elapsed;beat=m.beat;rate=m.rate;lead=m.lead;
 stageBase=m.stageBase??0;casts=m.casts??freshCasts();
 if(s.lines&&(fresh||facing!==m.facing||change&&s.tick===0))faceParty(steps,s.round,m.facing);
 facing=m.facing??null;
 guard=m.guard;flight=m.flight;returnPoint=m.returnPoint;failure=m.failure;damage=m.damage;
 streak=m.streak;results=m.results.map(value=>['good','hurt','bad'].includes(value)?value:'');roster=m.roster;repeatPattern=m.repeatPattern;remoteDown=m.downs;
 live=m.poses[me];dest=m.dest;lastPoses=m.poses;
 remoteLinks=Array.isArray(m.links)?m.links:[];
 if(restart)displayed=null;
 remoteFrame={...m,anchor:arrival-age};
 prediction.reconcile(m,s,arrival,age,net.stats()?.rtt,restart||(former?.idx!==idx&&!!s.initial));
 if(pendingJob&&(pendingJob.role!==me||pendingJob.code===jobs[me]))clearPendingJob();
 if(!visual||change||state!=='run')visual=m.poses;
 if(change||!marks)marks=createMarkers(data.c,me);
 marks.taken=new Set(m.taken);marks.heads=new Set(m.heads);
 if(fresh||state==='ready')records.stop();
 if(state==='run'&&(fresh||prior==='ready'||prior==='fail'||prior==='done'))beginStats(!!m.fullAttempt&&idx===0);
 if(fresh&&m.midPull&&state==='pause')beginStats(false);
 if(damage&&(fresh||!oldDamage||oldDamage.index!==damage.index))addHit(damage);
 if(Array.isArray(m.misses))for(const e of m.misses){
   if(e&&Number.isInteger(e.index)&&steps[e.index]&&typeof e.error==='string')noteMiss(e,e.index,e.beat,e.elapsed);
 }
 if(state==='fail'&&prior!=='fail')logFailure(failure);
 if(state==='done'&&prior!=='done'){
   records.complete();
   if(missPrompt.open)$('#missNote').textContent=localized('続けると練習結果を表示します。');
 }
 if(prior!=='run'&&state==='run'&&dialog.open)dialog.close();
 if(state!=='run'||flight||fresh)clearInput();
 syncGuestTime(arrival);
 refreshGuest(change);
 if(fresh&&m.midPull)toast(roles[me]+(isEnglish()?' · Joined in progress':' で途中参加しました'));
 if(promoted&&roomOpen&&dialog.open&&$('#roomSeats')&&!missPrompt.open)openLobby();
}
function syncGuestTime(now){
 if(!remoteFrame)return;
 displayed=displayTime(remoteFrame,steps,now,displayed);
 if(idx!==displayed.idx){idx=displayed.idx;s=steps[idx]}
 ({elapsed,lead,beat,stageBase}=displayed);
 if(flight)beat=wingFrame(flight,elapsed).index;
}
function refreshGuest(change){
 const token=JSON.stringify([round,state,me,idx,misses.length,s.soloMark,beat,guideCue(),!!lead,!!pullUntil,guard,lbUsed,[...marks.taken],[...marks.heads],roster,rate,remoteDown,jobs]);
 if(token!==viewKey){
   viewKey=token;$('#speed').value=String(rate);update();
   if(!realMode&&change&&s.id==='take2'&&state==='run')toast('リターン設置　青い円が戻り先です');
   if(state==='run')ping(660);
 }else clockText();
}
function drawGuest(now){
 if(!visual)return;
 const tick=performance.now();
 if(remoteFrame&&state==='run'){
   const prior=[idx,beat,!!lead,guideCue()];
   syncGuestTime(tick);
   if(prior[0]!==idx||prior[1]!==beat||prior[2]!==!!lead||prior[3]!==guideCue())refreshGuest(prior[0]!==idx);
   else clockText();
 }
 const f=Math.min(1,Math.max(0,(now-last)/45));last=now;
 visual=lastPoses.map((p,i)=>mix(visual[i],p,f));
 const predicted=prediction.sample(tick);
 if(predicted){
   visual[me]=predicted.p;live=predicted.p;dest=predicted.dest;
 }else if(flight&&state==='run'&&elapsed>=.42){
   visual[me]=wingFrame(flight,elapsed).point;
 }
 const target=state!=='done'&&!flight;
 render({realMode,camera:camera.begin(visual[me]),preparing:!!lead,s,me,data,steps,idx,poses:visual,dest,q:elapsed/s.sec,beat,time:now,
   guard,marks,damage,flight,returnPoint,target,miss:state==='fail',brokenChains:chainMarks()??failure?.brokenChains,show:target&&guide,
   inside:positionOK(visual)});
}
function dropped(key){
 if(visitor()){leaveRoom(net.cloud?'Cloudflare との接続が終了しました。':'ホストとの接続が終了しました');return}
 const a=guests.get(key);if(!a)return;
 if(walk)walk.poses[a.role]=a.p;
 if(s.shares?.some(g=>g.ids.includes(a.role)))stackNpcs[a.role]=a.p.slice();
 guests.delete(key);toast(roles[a.role]+' はNPCに交代しました');refreshRoom();
}
function chooseRole(i){
 if(pullUntil)return;
 if(!net){setRole(i);return}
 if(state!=='ready'){toast('ロール変更は待機中にできます');return}
 if(seats().includes(i))return;
 if(visitor())input({type:'seat',role:i});
 else{setRole(i);refreshRoom();sendRoomNow()}
}
function refreshRoom(){members();clockText();roomControls()}
let pendingJob=null;
function clearPendingJob(){
 clearTimeout(pendingJob?.timer);pendingJob=null;
 const status=$('#roomJobStatus');
 if(status)status.textContent='';
}
function jobFeedback(text){
 const status=$('#roomJobStatus');
 if(dialog.open&&status)status.textContent=text;
 else toast(text);
}
function changeOwnJob(code){
 if(!net||!seats().includes(me)||!allowedJob(me,code))return;
 if(!pendingJob&&code===jobs[me])return;
 if(net.host){
   setJobs(changeSeatJob(jobs,me,{role:me,code}));update();sendRoomNow();
   return;
 }
 clearPendingJob();
 const retry=()=>{
   clearPendingJob();roomControls();
   jobFeedback('ジョブ変更を確認できません。接続後にもう一度選んでください。');
 };
 if(!input({type:'job',role:me,code})){retry();return}
 pendingJob={role:me,code,timer:setTimeout(retry,5000)};
 roomControls();
}
function syncJobPicker(connected){
 const pick=$('#roomJob');
 const role=connected?String(me):'';
 if(pick.dataset.role!==role){
   pick.dataset.role=role;
   pick.innerHTML=connected?jobOptions(me,jobs[me]):'<option>接続中…</option>';
   $('#roomRole').textContent=connected?roles[me]:'';
 }
 pick.disabled=!connected;
 if(connected)pick.value=pendingJob?.code??jobs[me];
 $('#roomJobIcon').innerHTML=connected?jobIcon(me,false,pick.value):'';
 $('#roomJobStatus').textContent=pendingJob?'反映中…':'';
}

function paintPull(now){
 const clock=$('#pullClock');
 clock.hidden=!pullUntil;
 if(!pullUntil){pullNumber=0;pullDuration=0;return}
 const remaining=Math.max(0,pullUntil-now);
 if(!pullDuration)pullDuration=Math.max(1,remaining);
 $('#bar').style.transform='scaleX('+Math.min(1,remaining/pullDuration)+')';
 const n=Math.min(pullNumber||60,Math.max(1,Math.ceil(remaining/1000)));
 if(n===pullNumber)return;
 pullNumber=n;
 $('#pullNumber').textContent=n;
 $('#timer').textContent=n;
 $('#sec').hidden=false;
 clock.classList.toggle('soon',n<=3);
 if(n<=3)ping(690,.09);
}
// A participant can cancel only the countdown currently on their screen.
// The host or Worker confirms it for everyone before any controls unlock.
function cancelPull(){
 if(!net||!pullUntil||!seats().includes(me))return;
 if(visitor()){input({type:'cancelCount',pullId});return}
 pullUntil=0;
 clearInput();update();sendRoomNow();toast('カウントを中止しました');
}
function togglePull(){
 if(state==='run'||dialog.open)return;
 $('#pullToggle').blur();
 if(pullUntil){cancelPull();return}
 if(!canManage())return;
 const field=$('#pullSeconds');
 if(!field.reportValidity())return;
 const seconds=field.valueAsNumber;
 if(net.cloud){input({type:'countdown',seconds});return}
 pullId++;
 pullUntil=performance.now()+seconds*1000;
 clearInput();update();sendRoomNow();
}
$('#pullToggle').onclick=togglePull;
function roomControls(){
 const other=follower(),occupied=seats();
 const counting=!!pullUntil;
 $('#pullControls').hidden=state==='run'||!occupied.includes(me)||(!counting&&!canManage());
 $('#pullControls label').hidden=!canManage();
 $('#pullSeconds').disabled=counting||!canManage();
 $('#pullToggle span').textContent=counting?'カウント中止':'カウント開始';
 $('#pullToggle').classList.toggle('cancel',counting);
 $('#float').hidden=counting||(state!=='pause'&&state!=='done');
 paintPull(performance.now());
 $('#room span').textContent=net?'ルーム '+occupied.length+'/8':'ルーム';
 $('#room').classList.toggle('on',!!net);
 $('#partyLabel').textContent=net?occupied.length+'/8':'';
 $('#jobSetup').disabled=counting||!!net&&!occupied.includes(me);
 for(const b of document.querySelectorAll('[data-mode],#speed,#roll,#reset,#setup,#chapter,#list button'))b.disabled=other||counting;
 $('#speed option[value="0"]').disabled=!!net;
 btn.disabled=other||counting;
 if(counting)btn.innerHTML=icon('clock')+'カウント中';
 else if(other)btn.innerHTML=icon('group')+(state==='run'?'ホストと同期中':state==='fail'?'ホストの再挑戦待ち':'ホストの操作待ち');
 $('.keyGuide').classList.toggle('guest',other);
 $('.keyGuide').classList.toggle('counting',counting);
 $('#stopLabel').textContent=counting?'中止':'停止';
 if(!roomOpen||!dialog.open||!net||!$('#roomSeats'))return;
 $('#roomStatus').textContent=networkNote;
 $('#toBoard').disabled=visitor()&&!viewKey;
 $('#roomCount').textContent=occupied.length+' / 8人';
 syncJobPicker(occupied.includes(me));
 $('#roomHint').textContent=state==='ready'?'空き枠を選ぶと担当ロールを交代できます。':'ロールの交代はホストがリセットすると可能になります。';
 $('#roomSeats').innerHTML=roles.map((r,i)=>{
   const busy=occupied.includes(i),self=i===me;
   const leader=net.cloud?(self?'自分・進行役':'進行役'):(self?'自分・ホスト':'ホスト');
   const label=busy?(i===occupied[0]?leader:self?'自分':'参加中'):'NPC';
   const link=busy&&(net.cloud||i!==occupied[0])?'<small data-ping="'+i+'" data-method>…</small>':'';
   return '<button data-seat="'+i+'" class="'+(i<2?'tank':i<4?'heal':'dps')+'" aria-pressed="'+self+'" '+(busy||state!=='ready'||(visitor()&&!viewKey)?'disabled':'')+'>'+jobIcon(i)+'<b>'+r+'</b><span>'+shortName(jobs[i])+'</span><small>'+label+'</small>'+link+'</button>'
 }).join('');
 paintLinks();
}
function leaveRoom(msg){
 closeMiss();
 pullUntil=0;clearPendingJob();
 const wasHost=net?.host;setJobs(localJobs);
 prediction.reset();remoteFrame=null;displayed=null;remoteLinks=[];
 net?.close();net=null;guests.clear();roster=[];viewKey='';visual=null;remoteDown=[];roomOpen=false;
 if(dialog.open)dialog.close();
 if(location.hash.startsWith('#room='))history.replaceState(null,'',location.pathname+location.search);
 demo=false;newSet(msg|| (wasHost?'ルームを終了しました':'ルームから退出しました'));
}
function openLobby(){
 roomOpen=true;
 if(!net){
   modal('パーティ練習',
     '<p>最大8人で同じ盤面を操作できます。空いているロールはNPCが担当します。</p><div class="joinBox"><div class="transport"><label for="roomTransport">接続方法</label><div class="select"><select id="roomTransport"><option value="auto">自動</option><option value="relay">中継のみ</option><option value="rtc">直接通信のみ</option></select></div></div><div class="transport"><label for="joinRole">希望ロール</label><div class="select"><select id="joinRole"></select></div></div><p class="smallNote">途中参加できます。希望ロールが埋まっている場合は、空いているロールに入ります。</p><label for="joinCode">招待コードまたはリンク</label><div><input id="joinCode" autocomplete="off" spellcheck="false" placeholder="10文字のコード"><button id="join" class="primary">参加する</button></div><p id="joinError" role="alert"></p></div><p class="smallNote">自動では同じブラウザー内、直接通信（PeerJS Cloud）、暗号化中継（itty.ws）の順に試します。信頼できる仲間とだけコードを共有してください。音声・映像は送信しません。</p>',
     '<button class="primary" id="makeRoom">ルームを作成</button>');
   const field=$('#joinCode');
   const select=$('#joinRole');
   for(const [i,role] of roles.entries())select.add(new Option(role,String(i)));
   select.value=String(me);
   if(cloudEndpoint){
    const sel=$('#roomTransport');
    sel.add(new Option('Cloudflare','cloud'),0);
    sel.value='cloud';
    const note=document.createElement('p');note.className='smallNote';
    note.textContent=isEnglish()?'Cloudflare runs the encounter. If the leader leaves, another player takes over. Invitations starting with CF- connect automatically.':'Cloudflare で進行と判定を行います。進行役が抜けると次の参加者に交代します。CF- で始まる招待コードは自動で接続先を選びます。';
    sel.closest('.transport').after(note);
    field.placeholder=isEnglish()?'Invite code or link':'招待コードまたはリンク';
   }
   if(isInvite(roomCode(location.hash))){
    field.value=roomCode(location.hash);
    if(cloudEndpoint&&!cloudCode(field.value))$('#roomTransport').value='auto';
   }
   $('#makeRoom').onclick=()=>startRoom('');
   $('#join').onclick=()=>{
     const code=roomCode(field.value);
     if(!isInvite(code)){$('#joinError').textContent=cloudEndpoint?'ルームが見つかりません。招待コードを確認してください。':'10文字の招待コードを確認してください。';return}
     startRoom(code,$('#roomTransport').value,Number(select.value));
   };
   field.onkeydown=e=>{if(e.key==='Enter')$('#join').click()};
   return;
 }
 const host=canManage();
 modal(host?'ルームを管理':'パーティ練習',
   `<div class="invite"><div><small>招待コード</small><strong id="inviteCode"></strong></div><button class="fine" id="copyInvite">招待リンクをコピー</button></div>
   <p id="roomStatus" role="status"></p>
   <div class="roomJobRow">
    <label for="roomJob">自分のジョブ</label>
    <div class="roomJobChoice"><span id="roomJobIcon"></span><b id="roomRole"></b>
    <span class="select"><select id="roomJob" disabled></select></span></div>
   </div>
   <p id="roomJobStatus" role="status"></p>
   <div class="roomHead"><b>担当ロール</b><span id="roomCount"></span>${host?'<button class="fine" id="roomPartyJobs">編成を変更</button>':''}</div>
   <div id="roomSeats"></div><p class="smallNote"><span id="roomHint"></span>${host?'自分とNPCのジョブを変更できます。':'開始と進行はホストが操作します。'}</p>`,
   '<button class="fine" id="exitRoom">'+(host&&!net.cloud?'ルームを終了':'退出する')+'</button><button class="primary" id="toBoard">盤面へ</button>');
 $('#inviteCode').textContent=net.room;
 $('#roomJob').onchange=e=>changeOwnJob(e.target.value);
 if(host)$('#roomPartyJobs').onclick=()=>openJobEditor(true);
 $('#roomSeats').onclick=e=>{const b=e.target.closest('[data-seat]');if(b)chooseRole(Number(b.dataset.seat))};
 $('#exitRoom').onclick=()=>leaveRoom();
 $('#toBoard').onclick=()=>dialog.close();
 $('#copyInvite').onclick=async()=>{
   const link=location.origin+location.pathname+(mode==='p5'?'?phase=5&v=62':'?v=62')+'#room='+net.room;
   try{await navigator.clipboard.writeText(link);if($('#copyInvite'))$('#copyInvite').textContent='コピーしました'}
   catch{if($('#roomStatus'))$('#roomStatus').textContent=link}
 };
 roomControls();
}
function startRoom(code,transport=$('#roomTransport')?.value||'auto',wanted=me){
 dialog.close();demo=false;
 rate=rate||1;$('#speed').value=String(rate);
 newSet('',false);
 networkNote=code?'ホストに接続中…':'オンライン接続を準備中…';
 const cloud=cloudEndpoint&&(code?cloudCode(code):transport==='cloud');
 if(!cloud&&transport==='cloud')transport='auto';
 const connect=cloud?openCloud:connectRoom;
 net=connect({code,transport,role:wanted,mode,jobs,rate,opts,method:bladeMethod,receive:roomMessage,drop:dropped,status:(note,failed)=>{
    if(note!==networkNote&&visitor()&&viewKey){
      if(note.includes('再接続中')){clearInput();prediction.reset();lastDir=[0,0];analog=[0,0]}
      if(!dialog.open)toast(note);
    }
    networkNote=note;
    if(failed&&visitor()){
      const retry=net.room;
      leaveRoom();openLobby();$('#roomTransport').value=transport;$('#joinCode').value=retry;$('#joinError').textContent=note;
      return;
    }
    if($('#roomStatus'))$('#roomStatus').textContent=note;
 }});
 viewKey='';visual=null;roster=[];lastSend=0;
 refreshRoom();openLobby();
}
function sendKeys(){
 if(!visitor())return;
 lastDir=direction();sentAt=performance.now();
 input({type:'keys',dir:lastDir});
}
window.addEventListener('pagehide',()=>net?.close());
dialog.addEventListener('close',()=>{if(!dialog.open)roomOpen=false});
$('#room').onclick=openLobby;
$('#jobSetup').onclick=()=>openJobEditor(false);
function openJobEditor(fromLobby){
 if(net&&!seats().includes(me))return;
 const self=me,guest=follower(),draft=jobs.slice();
 if(guest&&pendingJob?.role===self)draft[self]=pendingJob.code;
 const canEdit=i=>!net||i===self||(!guest&&!seats().includes(i));
 const rows=roles.map((role,i)=>{
   const groups=jobOptions(i,draft[i]);
   return '<label class="jobRow '+(i<2?'tank':i<4?'heal':'dps')+'"><span class="jobPreview">'+jobIcon(i)+'</span><b>'+role+'</b><span class="select"><select aria-label="'+role+' のジョブ" data-slot="'+i+'" '+(canEdit(i)?'':'disabled')+'>'+groups+'</select></span></label>';
 }).join('');
 const note=guest?'自分のジョブを選んでください。':net?'自分とNPCのジョブを変更できます。':'選んだ編成はこのブラウザーに保存されます。';
 modal('ジョブ変更','<p class="smallNote">'+note+'</p><div id="jobRows">'+rows+'</div>',
   '<button class="fine" id="resetJobs">初期編成に戻す</button><button class="primary" id="saveJobs">反映する</button>');
 const controls=Array.from(document.querySelectorAll('[data-slot]'));
 function preview(el,code){
   const i=Number(el.dataset.slot);
   if(!allowedJob(i,code))return;
   el.value=draft[i]=code;
   el.closest('.jobRow').querySelector('.jobPreview').innerHTML=jobIcon(i,false,code);
 }
 for(const el of controls)el.onchange=()=>preview(el,el.value);
 $('#resetJobs').onclick=()=>controls.forEach((el,i)=>{if(!el.disabled)preview(el,defaultJobs[i])});
 $('#saveJobs').onclick=()=>{
   if(net&&me!==self){dialog.close();return}
   if(guest){
     dialog.close();changeOwnJob(draft[self]);return;
   }
   const next=jobs.map((old,i)=>canEdit(i)&&!controls[i].disabled?draft[i]:old);
   if(net?.cloud)input({type:'jobs',jobs:next});
   else{setJobs(next,!net);update();sendRoomNow()}
   if(fromLobby&&net)openLobby();else dialog.close();
 };
}

let handler;
window.addEventListener('resize',()=>{clearTimeout(handler);handler=setTimeout(resize,140)});
installLanguage(()=>{showBindings();update();resize()});
showBindings();resize();ready();requestAnimationFrame(frame);
if('ResizeObserver' in window)new ResizeObserver(()=>{clearTimeout(handler);handler=setTimeout(resize,85)}).observe($('.board'));
if(location.hash.startsWith('#room=')&&isInvite(roomCode(location.hash)))openLobby();
