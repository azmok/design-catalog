// Keep both HTML entries usable from file:// without loading modules.
import {readFileSync,writeFileSync} from 'node:fs';
const file=name=>new URL(name,import.meta.url);
const read=name=>readFileSync(file(name),'utf8');
const block=/\/\/ BEGIN FLOW CORE\n[\s\S]*?\/\/ END FLOW CORE/;
const story=read('index.html'),core=read('gpu.html').match(block)?.[0];
if(!core||!block.test(story))throw Error('Missing shared renderer markers');
const next=story.replace(block,()=>core);
if(process.argv.includes('--check')){
  if(next!==story)throw Error('Run node apps/flow-studio/sync-story.mjs');
}else if(next!==story)writeFileSync(file('index.html'),next);
