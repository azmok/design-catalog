import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const load=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const html=load('index.html');
const script=html.split('<script>')[1].split('</script>')[0];
function setup({reduced=true,webgl=true,offset=0}={}){
  const elements={},listeners={},record={engines:0,steps:0,targets:0};
  const listen=(k,fn)=>listeners[k]=fn;
  const gl={NO_ERROR:0,getError:()=>0,getExtension:()=>true};
  const get=id=>elements[id]??={style:{},dataset:{},clientWidth:390,clientHeight:844,
    addEventListener:listen,getContext:()=>webgl?gl:null};
  let next,resize;
  const env={
    document:{documentElement:{dataset:{},scrollHeight:5844},getElementById:get,addEventListener:listen},
    navigator:{language:'ja'},innerWidth:390,innerHeight:844,devicePixelRatio:3,
    matchMedia:()=>({matches:reduced,addEventListener:listen}),
    scrollY:offset,scrollTo:(x,y)=>env.scrollY=y,addEventListener:listen,
    requestAnimationFrame(fn){next=fn;return 1},cancelAnimationFrame(){next=null},
    setTimeout(fn){resize=fn},clearTimeout(){resize=null},
    renderer(){record.engines++;return {
      dispose(){},reset(){},step(){record.steps++},paint(){},retarget(){record.targets++}
    }}
  };
  runInNewContext(script.replace('const fields=new Map();','createEngine=renderer;const fields=new Map();'),env);
  return {get,env,record,listeners,
    scroll(p){env.scrollY=p*5000;listeners.scroll()},
    drain(){for(let i=0;i<50&&next;i++){const cb=next;next=null;cb(1+17*i)}assert.ok(!next)},
    resize(){listeners.resize();resize()}
  };
}
test('standalone HTML uses the same GPU core as the lab',()=>{
  const core=/\/\/ BEGIN FLOW CORE[\s\S]*?\/\/ END FLOW CORE/;
  assert.ok(html.match(core));
  assert.equal(html.match(core)[0],load('gpu.html').match(core)[0]);
  assert.doesNotMatch(html.replace(/<script data-dc-editor src="[^"]+"><\/script>/,''),/<script[^>]*src=/); // 組版の道具だけは、共通の部品を外から読む
});
test('six holds, five releases, and reverse travel retain one solver',()=>{
  const {env,get,scroll,record,drain}=setup({reduced:false});
  const titles=['FROM CHAOS\nTO CLARITY.','NOE\nSHIFTICA.','WEB\nDESIGN.','AI\nTECHNOLOGY.','WORKS.','LET’S\nCREATE.'];
  const colors=['#f4f2ee','#111116','#f0524b','#37308e','#f4f2ee','#f4f2ee'];
  for(const i of [0,1,2,3,4,5,4,3,2,1,0]){
    scroll(i/5);drain();
    assert.equal(get('fallback').textContent,titles[i]);
    assert.equal(get('stage').style.background,colors[i]);
    assert.equal(env.timeline(i/5).amount,1);
    assert.equal(env.timeline(i/5).background,i);
    if(i<5)assert.equal(env.timeline((i+.5)/5).amount,0);
  }
  assert.equal(record.engines,1);assert.equal(record.targets,10);
});
test('reduced motion starts on scroll and honors still lock and reset',()=>{
  const {get,scroll,record,drain}=setup();
  assert.equal(record.engines,0);scroll(.001);drain();
  assert.equal(record.steps,16);assert.equal(get('view').hidden,false);
  get('motion').onclick();scroll(.8);drain();
  assert.equal(get('view').hidden,true);assert.equal(get('fallback').textContent,'WORKS.');
  assert.equal(record.engines,1);
  get('motion').onclick();assert.equal(record.engines,2);
  get('reset').onclick();assert.equal(get('scrub').value,0);assert.equal(get('view').hidden,true);
});
test('pause, slider jump, language change, resize and context restoration',()=>{
  const {env,get,record,listeners,drain,resize}=setup({offset:1000});
  drain();const count=record.steps;
  get('pause').onclick();get('scrub').oninput({target:{value:'1000'}});drain();
  assert.equal(get('chapter').textContent,'02 / EMERGENCE');assert.equal(record.steps,count);
  get('pause').onclick();drain();assert.equal(get('chapter').textContent,'06 / UNITY');
  get('lang').onclick();assert.equal(get('description').textContent,'Create the next shift.');
  env.innerWidth=844;resize();assert.equal(record.engines,2);
  listeners.webglcontextlost({preventDefault(){}});assert.equal(get('view').hidden,true);
  listeners.webglcontextrestored();assert.equal(get('view').hidden,false);
});
test('without WebGL all chapter titles and colors remain readable',()=>{
  const {scroll,get}=setup({webgl:false});
  scroll(.6);assert.equal(get('stage').style.background,'#37308e');
  assert.match(get('status').textContent,/STATIC/);
  assert.equal(get('fallback').hidden,false);
  assert.equal(get('fallback').textContent,'AI\nTECHNOLOGY.');
});
test('idle preparation caches the next glyph without changing the current scene',()=>{
  const {env,get,scroll,drain}=setup({reduced:false});
  const seen=[];
  env.textField=(w,h,text)=>{seen.push(text);return text};
  let warm;
  env.requestIdleCallback=fn=>warm=fn;
  const field=()=>runInNewContext('story.field(640,1385)',env);
  field();drain();warm();
  assert.equal(get('chapter').textContent,'01 / CHAOS');
  assert.deepEqual(seen,['FROM CHAOS\nTO CLARITY.','NOE\nSHIFTICA.']);
  scroll(.2);assert.equal(field(),'NOE\nSHIFTICA.');assert.equal(seen.length,2);
  for(let i=2;i<=5;i++){scroll(i/5);field()}
  assert.equal(runInNewContext('fields.size',env),3);
});
