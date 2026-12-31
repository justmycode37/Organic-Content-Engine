import {execFile} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {lookup} from 'node:dns/promises';
import {access,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {homedir,tmpdir} from 'node:os';
import {join} from 'node:path';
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

async function codexRequest(request,settings,cwd,run){
 const binary=await executable(settings,'OCE_CODEX_BIN','codex',['/opt/homebrew/bin/codex','/usr/local/bin/codex']);
 const args=['exec','--json','--ephemeral','--ignore-user-config','--skip-git-repo-check','--sandbox','read-only',
  '--disable','shell_tool','--disable','unified_exec','--disable','multi_agent','--disable','plugins','--disable','skill_search',
  '-m',request.model,'-c',`model_reasoning_effort="${request.effort}"`,'-c','forced_login_method="chatgpt"','-c','web_search="disabled"'];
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
 return codexResult(await run(binary,args,{cwd,env:subscriptionEnv(settings),input:promptFor(request,!!request.format),timeoutMs:solTimeout(request.effort)}),!!request.format);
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

// Opus through T3 Code's Antigravity provider (OCE_CLAUDE_TRANSPORT=antigravity), e.g. while the
// Claude Code plan window is exhausted. The model runs as one delegated T3 task: request images are
// written to files it views first, and its final message is the answer.
const ANTIGRAVITY_THOUGHT={low:'low',medium:'medium',high:'high',xhigh:'high',max:'high'};
export const ANTIGRAVITY_POLL_MS=15000;
function t3Env(settings){
 const keep=['T3_ACP_MCP_ENDPOINT','T3_ACP_MCP_AUTHORIZATION'].filter(key=>settings[key]).map(key=>[key,settings[key]]);
 return {...subscriptionEnv(settings),...Object.fromEntries(keep),ELECTRON_RUN_AS_NODE:'1'};
}
async function t3Call(tool,args,settings,cwd,run){
 const binary=settings.T3_ACP_MCP_NODE;
 if(!binary)throw new Error('The Antigravity transport needs T3 Code (T3_ACP_MCP_NODE is not set).');
 const argv=[...(settings.T3_ACP_MCP_ENTRYPOINT?[settings.T3_ACP_MCP_ENTRYPOINT]:[]),'acp-mcp-call',tool,JSON.stringify(args)];
 const {exitCode,stdout,stderr}=await run(binary,argv,{cwd,env:t3Env(settings),input:'',timeoutMs:120000});
 const response=json(stdout.trim())??json(stdout.trim().split('\n').at(-1));
 if(exitCode!==0||!response?.structuredContent||response.isError){
  throw new Error(`T3 ${tool} failed: ${String(response?.content?.[0]?.text??stderr??'').slice(-400)}`);
 }
 return response.structuredContent;
}
async function antigravityRequest(request,settings,cwd,run,{sleep,now}){
 const paths=[];
 for(const [index,image] of (request.images??[]).entries()){
  const extension={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'}[image.mime];
  if(!extension)throw new Error(`Unsupported review image type: ${image.mime}`);
  const path=join(cwd,`image-${index+1}.${extension}`);
  await writeFile(path,Buffer.from(image.base64,'base64'),{mode:0o600});
  paths.push(path);
 }
 const task=['You are being used as a single model call inside a video production pipeline. Do not edit files, run commands or start subagents.',
  paths.length&&`First view each of these ${paths.length} attached images with your file viewing tool, in order:\n${paths.map((p,i)=>`${i+1}. ${p}`).join('\n')}`,
  'Then answer the request below. Your final message must contain only the answer itself, with no preamble or commentary.',
  '--- REQUEST ---',promptFor(request)].filter(Boolean).join('\n\n');
 let state=await t3Call('delegate_task',{task,title:`Reel ${request.step}`,role:'review',mode:'wait',timeoutMs:45000,
  clientRequestId:`oce-${request.step}-${randomUUID()}`,
  target:{providerInstanceId:'antigravity',model:request.model,options:{thought_level:ANTIGRAVITY_THOUGHT[request.effort]??'high'}}},settings,cwd,run);
 const deadline=now()+timeout;
 while(state.workState!=='result_available'&&!['failed','cancelled','interrupted'].includes(state.status)){
  if(now()>deadline){
   await t3Call('task_cancel',{taskId:state.taskId,reason:'reel model call timed out'},settings,cwd,run).catch(()=>{});
   throw new Error(`Antigravity ${request.model} timed out at ${request.step}`);
  }
  await sleep(ANTIGRAVITY_POLL_MS);
  state=await t3Call('task_status',{taskId:state.taskId},settings,cwd,run);
 }
 const text=state.summary;
 if(state.status==='completed'&&typeof text==='string'&&text.trim())return {status:'completed',text,requestId:state.taskId,transport:'antigravity'};
 if(/rate limit|usage limit|quota/i.test(String(text??'')))return quota();
 throw new Error(`Antigravity ${request.model} did not complete ${request.step}: ${state.status} ${String(text??'').slice(0,300)}`);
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
  const attempts=provider==='openai'?SOL_TRANSPORT_ATTEMPTS:1;
  for(let attempt=1;;attempt++){
   await online(HOSTS[provider]??HOSTS.openai);
   const cwd=await mkdtemp(join(tmpdir(),'oce-reel-'));
   try{
    const result=provider==='openai'?await codexRequest(request,env,cwd,run):
     env.OCE_CLAUDE_TRANSPORT==='antigravity'?await antigravityRequest(request,env,cwd,run,{sleep,now}):await claudeRequest(request,env,cwd,run);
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
