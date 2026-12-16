import {cookies} from 'next/headers';import {cookie,valid} from '../../lib/auth';import {readDraft} from '../../lib/store';import Editor from './editor';
export const dynamic='force-dynamic';export const metadata={title:'Paramètres',robots:{index:false,follow:false}};
export default async function Settings(){const auth=valid((await cookies()).get(cookie)?.value);return <Editor initial={auth?await readDraft():null}/>;}
