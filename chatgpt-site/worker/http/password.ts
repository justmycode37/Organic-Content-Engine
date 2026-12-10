import {getCookie,setCookie,deleteCookie} from 'hono/cookie';
import type {Context} from 'hono';
import type {Db} from '../db/database.ts';
import {digest,equal,passwordHash,randomHex,sign} from '../lib/crypto.ts';
import {AppError} from '../errors.ts';
// Stay signed in: the session lasts the browser maximum (400 days) and renews on use,
// so it only ends on an explicit logout, a cleared cookie or a rotated SESSION_SECRET.
export const SESSION_SECONDS=400*24*60*60;
const RENEW_AFTER_SECONDS=24*60*60;
async function issue(c:Context,env:Record<string,unknown>,userId:string){
  const payload=`${Math.floor(Date.now()/1000)+SESSION_SECONDS}.${randomHex(24)}`;
  setCookie(c,'oce_access',`${payload}.${await sign(`${userId}:${payload}`,String(env.SESSION_SECRET))}`,{httpOnly:true,secure:true,sameSite:'None',path:'/',maxAge:SESSION_SECONDS});
}
export async function unlocked(c:Context,env:Record<string,unknown>,userId:string){
  if(!env.APP_PASSWORD_HASH||!env.SESSION_SECRET)return false;
  const [expires,nonce,signature]=(getCookie(c,'oce_access')??'').split('.');
  if(!expires||!nonce||!signature||!/^\d+$/.test(expires)||Number(expires)<Date.now()/1000)return false;
  if(!await equal(signature,await sign(`${userId}:${expires}.${nonce}`,String(env.SESSION_SECRET??''))))return false;
  if(Number(expires)-Date.now()/1000<SESSION_SECONDS-RENEW_AFTER_SECONDS)await issue(c,env,userId);
  return true;
}
export async function login(c:Context,env:Record<string,unknown>,db:Db,userId:string,password:string){
  if(!env.APP_PASSWORD_HASH||!env.SESSION_SECRET)throw new AppError(503,'password_not_configured','Workspace password access is not configured');
  // Cloudflare supplies this address. Do not use client-controlled forwarded headers.
  const limiter=env.WORKSPACE_ACCESS==='password'?`password:${c.req.header('cf-connecting-ip')??'unknown'}`:userId;
  const key=await digest(limiter),now=Date.now();
  const limit=await db.prepare('INSERT INTO login_limits (key,attempts,reset_at) VALUES (?,1,?) ON CONFLICT (key) DO UPDATE SET attempts=CASE WHEN login_limits.reset_at<? THEN 1 ELSE login_limits.attempts+1 END,reset_at=CASE WHEN login_limits.reset_at<? THEN ? ELSE login_limits.reset_at END RETURNING attempts').bind(key,now+900000,now,now,now+900000).first<{attempts:number}>();
  if((limit?.attempts??99)>10)return c.json({message:'Too many attempts. Try again in 15 minutes.'},429);
  const [salt,expected]=String(env.APP_PASSWORD_HASH??'').split(':');
  if(!salt||!expected||!equal(await passwordHash(password,salt),expected))return c.json({message:'Incorrect password.'},401);
  await db.prepare('DELETE FROM login_limits WHERE key=?').bind(key).run();
  await issue(c,env,userId);
  return c.json({authRequired:true,authenticated:true});
}
export function logout(c:Context){deleteCookie(c,'oce_access',{path:'/'});return c.body(null,204);}
