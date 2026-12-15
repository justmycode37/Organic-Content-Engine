// Keep a speaker's phrasing across cuts. Alignment travels with each cached take.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync,renameSync,openSync,writeSync,closeSync,linkSync,copyFileSync,readdirSync} from 'node:fs';
import {join,basename} from 'node:path';
import {save,read} from './editor.mjs';

export const TITAN_SETTINGS=Object.freeze({stability:0.2,similarity_boost:0.2});

const MODEL='eleven_flash_v2_5';
const RATE=44100;
const digest=text=>createHash('sha256').update(JSON.stringify(text)).digest('hex').slice(0,20);
export const passageName=(voice,settings,text)=>'passage-'+digest([voice,MODEL,settings,text])+'.json';

function pcmHeader(bytes){
 const header=Buffer.alloc(44);
 header.write('RIFF');header.writeUInt32LE(bytes+36,4);header.write('WAVEfmt ',8);
 header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);
 header.writeUInt32LE(RATE,24);header.writeUInt32LE(RATE*2,28);header.writeUInt16LE(2,32);
 header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(bytes,40);
 return header;
}

function priorTakes(dir,voice,beats,settings){
 const found=new Map();
 if(!dir)return found;
 const priorLines=new Set(read(join(dir,'alignment.json')).map(a=>a.text));
 const wanted=[...new Set(beats.map(b=>b.narration.trim()))].filter(text=>priorLines.has(text));
 for(const name of readdirSync(dir).filter(n=>/^passage-[a-f0-9]{20}\.json$/.test(n))){
  const file=join(dir,name),take=read(file);
  if(take.voice!==voice||take.model!==MODEL||JSON.stringify(take.voice_settings)!==JSON.stringify(settings))continue;
  const text=take.alignment.characters.join('');
  if(name!==passageName(voice,settings,text))continue;
  for(const line of wanted){
   const pos=(' '+text+' ').indexOf(' '+line+' ');
   if(pos>=0)found.set(line,{file,first:[...text.slice(0,pos)].length});
  }
 }
 return found;
}

// Monid relays the same ElevenLabs voice from a prepaid wallet; used only when SF_VOICE=monid.
function monid(args){
 for(let attempt=0;;attempt++){
  try{return JSON.parse(execFileSync('monid',[...args,'-j'],{encoding:'utf8',timeout:90000,maxBuffer:16*1024*1024}));}
  catch(error){if(attempt>=3)throw error;execFileSync('sleep',[String(2**attempt)]);}
 }
}
function monidRun(endpoint,body){
 const started=monid(['run','-p','elevenlabs','-e',endpoint,'-i',JSON.stringify(body)]);
 if(!started.runId)throw Error('Monid could not start '+endpoint+': '+String(started.error??started.message??'no run id').slice(0,300));
 for(let i=0;i<40;i++){
  const run=monid(['runs','get','-r',started.runId,'-w','35']);
  if(run.status==='COMPLETED')return run.output;
  if(['FAILED','CANCELED','CANCELLED','EXPIRED'].includes(run.status))throw Error('Monid '+endpoint+' ended '+run.status);
 }
 throw Error('Monid '+endpoint+' still pending');
}
export function charTimes(text,aligned){
 const chars=aligned.characters??[];
 if(chars.map(c=>c.text).join('')===text)
  return {characters:chars.map(c=>c.text),character_start_times_seconds:chars.map(c=>c.start),character_end_times_seconds:chars.map(c=>c.end)};
 const characters=[...text],starts=Array(characters.length).fill(null),ends=Array(characters.length).fill(null);
 let pos=0;
 for(const w of aligned.words??[]){
  const word=String(w.text??'').trim();if(!word)continue;
  const at=text.indexOf(word,pos);if(at<0)throw Error('Forced alignment word not found in passage: '+word);
  const n=[...word].length,first=[...text.slice(0,at)].length,step=(w.end-w.start)/n;
  for(let k=0;k<n;k++){starts[first+k]=w.start+k*step;ends[first+k]=w.start+(k+1)*step;}
  pos=at+word.length;
 }
 for(let k=0;k<characters.length;k++){
  if(starts[k]!==null)continue;
  const prev=k?ends[k-1]:0;let next=null;for(let j=k+1;j<characters.length;j++)if(starts[j]!==null){next=starts[j];break;}
  starts[k]=prev;ends[k]=next??prev;
 }
 return {characters,character_start_times_seconds:starts,character_end_times_seconds:ends};
}
async function monidTake(text,voice,settings){
 const spoken=monidRun('/text-to-speech',{text,model_id:MODEL,voice_id:voice,voice_settings:settings});
 const link=spoken.audio?.download_link;
 const audio=link?Buffer.from(await (await fetch(link,{signal:AbortSignal.timeout(120000)})).arrayBuffer()):Buffer.from(spoken.audio?.audio_base64??'','base64');
 if(!audio.length)throw Error('Monid returned no audio');
 const aligned=monidRun('/v1/forced-alignment',{audio_url:link,text,expected_duration_minutes:Math.max(1,Math.ceil(text.length/700))});
 return {audio_base64:audio.toString('base64'),alignment:charTimes(text,aligned),via:'monid'};
}

export async function narrate(dir,beats,voice,key,reuseDir,settings=TITAN_SETTINGS){
 const viaMonid=process.env.SF_VOICE==='monid';
 const prior=priorTakes(reuseDir,voice,beats,settings);
 const lines=beats.map(b=>b.narration.trim()),segments=[];
 let group=[];
 function flush(){if(group.length){segments.push({lines:group});group=[];}}
 for(const line of lines){
  if(prior.has(line)){flush();segments.push({lines:[line],prior:prior.get(line)});}
  else{group.push(line);if(group.join(' ').length>=1150)flush();}
 }
 flush();
 if(process.env.SF_VOICE==='mcp'){
  // Takes come from the ElevenLabs MCP (generated by the agent, saved with mcp-take.mjs).
  const pending=segments.filter(seg=>!seg.prior).map(seg=>seg.lines.join(' '))
   .map(text=>({file:join(dir,passageName(voice,settings,text)),text,voice,model:MODEL,voice_settings:settings}))
   .filter(r=>!existsSync(r.file));
  if(pending.length){
   save(join(dir,'mcp-requests.json'),pending);
   throw Error('SF_VOICE=mcp: '+pending.length+' passage(s) need MCP takes; see '+join(dir,'mcp-requests.json'));
  }
 }
 const alignment=[],timing=[],provenance=[];
 const partial=join(dir,'voice.partial.wav'),fd=openSync(partial,'w');
 let bytes=0,lastFile='',pcm,take;
 try{
  writeSync(fd,pcmHeader(0));
  for(const [i,seg] of segments.entries()){
   const text=seg.lines.join(' ');
   const name=seg.prior?basename(seg.prior.file):passageName(voice,settings,text);
   const file=join(dir,name);
   if(!existsSync(file)&&seg.prior){
    try{linkSync(seg.prior.file,file);}catch(e){if(e.code!=='EXDEV')throw e;copyFileSync(seg.prior.file,file);}
   }
   if(!existsSync(file)){
    let response;
    if(!viaMonid){
     const resp=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+voice+'/with-timestamps?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'content-type':'application/json'},body:JSON.stringify({text,model_id:MODEL,voice_settings:settings,previous_text:segments[i-1]?.lines.at(-1),next_text:segments[i+1]?.lines[0]}),signal:AbortSignal.timeout(120000)});
     // ElevenLabs direct is the narrator route (owner, 2026-12-15). A spent plan stops the run
     // instead of silently switching to monid; SF_VOICE=monid opts into the relay explicitly.
     if(resp.status===401||resp.status===402||resp.status===429&&/quota/i.test(await resp.clone().text()))
      throw Error('ElevenLabs passage '+(i+1)+' HTTP '+resp.status+': plan or key rejected; top up ElevenLabs or rerun with SF_VOICE=monid');
     if(!resp.ok)throw Error('ElevenLabs passage '+(i+1)+' HTTP '+resp.status);
     response=await resp.json();
    }
    if(viaMonid)response=await monidTake(text,voice,settings);
    if(!response.audio_base64||!response.alignment)throw Error('ElevenLabs returned incomplete timed narration');
    save(file,{...response,voice,model:MODEL,voice_settings:settings});
   }
   if(file!==lastFile){
    take=read(file);
    pcm=execFileSync('ffmpeg',['-v','error','-i','pipe:0','-ar',String(RATE),'-ac','1','-f','s16le','pipe:1'],{input:Buffer.from(take.audio_base64,'base64'),maxBuffer:64*1024*1024});lastFile=file;
   }
   const a=take.alignment;
   let first=seg.prior?.first??0;
   for(const line of seg.lines){
    const end=first+[...line].length;
    if(a.characters.slice(first,end).join('')!==line)throw Error('Narration alignment does not match requested line');
    const from=first===0?0:Math.round(RATE*(a.character_end_times_seconds[first-2]+a.character_start_times_seconds[first])/2);
    const to=end===a.characters.length?pcm.length/2:Math.round(RATE*(a.character_end_times_seconds[end-1]+a.character_start_times_seconds[end+1])/2);
    if(!(to>from&&from>=0&&to<=pcm.length/2))throw Error('Invalid narration take boundary');
    writeSync(fd,pcm.subarray(from*2,to*2));bytes+=2*(to-from);
    timing.push((to-from)/RATE);alignment.push({text:line,starts:a.character_start_times_seconds.slice(first,end).map(t=>Math.max(0,t-from/RATE))});
    provenance.push({file:name,startSample:from,endSample:to,reused:Boolean(seg.prior)});first=end+1;
   }
  }
  writeSync(fd,pcmHeader(bytes),0,44,0);
 }finally{closeSync(fd);}
 renameSync(partial,join(dir,'voice.wav'));
 save(join(dir,'voice-takes.json'),{voice,model:MODEL,settings,sampleRate:RATE,takes:provenance});
 save(join(dir,'timing.json'),timing);save(join(dir,'alignment.json'),alignment);
 return timing;
}

// "start-end start-end ..." word timings (one pair per whitespace-separated word) -> character alignment.
export function alignFromTimes(text,times){
 const words=text.split(/\s+/).filter(Boolean),pairs=times.trim().split(/\s+/).map(p=>p.split('-').map(Number));
 if(words.length!==pairs.length)throw Error('Expected '+words.length+' word timings, got '+pairs.length);
 if(pairs.some(([a,b],i)=>!(a>=0&&b>=a)||i&&a<pairs[i-1][0]))throw Error('Word timings must be non-negative, ordered start-end pairs');
 return charTimes(text,{words:words.map((w,i)=>({text:w,start:pairs[i][0],end:pairs[i][1]}))});
}
