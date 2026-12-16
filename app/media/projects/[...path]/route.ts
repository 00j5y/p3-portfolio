import { constants } from 'node:fs';
import { open, realpath } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { isProjectImagePath } from '../../../../lib/content';
import { readPublished } from '../../../../lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const maxBytes = 12 * 1024 * 1024;
type Route = { params: Promise<{ path: string[] }> };

const notFound = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });

function imageType(path: string, header: Buffer) {
  const ext = path.slice(path.lastIndexOf('.') + 1);
  if (ext === 'png' && header.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'image/png';
  if ((ext === 'jpg' || ext === 'jpeg') && header.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'image/jpeg';
  if (ext === 'webp' && header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (ext === 'avif' && header.length >= 16 && header.toString('ascii', 4, 8) === 'ftyp') {
    const boxEnd = Math.min(header.readUInt32BE(0), header.length);
    for (let i = 8; i + 4 <= boxEnd; i += 4) {
      if (i === 12) continue; // ftyp minor version, not a brand.
      if (['avif', 'avis'].includes(header.toString('ascii', i, i + 4))) return 'image/avif';
    }
  }
}

async function serve(route: Route, head: boolean) {
  const parts = (await route.params).path;
  if (!parts?.length || parts.some((part) => part.includes('/'))) return notFound();
  const file = parts.join('/');
  if (!isProjectImagePath(file)) return notFound();

  // Check publication before touching the filesystem. Mounted drafts and unlisted
  // files stay private even if someone guesses the exact filename.
  const content = await readPublished();
  if (!content.projects.some((project) => project.screenshots?.some((image) => image.file === file))) return notFound();

  let handle: Awaited<ReturnType<typeof open>> | undefined;
  try {
    const base = await realpath(process.env.PORTFOLIO_PROJECT_MEDIA || '/media/projects');
    const expected = join(base, ...parts);
    const resolved = await realpath(expected);
    if (resolved !== expected) return notFound();
    handle = await open(resolved, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    const info = await handle.stat();
    if (!info.isFile() || !info.size || info.size > maxBytes) return notFound();
    const prefix = Buffer.alloc(96);
    const { bytesRead } = await handle.read(prefix, 0, prefix.length, 0);
    const mime = imageType(file, prefix.subarray(0, bytesRead));
    if (!mime) return notFound();
    const headers = {
      'Content-Type': mime,
      'Content-Length': String(info.size),
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    };
    if (head) return new Response(null, { headers });
    const stream = handle.createReadStream({ start: 0, autoClose: true });
    handle = undefined; // The response stream owns the handle until completion or cancellation.
    return new Response(Readable.toWeb(stream) as ReadableStream<Uint8Array>, { headers });
  } catch {
    return notFound();
  } finally {
    await handle?.close().catch(() => undefined);
  }
}

export const GET = (_request: Request, route: Route) => serve(route, false);
export const HEAD = (_request: Request, route: Route) => serve(route, true);
