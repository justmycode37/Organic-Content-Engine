import {execFile} from 'node:child_process';
import {lookup} from 'node:dns/promises';
import {access,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {homedir,tmpdir} from 'node:os';
import {join} from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import {z} from 'zod';

const timeout=60*60*1000;
// Normal Sol calls finish in under 11 minutes; a longer one is a runaway or a
// call that spanned system sleep. Opus keeps the long bound: it is never retried.
export const solTimeout=effort=>['xhigh','max'].includes(effort)?45*60*1000:20*60*1000;
// Sol transport failures are not repairs: retry the identical request. Opus is
// never retried here because every Opus attempt counts against its stage budget.
export const SOL_TRANSPORT_ATTEMPTS=3;
const HOSTS={openai:'chatgpt.com',anthropic:'api.anthropic.com'};
const quotaCodes=new Set(['usage_limit_reached','usage_limit_exceeded','usageLimitExceeded']);
const claudeWindows=new Set(['five_hour','seven_day','seven_day_opus','seven_day_sonnet','seven_day_haiku','overage']);
const json=value=>{try{return JSON.parse(value);}catch{return undefined;}};
const quota=resetAt=>({status:'subscription_exhausted',resetAt});

// The account worker also holds API, voice and publishing credentials.
// Child processes only need the user's standard CLI login and executable path.
function subscriptionEnv(env){
 return Object.fromEntries(['HOME','USER','LOGNAME','PATH','TMPDIR','LANG','LC_ALL'].filter(key=>env[key]).map(key=>[key,env[key]]));
}

async function executable(env,key,binary,candidates){
 if(env[key])return env[key];
 for(const candidate of candidates){
  try{await access(candidate);return candidate;}catch(error){if(error.code!=='ENOENT')throw error;}
 }
 return binary;
}

function runCli(binary,args,{cwd,env,input,timeoutMs=timeout}){
 return new Promise((resolve,reject)=>{
  const child=execFile(binary,args,{cwd,env,timeout:timeoutMs,killSignal:'SIGKILL',maxBuffer:48*1024*1024},(error,stdout,stderr)=>{
   if(error&&typeof error.code!=='number'){
    reject(new Error(`${binary} could not finish (${error.code??error.signal??'process error'})`));
    return;
   }
   resolve({exitCode:error?.code??0,stdout,stderr});
  });
  child.stdin.on('error',()=>{}); // CLIs can exit before consuming a large image or prompt.
  child.stdin.end(input);
 });
}

function codexResult({exitCode,stdout,stderr},structured){
 const events=stdout.split('\n').map(json).filter(Boolean);
 const final=events.at(-1);
 const output=events.filter(e=>e.type==='item.completed'&&e.item?.type==='agent_message').at(-1)?.item.text;
 if(exitCode===0&&final?.type==='turn.completed'&&output?.trim()){
  const text=structured?json(output)?.json:output;
  if(typeof text==='string'&&text.trim())return {status:'completed',text,usage:final.usage};
 }
 // Only a terminal admission rejection may fall back. An interrupted turn
 // that already produced an answer must consume its original attempt.
 if(exitCode!==0&&!output&&!events.some(e=>e.type.startsWith('item.')||e.type==='error'&&/^Reconnecting\b/i.test(e.message??''))){
  for(const e of events.filter(e=>e.type==='turn.failed'||e.type==='error').reverse()){
   const message=e.error?.message??e.message;
   const error=json(message)?.error??e.error;
   if(quotaCodes.has(error?.code??error?.type))return quota(error.resets_at);
   if(/^You(?:'|’)ve hit your usage limit\b/i.test(message??''))return quota();
  }
 }
 throw new Error(`Codex did not return a complete response: ${final?.error?.message??stderr.slice(-600)}`);
}

function claudeResult({exitCode,stdout,stderr},model){
 const events=stdout.split('\n').map(json).filter(Boolean);
 const messages=events.filter(e=>e.type==='assistant'&&!e.parent_tool_use_id);
 const result=events.filter(e=>e.type==='result').at(-1);
 const limits=events.filter(e=>e.type==='rate_limit_event').map(e=>e.rate_limit_info);
 const completed=messages.filter(e=>!e.error&&e.message?.id);
 const latest=completed.at(-1);
 if(exitCode===0&&result?.subtype==='success'&&result.stop_reason==='end_turn'&&result.num_turns===1&&result.result?.trim()&&
   latest?.message.model===model&&completed.every(e=>e.message.model===model)&&
   !events.some(e=>['api_retry','model_refusal_fallback'].includes(e.subtype))){
  return {status:'completed',text:result.result,usage:result.usage,requestId:latest.request_id};
 }
 // A burst, authentication or server error is distinct from a plan window
 // being exhausted. Do not resend if Claude already started model output.
 if(result?.is_error&&!completed.length&&!events.some(e=>['api_retry','model_refusal_fallback'].includes(e.subtype))){
  const rejected=limits.findLast(l=>l?.status==='rejected'&&(l.errorCode==='credits_required'||claudeWindows.has(l.rateLimitType)));
  if(rejected)return quota(rejected.resetsAt);
 }
 const reason=result?.errors?.[0]??messages.at(-1)?.error??result?.subtype??stderr.slice(-600);
 throw new Error(`Claude Code did not complete one ${model} turn: ${reason}`);
}

function promptFor({input,prefix,format},envelope=false){
 const schema=format?JSON.stringify(z.toJSONSchema(format.schema)):'';
 return [prefix?.trim(),input,schema&&`Return a JSON value matching this schema, with no Markdown: ${schema}`,
  envelope&&'Put the serialized JSON value in the json string field of the response envelope.'].filter(Boolean).join('\n\n');
}

async function codexArtworkResult(result,settings){
 const events=result.stdout.split('\n').map(json).filter(Boolean);
 const thread=events.find(e=>e.type==='thread.started')?.thread_id;
 if(result.exitCode===0&&events.at(-1)?.type==='turn.completed'&&/^[a-f0-9-]{36}$/.test(thread??'')){
  const directory=join(settings.HOME??homedir(),'.codex','generated_images',thread);
  const images=(await readdir(directory).catch(()=>[])).filter(name=>/^exec-[a-f0-9-]{36}\.png$/i.test(name));
  if(images.length===1)return {status:'completed',image:await readFile(join(directory,images[0]))};
 }
 const text=codexResult(result,false);
 if(text.status==='subscription_exhausted')return text;
 throw new Error('Codex did not finish exactly one native image generation.');
}

async function codexRequest(request,settings,cwd,run){
 const binary=await executable(settings,'OCE_CODEX_BIN','codex',['/opt/homebrew/bin/codex','/usr/local/bin/codex']);
 const args=['exec','--json','--ephemeral','--ignore-user-config','--skip-git-repo-check','--sandbox','read-only',
  '--disable','shell_tool','--disable','unified_exec','--disable','multi_agent','--disable','plugins','--disable','skill_search',
  '-m',request.model,'-c',`model_reasoning_effort="${request.effort}"`,'-c','forced_login_method="chatgpt"','-c',request.webSearch===true?'web_search="live"':'web_search="disabled"'];
 if(request.artwork)args.push('--enable','image_generation');
 for(const [index,image] of (request.images??[]).entries()){
  const extension={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'}[image.mime];
  if(!extension)throw new Error(`Unsupported review image type: ${image.mime}`);
  const path=join(cwd,`frame-${index}.${extension}`);
  await writeFile(path,Buffer.from(image.base64,'base64'),{mode:0o600});
  args.push('--image',path);
 }
 if(request.format){
  const schema=join(cwd,'schema.json');
  await writeFile(schema,JSON.stringify({type:'object',properties:{json:{type:'string'}},required:['json'],additionalProperties:false}));
  args.push('--output-schema',schema);
 }
 args.push('--','-');
 const result=await run(binary,args,{cwd,env:subscriptionEnv(settings),input:promptFor(request,!!request.format),timeoutMs:solTimeout(request.effort)});
 return request.artwork?codexArtworkResult(result,settings):codexResult(result,!!request.format);
}

async function claudeRequest(request,settings,cwd,run){
 const binary=await executable(settings,'OCE_CLAUDE_BIN','claude',[join(settings.HOME??homedir(),'.local','bin','claude'),'/opt/homebrew/bin/claude','/usr/local/bin/claude']);
 const env={...subscriptionEnv(settings),CLAUDE_CODE_MAX_RETRIES:'0',CLAUDE_CODE_NONSTREAMING_TIMEOUT_RETRIES:'0',CLAUDE_CODE_DISABLE_NONSTREAMING_FALLBACK:'1',
  CLAUDE_CODE_DISABLE_REFUSAL_RETRY:'1',CLAUDE_CODE_DISABLE_REFUSAL_FALLBACK:'1',
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC:'1',DISABLE_AUTOUPDATER:'1'};
 const auth=await run(binary,['auth','status'],{cwd,env,timeoutMs:20000});
 const account=json(auth.stdout);
 if(auth.exitCode!==0||account?.loggedIn!==true||account.authMethod!=='claude.ai'||account.apiProvider!=='firstParty'){
  throw new Error('Claude Code needs a signed-in Claude subscription on the account worker Mac.');
 }
 const args=['-p','--input-format','stream-json','--output-format','stream-json','--verbose','--no-session-persistence',
  '--safe-mode','--strict-mcp-config','--tools','','--permission-mode','dontAsk','--max-turns','1','--model',request.model,'--effort',request.effort];
 const content=[{type:'text',text:promptFor(request)},...(request.images??[]).map(image=>({
  type:'image',source:{type:'base64',media_type:image.mime,data:image.base64}
 }))];
 const input=JSON.stringify({type:'user',message:{role:'user',content},parent_tool_use_id:null,session_id:''})+'\n';
 return claudeResult(await run(binary,args,{cwd,env,input}),request.model);
}

/** After a wake from sleep DNS can lag; wait (bounded) instead of failing a model call immediately. */
export async function waitForNetwork(host,{resolve=lookup,sleep=ms=>new Promise(r=>setTimeout(r,ms)),limitMs=15*60*1000,stepMs=15000,now=Date.now}={}){
 const until=now()+limitMs;
 for(let waited=false;;waited=true){
  try{await resolve(host);return waited;}
  catch{if(now()>=until)return waited;await sleep(stepMs);}
 }
}

export function createReelSubscription({env=process.env,run=runCli,now=Date.now,online=waitForNetwork,sleep=ms=>new Promise(r=>setTimeout(r,ms)),log=console}={}){
 const exhaustedUntil=new Map();
 return async request=>{
  const {provider}=request;
  const resetAt=exhaustedUntil.get(provider);
  if(resetAt>now()/1000)return quota(resetAt);
  const attempts=provider==='openai'&&!request.artwork&&!request.noRetry?SOL_TRANSPORT_ATTEMPTS:1;
  for(let attempt=1;;attempt++){
   await online(HOSTS[provider]??HOSTS.openai);
   const cwd=await mkdtemp(join(tmpdir(),'oce-reel-'));
   try{
    const result=await (provider==='openai'?codexRequest:claudeRequest)(request,env,cwd,run);
    if(result.status==='subscription_exhausted'&&Number.isFinite(result.resetAt))exhaustedUntil.set(provider,result.resetAt);
    return result;
   }catch(error){
    if(attempt>=attempts)throw error;
    log.error(`[${new Date().toISOString()}] ${request.model} ${request.step}: retrying incomplete subscription request (${attempt}/${attempts-1}): ${String(error?.message??error).slice(0,300)}`);
   }finally{await rm(cwd,{recursive:true,force:true});}
   await sleep(attempt*30000);
  }
 };
}

// Optional, currently not wired in (every reel request runs on Luna through Codex; see createReelModels):
// spends the personal Anthropic API org's credits first: every
// text/review/visual request runs on Opus 5.5 medium. When the org is out of credits,
// or the API rejects a request before any output was generated, the request continues
// on the normal routing unchanged. A request that already generated (paid) output and
// then failed is NOT re-sent elsewhere: it fails like any other model attempt, so repair
// budgets and Hedgy's "never blindly pay again" rule still hold.
export const API_FIRST_MODEL='claude-opus-5-5',API_FIRST_EFFORT='medium';
const CREDIT_RECHECK_MS=60*60*1000;
export const creditsExhausted=error=>error instanceof Anthropic.APIError&&([401,402,403].includes(error.status)||
 ['billing_error','authentication_error','permission_error','enforced_spend_limit_reached'].includes(error.type??error.error?.error?.type)||
 /credit balance is too low|purchase credits|usage limit|spend limit/i.test(String(error.message)));

/** First complete JSON value in a reply (tolerates a fence or a sentence around it). */
export function extractJson(text){
 const trimmed=text.trim();
 try{JSON.parse(trimmed);return trimmed;}catch{}
 for(let i=0;i<text.length;i++){
  if(text[i]!=='{'&&text[i]!=='[')continue;
  const close=text[i]==='{'?'}':']';
  for(let j=text.lastIndexOf(close);j>i;j=text.lastIndexOf(close,j-1)){
   const candidate=text.slice(i,j+1);
   try{JSON.parse(candidate);return candidate;}catch{}
  }
 }
 return undefined;
}

class PriorityAttemptFailed extends Error{
 constructor(message,evidence){super(message);this.evidence=evidence;}
}

export function anthropicApiFirst(fallback,{env=process.env,client,now=Date.now,log=console,structuredFormat}={}){
 const apiKey=env.OCE_PRIORITY_ANTHROPIC_API_KEY?.trim();
 if(!apiKey&&!client)return fallback;
 const api=client??new Anthropic({apiKey,maxRetries:0,timeout:60*60*1000});
 let exhaustedAt=-Infinity;
 return async request=>{
  // Image generation and live web search stay on the normal (Codex) path.
  if(request.artwork||request.webSearch===true||now()-exhaustedAt<CREDIT_RECHECK_MS)return fallback(request);
  const native=request.format?(structuredFormat??(await import('../worker/quriozity-model-client.ts')).opusOutputFormat)(request.format):null;
  const schema=request.format&&!native?`Return ONLY a valid JSON value matching this schema, with no Markdown or commentary: ${JSON.stringify(z.toJSONSchema(request.format.schema))}`:'';
  const content=[{type:'text',text:[request.input,schema].filter(Boolean).join('\n\n')},...(request.images??[]).map(image=>({
   type:'image',source:{type:'base64',media_type:image.mime,data:image.base64}
  }))];
  const prefix=request.prefix?.trim();
  const route={model:API_FIRST_MODEL,effort:API_FIRST_EFFORT,billing:'anthropic-api-priority',requestedModel:request.model,requestedEffort:request.effort};
  let stream,connected=false;
  try{
   stream=api.messages.stream({model:API_FIRST_MODEL,max_tokens:128000,output_config:{effort:API_FIRST_EFFORT,...(native?{format:native}:{})},
    ...(prefix?{system:[{type:'text',text:prefix,cache_control:{type:'ephemeral',ttl:'1h'}}]}:{}),
    messages:[{role:'user',content}]});
   stream.on?.('connect',()=>{connected=true;});
   const response=await stream.finalMessage();
   connected=true;
   const requestId=stream.request_id??response._request_id??null;
   const text=response.content.filter(b=>b.type==='text').map(b=>b.text).join('');
   const evidence={...route,model:response.model,requestId,usage:response.usage,stopReason:response.stop_reason};
   if(response.stop_reason!=='end_turn'||!text.trim())throw new PriorityAttemptFailed(`${API_FIRST_MODEL} ${request.step} stopped: ${response.stop_reason}`,evidence);
   const json=request.format?extractJson(text):text;
   if(json===undefined)throw new PriorityAttemptFailed(`${API_FIRST_MODEL} ${request.step} returned no JSON value`,evidence);
   return {status:'completed',text:json,...evidence};
  }catch(error){
   if(error instanceof PriorityAttemptFailed)throw error;
   if(creditsExhausted(error)){
    exhaustedAt=Math.max(exhaustedAt,now());
    log.error(`[${new Date().toISOString()}] Priority Anthropic API unavailable (${error.status} ${String(error.message).slice(0,160)}); using the normal model routing.`);
    return fallback(request);
   }
   if(!connected){
    log.error(`[${new Date().toISOString()}] ${API_FIRST_MODEL} ${request.step}: priority API rejected the request before generating, using the normal model routing: ${String(error?.message??error).slice(0,300)}`);
    return fallback(request);
   }
   // Output may already have been generated and billed: fail this attempt instead of paying again elsewhere.
   throw new PriorityAttemptFailed(`${API_FIRST_MODEL} ${request.step}: priority API stream failed: ${String(error?.message??error).slice(0,300)}`,
    {...route,requestId:stream?.request_id??null,usage:stream?.currentMessage?.usage,stopReason:'stream-error'});
  }
 };
}

/** Per-model call tally for provenance, from usage rows. */
export function modelCallSummary(rows){
 const out={};
 for(const row of rows){
  if(!row?.model||['started','failed'].includes(row.status))continue;
  const key=`${row.model}@${row.effort??'default'} ${row.billing??'api'}`;
  out[key]=(out[key]??0)+1;
 }
 return out;
}

/** Hedgy/Quriozity routing: Luna on the Codex subscription. Clients fall back to the OpenAI API when it is exhausted. */
export const createReelModels=(options={})=>createReelSubscription(options);
