// Position assignment and job selection are independent. Only the job icon,
// its label and the name of the knockback skill depend on the job.
export const defaultJobs=Object.freeze(['drk','gnb','ast','sch','mnk','drg','dnc','smn']);
export const jobList={
 pld:['ナイト'],war:['戦士'],drk:['暗黒騎士','暗黒'],gnb:['ガンブレイカー','ガンブレ'],
 whm:['白魔道士','白魔'],sch:['学者'],ast:['占星術師','占星'],sge:['賢者'],
 mnk:['モンク'],drg:['竜騎士'],nin:['忍者'],sam:['侍'],rpr:['リーパー'],vpr:['ヴァイパー','ヴァイパ'],
 brd:['吟遊詩人','詩人'],mch:['機工士'],dnc:['踊り子'],
 blm:['黒魔道士','黒魔'],smn:['召喚士'],rdm:['赤魔道士','赤魔'],pct:['ピクトマンサー','ピクト'],blu:['青魔道士','青魔']
};
const casters=['blm','smn','rdm','pct'];
const tanks=[['タンク',['pld','war','drk','gnb']]];
const healers=[['ヒーラー',['whm','ast','sch','sge']]];
const damage=[
 ['近接DPS',['mnk','drg','nin','sam','rpr','vpr']],
 ['遠隔物理DPS',['brd','mch','dnc']],
 ['遠隔魔法DPS',casters],
 ['リミテッドジョブ（表示用）',['blu']]
];
export const choices=i=>i<2?tanks:i<4?healers:damage;
export const allowedJob=(i,code)=>Number.isInteger(i)&&i>=0&&i<8&&choices(i).some(([,ids])=>ids.includes(code));
// Room job edits belong to the sender's current seat, even after a role swap.
export function changeSeatJob(jobs,seat,{role,code}){
 if(role!==seat||!allowedJob(seat,code)||jobs[seat]===code)return jobs;
 const next=jobs.slice();
 next[seat]=code;
 return next;
}
export const validJobs=ids=>Array.isArray(ids)&&ids.length===8&&defaultJobs.every((_,i)=>allowedJob(i,ids[i]));
export const jobName=code=>jobList[code][0];
export const shortName=code=>jobList[code][1]||jobName(code);
export const guardName=code=>code==='blu'||casters.includes(code)||healers[0][1].includes(code)?'堅実魔':'アームズレングス';
