// Pure math and state checks, without a browser or GPU. Run with node --test.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('./gpu.html',import.meta.url),'utf8');
const scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function start(reduced=false){
  const elements={}, events={}, buttons=[0,1,2].map(()=>({setAttribute(){}}));
  const get=id=>elements[id]??={dataset:{},setAttribute(k,v){this[k]=String(v)},value:'NOE SHIFTICA',textContent:'',
    addEventListener:(name,fn)=>events[name]=fn,getContext:()=>null};
  const env={
    document:{documentElement:get('root'),getElementById:get,querySelector:get,
      querySelectorAll:q=>q==='[data-mode]'?buttons:[],addEventListener(){}},
    matchMedia:()=>({matches:reduced,addEventListener(){}}),navigator:{language:'ja'},
    addEventListener(){},cancelAnimationFrame(){},clearTimeout(){},requestAnimationFrame(){return 1}
  };
  for(const script of scripts)runInNewContext(script,env);
  return {get,env,events,buttons};
}

test('SDF distances match brute force on a non-square grid',()=>{
  const {env}=start(),w=13,h=7,mask=new Uint8Array(w*h*4);
  for(let i=0;i<w*h;i++)if(i%5===2||i===0)mask[i*4+3]=255;
  for(const inside of [true,false]){
    const d=env.distance(mask,w,h,inside);
    for(let i=0;i<w*h;i++){
      let best=Infinity;
      for(let j=0;j<w*h;j++)if(Boolean(mask[j*4+3])===inside)
        best=Math.min(best,Math.hypot(i%w-j%w,Math.floor(i/w)-Math.floor(j/w)));
      assert.ok(Math.abs(Math.sqrt(d[i])-best)<1e-5);
    }
  }
});
test('static text survives reduced motion, missing WebGL and context loss',()=>{
  for(const reduced of [true,false]){
    const {get,events,buttons}=start(reduced);
    assert.match(get('info').textContent,reduced?/Reduced motion/:/WebGL2/);
    assert.equal(get('still').textContent,'NOE SHIFTICA');
    assert.ok(buttons.every(b=>b.disabled));
    events.webglcontextlost({preventDefault(){}});
    assert.match(get('info').textContent,/Context lost/);
    events.webglcontextrestored();
    assert.equal(get('still').hidden,false);
  }
});
test('fixed step caps catch-up, manual control can go backwards, pause stops ticks',()=>{
  const {env,get}=start();
  runInNewContext('engine={step(){time+=1/60},paint(){},size:"test"};frame(1);frame(3001)',env);
  assert.ok(Math.abs(runInNewContext('time',env)-4/60)<1e-6);
  for(const value of [100,20]){
    get('amount').oninput({target:{value}});
    assert.equal(get('value').textContent,value+'%');
  }
  get('pause').onclick();
  const before=runInNewContext('time',env);
  env.frame(6000);
  assert.equal(runInNewContext('time',env),before);
});
test('scrubbing the background and hiding it preserve foreground convergence',()=>{
  const {env,get}=start();
  runInNewContext('engine={paint(){},size:"test"};setGoal(.74)',env);
  for(const value of [400,200,0]){
    get('phase').oninput({target:{value}});
    assert.equal(get('phaseValue').textContent,value/4+'%');
    assert.equal(get('cycle')['aria-pressed'],'false');
  }
  get('layers').onclick();
  assert.equal(get('phase').disabled,true);
  get('layers').onclick();
  assert.equal(get('phase').disabled,false);
  assert.equal(get('value').textContent,'74%');
});
