'use client';
import { useId } from 'react';
import { caseStudyFields, maxScreenshots, type CaseStudy, type Entry, type Screenshot } from '../../lib/content';

export default function ProjectFields({ project, onEdit }: { project: Entry; onEdit: (entry: Partial<Entry>) => void }) {
  const id = useId();
  const images = project.screenshots || [];

  function editImage(index: number, patch: Partial<Screenshot>) {
    onEdit({ screenshots: images.map((image, i) => i === index ? { ...image, ...patch } : image) });
  }

  return (
    <details className="project-inputs">
      <summary>Étude de cas et captures{images.length ? ` (${images.length})` : ''}</summary>
      <label>Identifiant du lien (facultatif)
        <input value={project.slug ?? ''} maxLength={80} onChange={(e) => onEdit({ slug: e.target.value })} placeholder="mon-projet" />
      </label>
      <p className="project-input-help">Un identifiant explicite conserve le lien quand le titre change. Utilisez des minuscules, chiffres et tirets.</p>
      {(Object.keys(caseStudyFields) as Array<keyof CaseStudy>).map((key) => (
        <div key={key}>
          <label htmlFor={`${id}-${key}`}>{caseStudyFields[key]} (facultatif)</label>
          {key === 'status' ? (
            <input id={`${id}-${key}`} maxLength={100} value={project.caseStudy?.status ?? ''} onChange={(e) => onEdit({ caseStudy: { ...project.caseStudy, status: e.target.value } })} />
          ) : (
            <textarea id={`${id}-${key}`} maxLength={4000} value={project.caseStudy?.[key] ?? ''} onChange={(e) => onEdit({ caseStudy: { ...project.caseStudy, [key]: e.target.value } })} />
          )}
        </div>
      ))}
      <p className="project-input-help">Placez les fichiers JPG, PNG, WebP ou AVIF (12 Mio maximum) sous <code>media/projects/</code> sur l’hôte. Saisissez seulement le chemin relatif, par exemple <code>mon-projet/ecran.webp</code>. L’image ne sera accessible qu’après publication.</p>
      {images.map((image, index) => (
        <fieldset className="image-inputs" key={index}>
          <legend>Capture {index + 1}</legend>
          <label>Fichier relatif
            <input maxLength={200} value={image.file} onChange={(e) => editImage(index, { file: e.target.value })} placeholder="mon-projet/ecran.webp" />
          </label>
          <label>Description accessible
            <input maxLength={240} value={image.alt} onChange={(e) => editImage(index, { alt: e.target.value })} />
          </label>
          <label>Légende (facultative)
            <input maxLength={350} value={image.caption ?? ''} onChange={(e) => editImage(index, { caption: e.target.value })} />
          </label>
          <button type="button" onClick={() => onEdit({ screenshots: images.filter((_, i) => i !== index) })}>Supprimer cette capture</button>
        </fieldset>
      ))}
      <button type="button" disabled={images.length >= maxScreenshots}
        onClick={() => onEdit({ screenshots: [...images, { file: '', alt: '' }] })}>Ajouter une capture</button>
    </details>
  );
}
