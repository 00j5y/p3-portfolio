import { readPublished } from '../lib/store';
import Portfolio from './portfolio';

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ section?: string | string[] }> }) {
  const initialTab = (await searchParams).section === 'projets' ? 'projects' : undefined;
  return <Portfolio key={initialTab || 'menu'} content={await readPublished()} initialTab={initialTab} />;
}
