import {createHmac,randomBytes,scrypt as raw,timingSafeEqual} from 'node:crypto';import {promisify} from 'node:util';import type {NextRequest} from 'next/server';
const scrypt=promisify(raw),ttl=8*3600;export const cookie='portfolio_admin';
function secret(){const s=process.env.SESSION_SECRET;if(!s||s.length<40)throw Error('SESSION_SECRET must contain at least 40 characters');return s;}
function mac(v:string){return createHmac('sha256',secret()).update(v).digest('hex')}
const equal=(a:string,b:string)=>a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
export function issue(){const base=(Math.floor(Date.now()/1000)+ttl)+'.'+randomBytes(24).toString('hex');return base+'.'+mac(base);}
export function valid(value?:string){if(!value||!/^[0-9]{10}\.[0-9a-f]{48}\.[0-9a-f]{64}$/.test(value))return false;const [exp,nonce,sig]=value.split('.');return Number(exp)>Date.now()/1000&&equal(sig,mac(exp+'.'+nonce));}
export const options={httpOnly:true,secure:!(process.env.INSECURE_LOCAL_COOKIE==='1'&&/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(process.env.APP_ORIGIN??'')),sameSite:'strict' as const,path:'/',maxAge:ttl};
export function sameOrigin(r:NextRequest){const origin=r.headers.get('origin'),expected=process.env.APP_ORIGIN;return !!expected&&origin===expected;}
export async function passwordMatches(pass:unknown){if(typeof pass!=='string'||pass.length<12||pass.length>512)return false;const [salt,want]=String(process.env.ADMIN_PASSWORD_HASH??'').split(':');if(!salt||!want||!(/^[0-9a-f]{32,64}$/.test(salt)&&/^[0-9a-f]{128}$/.test(want)))return false;const result=await scrypt(pass,salt,64) as Buffer;return equal(result.toString('hex'),want);}
