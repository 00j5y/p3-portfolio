import type { Content, Tab } from '../lib/content';
import ProjectGrid from './project-grid';

/** The same content is clipped by water in preview mode and readable when opened. */
export default function SectionContent({ tab, content }: { tab: Tab; content: Content }) {
  const entries = content[tab];
  if (!entries.length) return <p>Rubrique à compléter.</p>;
  if (tab === 'projects') return <ProjectGrid projects={entries} />;
  return (
    <div className="list">
      {entries.map((entry, index) => (
        <article className="card" key={index}>
          <h2>{entry.title}</h2>
          {entry.meta && <div className="kicker">{entry.meta}</div>}
          {entry.description && <p className="whitespace-pre-line">{entry.description}</p>}
          {entry.tags?.length ? <p className="tags">{entry.tags.join(' / ')}</p> : null}
          {entry.url && <a href={entry.url}>En savoir plus</a>}
        </article>
      ))}
    </div>
  );
}
