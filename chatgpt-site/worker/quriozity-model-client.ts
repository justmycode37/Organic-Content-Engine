import {zodOutputFormat} from '@anthropic-ai/sdk/helpers/zod';
import {z} from 'zod';
import type {Ask} from './quriozity-generation.ts';
import {usesOpusVisuals} from './quriozity-model-policy.ts';
/** Freeform renderer controls and tuples retain the original local Zod gates. */
export function opusOutputFormat(format?:{name:string;schema:z.ZodType}){
 if(!format)return null;
 const schema=z.toJSONSchema(format.schema);
 const open=(value:unknown):boolean=>!!value&&typeof value==='object'&&(Object.hasOwn(value,'prefixItems')||((value as {type?:string}).type==='object'&&typeof (value as {additionalProperties?:unknown}).additionalProperties==='object')||Object.values(value).some(v=>Array.isArray(v)?v.some(open):open(v)));
 if(open(schema))return null;
 try{
  const native=zodOutputFormat(format.schema);
  // Validate locally after logging raw output/usage. The SDK parser would throw
  // before an invalid proposal could be preserved by the bounded repair loop.
  return {type:native.type,schema:native.schema};
 }catch{return null;}
}
export function routeQuriozityClients(visual:Ask,sol:Ask):Ask{return (step,...args)=>usesOpusVisuals(step)?visual(step,...args):sol(step,...args);}
