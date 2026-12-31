/** Persistent Quriozity defaults; one-off comparison settings stay in their runner. */
// One repair request per visual stage; no reel-wide cap and no Sol visual fallback.
export const OPUS_STAGE_REPAIR_LIMIT=1;
export const SOL_STAGE_REPAIR_LIMIT=3;
export const STAGE_REPAIR_LIMIT=OPUS_STAGE_REPAIR_LIMIT;
export const repairStage=(step:string)=>step.replace(/-repair$/,'');
/** Every reel request (Hedgy, Quriozity, Silicon Footnote) runs on Luna. */
export const REEL_MODEL='gpt-6-luna',REEL_EFFORT='xhigh';
const luna={model:REEL_MODEL,effort:REEL_EFFORT} as const;
export const QURIOZITY_MODELS={generation:luna,visual:luna,review:luna} as const;
/** The default until 2026-12-31. Reels fully produced with it may still be completed; a draft resumed on Luna is a mix and is rejected, so switch workers while Quriozity is idle. */
export const PREVIOUS_QURIOZITY_MODELS={generation:{model:'gpt-6.2-sol',effort:'medium'},visual:{model:'claude-opus-5-5',effort:'medium'},review:{model:'gpt-6.2-sol',effort:'medium'}} as const;
export function quriozityStepRole(step:string):'generation'|'review'{
 if(step.startsWith('voice-'))return 'review';
 if(step==='visual-realization')return 'generation';
 if(step.endsWith('-repair'))return 'generation';
 if(['fact-check','coherence','novelty','storyboard-review','asset-verify','sound-review'].includes(step)||step.startsWith('visual-')||step.startsWith('voice-'))return 'review';
 return 'generation';
}
/** Visual realization/repairs keep their own stage budget. "Opus"/"Sol" name the two budgets (and their saved files), not the model. */
export const usesOpusVisuals=(step:string)=>step==='visual-realization'||step==='visual-realization-repair'||step.startsWith('visual-')&&step.endsWith('-repair');
export const QURIOZITY_CLIENT_CONTEXT={generationModel:QURIOZITY_MODELS.generation.model,generationEffort:QURIOZITY_MODELS.generation.effort,visualModel:QURIOZITY_MODELS.visual.model,visualEffort:QURIOZITY_MODELS.visual.effort,reviewModel:QURIOZITY_MODELS.review.model,reviewEffort:QURIOZITY_MODELS.review.effort,visualRepairsPerStage:OPUS_STAGE_REPAIR_LIMIT,visualFallback:false} as const;
export function hasDefaultQuriozityProfile(provenance:Record<string,any>){
 const p=provenance,r=p.modelRouting??{};
 return [QURIOZITY_MODELS,PREVIOUS_QURIOZITY_MODELS].some(m=>(p.model??r.generationModel)===m.generation.model&&(p.effort??r.generationEffort)===m.generation.effort&&(r.visualModel??p.visualModel)===m.visual.model&&
  (r.reviewModel??p.reviewModel)===m.review.model&&(r.reviewEffort??p.reviewEffort)===m.review.effort);
}
