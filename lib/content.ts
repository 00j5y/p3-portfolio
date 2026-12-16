export const tabs = {
  profile: 'Profil', experience: 'Expériences', projects: 'Projets', passions: 'Passions & loisirs',
} as const;

export const caseStudyFields = {
  problem: 'Problème',
  use: 'Usage',
  contribution: 'Ma contribution',
  tech: 'Choix techniques',
  evidence: 'Résultats et preuves',
  status: 'Statut',
} as const;

export type Tab = keyof typeof tabs;
export type CaseStudy = Partial<Record<keyof typeof caseStudyFields, string>>;
export type Screenshot = { file: string; alt: string; caption?: string };
export type Entry = {
  title: string;
  meta?: string;
  description?: string;
  tags?: string[];
  url?: string;
  slug?: string;
  caseStudy?: CaseStudy;
  screenshots?: Screenshot[];
};
export type Content = { name: string } & Record<Tab, Entry[]>;
export const blank: Content = { name: 'Mon portfolio', profile: [], experience: [], projects: [], passions: [] };
export const maxScreenshots = 8;

const maxScreenshotPath = 200;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const screenshotPattern = /^(?:[a-z0-9][a-z0-9_-]{0,62}\/){0,4}[a-z0-9][a-z0-9_-]{0,62}\.(?:png|webp|jpe?g|avif)$/;

export function isProjectImagePath(value: string) {
  return value.length <= maxScreenshotPath && value === value.trim() && screenshotPattern.test(value);
}

export class ContentValidationError extends Error {}

function record(value: unknown, message: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new ContentValidationError(message);
  return value as Record<string, unknown>;
}

function limit(value: unknown, max: number, label: string) {
  if (value === undefined) return '';
  if (typeof value !== 'string' || value.length > max) {
    throw new ContentValidationError(`${label} : ${max} caractères maximum.`);
  }
  return value.trim();
}

function cleanCaseStudy(value: unknown): CaseStudy | undefined {
  if (value === undefined) return;
  const raw = record(value, 'Les détails du projet doivent être groupés dans « caseStudy ».');
  const result: CaseStudy = {};
  for (const key of Object.keys(caseStudyFields) as Array<keyof CaseStudy>) {
    const text = limit(raw[key], key === 'status' ? 100 : 4000, caseStudyFields[key]);
    if (text) result[key] = text;
  }
  if (Object.keys(result).length) return result;
}

function cleanScreenshots(value: unknown): Screenshot[] | undefined {
  if (value === undefined) return;
  if (!Array.isArray(value) || value.length > maxScreenshots) {
    throw new ContentValidationError(`Ajoutez au maximum ${maxScreenshots} captures par projet.`);
  }
  const files = new Set<string>();
  const result = value.map((image, index) => {
    const raw = record(image, `Capture ${index + 1} invalide.`);
    const file = limit(raw.file, maxScreenshotPath, 'Fichier de capture');
    const alt = limit(raw.alt, 240, 'Description de la capture');
    const caption = limit(raw.caption, 350, 'Légende');
    if (!isProjectImagePath(file)) {
      throw new ContentValidationError(`Capture ${index + 1} : utilisez un chemin comme exemple/ecran.png.`);
    }
    if (!alt) throw new ContentValidationError(`Capture ${index + 1} : ajoutez une description accessible de l’image.`);
    if (files.has(file)) throw new ContentValidationError('La même capture ne peut figurer deux fois dans un projet.');
    files.add(file);
    return caption ? { file, alt, caption } : { file, alt };
  });
  return result.length ? result : undefined;
}

export function clean(raw: unknown): Content {
  const values = record(raw, 'Document invalide.');
  const result = { ...blank, name: limit(values.name, 100, 'Nom') || blank.name };
  const slugs = new Set<string>();

  for (const tab of Object.keys(tabs) as Tab[]) {
    const list = values[tab] ?? [];
    if (!Array.isArray(list) || list.length > 100) throw new ContentValidationError('Rubrique invalide.');
    result[tab] = list.map((value) => {
      const row = record(value, 'Entrée invalide.');
      const title = limit(row.title, 160, 'Titre');
      if (!title) throw new ContentValidationError('Le titre d’une entrée est requis.');
      const url = limit(row.url, 500, 'Lien');
      if (url) {
        try {
          if (!['http:', 'https:'].includes(new URL(url).protocol)) throw new Error();
        } catch {
          throw new ContentValidationError('Utilisez un lien commençant par http:// ou https://.');
        }
      }
      const tags = row.tags ?? [];
      if (!Array.isArray(tags) || tags.length > 30) throw new ContentValidationError('Étiquettes invalides.');
      const entry: Entry = {
        title, meta: limit(row.meta, 240, 'Sous-titre'), description: limit(row.description, 5000, 'Description'),
        url, tags: tags.map((tag) => limit(tag, 72, 'Étiquette')).filter(Boolean),
      };
      if (tab === 'projects') {
        const slug = limit(row.slug, 80, 'Identifiant du lien');
        if (slug) {
          if (!slugPattern.test(slug)) {
            throw new ContentValidationError('Identifiant du lien : utilisez des minuscules, chiffres et tirets.');
          }
          if (slugs.has(slug)) throw new ContentValidationError('Deux projets ne peuvent pas avoir le même identifiant de lien.');
          entry.slug = slug;
          slugs.add(slug);
        }
        const caseStudy = cleanCaseStudy(row.caseStudy);
        if (caseStudy) entry.caseStudy = caseStudy;
        const screenshots = cleanScreenshots(row.screenshots);
        if (screenshots) entry.screenshots = screenshots;
      }
      return entry;
    });
  }
  return result;
}

function automaticSlug(title: string) {
  return title.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80).replace(/-$/, '') || 'projet';
}

export function projectsWithSlugs(projects: Entry[]): Array<Entry & { slug: string }> {
  // Reserve explicit links first, so an imported title never takes someone's configured URL.
  const taken = new Set(projects.flatMap((project) => project.slug ? [project.slug] : []));
  return projects.map((project) => {
    if (project.slug) return { ...project, slug: project.slug };
    const base = automaticSlug(project.title);
    let slug = base;
    for (let count = 2; taken.has(slug); count++) {
      const suffix = `-${count}`;
      slug = base.slice(0, 80 - suffix.length).replace(/-$/, '') + suffix;
    }
    taken.add(slug);
    return { ...project, slug };
  });
}
