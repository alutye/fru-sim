// Position drill. See XIVJP /05_pandora/ and Lily Doll's P5 macro.
// Distances, line widths, timing and LB windows are practice approximations.
const PI=Math.PI,side=i=>i%2?1:-1,norm=p=>Math.hypot(...p);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const group=f=>Array.from({length:8},(_,i)=>f(i));
const turn=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const mark=['C','D','A','B'],clock=['南','北西','北東'];
const rank=[0,0,3,3,1,1,2,2],front=['タンク','D1・D2','D3・D4','ヒーラー'];
const names=['MT','ST','H1','H2','D1','D2','D3','D4'];
const roll=(v,set)=>v==null||v==='any'?set[Math.floor(Math.random()*set.length)]:Number(v);
export function rollFinal(opts){
 return Array.from({length:3},()=>({
   cardinal:roll(opts.cardinal,[0,1,2,3]),source:roll(opts.source,[0,1,2,3]),first:roll(opts.blade,[-1,1]),
   tower:roll(opts.firstTower,[0,1,2]),wing:roll(opts.wing,[1,-1]),second:roll(opts.secondTower,[1,-1])
 }));
}
// Timing origin = end of Fulgent Blade, not the first Path telegraph.
// Public timeline (all 3 rounds): https://thaliak.com/ultimates/fru/
// Subsecond estimates: awgil/ffxiv_bossmod FRUStates.cs, P5FulgentBlade.
// Geometry: 5 units per metre. Each pair starts two pulses after the last.
export const bladeCast=6,warningSeconds=7,bladeWidth=25,bladeSpeed=30,stackRadius=20;
export const bladeTimes=Array.from({length:12},(_,i)=>(111+20*i)/10);
export const akhStart=18.9,akhEnd=26.9,akhHit=27;
export const bladeClock=(s,q)=>s.at-s.sec*(1-q);
// Seconds from the beginning of this checkpoint to the intermediate sample.
export function bladeSample(s){
 if(s.tick===4)return akhStart-bladeTimes[3];
 if(s.kind==='stack')return akhHit-bladeTimes[7];
 return Infinity;
}
export function bandsAt(line,age){
  if(age<0||age>=8)return [];
  return [1,-1].map(sign=>({
    ...line,age,inward:sign===1,light:sign===1?line.light:!line.light,
    n:line.n.map(v=>-v*sign),d:-line.d*sign+(age+.5)*bladeWidth,h:bladeWidth/2
  })).filter(b=>Math.abs(b.d)<100+b.h-1e-8);
}
const stackBases=angle=>[turn([-16,25],angle),turn([16,25],angle)];
function layoutParty(aim,stack){
 return group(i=>{
   const r=stack?3.25:3.75,phi=stack?Math.floor(i/2)*PI/2:i*PI/4;
   return [aim[i][0]+r*Math.cos(phi),aim[i][1]+r*Math.sin(phi)];
 });
}
// Guides share the same six seams, hit times and facing snapshot. Coordinates
// below use a local right-first frame: the first pair comes from E and NE.
// Mirroring the camera frame turns that into W and NW for left-first layouts.
export const bladeMethods=['nukemaru','idyll','fixed'];
const h=bladeWidth/2,corner=h*Math.tan(PI/8);
// Keep the tank towards the inner corner at cast start and take the last
// crossing a little closer to the reference point to leave room for the split.
const mtOffset=[-8,-7.5];
const routePoints={
 // Cross the centre of the diamond, then back into the open 135° sector.
 nukemaru:[[-h,corner],[h,-corner],[corner,h],[-corner,-h],[h,-corner],[-11,11*Math.tan(PI/8)]],
 // Enter off-centre, then take a short step beyond the next pair's second hit.
 idyll:[[-9,12],[14,-2],[14,10],[-2,-14],[10,-14],[-12,2]],
 // Cross diagonally, back, diagonally, across, diagonally to the start.
 fixed:[[-8,7.5],[8,-7.5],[8,7.5],mtOffset,[8,-7.5],[-8,7.5]]
};
function routePoint(s,x,y){
 const v=turn([x,s.first*y],s.source*PI/2);
 return [s.base[0]+v[0],s.base[1]+v[1]];
}
export const guideYaw=s=>((s.source+(s.first<0?2:0))%4)*PI/2;
export const fixedWindow=(s,q)=>s?.method==='fixed'&&s.tick<=7&&
  bladeClock(s,q)>=bladeTimes[0]-warningSeconds-1e-8;
function routeNote(s,i){
 const {tick,first,cardinal,method}=s;
 const place=mark[cardinal]+'側',pair=Math.floor(tick/2)+1;
 const mt=tick===4&&i===0?' 詠唱開始で正面が決まります。':'';
 if(tick===7)return 'もう1発待ちます。次の着弾でボスを見て左右に分かれます。';
 if(method==='fixed'){
   const right=first>0;
   const start=right?'左下':'右下',side=right?'右':'左',opp=right?'左':'右';
   return [
     place+'で視点を合わせ、十字の'+start+'で待機。'+side+'始動です。',
     start+'で待機。次の着弾で斜めに移動します。',
     '斜めに'+side+'上へ。十字を越えたところで止まります。',
     '真下に移動して'+side+'下へ。カメラはそのまま。',
     '斜めに'+opp+'上へ。'+mt,
     side+'へ横移動。上側のまま十字を越えます。',
     '斜めに'+start+'へ。最初の待機位置に戻ります。'
   ][tick];
 }
 if(method==='idyll'){
   if(tick===0)return place+'へ。最初に光る2本の矢印を見て、帯が2回進んだ先で待機。';
   if(tick===1)return '矢印の進む先で待機。次の着弾で交点に入ります。';
   if(tick===6)return '3組目の交点へ。次の予兆はありません。ボスの正面を確認。';
   return tick%2===0?'交点へ。次の矢印を見て、金の点線で示す待機位置を確認。'+mt:
    pair+'組目の矢印に沿って少し下がります。次の着弾で交点へ。';
 }
 if(tick===0)return place+'の広い場所へ。最初の2本が交わる位置を確認します。';
 if(tick===1)return '1組目の初弾。次の着弾で光ったひし形に入ります。';
 if(tick===6)return '3組目のひし形へ。ボスの正面を確認します。';
 return tick%2===0?(mt?'光ったひし形の内角寄りへ。'+mt:'光ったひし形の中央へ。次の帯が作る広い角度を探します。'):
  pair+'組目が着弾。広く開いた側へ少し下がり、次の着弾を待ちます。';
}
// Only the demonstration, destination and explanatory text change. Callers
// can switch routes during a pull without replacing the encounter or its clock.
export function setBladeGuide(list,method){
 if(!bladeMethods.includes(method))method=bladeMethods[0];
 const route=routePoints[method];
 for(const s of list){
   if(s.kind!=='blade')continue;
   s.method=method;
   const index=Math.min(5,Math.max(0,s.tick-1));
   const target=routePoint(s,...route[index]);
   const mt=s.tick===4?routePoint(s,...mtOffset):null;
   s.aim=group(i=>i===0&&mt?mt:target);
   s.pos=layoutParty(s.aim,false);
   if(mt)s.pos[0]=mt;
   s.preview=method==='idyll'&&(s.tick===2||s.tick===4)?routePoint(s,...route[index+1]):null;
   s.guide=i=>routeNote(s,i);
 }
}
export function buildBlades({cardinal,first,source=0},method){
 const ref=turn([0,35],cardinal*PI/2);
 // 'source' is independent of the cardinal base. The second axis of
 // every pair sits one eighth-turn from the first one.
 const lines=Array.from({length:6},(_,index)=>{
   const pair=Math.floor(index/2),a=(source*2-first*index)*PI/4;
   const n=[Math.cos(a),Math.sin(a)],d=50+ref[0]*n[0]+ref[1]*n[1];
   return {index,pair,n,d,light:index%2===1,at:bladeTimes[2*pair]};
 });
 const mt=routePoint({base:ref,first,source},...mtOffset);
 const angle=Math.atan2(-mt[0],mt[1]);
 const direction=first>0?'反時計回り':'時計回り';
 const bases=stackBases(angle);
 const steps=[];
 for(const [tick,at] of bladeTimes.entries()){
   const stack=tick===8,tail=tick>8;
   // Resolving the stack does not cancel the advancing exalines.
   const strips=lines.flatMap(line=>bandsAt(line,tick-2*line.pair));
   const aim=stack||tail?group(i=>stack?bases[i%2]:[0,0]):null;
   const pos=aim?layoutParty(aim,stack):null;
   const previous=steps.at(-1)?.strips||[];
   const info={kind:stack?'stack':tail?'tail':'blade',base:ref,nominal:angle,angle,lines,at,strips,previous,tick,first,source,cardinal,aim,bases,radius:stack?11:5.9};
   const guide=tail?()=>(strips.length?'外周の帯を避けて次の攻撃に備えます。':'帯は通過しました。次の攻撃に備えます。'):
     i=>'今、ボスを見て'+(i%2?'右のST':'左のMT')+'組で4人頭割り。残る帯にも注意。';
   const badge=i=>tail?(strips.length?'外周注意':'待機'):stack?(i%2?'右・ST組':'左・MT組'):mark[cardinal]+'基準・'+direction;
   steps.push({...info,sec:tick?2:at,pos,guide,badge});
 }
 setBladeGuide(steps,method);
 return steps;
}
// Use the actual main tank's facing once as the stack cast starts.
// A timeline jump uses the demonstrated heading until a new snapshot exists.
export function faceParty(list,round,heading){
 const wave=list.filter(s=>s.round===round&&s.lines);
 if(!wave.length)return;
 const angle=Number.isFinite(heading)?heading:wave[0].nominal;
 const bases=stackBases(angle);
 for(const s of wave){
   s.angle=angle;s.bases=bases;
   if(s.kind!=='stack')continue;
   s.aim=group(i=>bases[i%2]);
   s.pos=layoutParty(s.aim,true);
 }
}
// Seconds from cast start. Tower hits follow OverlayPlugin/cactbot's
// futures_rewritten.txt (both loops). Spawn lead, wing cast, tower and
// AoE sizes use awgil/ffxiv_bossmod P5ParadiseRegained and FRUEnums.
// The 0.7s between cleave and circle is an estimate, not a server tick.
export const paradise=Object.freeze({
 castEnd:4,wingStart:7.1,wingEnd:14,towerLead:9.5,
 impacts:Object.freeze([14.4,17.9,21.4]),burstDelay:.7
});
export const towerSize=15,towerDistance=35,lineWidth=13,burstSize=20;
export const wingPending=(s,beat)=>s.kind==='tower'&&s.tank!=null&&beat===1;
export const towerDeadline=(s,beat)=>beat===0?s.impact:s.sec;
export function towerCue(s,elapsed){
 if(s.kind!=='tower'||s.n)return 2;
 if(elapsed<paradise.impacts[0]-paradise.towerLead-1e-8)return 0;
 if(elapsed<paradise.wingStart-1e-8)return 1;
 // Reveal DPS tower numbers only after the second tower shows its side.
 return elapsed<s.towers[1].spawn-1e-8?2:3;
}
export function towerVisible(t,time){return time>=t.spawn-1e-8&&time<t.hit-1e-8}
// Lock the line recipient at the wing snapshot. The later circle is checked
// against live positions and cannot change the tower or the cleave.
export function wingCheck(s,beat){
 return wingPending(s,beat)?{...s,kind:'burst'}:s;
}
export function towerDestination(s,next,beat,i){
 return wingPending(s,beat)&&!s.n&&i>=4?next:s;
}
// Do not reveal the opening wing through a guide point or a moving NPC.
export function towerAim(s,next,beat,t,i){
 const cue=towerCue(s,t);
 if(!cue||wingPending(s,beat)&&s.tank===i)return null;
 if(cue===1)return s.pre[i];
 return towerDestination(s,next,beat,i)?.aim[i];
}
export function towerActor(s,next,beat,t,i,from,approach){
 const goal=towerDestination(s,next,beat,i);
 if(goal!==s)return approach(s.pos[i],goal.pos[i],Math.max(0,t-s.impact)*bladeSpeed);
 if(s.n)return approach(from,s.pos[i],t*bladeSpeed);
 const pre=s.pre[i];
 const budget=Math.max(0,Math.min(t,paradise.wingStart)-s.active.spawn)*bladeSpeed;
 const atWing=pre?approach(from,pre,budget):from;
 return approach(atWing,s.pos[i],Math.max(0,t-paradise.wingStart)*bladeSpeed);
}
export const lineSide=(i,n)=>rank[i]<n?-side(i):side(i);
export const inLane=([x,y],k)=>y+k*x>0&&Math.abs(y-k*x)*Math.SQRT1_2<=lineWidth;
// Count the boundary as exposed even on rotated axes (round-off at 45°).
export const inStrip=(p,b)=>Math.abs(p[0]*b.n[0]+p[1]*b.n[1]-b.d)<=b.h+1e-8;
export function tether(s,party){
 const list=party.map((p,i)=>({i,d:norm(p)})).filter(t=>t.i!==s.tank);
 return list.sort((a,b)=>s.light?b.d-a.d:a.d-b.d)[0].i;
}
export function cleave(s,party){
 // Facing toward the aggro tank, the uncovered arc is 135 degrees.
 const [x,y]=party[s.tank];
 const a=Math.atan2(y,x)+(s.light?PI:-PI/4);
 return {start:a,end:a+PI*1.25};
}
function inCleave(p,s,party){
 const {start,end}=cleave(s,party);
 return (Math.atan2(p[1],p[0])-start+4*PI)%(2*PI)<end-start;
}
function formation(s,p,i,party){
 if(s.kind==='stack'){
   const x=turn(p,-s.angle)[0];
   if(side(i)*x<=2)return 'ボス基準で左右の組が逆です';
   // When one member leaves a group of three, avoid pausing the other
   // three as well. Equal-sized split groups still fail on both sides.
   const nearby=point=>party.filter((pt,j)=>side(j)===side(i)&&distance(pt,point)<=stackRadius).length;
   const count=nearby(p);
   if(count<4&&party.some((pt,j)=>side(j)===side(i)&&distance(pt,p)>stackRadius&&nearby(pt)>=count))
     return '4人の頭割りから離れています';
   if(party.some((pt,j)=>side(j)!==side(i)&&distance(pt,p)<=stackRadius))return '反対組の頭割りに近すぎます';
 }
 if(s.kind==='tower'){
   const soaking=distance(p,s.active.p)<=towerSize;
   if(s.active.ids.includes(i)!==soaking)return soaking?'別のペアの塔に入っています':'担当の塔に入ってください';
   if(s.tank==null)return '';
   if(i===s.tank&&norm(p)<4)return '中央から離れて扇を誘導';
   const target=tether(s,party);
   if(target!==s.line&&(i===s.line||i===target))return names[target]+' に線が付いています。'+names[s.line]+' が最'+(s.light?'遠':'近')+'へ';
   if(i===s.tank&&party.some((pt,j)=>j!==i&&inCleave(pt,s,party)))return '片翼が仲間に重なります';
 }
 if(s.kind==='burst'){
   if(i===s.line&&party.some((pt,j)=>j!==i&&distance(pt,p)<=burstSize))return '線の円範囲が仲間に重なります';
 }
 if(s.kind==='strike'){
   const k=lineSide(i,s.n);
   if(!inLane(p,k)||inLane(p,-k))return rank[i]<s.n?'先頭で受けた後は反対側へ':'担当する直線の中に入ってください';
   const head=party.findIndex((_,j)=>rank[j]===s.n&&lineSide(j,s.n)===k);
   if(i===head){
     if(party.some((pt,j)=>j!==i&&lineSide(j,s.n)===k&&norm(pt)<=norm(p)))return '先頭はもう少しボス寄りへ';
   }else if(norm(p)<=norm(party[head]))return names[head]+' より後ろへ';
 }
 return '';
}
export function finalHits(s,p,i,party){
 const hits=[];
 for(const b of s.strips||[])if(inStrip(p,b))hits.push('光塵の剣・'+(b.pair+1)+'組目'+(b.age+1)+'発目（'+(b.light?'光':'闇')+'・'+(b.inward?'内':'外')+'）');
 if(s.kind==='dodge'&&(inLane(p,-1)||inLane(p,1)))hits.push('星霊の剣・残留範囲');
 if(s.kind==='tower'&&s.tank!=null){
   if(i!==s.tank&&inCleave(p,s,party))hits.push('片翼の扇');
 }
 if(s.kind==='burst'&&i!==s.line&&distance(p,party[s.line])<=burstSize)hits.push('片翼の線');
 return hits;
}
export function finalError(s,p,i,group){
 const party=group||s.pos.map((v,j)=>i===j?p:v);
 return formation(s,p,i,party);
}
export const lbOpen=(s,q)=>!!s.lb&&q>=s.lb.min&&q<=s.lb.max;
export function buildFinal(patterns,method){
 const list=[];
 function add(label,sec,pos,guide,badge,info){
   list.push({id:'p5-'+list.length,p5:true,round:loop+1,label,sec,pos,aim:pos,guide,badge,radius:10,...info});
 }
 let loop=0;
 for(;loop<3;loop++){
   const {tower,wing,second}=patterns[loop];
   const labels=['光塵の剣 '+(loop+1),'エクサ ① 待機','エクサ ① 移動','エクサ ② 退避','エクサ ② 移動','エクサ ③ 退避','エクサ ③ 移動','エクサ ③ もう1発待機','アク・モーン '+(loop+1)];
   for(const {sec,pos,guide,badge,...info} of buildBlades(patterns[loop],method)){
     const label=labels[info.tick]??(info.strips.length?'外周の残り帯':'次の攻撃に備える');
     add(label,sec,pos,guide,badge,info);
   }
   if(loop===2)break;
   const rot=2*PI*tower/3,relative=p=>turn(p,rot);
   const near=wing,far=-wing;
   const towers=[0,second,-second].map((k,index)=>({
     p:relative([k*towerDistance*Math.sqrt(3)/2,k?-towerDistance/2:towerDistance]),index,
     spawn:paradise.impacts[index]-paradise.towerLead,hit:paradise.impacts[index],
     ids:k===0?[2,3]:k===near?[6,7]:[4,5]
   }));
   // Tower one is relative south. Both DPS pairs start on the safe
   // flank. Ranged shift north inside that tower while melee cross.
   const pre=[relative([0,-39]),null,relative([-5,37]),relative([5,37]),null,null,null,null];
   const opening=group(i=>relative([
     [3*near,-39],wing===1?[74,46]:[-8,4],
     [8*near,45],[12*near,40],[34*near,-14],[32*near,-16],
     [40*near,-10],[41*near,-16]
   ][i]));
   const later=group(i=>relative([
     [0,wing===1?-8:-84],[20*Math.sqrt(3)*near,20],
     [7*near,-34],[15*near,-36],[26*far,-26],[35*far,-25],
     [26*near,-26],[35*near,-25]
   ][i]));
   for(let n=0;n<3;n++){
     const active=towers[n],light=n===0?wing===1:wing===-1,tank=n<2?n:null,line=n<2?1-n:null;
     const pos=n===0?opening:later;
     const tag=light?'光':'闇',sideText=near>0?'右':'左';
     const assignment=i=>{
       if(n===2)return active.ids.includes(i)?'3塔目':'待機';
       if(i===tank)return tag+'・扇';
       if(i===line)return light?'最遠の線':'最近の線';
       if(i<4)return n===0?'1塔目':'北へ退避';
       return (towers.find(t=>t.ids.includes(i)).index+1)+'塔目';
     };
     const guide=i=>{
       if(n===2)return active.ids.includes(i)?'最後のペアは塔が消えるまで中で待機。':'最後の塔を空け、次の整列に備えます。';
       const basis='第1塔（'+clock[tower]+'）を6時に。';
       if(i===tank)return basis+(n?'交代後、'+(near>0?'4':'8')+'時で扇を誘導。':'12時で扇を誘導。詠唱中にSTと交代。');
       if(i===line)return basis+(light?(n?'12時外周':'4時外周')+'で最遠の線を取り、単独受け。':'ボス直下の'+(n?'12':'8')+'時寄りで最近の線を取る。');
       if(i<4)return basis+(n?'塔から12時方向へ。タンクの円と次の塔を避けます。':'塔内の'+sideText+'寄りで2人受け。');
       if(!n)return basis+sideText+'側の塔の位置で南寄りに待機。';
       return basis+(i<6?'反対側の塔へ渡り、北寄りへ。':'同じ塔の中で北寄りへ移動。')+assignment(i)+'を2人で受けます。';
     };
     const start=n?towers[n-1].hit+paradise.burstDelay:0;
     const impact=active.hit-start;
     const sec=impact+(line==null?0:paradise.burstDelay);
     add(n===0?'パラダイスリゲインド':n===1?'光と闇の片翼・②':'ペア塔 ③',sec,pos,guide,assignment,
       {kind:'tower',n,towers,active,rot,light,tank,line,wing,start,impact,pre});
   }
   for(let n=0;n<4;n++){
     const place=group(i=>{
       const k=lineSide(i,n),r=rank[i];
       const depth=r===n?25:43+12*(r-(r>n?1:0));
       return [k*depth*Math.SQRT1_2,depth*Math.SQRT1_2];
     });
     const badge=i=>(lineSide(i,n)<0?'左':'右')+(rank[i]===n?'・先頭':rank[i]<n?'・交代済':'・後列');
     const guide=i=>(lineSide(i,n)<0?'南西':'南東')+'の列へ。'+(rank[i]===n?'今回は先頭。ボスに近づき、1人で前へ。':front[n]+' が先頭。直線の中で後ろに並びます。');
     add('星霊の剣  '+(n+1)+' / 4',n?2.8:5.5,place,guide,badge,{kind:'strike',n});
     const evacuate=group(i=>[side(i)*((rank[i]<=n?-1:1)*(rank[i]%2?11:5)),rank[i]*12+30]);
     add('残留回避  '+(n+1)+' / 4',2.2,evacuate,i=>'光と闇の直線から出ます。'+(n===3?'最後の爆発を回避。':rank[i]===n?'先頭で受けたので、次は反対側へ。':'再爆発後も同じ側の列へ。'),
       i=>rank[i]<=n?(side(i)<0?'光耐性↓':'闇耐性↓'):'残留回避',{kind:'dodge',n});
   }
   if(loop===0)addLB('パンドラの櫃',6,[0,1],'タンク',.1,.7);
 }
 function addLB(label,sec,ids,job,min,max){
   const pos=group(i=>[side(i)*(10+12*(rank[i]%2)),24+14*Math.floor(rank[i]/2)]);
   add(label,sec,pos,(i,key='F')=>ids.includes(i)?job+'LB3をゲージの点灯中に発動。'+key+' または画面下のボタン。':job+'LB3を確認。次の攻撃に備えます。',
     i=>ids.includes(i)?job+'LB3':'待機',{kind:'lb',lb:{ids,job,min,max}});
 }
 addLB('パラダイスロスト',9,[4,5],'近接',.44,.82);
 return list;
}
