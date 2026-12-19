// One ledger per practice tab. A Damage Down can be followed by a wipe.
// They are two incidents but only one failed attempt.
const empty=()=>({current:0,best:0,clears:0,total:0,events:[]});
const key=tab=>'fru-raid-stats-v1-'+tab;
export function createRecords(){
 let pull=null,temporary=false;
 const memo=new Map();
 function read(tab){
   if(!temporary)try{
     const saved=JSON.parse(localStorage.getItem(key(tab))||'null');
     if(saved&&['current','best','clears','total'].every(k=>Number.isSafeInteger(saved[k])&&saved[k]>=0)&&Array.isArray(saved.events)){
       saved.events=saved.events.filter(x=>x&&Number.isInteger(x.index)&&typeof x.label==='string'&&typeof x.reason==='string'&&Array.isArray(x.point)&&x.point.length===2&&x.point.every(Number.isFinite)).slice(0,100);
       memo.set(tab,saved);
     }
   }catch(e){if(!(e instanceof SyntaxError))temporary=true}
   if(!memo.has(tab))memo.set(tab,empty());
   return memo.get(tab);
 }
 function save(tab,data){
   memo.set(tab,data);
   if(!temporary)try{localStorage.setItem(key(tab),JSON.stringify(data))}catch{temporary=true}
 }
 function begin(tab,full){
   pull={tab,full,missed:false};
 }
 function stop(){pull=null}
 function record(event){
   if(!pull)return;
   const {tab,full}=pull,d=read(tab);
   if(full&&!pull.missed){d.current=0;d.total++}
   pull.missed=true;
   d.events.unshift({...event,full,at:Date.now()});
   d.events.length=Math.min(100,d.events.length);
   save(tab,d);
   // A missed check invalidates the clear, but later checks still count.
 }
 function complete(){
   if(pull?.full&&!pull.missed){
     const d=read(pull.tab);
     d.total++;d.clears++;d.current++;d.best=Math.max(d.best,d.current);
     save(pull.tab,d);
   }
   stop();
 }
 return {read,begin,stop,record,complete,get temporary(){return temporary}};
}
export function summarize(events){
 const counts=new Map();
 for(const e of events){
   const group=counts.get(e.index)??{event:e,count:0,downs:0,causes:new Map()};
   group.count++;
   if(!e.fatal)group.downs++;
   group.causes.set(e.reason,1+(group.causes.get(e.reason)||0));
   counts.set(e.index,group);
 }
 return [...counts.values()].sort((a,b)=>b.count-a.count).map(g=>({
   ...g,top:[...g.causes].sort((a,b)=>b[1]-a[1])[0][0]
 }));
}
