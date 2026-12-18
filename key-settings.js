import {actions,defaults,groups,keyCode,keyName,padNames,propose,saveBindings} from './bindings.js?v=36';

export function editBindings(dialog,modal,current,apply){
 const draft=structuredClone(current);
 let device='keyboard',capture=null,proposal=null;
 modal('キーコンフィグ',`
   <div id="inputTabs" role="group" aria-label="入力機器">
    <button data-device="keyboard" aria-pressed="true">キーボード</button>
    <button data-device="pad" aria-pressed="false">ゲームパッド</button>
   </div>
   <div id="bindingNotice"><span role="status"></span>
    <button id="swapBinding" class="fine" hidden>入れ替える</button>
    <button id="removeBinding" class="fine" hidden>解除</button>
    <button id="cancelBinding" class="fine" hidden>取消</button>
   </div>
   <div id="bindingList"></div>
   <p class="bindingNote">P4のノックバック対策とP5のLBは同じボタンに設定できます。設定はこのブラウザーに保存され、ルームのほかの人には影響しません。</p>`,
   '<button id="defaultBindings" class="fine">初期設定に戻す</button><button id="saveBindings" class="primary">保存</button>');
 const $=sel=>dialog.querySelector(sel);
 const list=$('#bindingList'),notice=$('#bindingNotice'),swap=$('#swapBinding'),cancel=$('#cancelBinding');
 const remove=$('#removeBinding'),save=$('#saveBindings');
 const keyboard=()=>device==='keyboard';
 const label=code=>keyboard()?keyName(code):padNames[code];
 function info(text,kind=''){
   notice.dataset.kind=kind;
   $('#bindingNotice span').textContent=text||(keyboard()?'キー欄を選んで、割り当てたいキーを押してください。':'ボタンを選択してください。左スティックと十字キーで移動、右スティックで回転します。');
   swap.hidden=!proposal;
   remove.hidden=!(capture&&capture.slot===1&&draft.keyboard[capture.id][1]&&!proposal);
   cancel.hidden=!capture&&!proposal;
   save.disabled=!cancel.hidden;
 }
 function field(id,slot){
   const code=draft[device][id][slot],name=actions[id]+(slot?' サブ':' メイン');
   const data=`data-id="${id}" data-slot="${slot}"`;
   if(keyboard())return `<button class="bindKey" ${data} aria-label="${name} ${label(code)||'未設定'}"></button>`;
   const options=padNames.map((button,n)=>`<option value="${n}" ${code===n?'selected':''}>${button}</option>`).join('');
   return `<div class="select"><select ${data} aria-label="${name}">${options}</select></div>`;
 }
 function render(){
   list.innerHTML=groups.map(([name,ids])=>{
     const rows=ids.filter(id=>draft[device][id]);
     if(!rows.length)return '';
     const header=keyboard()?'<small>メイン</small><small>サブ</small>':'<small>ボタン</small>';
     return `<div class="bindGroup"><h3>${name}</h3>${header}</div>`+rows.map(id=>{
       const extra=id==='restart'?'<small>Shift と同時押しで同じ配置</small>':'';
       const second=keyboard()?field(id,1):'';
       const alt=!keyboard()&&id==='go'?`<div class="bindRow"><span>開始・停止・手動判定（サブ）</span>${field(id,1)}</div>`:'';
       return `<div class="bindRow"><span>${actions[id]}${extra}</span>${field(id,0)}${second}</div>`+alt;
     }).join('');
   }).join('');
   list.dataset.device=device;
   for(const b of list.querySelectorAll('.bindKey')){
     const {id,slot}=b.dataset,code=draft.keyboard[id][slot];
     b.textContent=keyName(code)||'＋';
     b.classList.toggle('unbound',!code);
   }
 }
 function finish(text,focus=true){
   const prior=capture||proposal;
   capture=proposal=null;
   render();info(text);
   if(focus&&prior)list.querySelector(`[data-id="${prior.id}"][data-slot="${prior.slot}"]`)?.focus({preventScroll:true});
 }
 function choose(id,slot,code){
   const {next,conflicts}=propose(draft[device],device,id,slot,code);
   const other=conflicts.map(k=>actions[k]).join('・');
   proposal=null;
   if(!next){
     const msg=other?label(code)+' は「'+other+'」で使用中です。別のキーを選んでください。':'この操作には割り当てられません。';
     info(msg,'error');return;
   }
   if(other){
     proposal={id,slot,next};
     const old=draft[device][id][slot];
     swap.textContent=old===undefined?'付け替える':'入れ替える';
     info(label(code)+' は「'+other+'」で使用中です。「'+actions[id]+'」と'+(old===undefined?'付け替え':'入れ替え')+'ますか？','conflict');
     return;
   }
   draft[device]=next;
   finish('「'+actions[id]+'」に '+label(code)+' を設定しました。保存すると反映されます。');
 }
 $('#inputTabs').onclick=e=>{
   const next=e.target.dataset.device;
   if(!next||next===device)return;
   device=next;
   for(const tab of $('#inputTabs').children)tab.setAttribute('aria-pressed',tab.dataset.device===device);
   finish('',false);list.scrollTop=0;
 };
 list.onclick=e=>{
   const b=e.target.closest('.bindKey');if(!b)return;
   const {id,slot}=b.dataset;
   if(b===capture?.el){finish();return}
   capture?.el.classList.remove('listening');
   proposal=null;capture={el:b,id,slot:Number(slot)};
   b.focus({preventScroll:true});b.classList.add('listening');
   info('「'+actions[id]+'」のキーを押してください。Escで取消','capture');
 };
 list.onchange=e=>{
   const el=e.target,{id,slot}=el.dataset,code=Number(el.value);
   el.value=draft.pad[id][slot];
   choose(id,Number(slot),code);
 };
 function record(e){
   if(!dialog.open||!list.isConnected)return;
   if(e.repeat&&e.target.closest('.bindKey')){e.preventDefault();return}
   if(!capture&&!proposal)return;
   if(e.code==='Tab')return;
   if(e.code==='Escape'){e.preventDefault();finish();return}
   if(!capture||e.target!==capture.el)return;
   e.preventDefault();
   if(e.isComposing)return;
   const code=keyCode(e);
   if(e.ctrlKey||e.metaKey||e.altKey||!keyName(code)){
     info('文字・数字・矢印・Shiftなど、単独のキーを押してください。','error');return;
   }
   choose(capture.id,capture.slot,code);
 }
 dialog.addEventListener('keydown',record);
 dialog.addEventListener('close',()=>dialog.removeEventListener('keydown',record),{once:true});
 cancel.onclick=()=>finish();
 remove.onclick=()=>{
   draft.keyboard[capture.id].pop();
   finish('サブキーを解除しました。');
 };
 swap.onclick=()=>{
   draft[device]=proposal.next;
   finish('割り当てを変更しました。保存すると反映されます。');
 };
 $('#defaultBindings').onclick=()=>{
   draft[device]=structuredClone(defaults[device]);
   finish((keyboard()?'キーボード':'ゲームパッド')+'を初期設定に戻しました。保存すると反映されます。',false);
 };
 save.onclick=()=>{
   if(capture||proposal)return;
   const stored=saveBindings(draft);
   dialog.close();apply(draft,stored);
 };
 render();info();
}
