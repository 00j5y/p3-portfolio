import {Pool} from 'pg';import {blank, clean,type Content} from './content';
let pool:Pool|undefined;let setup:Promise<unknown>|undefined;
async function db(){if(!process.env.DATABASE_URL)throw Error('DATABASE_URL missing');pool??=new Pool({connectionString:process.env.DATABASE_URL,max:5});setup??=pool.query('CREATE TABLE IF NOT EXISTS portfolio_state (id boolean PRIMARY KEY DEFAULT true CHECK (id), draft jsonb NOT NULL, published jsonb NOT NULL)').catch(e=>{setup=undefined;throw e});await setup;return pool;}
async function get(k:'draft'|'published'){const p=await db();const r=await p.query('SELECT draft,published FROM portfolio_state WHERE id=true');return r.rows[0]?clean(r.rows[0][k]):blank;}
export const readPublished=()=>get('published');
export const readDraft=()=>get('draft');
export async function save(content:Content,publish:boolean){const p=await db();await p.query('INSERT INTO portfolio_state(id,draft,published) VALUES(true,$1,$2) ON CONFLICT(id) DO UPDATE SET draft=excluded.draft,published=CASE WHEN $3 THEN excluded.published ELSE portfolio_state.published END',[JSON.stringify(content),JSON.stringify(publish?content:blank),publish]);}
