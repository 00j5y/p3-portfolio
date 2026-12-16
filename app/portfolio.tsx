'use client';
import { useEffect, useRef, useState } from 'react';
import { tabs, type Content, type Tab } from '../lib/content';
import MenuOption from './menu-option';
import SectionContent from './section-content';

const keys = Object.keys(tabs) as Tab[];

export default function Portfolio({ content, initialTab }: { content: Content; initialTab?: Tab }) {
  const [pointerTab, setPointerTab] = useState<Tab | null>(null);
  const [focusTab, setFocusTab] = useState<Tab | null>(initialTab ?? null);
  const [open, setOpen] = useState<Tab | null>(initialTab ?? null);
  const [media, setMedia] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);
  const front = useRef<HTMLVideoElement>(null);
  const buttons = useRef<Partial<Record<Tab, HTMLButtonElement>>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const last = useRef<Tab | null>(initialTab ?? null);

  const active = pointerTab ?? focusTab;
  const sectionTab = open ?? active ?? keys[0];
  const view = open ? 'open' : active ? 'preview' : 'idle';

  useEffect(() => {
    const controller = new AbortController();
    fetch('/background.mp4', { method: 'HEAD', signal: controller.signal })
      .then((response) => setMedia(response.ok)).catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (!media) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    function sync() {
      for (const video of [vid.current, front.current]) {
        if (!video) continue;
        if (reduced.matches) {
          video.pause();
          video.currentTime = 0;
        } else {
          video.play().catch(() => {});
        }
      }
    }
    sync();
    reduced.addEventListener('change', sync);
    return () => reduced.removeEventListener('change', sync);
  }, [media]);
  useEffect(() => {
    if (open) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      heading.current?.focus({ preventScroll: true });
    } else if (last.current) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      buttons.current[last.current]?.focus({ preventScroll: true });
    }
  }, [open]);

  function openSection(tab: Tab) {
    last.current = tab;
    setPointerTab(null);
    setFocusTab(tab);
    setOpen(tab);
  }
  function closeSection() {
    if (initialTab) {
      const url = new URL(window.location.href);
      if (url.searchParams.has('section')) {
        url.searchParams.delete('section');
        history.replaceState(history.state, '', url);
      }
    }
    setPointerTab(null);
    setFocusTab(open);
    setOpen(null);
  }

  return (
    <div className="portfolio-stage" data-view={view} data-media={media ? '' : undefined}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        if (open) closeSection();
        else {
          setPointerTab(null);
          setFocusTab(null);
        }
      }}>
      <div className="scene" aria-hidden="true">
        {media && <video ref={vid} src="/background.mp4" muted playsInline loop
          onTimeUpdate={() => {
            const base = vid.current, above = front.current;
            if (base && above && !above.paused && Math.abs(base.currentTime - above.currentTime) > .18) {
              above.currentTime = base.currentTime;
            }
          }} />}
      </div>
      <div className="veil" aria-hidden="true" />
      <div className="hair" hidden={!media} aria-hidden="true">
        {media && <video ref={front} src="/background.mp4" muted playsInline loop />}
      </div>
      <div className="rail" aria-hidden="true">PAUSE</div>
      <header className="badge">{content.name}<small>MENU PORTFOLIO</small></header>
      <main>
        <div className="section-viewport" data-view={view}>
          <section className="detail section-layer" aria-labelledby="section-title"
            aria-hidden={open ? undefined : true} inert={!open}>
            <button type="button" className="menu-return" onClick={closeSection}><span aria-hidden="true">←</span> Retour au menu</button>
            <div className="kicker">Portfolio</div>
            <h1 id="section-title" ref={heading} tabIndex={-1}>{tabs[sectionTab]}</h1>
            <SectionContent tab={sectionTab} content={content} />
          </section>
        </div>
        <div className="menu-layer" inert={!!open} aria-hidden={open ? true : undefined}>
          <nav aria-label="Rubriques"
            onPointerLeave={() => setPointerTab(null)}
            onBlur={(event) => {
              if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setFocusTab(null);
            }}
            onKeyDown={(event) => {
              if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
              const index = keys.findIndex((key) => buttons.current[key] === document.activeElement);
              const offset = event.key === 'ArrowDown' ? 1 : -1;
              setPointerTab(null);
              buttons.current[keys[(index + offset + keys.length) % keys.length]]?.focus();
              event.preventDefault();
            }}>
            {keys.map((key) => (
              <MenuOption key={key} tab={key} current={(active ?? keys[0]) === key}
                ref={(el) => { if (el) buttons.current[key] = el; }}
                onPointerEnter={(event) => { if (event.pointerType !== 'touch') setPointerTab(key); }}
                onFocus={() => setFocusTab(key)}
                onClick={() => openSection(key)} />
            ))}
          </nav>
          <div className="hint">
            <span>Survol · Aperçu　/　Entrée · Ouvrir</span>
            <span>Touchez une rubrique pour l’ouvrir</span>
          </div>
        </div>
      </main>
    </div>
  );
}
