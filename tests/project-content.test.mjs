import assert from 'node:assert/strict';
import test from 'node:test';
import { blank, clean, ContentValidationError, isProjectImagePath, maxScreenshots, projectsWithSlugs } from '../lib/content.ts';

test('legacy imports and existing unstructured projects remain valid', () => {
  const result = clean({ name: 'Portfolio exemple', projects: [{ title: 'Projet exemple', tags: ['Web'] }] });
  assert.equal(result.name, 'Portfolio exemple');
  assert.deepEqual(result.projects, [{ title: 'Projet exemple', meta: '', url: '', description: '', tags: ['Web'] }]);
  assert.deepEqual(clean({}), blank);
});

test('project case and accessible screenshots survive draft sanitization', () => {
  const result = clean({ projects: [{
    title: 'Exemple', slug: 'exemple', caseStudy: { problem: '  Test  ', evidence: 'Vérifié', status: 'Prototype', ignored: 'non' },
    screenshots: [{ file: 'exemple/a.webp', alt: 'Description', caption: 'Légende' }, { file: 'b_2.avif', alt: 'Autre vue' }],
    ignored: 'non',
  }]});
  const project = result.projects[0];
  assert.deepEqual(project.caseStudy, { problem: 'Test', evidence: 'Vérifié', status: 'Prototype' });
  assert.deepEqual(project.screenshots, [{ file: 'exemple/a.webp', alt: 'Description', caption: 'Légende' }, { file: 'b_2.avif', alt: 'Autre vue' }]);
  assert.equal(project.slug, 'exemple');
  assert.equal(project.ignored, undefined);
  assert.deepEqual(clean(result), result);
});

test('project-only fields are stripped from other sections', () => {
  const entry = { title: 'Exemple', slug: 'exemple', caseStudy: { status: 'Brouillon' }, screenshots: [{ file: 'a.png', alt: 'alt' }] };
  const cleanEntry = clean({ profile: [entry] }).profile[0];
  for (const key of ['slug', 'caseStudy', 'screenshots']) assert.equal(cleanEntry[key], undefined);
});

test('rejects invalid screenshot paths, accessibility omissions and duplicate files', () => {
  for (const file of ['../a.png', '/a.png', 'a//b.png', 'a.png/..', 'a.svg', 'a.HTML', 'a.html.png', 'a.png?x=1', '.a.png', 'a%2fb.png', 'a\\b.png', 'https://example.test/a.png', 'a.png\n', 'A.png', 'a.png ']) {
    assert.equal(isProjectImagePath(file), false, JSON.stringify(file));
    if (file !== file.trim()) continue; // Input cleanup trims whitespace before validation.
    assert.throws(() => clean({ projects: [{ title: 'A', screenshots: [{ file, alt: 'exemple' }] }] }), ContentValidationError);
  }
  assert.ok(isProjectImagePath('exemple/architecture-1/a_2.jpeg'));
  assert.throws(() => clean({ projects: [{ title: 'A', screenshots: [{ file: 'a.png' }] }] }), /description accessible/);
  assert.throws(() => clean({ projects: [{ title: 'A', screenshots: [{ file: 'a.png', alt: '1' }, { file: 'a.png', alt: '2' }] }] }), /deux fois/);
  assert.throws(() => clean({ projects: [{ title: 'A', screenshots: Array.from({ length: maxScreenshots + 1 }, (_, i) => ({ file: `a${i}.png`, alt: 'alt' })) }] }), /au maximum/);
});

test('explicit slugs remain stable and win collisions with derived titles', () => {
  const { projects } = clean({ projects: [{ title: 'Été !' }, { title: 'Été' }, { title: 'Titre modifié', slug: 'ete' }, { title: '☀' }] });
  assert.deepEqual(projectsWithSlugs(projects).map((p) => p.slug), ['ete-2', 'ete-3', 'ete', 'projet']);
  assert.throws(() => clean({ projects: [{ title: 'A', slug: 'a' }, { title: 'B', slug: 'a' }] }), /même identifiant/);
  assert.throws(() => clean({ projects: [{ title: 'A', slug: 'A..' }] }), ContentValidationError);
  const title = 'x'.repeat(160);
  const long = projectsWithSlugs([{ title }, { title }]);
  assert.equal(long[0].slug.length, 80);
  assert.equal(long[1].slug.length, 80);
  assert.ok(long[1].slug.endsWith('-2'));
});
