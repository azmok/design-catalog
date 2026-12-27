/* 生成物：scripts/build_apps.py（scripts/swiss_default.py）が apps/article-editor/index.html から書き出す。手で直さない。swiss-elements.css と一緒に読む */
(function(run){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run()})(function(){
/* ===== フォームの動き ===== */
for(const el of document.querySelectorAll('form.f input[type=range]')){
  const fill=()=>el.style.setProperty('--fill-pct',Math.max(0,Math.min(100,100*(+el.value-(+el.min||0))/((+el.max||100)-(+el.min||0)||1)))+'%');
  el.addEventListener('input',fill);el.form?.addEventListener('reset',()=>setTimeout(fill,0));fill()}
for(const box of document.querySelectorAll('form.f .num-step')){
  const input=box.querySelector('input'),end=(v,b)=>b!==''&&(v<0?+input.value<=+b:+input.value>=+b);
  const update=()=>{for(const b of box.querySelectorAll('[data-step]'))b.disabled=input.value!==''&&end(+b.dataset.step,+b.dataset.step<0?input.min:input.max)};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(!b)return;
    if(input.value==='')input.value=input.min||0;else if(+b.dataset.step<0)input.stepDown();else input.stepUp();
    input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));update()});
  input.addEventListener('input',update);input.form?.addEventListener('reset',()=>setTimeout(update,0));update()}
});
