// Publish a finished edition after its MP4 and selected cover are ready in the site.
import {readFile,rename,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {siteRequest,workerConfig} from '../render-worker.mjs';

const [action,root]=process.argv.slice(2);
if(!root||!['publish','status'].includes(action))throw Error('Usage: node youtube.mjs publish|status EDITION_DIRECTORY');
const dir=resolve(root);
const pack=action==='publish'?JSON.parse(await readFile(join(dir,'publication.json'),'utf8')):null;
if(action==='publish'){
 const directoryRound=dir.match(/(?:^|[\/])evaluation[\/]r(\d+)(?:[\/]|$)/)?.[1];
 if(directoryRound||Object.hasOwn(pack,'round')){
  // Owner-authorized YouTube releases: rounds 11 and 12 (Nov 24) and 9, 10, 13-20 (Nov 26, 2026) and 21-25 (Nov 28, 2026) and 26-27 (Dec 3, 2026) and 28-32 (Dec 5, 2026) and 33-41 (Dec 12, 2026).
  if(![9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41].includes(pack.round)||(directoryRound&&Number(directoryRound)!==pack.round)){
   throw Error('This round is not authorized for publication. Keep it in videos/.');
  }
 }
}
const id=(await readFile(join(dir,'site-id'),'utf8')).trim();
if(!/^[a-f\d-]{36}$/.test(id))throw Error('Invalid imported episode ID');
const config=workerConfig(),base='/api/jobs/accounts/silicon/'+id+'/youtube/';
async function call(path,input){
 const init=input===undefined?{}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)};
 return (await siteRequest(config,base+path,init)).json();
}
let state=await call('status');
if(action==='publish'&&state.state==='ready'){
 const custom=pack.variant && pack.variant!=='automatic';
 for(const kind of custom?['video',pack.variant]:['video']){
  await call('assets/'+kind,{});
  console.log('Postiz received '+kind);
 }
 state=await call('publish',pack);
}
await writeFile(join(dir,'postiz.partial.json'),JSON.stringify(state,null,2));
await rename(join(dir,'postiz.partial.json'),join(dir,'postiz.json'));
console.log(JSON.stringify(state));
