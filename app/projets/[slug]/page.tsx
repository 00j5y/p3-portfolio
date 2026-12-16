import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { caseStudyFields, projectsWithSlugs, type CaseStudy } from '../../../lib/content';
import { readPublished } from '../../../lib/store';
import ProjectImage from '../../project-image';

export const dynamic = 'force-dynamic';
type PageProps = { params: Promise<{ slug: string }> };
const getProject = cache(async (slug: string) => {
  const { projects } = await readPublished();
  return projectsWithSlugs(projects).find((project) => project.slug === slug);
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = await getProject((await params).slug);
  return project ? { title: `${project.title} | Portfolio`, description: project.description?.slice(0, 160) || 'Étude de cas' } : {};
}

export default async function ProjectPage({ params }: PageProps) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  const sections = (Object.keys(caseStudyFields) as Array<keyof CaseStudy>)
    .filter((key) => key !== 'status' && project.caseStudy?.[key]);

  return (
    <main className="case-page">
      <article className="case-wrap">
        <Link className="case-back" href="/?section=projets" prefetch={false}><span aria-hidden="true">←</span> Retour aux projets</Link>
        <header className="case-header">
          <p className="kicker">Étude de cas</p>
          <h1>{project.title}</h1>
          {project.meta && <p className="project-meta">{project.meta}</p>}
          {project.caseStudy?.status && <p className="case-status"><span>Statut</span> {project.caseStudy.status}</p>}
          {project.description && <p className="case-lead">{project.description}</p>}
          {project.tags?.length ? <ul className="project-tags" aria-label="Technologies">{project.tags.map((tag, i) => <li key={i}>{tag}</li>)}</ul> : null}
          {project.url && <a className="case-resource" href={project.url}>Voir le projet</a>}
        </header>
        {project.screenshots?.length ? (
          <section className="case-gallery" aria-labelledby="gallery-title">
            <h2 id="gallery-title">Captures du projet</h2>
            {project.screenshots.map((screenshot) => <ProjectImage key={screenshot.file} screenshot={screenshot} />)}
          </section>
        ) : null}
        {sections.length ? (
          <div className="case-body">
            {sections.map((key) => (
              <section key={key} aria-labelledby={`case-${key}`}>
                <h2 id={`case-${key}`}>{caseStudyFields[key]}</h2>
                <p>{project.caseStudy?.[key]}</p>
              </section>
            ))}
          </div>
        ) : null}
      </article>
    </main>
  );
}
