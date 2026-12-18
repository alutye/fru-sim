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
   cardinal:roll(opts.cardinal,[0,1,2,3]),first:roll(opts.blade,[-1,1]),
   tower:roll(opts.firstTower,[0,1,2]),wing:roll(opts.wing,[1,-1]),second:roll(opts.secondTower,[1,-1])
 }));
}
// The Thaliak P5 timeline records Blade at 00:11, pairs at 00:22,
// 00:26 and 00:30, and Akh Morn at 00:38. NAUR places two pulses
// between pair starts. Timestamps here are relative to Blade's raidwide.
export const bladeTimes=[11,13,15,17,19,21,23,25,27];
export const warningSeconds=2;
export const towerSize=16,lineWidth=13,burstSize=17;
export const lineSide=(i,n)=>rank[i]<n?-side(i):side(i);
export const inLane=([x,y],k)=>y+k*x>0&&Math.abs(y-k*x)*Math.SQRT1_2<=lineWidth;
export const inStrip=(p,b)=>Math.abs(p[0]*b.n[0]+p[1]*b.n[1]-b.d)<=b.h;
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
   if(party.some((pt,j)=>i!==j&&side(j)===side(i)&&distance(pt,p)>24))return '4人の頭割りから離れています';
   if(party.some((pt,j)=>side(j)!==side(i)&&distance(pt,p)<25))return '反対組の頭割りに近すぎます';
 }
 if(s.kind==='tower'){
   const soaking=distance(p,s.active.p)<=towerSize;
   if(s.active.ids.includes(i)!==soaking)return soaking?'別のペアの塔に入っています':'担当の塔に入ってください';
   if(s.tank==null)return '';
   if(i===s.tank&&norm(p)<4)return '中央から離れて扇を誘導';
   const target=tether(s,party);
   if(target!==s.line)return names[target]+' に線が付いています。'+names[s.line]+' が最'+(s.light?'遠':'近')+'へ';
   if(i===s.tank&&party.some((pt,j)=>j!==i&&inCleave(pt,s,party)))return '片翼が仲間に重なります';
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
 for(const b of s.strips||[])if(inStrip(p,b))hits.push('光塵の剣・'+(b.pair+1)+'組目'+(b.light?'（光）':'（闇）'));
 if(s.kind==='dodge'&&(inLane(p,-1)||inLane(p,1)))hits.push('星霊の剣・残留範囲');
 if(s.kind==='tower'&&s.tank!=null){
   if(i!==s.tank&&inCleave(p,s,party))hits.push('片翼の扇');
   const j=tether(s,party);
   if(j!==i&&distance(p,party[j])<=burstSize)hits.push('片翼の線');
 }
 return hits;
}
export function finalError(s,p,i,group){
 const party=group||s.pos.map((v,j)=>i===j?p:v);
 return formation(s,p,i,party);
}
export const lbOpen=(s,q)=>!!s.lb&&q>=s.lb.min&&q<=s.lb.max;
export function buildFinal(patterns){
 const list=[];
 function add(label,sec,pos,guide,badge,info){
   list.push({id:'p5-'+list.length,p5:true,round:loop+1,label,sec,pos,aim:pos,guide,badge,radius:10,...info});
 }
 let loop=0;
 for(;loop<3;loop++){
   const {cardinal,first,tower,wing,second}=patterns[loop],angle=cardinal*PI/2;
   const field=(x,y)=>turn([first*x,y],angle);
   const orientation=first===1?'右':'左';
   // Two origins per pair, 135° apart. Pairs start at two-pulse intervals.
   // Mirror and rotate the entire pattern, including the safe reference route.
   const axes=[[[4,-36],[1,-12]],[[2,-2],[7,-60]],[[0,-36],[5,-60]]];
   const lines=axes.flatMap((set,pair)=>set.map(([a,d],i)=>({
     pair,n:field(Math.cos(a*PI/4),Math.sin(a*PI/4)),d,h:10,light:!!i
   })));
   // Stay near the hitbox. Move off the second pulse of each pair,
   // including during the next pair's omen. No grace period after impact.
   const route=[[-5,47],[-5,47],[6,20],[13,39],[-13,29],[5,21],[-5,47],[0,43]];
   const prompts=['王冠の形を探し、'+mark[cardinal]+'側へ。先に光るのは'+orientation+'側。',
     '次が1組目の2発目。交差が光ったらすぐ斜めに入ります。',
     '今、1組目の交差跡へ。次の矢印が出ている間に移動。',
     '外周側へ下がり、次の交差が光るのを待ちます。',
     '今、2組目の交差跡へ。次の矢印が出ている間に移動。',
     '最初に光った'+orientation+'へ寄り、3組目の交差を待ちます。',
     '今、3組目の交差跡へ。まだ頭割りに分かれず待機。',
     '最後の帯を見送り、ボスを見て左右に分かれる準備。'];
   const labels=['光塵の剣','エクサ ① 待機','エクサ ① 移動','エクサ ② 待機','エクサ ② 移動','エクサ ③ 待機','エクサ ③ 移動','最後の帯を回避'];
   const stack=group(i=>turn([side(i)*(35+(i<4?-6:6)),35+(rank[i]%2?6:-6)],angle));
   const bases=[turn([-35,35],angle),turn([35,35],angle)];
   for(let tick=0;tick<=8;tick++){
     const strips=lines.filter(b=>tick>=2*b.pair&&tick<2*b.pair+8).map(b=>({...b,d:b.d+24*(tick-2*b.pair)}));
     const sec=bladeTimes[tick]-(bladeTimes[tick-1]||0);
     const previous=tick?list.at(-1).strips:[];
     const info={kind:'blade',angle,lines,strips,previous,tick,first};
     if(tick===8){
       add('アク・モーン '+(loop+1),sec,stack,i=>'ボスを見て'+(i%2?'右のST':'左のMT')+'組で4人頭割り。最後の帯に注意。',
         i=>i%2?'右・ST組':'左・MT組',{...info,kind:'stack',bases});
     }else{
       const [x,y]=route[tick];
       const anchors=group(i=>tick===7?turn([side(i)*12,y],angle):field(x,y));
       const pos=group(i=>turn([3.5*Math.cos(i*PI/4),3.5*Math.sin(i*PI/4)],angle).map((v,j)=>v+anchors[i][j]));
       add(tick?labels[tick]:labels[0]+' '+(loop+1),sec,pos,
         i=>prompts[tick]+(i===0&&tick===4?' 内側で待機。':''),
         ()=>mark[cardinal]+'側・'+orientation+'先',{...info,aim:anchors});
     }
   }
   if(loop===2)break;
   const rot=2*PI*tower/3,relative=p=>turn(p,rot);
   const near=wing,far=-wing;
   const towers=[0,second,-second].map((k,index)=>({
     p:relative([k*28*Math.sqrt(3),k?-28:56]),index,
     ids:k===0?[2,3]:k===near?[6,7]:[4,5]
   }));
   const dpsWait=group(i=>relative([near*(i<6?39:52),i%2?-24:-13]));
   const later=group(i=>relative([i===0?0:i===1?35*near:i<4?side(i)*12:(i<6?far:near)*(i%2?51:40),
     i===0?(wing===1?-8:-84):i===1?17:i<4?-54:-34]));
   const opening=group(i=>i===0?relative([3*near,-39]):i===1?relative(wing===1?[74,46]:[-7,6]):
     i<4?relative([i===2?4*near:10*near,i===2?62:51]):dpsWait[i]);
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
       const basis=n===0?'第1塔（'+clock[tower]+'）を6時に。':'';
       if(i===tank)return basis+(n?'交代後、'+(near>0?'4':'8')+'時で扇を誘導。':'12時で扇を誘導。詠唱中にSTと交代。');
       if(i===line)return basis+(light?(n?'12時外周':'4時外周')+'で最遠の線を取り、単独受け。':'ボス直下の'+(n?'12':'8')+'時寄りで最近の線を取る。');
       if(i<4)return n?'塔から北へ。タンクの円と次の塔を避けます。':basis+'塔内の'+sideText+'寄りで2人受け。';
       return n?(i<6?'反対側の塔まで横切り、':'待機側の塔から動かず、')+assignment(i)+'を2人で受けます。':basis+sideText+'側の塔の南寄りで待機。';
     };
     add(n===0?'パラダイスリゲインド':n===1?'光と闇の片翼・②':'ペア塔 ③',n===0?7:n===1?3.8:2.8,pos,guide,assignment,
       {kind:'tower',n,towers,active,rot,light,tank,line,wing});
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
   add(label,sec,pos,i=>ids.includes(i)?job+'LB3をゲージの点灯中に発動。Fキーか画面下のボタン。':job+'LB3を確認。集まって次の攻撃に備えます。',
     i=>ids.includes(i)?job+'LB3':'集合',{kind:'lb',lb:{ids,job,min,max}});
 }
 addLB('パラダイスロスト',9,[4,5],'近接',.44,.82);
 return list;
}
