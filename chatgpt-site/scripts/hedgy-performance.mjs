import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {Postiz} from '../worker/services/postiz.ts';

const day=86400000;
function median(values){
 const sorted=values.slice().sort((a,b)=>a-b),i=Math.floor(sorted.length/2);
 return (sorted[i]+sorted[sorted.length-1-i])/2;
}
export function openingEvidence(rows){
 const usable=rows.filter(r=>r.views>0&&Number.isFinite(r.skip)&&r.skip>=0&&r.skip<=100);
 const groups=[true,false].map(question=>{
  const sample=usable.filter(r=>r.question===question);
  if(sample.length<4)return null;
  return {opening:question?'How/Why/What':'other',count:sample.length,medianSkipPercent:+median(sample.map(r=>r.skip)).toFixed(1),medianViews:median(sample.map(r=>r.views))};
 });
 if(groups.some(g=>!g))return '';
 const gap=groups[1].medianSkipPercent-groups[0].medianSkipPercent;
 const test=Math.abs(gap)<3?'Alternate questions and direct visual surprises.':gap>0?'Test a concrete question the first shot illustrates. Vary the phrasing.':'Test showing the unexpected result immediately, without a question.';
 return 'Instagram caption openings, recent measured posts aged 2–45 days: '+JSON.stringify(groups)+
  '. Observational only. Caption may differ from speech. '+test+' Rotate formats and never copy the subject or payoff of a hit.';
}

// Keep only aggregates per post, outside the repository. Limit calls on every worker run.
export async function hedgyPerformance(env=process.env,{dir=join(homedir(),'.oce'),now=Date.now(),client}={}){
 const file=join(dir,'hedgy-insights.json');
 const cache=await readFile(file,'utf8').then(JSON.parse).catch(()=>({}));
 const current=()=>Object.values(cache).filter(r=>now-r.at>=2*day&&now-r.at<=45*day);
 try{
  if(!client){
   const key=env.POSTIZ_API_KEY;
   if(!key?.trim())return openingEvidence(current());
   client=new Postiz({POSTIZ_API_KEY:key.trim()},(url,init)=>fetch(url,{...init,signal:AbortSignal.timeout(5000)}));
  }
  const account=(await client.integrations()).find(i=>i.profile==='explainedbyhedgy'&&i.identifier.startsWith('instagram')&&!i.disabled);
  if(!account)return openingEvidence(current());
  const dates=new URLSearchParams({startDate:new Date(now-45*day).toISOString(),endDate:new Date(now-2*day).toISOString()});
  const {posts}=await client.request('/posts?'+dates);
  const eligible=posts.filter(p=>p.integration?.id===account.id&&p.state==='PUBLISHED'&&p.content?.trim()&&
   now-Date.parse(p.publishDate)>=2*day&&now-Date.parse(p.publishDate)<=45*day)
   .sort((a,b)=>Date.parse(b.publishDate)-Date.parse(a.publishDate)).slice(0,24);
  for(const post of eligible.filter(p=>!cache[p.id]||now-cache[p.id].checked>(cache[p.id].failed?day:7*day)).sort((a,b)=>(cache[a.id]?.checked??0)-(cache[b.id]?.checked??0)).slice(0,5)){
   try{
    const metrics=await client.request('/analytics/post/'+encodeURIComponent(post.id)+'?date=30');
    const metric=label=>{const value=metrics.find(m=>m.label===label)?.total;return value==null||String(value).trim()===''?null:Number(value);};
    cache[post.id]={at:Date.parse(post.publishDate),checked:now,question:/^(how|why|what)\b/i.test(post.content.trim()),skip:metric('Skip Rate'),views:metric('Views')};
   }catch{
    cache[post.id]={at:Date.parse(post.publishDate),...cache[post.id],checked:now,failed:true};
   }
  }
  const next=Object.fromEntries(eligible.filter(p=>cache[p.id]).map(p=>[p.id,cache[p.id]]));
  if(eligible.length){
   await mkdir(dir,{recursive:true,mode:0o700});
   const tmp=file+'.'+randomUUID();
   await writeFile(tmp,JSON.stringify(next),{mode:0o600});
   await rename(tmp,file);
   return openingEvidence(Object.values(next));
  }
 }catch{/* A Postiz outage must not affect generation. */}
 return openingEvidence(current());
}
