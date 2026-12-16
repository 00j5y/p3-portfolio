'use client';
import MenuOption from './menu-option';
import ProjectGrid from './project-grid';
import {useEffect,useRef,useState} from 'react';import {tabs,type Content,type Tab} from '../lib/content';
const keys=Object.keys(tabs) as Tab[];
export default function Portfolio({content,initialTab}:{content:Content;initialTab?:Tab}){
const [hover,setHover]=useState<Tab|null>(null),[open,setOpen]=useState<Tab|null>(initialTab??null),[media,setMedia]=useState(false);
const vid=useRef<HTMLVideoElement>(null),front=useRef<HTMLVideoElement>(null),buttons=useRef<Partial<Record<Tab,HTMLButtonElement>>>({}),heading=useRef<HTMLHeadingElement>(null),last=useRef<Tab|null>(initialTab??null);
useEffect(()=>{const c=new AbortController();fetch('/background.mp4',{method:'HEAD',signal:c.signal}).then(r=>setMedia(r.ok)).catch(()=>{});return()=>c.abort();},[]);
useEffect(()=>{if(!media)return;const q=window.matchMedia('(prefers-reduced-motion: reduce)');function sync(){for(const v of [vid.current,front.current])if(v){if(q.matches){v.pause();v.currentTime=0}else v.play().catch(()=>{});}}sync();q.addEventListener('change',sync);return()=>q.removeEventListener('change',sync);},[media]);
useEffect(()=>{if(open)heading.current?.focus();else if(last.current)buttons.current[last.current]?.focus();},[open]);
function closeSection(){
 if(initialTab){
  const url = new URL(window.location.href);
  if(url.searchParams.has('section')){
   url.searchParams.delete('section');
   history.replaceState(history.state,'',url);
  }
 }
 setOpen(null);
}
return <div onKeyDown={e=>{if(e.key==='Escape'){if(open)closeSection();else setHover(null)}}}><div className="scene" aria-hidden>{media&&<video ref={vid} src="/background.mp4" muted playsInline loop onTimeUpdate={()=>{const v=vid.current,f=front.current;if(v&&f&&!f.paused&&Math.abs(v.currentTime-f.currentTime)>.18)f.currentTime=v.currentTime;}}/>}</div><div className="veil"/><div className="hair" hidden={!media} aria-hidden>{media&&<video ref={front} src="/background.mp4" muted playsInline loop/>}</div><div className="rail" aria-hidden>PAUSE</div><header className="badge">{content.name}<small>MENU PORTFOLIO</small></header><main>
<div hidden={!!open}>
  <div className="preview" hidden={!hover} aria-hidden>
    <div className="kicker">Aperçu</div>
    <h2>{hover&&tabs[hover]}</h2>
    <p>{hover&&(content[hover].slice(0,3).map(i=>i.title).join(' · ')||'Rubrique à compléter.')}</p>
  </div>
  <nav aria-label="Rubriques" onPointerLeave={e=>{if(!e.currentTarget.contains(document.activeElement))setHover(null)}} onKeyDown={e=>{if(!['ArrowDown','ArrowUp'].includes(e.key))return;const i=keys.findIndex(k=>buttons.current[k]===document.activeElement);buttons.current[keys[(i+(e.key==='ArrowDown'?1:-1)+keys.length)%keys.length]]?.focus();e.preventDefault();}}>
    {keys.map(k=>(
      <MenuOption key={k} tab={k} current={(hover ?? keys[0]) === k}
        ref={el=>{if(el)buttons.current[k]=el}}
        onPointerEnter={()=>setHover(k)}
        onFocus={()=>setHover(k)}
        onClick={()=>{last.current=k;setOpen(k)}}
      />
    ))}
  </nav>
  <div className="hint">
    <span>Survol · Aperçu　/　Entrée · Ouvrir</span>
    <span>Touchez une rubrique pour l’ouvrir</span>
  </div>
</div>
{open&&<section className="detail"><button type="button" onClick={closeSection}>Retour au menu</button><div className="kicker">Portfolio</div><h1 ref={heading} tabIndex={-1}>{tabs[open]}</h1>{open==='projects' && content.projects.length>0 ? <ProjectGrid projects={content.projects} /> : <div className="list">{content[open].length===0&&<p>Rubrique à compléter.</p>}{content[open].map((i,n)=><article className="card" key={n}><h2>{i.title}</h2>{i.meta&&<div className="kicker">{i.meta}</div>}{i.description&&<p className="whitespace-pre-line">{i.description}</p>}{i.tags?.length?<p className="tags">{i.tags.join(' / ')}</p>:null}{i.url&&<a href={i.url}>En savoir plus</a>}</article>)}</div>}</section>}</main></div>;
}
