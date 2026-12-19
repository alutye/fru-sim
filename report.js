import {summarize} from './records.js?v=57';
import {isEnglish,localized} from './english.js?v=57';
export function showReport({records,mode,tab,canJump,jump,modal,dialog}){
 const en=isEnglish(),l=(ja,eng)=>en?eng:ja;
 const d=records.read(mode),groups=summarize(d.events);
 const pct=d.total?Math.round(100*d.clears/d.total)+'%':'—';
 const metrics=[['連続成功',d.current],['自己ベスト',d.best],['成功率',pct],['完走成功',d.clears+' / '+d.total]];
 modal(localized('ミス分析')+' · '+tab,
   '<div class="scoreboard">'+metrics.map(([label,n])=>'<div><small>'+label+'</small><b>'+n+'</b></div>').join('')+'</div>'+
   '<p>現在のタブの記録です。先頭から本番モードで始め、ミスもダメ低もなく最後まで通すと連続成功に加算します。</p>'+
   '<p>途中開始とリトライはミス分析のみ。お手本は記録しません。</p>'+
   '<p>'+l('ルームでは自分のダメ低とパーティのミスを記録します。ミス後も最後まで進みます。','Room stats track your Damage Down and party mistakes. Practice continues after mistakes.')+'</p>'+
   (records.temporary?'<p>保存できないため、このページを開いている間だけ記録します。</p>':'')+
   (groups.length?'<h3>ミスの多い場面</h3><p>'+l('直近100件を集計。','Last 100 mistakes. ')+(canJump?l('場面を選ぶとそこから練習できます。','Select a checkpoint to practice it.'):'')+'</p><div id="ranking"></div><h3>直近のミス</h3><p>'+l('上が北です。× は判定時の位置です。','North is up. The × marks the position at the check.')+'</p><div id="recent"></div>':'<p class="statEmpty">まだミスはありません</p>'),
   '<button id="back" class="primary">閉じる</button>');
 dialog.querySelector('#back').onclick=()=>dialog.close();
 const label=e=>(e.round?'P5 #'+e.round+' · ':'')+localized(e.label);
 for(const g of groups){
   const b=document.createElement(canJump?'button':'div');
   b.className='missRow';
   b.innerHTML='<strong></strong><b></b><span></span><small></small><i></i>';
   b.querySelector('strong').textContent=label(g.event);
   b.querySelector('b').textContent=String(g.count);
   b.querySelector('span').textContent=localized(g.top);
   b.querySelector('small').textContent=l('ダメ低 ','Down ')+g.downs+' · '+l('失敗 ','Fail ')+(g.count-g.downs);
   b.querySelector('i').style.width=100*g.count/groups[0].count+'%';
   if(canJump){b.title=l('この場面を練習','Practice here');b.onclick=()=>jump(g.event.index)}
   dialog.querySelector('#ranking').append(b);
 }
 for(const e of d.events.slice(0,12)){
   const row=document.createElement('div');
   row.className='record incident';
   row.innerHTML='<div class="map"><i></i></div><div><small></small><strong></strong><span></span></div>';
   const pin=row.querySelector('i');
   if(!e.located)row.querySelector('.map').hidden=true;
   const [x,y]=e.point;
   pin.style.left=(50+x/2)+'%';pin.style.top=(50+y/2)+'%';
   const when=new Date(e.at).toLocaleString(en?'en-US':'ja-JP',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
   row.querySelector('small').textContent=[when,e.role,e.full?l('全体練習','Full attempt'):l('途中練習','Checkpoint')].join(' · ');
   row.querySelector('strong').textContent=label(e)+' · '+(e.fatal?l('失敗','Failed'):l('ダメ低','Damage Down'));
   const detail=typeof e.detail==='string'&&e.detail!==e.reason?e.detail:'';
   row.querySelector('span').textContent=[e.reason,detail].filter(Boolean).map(localized).join(' · ');
   dialog.querySelector('#recent').append(row);
 }
}
