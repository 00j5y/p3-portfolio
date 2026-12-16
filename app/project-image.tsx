'use client';
import { useEffect, useRef, useState } from 'react';
import type { Screenshot } from '../lib/content';

export default function ProjectImage({ screenshot, thumbnail = false }: { screenshot: Screenshot; thumbnail?: boolean }) {
  const [state, setState] = useState<'pending' | 'ready' | 'missing'>('pending');
  const img = useRef<HTMLImageElement>(null);
  const src = `/media/projects/${screenshot.file}`;

  useEffect(() => {
    // A cached image can resolve before the first React event handlers attach.
    const element = img.current;
    if (element?.complete) setState(element.naturalWidth > 0 ? 'ready' : 'missing');
  }, [src]);

  if (state === 'missing') return null;
  return (
    <figure className={thumbnail ? 'project-thumbnail' : 'project-figure'} data-ready={state === 'ready' ? '' : undefined}>
      <img ref={img} src={src} alt={screenshot.alt} decoding="async" loading="lazy"
        onLoad={() => setState('ready')} onError={() => setState('missing')} />
      {!thumbnail && screenshot.caption && <figcaption>{screenshot.caption}</figcaption>}
    </figure>
  );
}
