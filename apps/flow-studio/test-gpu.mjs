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
    matchMedia:()=>({matches:reduced,addEventListener:(name,fn)=>events[name]=fn}),navigator:{language:'ja'},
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

test('reduced motion waits for opt-in, survives resize, clears on preference change',()=>{
  const {get,env,events}=start(true);
  assert.equal(get('motionNotice').hidden,false);
  let attempts=0;
  get('canvas').getContext=()=>{attempts++;return null};
  get('motion').onclick();
  assert.equal(attempts,1);
  assert.match(get('info').textContent,/WebGL2 unavailable/);
  env.init();
  assert.equal(attempts,2);
  get('motion').onclick();
  assert.match(get('info').textContent,/Reduced motion/);
  get('motion').onclick();
  events.change();
  assert.match(get('info').textContent,/Reduced motion/);
});

test('CPU static mode can start drawing and return to the static chapter',()=>{
  const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
  const elements={},events={};
  let draws=0;
  const ctx=new Proxy({
    createImageData:()=>({data:new Uint8ClampedArray(88*168*4)}),
    getImageData:()=>({data:new Uint8ClampedArray(88*168*4)}),
    measureText:()=>({width:80}),putImageData(image){
      assert.ok(image.data.filter((v,i)=>i%4===3&&v>64).length>400);
      draws++;
    }
  },{get:(o,k)=>o[k]??(()=>{})});
  const el=()=>({style:{},dataset:{},getContext:()=>ctx});
  const get=id=>elements[id]??=el();
  const env={document:{cookie:'',documentElement:{scrollHeight:5000},getElementById:get,createElement:el},
    navigator:{language:'ja'},innerWidth:390,innerHeight:844,devicePixelRatio:3,scrollY:665,
    performance:{now:()=>0},matchMedia:()=>({matches:true,addEventListener:(k,f)=>events[k]=f}),
    addEventListener(){},requestAnimationFrame(){}};
  runInNewContext(html.split('<script>')[1].split('</script>')[0],env);
  env.loop(1500);
  assert.equal(draws,0);
  assert.match(get('status').textContent,/Reduced motion/);
  assert.equal(get('pause').hidden,true);
  get('motion').onclick();env.loop(1600);
  assert.equal(draws,1);
  assert.equal(get('view').style.display,'block');
  assert.equal(get('ink').style.display,'block');
  assert.equal(get('fallback').style.display,'none');
  get('motion').onclick();env.loop(3000);
  assert.equal(draws,1);
  assert.equal(get('view').style.display,'none');
  assert.equal(get('ink').style.display,'none');
  assert.doesNotMatch(get('status').textContent,/FPS/);
});

test('successful renderer enables controls after opt-in and stops on opt-out',()=>{
  const {env,get,buttons}=start(true);
  env.window=env;
  env.createEngine=()=>({reset(){},dispose(){},size:'mock'});
  get('canvas').getContext=()=>({getExtension:()=>true,NO_ERROR:0,getError:()=>0});
  get('motion').onclick();
  assert.ok(buttons.every(b=>!b.disabled));
  assert.equal(get('canvas').hidden,false);
  assert.match(get('info').textContent,/WebGL2 · mock/);
  get('motion').onclick();
  assert.ok(buttons.every(b=>b.disabled));
  assert.equal(get('canvas').hidden,true);
});
