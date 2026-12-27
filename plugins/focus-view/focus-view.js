/* 道具を隠して中身だけにする（クラやん claude-chat 2026-12-28）。元は Color Studio・Editorial Studio の2回タップ。
   使い方：隠したい面に data-focus-hide を付ける。画面の何もない所・文章をダブルクリック（指は2回タップ）で、隠す ⇄ 戻す。
   隠れている間は、右上に「•••」が出る。••• か Esc でも戻る。
   ボタン・リンク・入力・コードなど、押す物や写す物の上では働かない。data-focus-skip を付けた所も除く。
   変わると document に focus-view が飛ぶ（detail＝隠れているか）。FocusView.set(true / false) でも変えられる */
(function(root){'use strict';
const doc=document,html=doc.documentElement,NO='button,a,area,input,select,textarea,label,summary,video,audio,iframe,dialog,pre,code,table,[role="button"],[role="tab"],[role="slider"],[tabindex],[contenteditable],[data-focus-hide],[data-focus-skip]';
let back,last=0;
const hidden=()=>'focusView' in html.dataset,parts=()=>doc.querySelectorAll('[data-focus-hide]');
function set(on){if(on===hidden()||(on&&!parts().length))return;on?html.dataset.focusView='':delete html.dataset.focusView;for(const e of parts())e.inert=on;
  if(!back){back=doc.createElement('div');back.className='neu-app focus-back';back.style.minHeight='0';back.style.background='none';back.innerHTML='<button type="button" class="neu-btn" aria-label="道具を出す" title="道具を出す"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>';back.firstChild.addEventListener('click',()=>set(false));doc.body.append(back)}
  back.hidden=!on;doc.dispatchEvent(new CustomEvent('focus-view',{detail:on}))}
const good=e=>e.target.closest&&!e.target.closest(NO)&&!doc.querySelector('dialog[open]');
/* 指・ペン：330ms 以内に、同じ場所を2回。なぞる・つまむ・長押しは数えない */
let down=null,first=null;
doc.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;last=Date.now();if(!e.isPrimary||!good(e)){down=first=null;return}down={id:e.pointerId,x:e.clientX,y:e.clientY,t:last}},{passive:true});
doc.addEventListener('pointercancel',()=>{down=first=null},{passive:true});
doc.addEventListener('pointerup',e=>{const d=down,t=Date.now();if(!d||e.pointerId!==d.id)return;down=null;if(t-d.t>280||Math.hypot(e.clientX-d.x,e.clientY-d.y)>12){first=null;return}
  if(first&&t-first.t<=330&&Math.hypot(e.clientX-first.x,e.clientY-first.y)<=28){first=null;set(!hidden())}else first={x:e.clientX,y:e.clientY,t}},{passive:true});
/* マウス。文章の上だと単語が選ばれるので、その選択は外す（写すときは、なぞって選ぶ） */
doc.addEventListener('dblclick',e=>{if(Date.now()-last<600||!good(e))return;e.preventDefault();getSelection()?.removeAllRanges();set(!hidden())});
doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&hidden()&&!doc.querySelector('dialog[open]'))set(false)});
root.FocusView={set,hidden};
})(window);
