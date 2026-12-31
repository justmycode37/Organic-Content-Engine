import test from 'node:test';
import assert from 'node:assert/strict';
import {generateHedgyReel as generate} from '../worker/hedgy-generation.ts';
import {hedgyPostCaptionSchema} from '../worker/hedgy-caption.ts';
import {HEDGY_TOPIC,HEDGY_SERIES} from '../worker/hedgy-policy.ts';
import {HEDGY_CONCEPTS} from '../worker/hedgy-ideas.ts';
import {SHOT_NAMES,SHOT_ITEMS} from '../src/motion/shots/catalog.ts';
import {isWorld} from '../src/motion/kit/world-ids.ts';
const novelty={decisions:[{index:0,closest:'none',difference:'different cause and result',fresh:true}]};
const query='how unusual physics explains everyday objects';
const {id:seedId,tag:seedTag,source:seedSource,...seedDraft}=HEDGY_CONCEPTS[0];
const seedTopic={...seedDraft,topic:'phantom traffic jam',sourceIndex:0};
const search=async()=>({runId:'monid-fixture',results:[{title:'Research evidence',url:seedSource,snippet:'Research evidence for the fixture.'}]});
const generateHedgyReel=(env,topic,onUsage,history,subscription,options)=>generate(env,topic,onUsage,history,subscription,{search,...options});
const postCaption='The cheapest choice can still cost you more.\n\nHedgy buys just enough lemons for his stand, but a busy afternoon leaves him with customers he cannot serve. Keeping extra stock ties up money and risks waste. Keeping too little means missing sales when demand surprises him. The tradeoff is between the cost of holding a buffer and the cost of running out.\n\nA buffer does not have to cover every possible rush. It needs to reflect how unpredictable demand is and how quickly you can restock. That is the useful question behind the story: what would running out actually cost?\n\n#InventoryRisk #RiskManagement #FinanceExplained';
test('missing API key blocks without subscription fallback',async()=>{await assert.rejects(generateHedgyReel({},'diversification'),e=>e.code==='api_key_missing')});
const idea=input=>({concept:/Choose concept from exactly these ids: ([a-z-]+)/.exec(input)[1],angle:'Hedgy runs a lemonade stand.',setting:'a lemonade stand',heroItem:'lemonade',supportingItems:[],cast:['hedgy'],hook:'Ever run out of lemons?',music:'drive',musicBrief:'Darksynth chase at 136 BPM: distorted bass, hard drums, guitar stabs, building to a hit on the reveal.'});
const lines = [
 'Ever run out of lemons?', 'Hedgy buys just enough for his usual customers.',
 'Then a crowd shows up, and his stand runs dry.', 'Extra lemons would let him keep selling.',
 'But on quiet days, those lemons could go to waste.', 'That is the cost of keeping a buffer.',
];
const story = {
 question:'Why keep extra lemons?', answer:'A buffer prevents missed sales but may go to waste.',
 anchor:'The lemons at the same stand.',
 beats:[0,2,4].map(i=>({say:lines.slice(i,i+2).join(' '),link:'Continues the lemonade stand example.'})),
};
const approved = {approved:true,findings:[]};
const continuity = {...approved,handoffs:lines.slice(1).map((_,index)=>({
 intoScene:index+2,connects:true,evidence:'The next shot picks up the lemons at the same stand.',
}))};
const listener = {...approved,heardQuestion:story.question,heardAnswer:story.answer,retell:story.answer};
const spec = {
 version:1,title:'Lemons',postCaption,series:'HEDGY / FINANCE',mode:'dark',accent:'mono',music:'drive',look:'viral',hook:'Why *run out* of lemons?',header:'Buffers',payoff:'Extra lemons cost *money*',term:'buffer',
 scenes:lines.map((say,i)=>({type:'shot',shot:i%2?'trade':'handoff',duration:4,params:{item:'lemonade',world:'market'},say})),
};

function mockHedgy(t, respond = () => undefined) {
 const calls = [];
 let active = 0, peak = 0;
 t.mock.method(globalThis,'fetch',async (_url, init) => {
  const body = JSON.parse(init.body);
  const format = body.text?.format?.name;
  calls.push(body);
  active++;
  peak = Math.max(peak,active);
  await new Promise(resolve=>setTimeout(resolve,1));
  active--;
  const outputs = {
   hedgy_novelty:()=>novelty,hedgy_topic_query:()=>({query}),hedgy_topic_research:()=>({topics:[seedTopic]}),
   hedgy_idea:() => idea(body.input),hedgy_ideas:() => ({candidates:[idea(body.input),idea(body.input),idea(body.input)]}),hedgy_idea_pick:() => ({index:0,why:'Relatable stakes.',hook:'Ever run out of lemons?'}),hedgy_viral_review:() => ({approved:true,score:92,findings:[]}),hedgy_storyboard_review:() => ({approved:true,score:90,findings:[]}),hedgy_story:() => story,hedgy_fact_review:() => approved,
   hedgy_listener_review:() => listener,hedgy_takeaway_review:() => approved,hedgy_reel:() => spec,hedgy_scene_review:() => continuity,hedgy_copy_review:() => approved,
  };
  const text = respond(format,body) ?? outputs[format]?.();
  return Response.json({status:'completed',output:[{content:[{type:'output_text',text:text===undefined?'production brief':JSON.stringify(text)}]}]});
 });
 return {calls,peak:()=>peak};
}

test('Luna xhigh reviews content and coordinates twelve Luna xhigh specialists',async t=>{
 const {calls,peak}=mockHedgy(t);
 const result=await generateHedgyReel({OPENAI_API_KEY:'test'},'inventory risk');
 assert.equal(result.provenance.specialists,12);
 assert.equal(result.provenance.effort,'xhigh');
 assert.equal(result.provenance.editorial.storyRounds.length,1);
 assert.equal(result.provenance.editorial.copyRounds.length,1);
 assert.equal(result.provenance.editorial.sceneRounds.length,1);
 // idea, idea pick, story, fact, listener, viral critic, takeaway, plan, 12 specialists, assembly, scenes, storyboard critic, copy.
 assert.equal(calls.length,26);
 assert.deepEqual(calls.slice(0,2).map(call=>call.text.format.name),['hedgy_topic_query','hedgy_topic_research']);
 assert.equal(result.provenance.topicResearch.runId,'monid-fixture');
 assert.equal(result.spec.look,'viral');
 assert.equal(result.spec.series,HEDGY_SERIES);
 assert.ok(calls.every(call=>call.model==='gpt-6-luna'&&call.store===false&&call.reasoning.effort==='xhigh'));
 assert.ok(peak()<=4);
 assert.equal(result.spec.musicBrief,result.provenance.idea.musicBrief);
 assert.equal(result.spec.postCaption,postCaption);
 assert.equal(parseReelSpec(result.spec).ok,true);
});

test('local critic review mode leaves the script and storyboard with the writer',async t=>{
 const {calls}=mockHedgy(t);
 const reviews={
  'idea-pick':{index:0,why:'Relatable stakes.',hook:'Ever run out of lemons?'},
  'story-fact-check':approved,
  'story-first-listen':listener,
  'story-takeaway-match':approved,
  'story-viral-review':{...approved,score:92},
  'scene-continuity-review':continuity,
  'storyboard-review':{...approved,score:90},
  'post-copy-review':approved,
 };
 const seen=[];
 const subscription=async request=>{
  if(!Object.hasOwn(reviews,request.step)){
   assert.equal(request.model,'gpt-6-luna');
   assert.equal(request.effort,'xhigh');
   return {status:'subscription_exhausted'};
  }
  seen.push(request.step);
  assert.equal(request.model,'gpt-6-luna');
  assert.equal(request.effort,'xhigh');
  return {status:'completed',text:JSON.stringify(reviews[request.step])};
 };
 const result=await generateHedgyReel({OPENAI_API_KEY:'test'},'inventory risk',undefined,[],subscription,{astraReview:true});
 assert.deepEqual([...seen].sort(),Object.keys(reviews).sort());
 assert.equal(result.provenance.critic,'gpt-6-luna');
 assert.equal(result.provenance.editorial.unresolvedContinuity,false);
 assert.ok(calls.every(call=>['hedgy_topic_query','hedgy_topic_research','hedgy_ideas','hedgy_story','hedgy_reel',undefined].includes(call.text?.format?.name)));
});
test('post captions require useful paragraphs and a small set of distinct hashtags',()=>{
 assert.equal(hedgyPostCaptionSchema.safeParse(postCaption).success,true);
 for(const invalid of [undefined,'Risk remains. #Finance #Money #Learning',postCaption.replace(/\n\n/g,' '),postCaption.replace(/#[A-Za-z]+/g,''),postCaption.replace('#InventoryRisk','#FinanceExplained'),postCaption+' #Money #Learning #Investing','x'.repeat(2201)]){
  assert.equal(hedgyPostCaptionSchema.safeParse(invalid).success,false);
 }
});
test('editorial and continuity repairs are reviewed again and assembly preserves the approved narration',async t=>{
 let drafts=0, finance=0, listens=0, assemblies=0, sceneReviews=0, copyReviews=0;
 const weakOpening='A buffer is a great deal.';
 const brokenCut={...spec.scenes[1],transition:'flash'};
 const finalCopy={title:'When the lemons run out',postCaption};
 mockHedgy(t,(format,body)=>{
  switch(format){
   case 'hedgy_story':
    if (++drafts===1) return {...story,beats:[{...story.beats[0],say:weakOpening},...story.beats.slice(1)]};
    assert.match(body.input,/Explain what runs out/);
    return story;
   case 'hedgy_fact_review':
    finance++;
    break;
   case 'hedgy_listener_review':
    assert.doesNotMatch(body.input,/lemonade stand example/);
    if (++listens===1) return {...listener,approved:false,findings:['Explain what runs out.']};
    assert.match(body.input,/Ever run out of lemons/);
    break;
   case 'hedgy_reel':
    assemblies++;
    assert.match(body.input,/Ever run out of lemons/);
    if (assemblies===1) return {...spec,postCaption:'A buffer has a cost.'};
    if (assemblies===2) return {...spec,scenes:[{...spec.scenes[0],say:weakOpening},...spec.scenes.slice(1)]};
    if (assemblies===3) {
     assert.match(body.input,/exact approved narration/);
     return {...spec,scenes:[spec.scenes[0],brokenCut,...spec.scenes.slice(2)]};
    }
    assert.match(body.input,/Cut into scene 2.*flash breaks the handoff/);
    break;
   case 'hedgy_scene_review':
    if (++sceneReviews===1) {
     return {...continuity,handoffs:[{intoScene:2,connects:false,evidence:'The flash breaks the handoff.'},...continuity.handoffs.slice(1)]};
    }
    assert.doesNotMatch(body.input,/"transition":"flash"/);
    break;
   case 'hedgy_copy_review':
    if (++copyReviews===1) return {approved:false,findings:['The title should describe the scenario.']};
    assert.match(body.input,/When the lemons run out/);
    break;
   case 'hedgy_post_copy':
    assert.match(body.input,/title should describe the scenario/);
    return finalCopy;
  }
 });
 const result=await generateHedgyReel({OPENAI_API_KEY:'test'},'inventory risk');
 assert.deepEqual({drafts,finance,listens,assemblies,sceneReviews,copyReviews},{drafts:2,finance:2,listens:2,assemblies:4,sceneReviews:2,copyReviews:2});
 assert.equal(result.spec.title,finalCopy.title);
 assert.equal(result.spec.postCaption,postCaption);
 assert.deepEqual(result.spec.scenes,spec.scenes);
 assert.equal(result.provenance.editorial.storyRounds.length,2);
 assert.equal(result.provenance.editorial.sceneRounds.length,4);
 assert.equal(result.provenance.editorial.copyRounds.length,2);
});

test('a confident retelling of the wrong story requires a rewrite before staging',async t=>{
 const wrong = {...listener,heardAnswer:'Customers stopped buying lemons.',retell:'Hedgy had too many lemons because nobody came.'};
 let listens=0, comparisons=0;
 mockHedgy(t,(format,body)=>{
  if (format==='hedgy_listener_review' && ++listens===1) return wrong;
  if (format==='hedgy_takeaway_review') {
   assert.doesNotMatch(body.input,/Ever run out of lemons/);
   if (++comparisons===1) {
    assert.ok(body.input.includes(wrong.retell));
    return {approved:false,findings:['Make the rush and missed sales explicit.']};
   }
   assert.ok(body.input.includes(listener.retell));
  }
  if (format==='hedgy_story' && comparisons===1) {
   assert.ok(body.input.includes(wrong.retell));
   assert.match(body.input,/Make the rush and missed sales explicit/);
  }
 });
 const {provenance}=await generateHedgyReel({OPENAI_API_KEY:'test'},'inventory risk');
 const rounds=provenance.editorial.storyRounds;
 assert.deepEqual(rounds.map(r=>r.takeaway.approved),[false,true]);
 assert.equal(listens,2);
});

test('a continuity verdict that skips a cut cannot approve the reel; the last valid storyboard is kept as unresolved',async t=>{
 mockHedgy(t,format=>format==='hedgy_scene_review'
  ? {...continuity,handoffs:continuity.handoffs.slice(1)}
  : undefined);
 const result=await generateHedgyReel({OPENAI_API_KEY:'test'},'inventory risk');
 assert.equal(result.provenance.editorial.sceneRounds.length,4);
 assert.equal(result.provenance.editorial.unresolvedContinuity,true);
 assert.ok(result.provenance.editorial.sceneRounds.every(round=>round.problems.length));
});
test('a correct story keeps its best shareability draft when the critic never approves',async t=>{
 let score=60;
 mockHedgy(t,format=>format==='hedgy_viral_review'?{approved:false,score:score++,findings:['Sharpen the hook.']}:undefined);
 const result=await generateHedgyReel({OPENAI_API_KEY:'test'},'inventory risk');
 assert.equal(result.provenance.editorial.storyRounds.length,5);
 assert.ok(result.provenance.editorial.storyRounds.every(round=>round.correct));
});
test('the three researched stories remain drawable when writing fails after research',async t=>{
 let topic;
 t.mock.method(globalThis,'fetch',async (_url,init)=>{
  const format=JSON.parse(init.body).text?.format?.name;
  if(format==='hedgy_ideas')throw new Error('network down after topic research');
  const text=JSON.stringify(format==='hedgy_topic_query'?{query}:format==='hedgy_novelty'?novelty:{topics:[topic]});
  return Response.json({status:'completed',output:[{content:[{type:'output_text',text}]}]});
 });
 const expectedShots={
  'phantom-traffic-jam':['trafficwave','trafficwave','trafficwave'],
  'pufferfish-sand-nest':['sandnest','sandnest','sandnest'],
  'unclaimed-luggage':['baggage','act','baggage'],
 };
 for(const concept of HEDGY_CONCEPTS){
  assert.ok(SHOT_ITEMS.includes(concept.heroItem),concept.id);
  assert.ok(isWorld(concept.world),concept.id);
  const shots=expectedShots[concept.id];
  if(!shots)continue;
  const {id,tag,source,...draft}=concept;
  topic={...draft,topic:id,sourceIndex:0};
  const history=HEDGY_CONCEPTS.filter(other=>other!==concept).map(other=>({concept:other.id,item:other.heroItem}));
  const result=await generateHedgyReel({OPENAI_API_KEY:'test'},HEDGY_TOPIC,undefined,history,undefined,{search:async()=>({runId:'test',results:[{url:source,title:concept.name,snippet:concept.context}]})});
  assert.equal(result.provenance.idea.concept,concept.id);
  assert.equal(result.spec.series,HEDGY_SERIES);
  assert.equal(parseReelSpec(result.spec).ok,true);
  assert.equal(hedgyPostCaptionSchema.safeParse(result.spec.postCaption).success,true);
  assert.equal(result.provenance.editorial.storyboardFallback,'deterministic topic storyboard');
  assert.equal(result.provenance.editorial.storyUnresolved,true);
  assert.deepEqual(result.spec.scenes.map(scene=>scene.shot),shots);
  assert.ok(shots.every(shot=>SHOT_NAMES.includes(shot)));
  assert.equal(result.spec.scenes.map(scene=>scene.say).join(' '),[concept.hook,...concept.beats].join(' '));
 }
});
test('a storyboard that never matches the schema still ends in a postable act storyboard',async t=>{
 mockHedgy(t,format=>format==='hedgy_reel'?{version:1}:undefined);
 const result=await generateHedgyReel({OPENAI_API_KEY:'test'},'inventory risk');
 assert.equal(result.provenance.editorial.storyboardFallback,'deterministic act storyboard');
 assert.equal(parseReelSpec(result.spec).ok,true);
 assert.ok(result.spec.scenes.every(scene=>scene.shot==='act'&&scene.params.world));
 assert.equal(result.spec.scenes.map(scene=>scene.say).join(' '),lines.join(' '));
});

test('unapproved scripts still produce a reel from the latest draft after four repairs',async t=>{
 mockHedgy(t,format=>format==='hedgy_fact_review'
  ? {approved:false,findings:['The stated outcome needs a condition.']}
  : undefined);
 const result=await generateHedgyReel({OPENAI_API_KEY:'test'},'inventory risk');
 assert.equal(result.provenance.editorial.storyRounds.length,5);
 assert.equal(result.provenance.editorial.storyUnresolved,true);
 assert.equal(parseReelSpec(result.spec).ok,true);
});
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {listAccounts,addAccount,updateAccount,accountPatch,accountCreate} from '../worker/services/accounts.ts';
test('account migration seeds Hedgy and settings are isolated',async()=>{
 const sql=new DatabaseSync(':memory:');for(const name of readdirSync(new URL('../drizzle/',import.meta.url)).filter(n=>n.endsWith('.sql')).sort())sql.exec(readFileSync(new URL('../drizzle/'+name,import.meta.url),'utf8'));
 const db={async batch(statements){return Promise.all(statements.map(s=>s.run()));},prepare(q){let args=[];return {bind(...v){args=v;return this},async all(){return {results:sql.prepare(q).all(...args)}},async first(){return sql.prepare(q).get(...args)},async run(){return sql.prepare(q).run(...args)}}}};
 try{let rows=await listAccounts(db);assert.equal(rows[0].id,'hedgy');assert.equal(rows[0].topic,HEDGY_TOPIC);sql.prepare("UPDATE accounts SET value=json_set(value,'$.topic','Simple finance and market explainers') WHERE id='hedgy'").run();assert.equal((await listAccounts(db))[0].topic,HEDGY_TOPIC);assert.equal(rows[0].postsPerDay,1);assert.equal(rows[0].health.state,'blocked');const b=await addAccount(db,accountCreate.parse({name:'Second'}));await updateAccount(db,b.id,accountPatch.parse({postsPerDay:3}));rows=await listAccounts(db);assert.equal(rows.find(x=>x.id==='hedgy').postsPerDay,1);assert.equal(rows.find(x=>x.id===b.id).postsPerDay,3);assert.ok(rows.every(a=>a.schedule.every(s=>Date.parse(s.scheduledAt)>Date.now())));assert.equal(accountPatch.safeParse({timezone:'unknown'}).success,false);}finally{sql.close()}
});
import {parseReelSpec} from '../src/motion/spec.ts';
import {drawChrome} from '../src/motion/chrome.ts';
test('Hedgy account rules reject colour, crowded layouts, disclaimer and permanent mascot',()=>{
 const base={version:1,series:'HEDGY / FINANCE',accent:'mono',scenes:[{type:'hedgy',duration:4,beat:'risk',headline:'A hedge has a price'},{type:'hedgy',duration:4,beat:'lesson',headline:'Less downside'}]};
 assert.equal(parseReelSpec(base).ok,true);
 assert.equal(parseReelSpec({...base,accent:'red'}).ok,false);
 assert.equal(parseReelSpec({...base,scenes:[{type:'compare',duration:6,left:{label:'A',points:['UP']},right:{label:'B',points:['DOWN']}}]}).ok,false);
 assert.equal(parseReelSpec({...base,scenes:base.scenes.map(s=>({...s,say:'Not investment advice'}))}).ok,false);
 assert.equal(parseReelSpec({...base,scenes:[...base.scenes,base.scenes[0]].map(s=>({...s,mascot:true}))}).ok,false);
 drawChrome({ctx:new Proxy({},{get(){throw Error('Hedgy chrome must not draw')}})},base,0,8);
});
import {drawCaption} from '../src/motion/captions.ts';
import {makeTheme} from '../src/motion/core.ts';
test('Hedgy captions fit every word in their own region without a clipping operation',()=>{
 const draws=[];let font='';const ctx=new Proxy({},{get(_o,k){if(k==='font')return font;if(k==='measureText')return text=>({width:text.length*(parseFloat(font.match(/([\d.]+)px/)?.[1]??'52'))*.55});if(k==='fillText')return (text,x,y)=>draws.push({text,x,y,size:parseFloat(font.match(/([\d.]+)px/)?.[1]??'52')});if(k==='clip')return()=>{throw Error('Captions must fit, never clip')};return()=>{}},set(_o,k,v){if(k==='font')font=v;return true}});
 const text='A protective put limits the loss but the premium still reduces the final profit.';
 drawCaption({ctx,theme:makeTheme('dark','mono')},{text,start:0,end:4},3,{top:1320,bottom:1650});
 assert.equal(draws.map(x=>x.text).join(' '),text);assert.ok(draws.every(x=>x.y-x.size*.8>1320&&x.y+x.size*.8<1650));
});
import {arrange} from './motion-audio.mjs';
test('financial animation actions follow actual narrated word timestamps',()=>{
 const spec={version:1,series:'HEDGY / FINANCE',accent:'mono',scenes:[{type:'hedgy',duration:4,beat:'drop',action:'expiry',headline:'Price drops',say:'Stock crashes now',sync:[{word:'crashes',kind:'crash'}]}]};
 const r=arrange(spec,[{audio:'test.mp3',words:[{text:'Stock',start:0,end:.3},{text:'crashes',start:.7,end:1},{text:'now',start:1.1,end:1.3}]}]);
 assert.equal(r.spec.scenes[0].events[0].kind,'crash');assert.ok(Math.abs(r.spec.scenes[0].events[0].at-.82)<.001);
});
test('currency and multiword sync cues retain their order and match full words first',()=>{
 const scene={type:'shot',shot:'statement',duration:3,say:'He added $300 to the loan balance.',
  sync:[{word:'$300',kind:'paper slide'},{word:'loan balance',kind:'statement post'}]};
 const words=scene.say.split(' ').map((text,index)=>({text,start:index*.25,end:(index+1)*.25}));
 const r=arrange({version:1,scenes:[scene]},[{audio:'test.mp3',words}]);
 assert.deepEqual(r.spec.scenes[0].events.map(event=>event.kind),['paper slide','statement post']);
 assert.ok(Math.abs(r.spec.scenes[0].events[1].at-r.spec.scenes[0].events[0].at-0.75)<0.001);
});
test('transition audio respects explicit silence and different authored cues',()=>{
 const scenes=[{type:'hedgy',beat:'risk',headline:'First',duration:2,transition:'cut',transitionSound:'none'},{type:'hedgy',beat:'hedge',headline:'Second',duration:2,transition:'wipe',transitionSound:'shimmer'},{type:'hedgy',beat:'lesson',headline:'Third',duration:2,transition:'zoom',transitionSound:'none'}];
 const r=arrange({version:1,scenes},[null,null,null],{});
 const sfx=r.cues.filter(c=>c.sfx);
 assert.deepEqual(sfx.filter(c=>!c.ending).map(c=>c.sfx),['shimmer']);
 assert.deepEqual(sfx.filter(c=>c.ending).map(c=>c.sfx),['ding']);
});
test('the viral payoff chime follows the last spoken word, before caption padding ends',()=>{
 const scenes=[
  {type:'shot',shot:'act',duration:2,say:'Watch this.'},
  {type:'shot',shot:'act',duration:2,say:'Cash vanished.'},
 ];
 const spoken=scenes.map((scene,i)=>({audio:`voice-${i}.mp3`,words:scene.say.split(' ').map((text,index)=>({text,start:index*.45,end:(index+1)*.4}))}));
 const spec={version:1,look:'viral',payoff:'The cash is gone.',scenes};
 const arranged=arrange(spec,spoken);
 const lastWord=arranged.spec.captions.at(-1).words.at(-1);
 const chime=arranged.cues.find(cue=>cue.ending);
 assert.ok(Math.abs(chime.at-lastWord.end-0.06)<0.001);
 assert.ok(chime.at<arranged.spec.captions.at(-1).end);
 assert.equal(arrange({...spec,payoff:undefined},spoken).cues.some(cue=>cue.ending),false);
 const hedgy={...spec,series:'HEDGY / FINANCE'};
 const extraHold=arrange(hedgy,spoken).duration-arrange({...hedgy,payoff:undefined},spoken).duration;
 assert.ok(Math.abs(extraHold-0.45)<1/30);
});

test('recently used hero items and music remain deprioritized',async()=>{
 const {recentlyUsed,ideaProblems}=await import('../worker/hedgy-ideas.ts');
 const history=[{concept:'short-selling',item:'ticket',music:'tense'}];
 const picks=[{id:'some-new-topic'}];
 assert.deepEqual(recentlyUsed(history),{items:['ticket'],moods:['drive']});
 const base={concept:picks[0].id,angle:'a',setting:'s',heroItem:'ticket',supportingItems:[],cast:['hedgy'],hook:'h',music:'tense',musicBrief:'x'.repeat(40)};
 assert.equal(ideaProblems(base,picks,history).length,2);assert.equal(ideaProblems({...base,heroItem:'pizza',music:'drive'},picks,history).length,0);
});
test('topic research rejects title-only legacy repeats and invented source references', async()=>{
 const {researchHedgyTopics}=await import('../worker/hedgy-research.ts');
 const history=[...Array.from({length:30},(_,i)=>({title:`Earlier story ${i}`})),{title:'Why a phantom traffic jam happens'}];
 const phases=[];
 const result=await researchHedgyTopics(async (step,prompt)=>{
  phases.push(step);
  assert.match(prompt,/phantom traffic jam happens/);
  if(step==='topic-novelty-2')return JSON.stringify(novelty);
  if(step==='topic-query-1')return JSON.stringify({query});
  if(step==='topic-query-2')return JSON.stringify({query:'fresh evidence on the lives of shorebirds'});
  return JSON.stringify({topics:step==='topic-research-1'?[seedTopic,{...seedTopic,topic:'seabird flight formations',sourceIndex:99}]:[{...seedTopic,topic:'seabird flight formations',name:'How birds fly together'}]});
 },search,HEDGY_TOPIC,history);
 assert.equal(result.topics[0].topic,'seabird flight formations');
 assert.equal(result.topics[0].source,seedSource);
 assert.deepEqual(phases,['topic-query-1','topic-research-1','topic-query-2','topic-research-2','topic-novelty-2']);
});
test('a covered topic falls back to built-in concepts instead of stopping the post',async t=>{
 mockHedgy(t,format=>format==='hedgy_topic_query'?{query}:undefined);
 const result=await generateHedgyReel({OPENAI_API_KEY:'test'},HEDGY_TOPIC,undefined,[{concept:'phantom-traffic-jam'}],undefined,{reserveTopic:async()=>{}});
 assert.match(result.provenance.editorial.researchFallback,/hedgy_no_new_topic/);
 assert.notEqual(result.provenance.idea.topicKey,'phantom-traffic-jam');
 assert.ok(result.spec.postCaption);
});
test('two concurrent attempts cannot reserve the same topic on the worker',async t=>{
 const {mkdtemp,rm}=await import('node:fs/promises');
 const {join}=await import('node:path');
 const {tmpdir}=await import('node:os');
 const {hedgyTopicResearch}=await import('./hedgy-topic-research.mjs');
 const dir=await mkdtemp(join(tmpdir(),'hedgy-topic-test-'));
 try {
  const send=t.mock.method(globalThis,'fetch',async()=>{throw Error('no live requests');});
  const ledger=hedgyTopicResearch({HEDGY_TOPIC_LEDGER:dir,POSTIZ_API_KEY:'test'});
  assert.equal(await ledger.performance(),'');
  assert.equal(send.mock.callCount(),0);
  const entry={title:'A jam that moves backward',topic:'phantom traffic jam',topicKey:'phantom-traffic-jam'};
  const results=await Promise.allSettled([ledger.reserveTopic(entry),ledger.reserveTopic(entry)]);
  assert.equal(results.filter(result=>result.status==='fulfilled').length,1);
  assert.equal(results.find(result=>result.status==='rejected').reason.code,'hedgy_topic_repeat');
  assert.equal((await ledger.history())[0].topicKey,entry.topicKey);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('Hedgy cinematic sound design uses recorded Foley, never tuned synth tones',async()=>{
 const {designFor,SFX}=await import('./audio/sfx-design.mjs');
 for(const kind of Object.keys(SFX)){const d=designFor(kind,'cinematic');assert.equal(d.source,'eleven',kind);assert.ok(d.prompts.every(p=>/no musical note/.test(p)),kind);assert.equal(d.trim,true,kind);}
});

test('exhausted library and reservation races never revive a covered story',async t=>{
 const {reserveStories}=await import('../worker/hedgy-reserve.ts');
 const {entryFor,repeatedHedgyTopic}=await import('../worker/hedgy-research.ts');
 const history=HEDGY_CONCEPTS.map(entryFor);
 assert.ok(repeatedHedgyTopic({title:'Pufferfish courtship art under the waves'},history));
 assert.ok(repeatedHedgyTopic({source:seedSource+'#another'},history));
 t.mock.method(globalThis,'fetch',async()=>{throw Error('offline');});
 const reserved=[];
 const result=await generateHedgyReel({OPENAI_API_KEY:'test'},HEDGY_TOPIC,undefined,history,undefined,{
  reserveTopic:async entry=>{reserved.push(entry);if(reserved.length===1)throw Object.assign(Error('taken'),{code:'hedgy_topic_repeat'});}
 });
 assert.equal(reserved.length,2);
 assert.equal(result.provenance.idea.concept,reserved[1].concept);
 assert.ok(!repeatedHedgyTopic(reserved[1],[...history,reserved[0]]));
 for(const c of reserveStories){
  const one=await generateHedgyReel({OPENAI_API_KEY:'test'},HEDGY_TOPIC,undefined,[...history,...reserveStories.filter(r=>r!==c).map(entryFor)]);
  assert.equal(one.provenance.idea.concept,c.id);
  assert.ok(parseReelSpec(one.spec).ok,c.id);
  assert.ok(hedgyPostCaptionSchema.safeParse(one.spec.postCaption).success,c.id);
 }
 await assert.rejects(generateHedgyReel({OPENAI_API_KEY:'test'},HEDGY_TOPIC,undefined,[...history,...reserveStories.map(entryFor)]),e=>e.code==='hedgy_replenish');
});

test('novelty veto forces a new search, malformed siblings do not discard valid pitches',async()=>{
 const {researchHedgyTopics}=await import('../worker/hedgy-research.ts');
 const result=await researchHedgyTopics(async step=>{
  if(step.startsWith('topic-query'))return JSON.stringify({query:query+step});
  if(step.startsWith('topic-novelty'))return JSON.stringify({decisions:[{...novelty.decisions[0],fresh:step.endsWith('2')}]});
  return JSON.stringify({topics:[{},seedTopic]});
 },search,HEDGY_TOPIC,[{title:'The moon'}]);
 assert.ok(result.query.endsWith('2'));
 assert.equal(result.topics.length,1);
});

test('Instagram evidence filters other accounts, missing measurements and immature posts, and can reverse',async t=>{
 const {hedgyPerformance,openingEvidence}=await import('./hedgy-performance.mjs');
 const {mkdtemp,rm}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os');
 const dir=await mkdtemp(tmpdir()+'/hedgy-stats-');
 t.after(()=>rm(dir,{force:true,recursive:true}));
 const now=Date.now(),posts=Array.from({length:12},(_,i)=>({id:String(i),state:'PUBLISHED',content:i%2?'Why now?':'A surprise',integration:{id:i===10?'other':'h'},publishDate:new Date(now-(i===11?0:3)*86400000).toISOString()}));
 const client={integrations:async()=>[{id:'h',identifier:'instagram',profile:'explainedbyhedgy'}],request:async path=>{
  if(path.startsWith('/posts?'))return {posts};
  const i=Number(path.split('/').pop().split('?')[0]);
  if(i===9)throw Error('one unavailable post');return [{label:'Views',total:i===9?'0':'100'},{label:'Skip Rate',total:i===8?null:i%2?'20':'40'}];
 }};
 assert.equal(await hedgyPerformance({},{client,dir,now}),'');
 const report=await hedgyPerformance({},{client,dir,now});
 assert.match(report,/Test a concrete question/);
 assert.equal(report.match(/"count":4/g).length,2);
 assert.match(openingEvidence(Array.from({length:8},(_,i)=>({views:10,skip:i%2?40:20,question:!!(i%2)}))),/without a question/);
 const {calls}=mockHedgy(t);
 await generateHedgyReel({OPENAI_API_KEY:'test'},HEDGY_TOPIC,undefined,[],undefined,{performance:async()=>report});
 for(const name of ['hedgy_ideas','hedgy_idea_pick','hedgy_story'])assert.ok(calls.find(c=>c.text?.format?.name===name).input.includes(report));
});

test('saved spares are screened again against intervening stories and hosted sources',async()=>{
 const {screenSpares}=await import('../worker/hedgy-research.ts');
 const {reelHistory}=await import('../worker/services/account-automation.ts');
 const previous=reelHistory({spec:'{}',provenance:JSON.stringify({idea:{source:seedSource,topic:'Another name'}})});
 const fresh=await screenSpares(async(step,prompt)=>{
  assert.equal(step,'spare-novelty');
  assert.match(prompt,/Another name/);
  assert.ok(!prompt.includes(seedSource));
  return JSON.stringify({decisions:[{...novelty.decisions[0],fresh:false}]});
 },HEDGY_CONCEPTS.slice(0,2),[previous]);
 assert.deepEqual(fresh,[]);
});

test('fresh subjects and distinct publications survive deduplication',async()=>{
 const {entryFor,repeatedHedgyTopic}=await import('../worker/hedgy-research.ts');
 const history=HEDGY_CONCEPTS.map(entryFor);
 for(const title of ['Why shoe sizes changed every season','How a horseshoe crab finds the ocean','Pineapple leaves turned into store-bought leather'])assert.equal(repeatedHedgyTopic({title},history),null);
 const source=history.find(h=>h.item==='apple').source;
 assert.equal(repeatedHedgyTopic({source:source+'1'},history),null);
 assert.ok(repeatedHedgyTopic({source:source+'&utm_campaign=demo'},history));
});
