// Pure math and state checks, without a browser or GPU. Run with node --test.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('./gpu.html',import.meta.url),'utf8');
const scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function start(reduced=false){
  const elements={}, events={}, buttons=[0,1,2,3].map(()=>({setAttribute(){}}));
  const get=id=>elements[id]??={querySelector:()=>({}),style:{},classList:{toggle(){}},dataset:{},setAttribute(k,v){this[k]=String(v)},value:'NOE SHIFTICA',textContent:'',
    addEventListener:(name,fn)=>events[name]=fn,getContext:()=>null};
  const env={
    document:{documentElement:get('root'),getElementById:get,querySelector:get,
      querySelectorAll:q=>q==='[data-mode]'?buttons:[],addEventListener(){}},
    matchMedia:()=>({matches:reduced,addEventListener:(name,fn)=>events[name]=fn}),navigator:{language:'ja'},
    addEventListener:(name,fn)=>events[name]=fn,cancelAnimationFrame(){},clearTimeout(){},requestAnimationFrame(){return 1}
  };
  env.window=env;env.scrollY=0;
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
  runInNewContext('following=false;engine={step(){time+=1/60},paint(){},size:"test"};frame(1);frame(3001)',env);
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

test('reduced motion starts still, explicit lock survives resize and preference change clears override',()=>{
  const {get,env,events}=start(true);
  assert.equal(get('motionNotice').hidden,false);
  let attempts=0;
  get('canvas').getContext=()=>{attempts++;return null};
  get('motion').onclick();
  env.init();assert.equal(attempts,0);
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
  get('motion').onclick();
  assert.ok(buttons.every(b=>!b.disabled));
  assert.equal(get('canvas').hidden,false);
  assert.match(get('info').textContent,/WebGL2 · mock/);
  get('motion').onclick();
  assert.ok(buttons.every(b=>b.disabled));
  assert.equal(get('canvas').hidden,true);
});

function lab(reduced=true){
  const app=start(reduced),{env,get}=app;
  let reads=0,ticks=0,records=0;
  get('track').offsetHeight=1600;get('pin').offsetHeight=660;
  get('track').getBoundingClientRect=()=>({top:60-env.scrollY});
  get('track').scrollIntoView=()=>{};
  env.scrollTo=(_,y)=>env.scrollY=y;
  get('canvas').getContext=()=>({getExtension:()=>true,NO_ERROR:0,getError:()=>0});
  env.createEngine=()=>({
    size:'mock',dispose(){},paint(){},prepare(){},reset(record){if(record===undefined)return;ticks=records=0;this.step(record)},
    step(record){ticks++;if(record)records++},
    measure(){reads++;return {iou:.92,share:.1,decay:1}}
  });
  function scroll(y){env.scrollY=y;app.events.scroll()}
  return {...app,scroll,counts:()=>[ticks,records,reads],state:key=>runInNewContext(key,env)};
}
test('first scroll activates Density without a click; reverse, pause and static lock',()=>{
  const {scroll,get,env,state}=lab();
  scroll(0);assert.equal(state('engine'),null);
  scroll(1);assert.equal(get('canvas').hidden,false);assert.equal(state('mode'),1);
  scroll(1300);assert.equal(state('phase'),4);assert.equal(state('goal'),1);
  scroll(500);assert.equal(state('goal'),.5);assert.equal(state('phase'),2);
  get('pause').onclick();scroll(200);assert.equal(state('goal'),.5);
  get('pause').onclick();assert.ok(state('goal')<.2);
  for(let i=1;i<12;i++)env.frame(i*40);
  assert.equal(state('settle'),0);
  get('motion').onclick();scroll(650);assert.equal(state('engine'),null);
  get('motion').onclick();assert.equal(state('phase'),2.6);
  get('amount').oninput({target:{value:32}});scroll(990);assert.equal(state('goal'),.32);
  get('follow').onclick();assert.equal(state('goal'),0);
});
test('measurements stop at 240 steps and timing does not read ink',()=>{
  const {get,env,state,scroll,counts}=lab();
  scroll(50);get('baseline').checked=true;get('quality').onclick();
  assert.equal(state('mode'),4);
  for(let i=0;i<239;i++)env.frame(10+i*16);
  assert.deepEqual(counts(),[240,240,1]);assert.equal(state('mode'),1);
  assert.match(get('results').textContent,/A0 .*\nIoU 92.0%/);
  get('timing').onclick();
  for(let i=1;i<=250;i++)env.frame(i*20);
  assert.deepEqual(counts(),[240,0,1]);
  assert.match(get('results').textContent,/p95 20.0 ms/);
  get('quality').onclick();get('abort').onclick();
  assert.equal(state('trial'),null);assert.equal(state('paused'),true);
});
test('mask overlap ignores empty background, decay excluded from correction share',()=>{
  const {env}=start();
  const r=env.score([-1,-1,1],[1,0,0,1, 0,0,0,1, .8,0,0,1],[2,1,1,90]);
  assert.equal(r.iou,1/3);assert.equal(r.share,.25);
  assert.equal(env.score([1],[0,0,0,0],[0,0,0,0]).share,null);
  assert.throws(()=>env.score([1],[NaN,0,0,0],[0,0,0,0]));
});
