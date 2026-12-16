import Link from 'next/link';
import { projectsWithSlugs, type Entry } from '../lib/content';
import ProjectImage from './project-image';

export default function ProjectGrid({ projects }: { projects: Entry[] }) {
  return (
    <div className="list project-grid">
      {projects.map((project) => (
        <article className="card project-card" key={project.slug}>
          <h2>{project.title}</h2>
          {project.meta && <p className="project-meta">{project.meta}</p>}
          {project.caseStudy?.status && <p className="project-meta">{project.caseStudy.status}</p>}
          {project.description && <p className="project-excerpt">{project.description}</p>}
          {project.tags?.length ? <ul className="project-tags" aria-label="Technologies">{project.tags.map((tag, i) => <li key={i}>{tag}</li>)}</ul> : null}
          {project.screenshots?.[0] && <ProjectImage key={project.screenshots[0].file} screenshot={project.screenshots[0]} thumbnail />}
          <Link className="project-link" href={`/projets/${project.slug}`} prefetch={false}
            aria-label={`Lire l’étude de cas : ${project.title}`}>
            Lire l’étude de cas <span aria-hidden="true">→</span>
          </Link>
        </article>
      ))}
    </div>
  );
}
