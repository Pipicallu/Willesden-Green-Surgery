import assert from 'node:assert/strict';
import test from 'node:test';
import { icons } from 'lucide-react';
import { buildCarePages, carePageReviewNotes, carePageSources } from './care-pages-content.mjs';
import { sectionLibrarySchemas } from './section-library-schemas.mjs';

function visit(value, fn) {
  if (!value || typeof value !== 'object') return;
  fn(value);
  for (const child of Object.values(value)) visit(child, fn);
}

test('care pages use only the installed flat section schemas with complete required fields', () => {
  const schemas = new Map(sectionLibrarySchemas(Object.keys(icons)).map(schema => [schema.name, schema]));
  const pages = buildCarePages();
  assert.deepEqual(pages.map(page => page.slug).sort(), ['appointments', 'prescriptions', 'results']);
  const ids = [];
  for (const page of pages) {
    assert.equal(page.content.component, 'sectionPage');
    assert.equal(page.content.hero.length, 1);
    assert.equal(page.content.hero[0].component, 'pageHero');
    assert.ok(page.content.seoTitle && page.content.seoDescription);
    const allowed = schemas.get('sectionPage').schema.sections.component_whitelist;
    assert.ok(page.content.sections.every(section => allowed.includes(section.component)));
    visit(page.content, block => {
      if (!block.component) return;
      ids.push(block._uid);
      const schema = schemas.get(block.component);
      assert.ok(schema, block.component);
      for (const [field, definition] of Object.entries(schema.schema)) {
        if (definition.required) assert.ok(block[field], `${block.component}.${field}`);
        if (definition.type === 'bloks' && block[field]) {
          assert.ok(block[field].every(child => definition.component_whitelist.includes(child.component)));
          assert.ok(block[field].every(child => child.component !== 'sectionPage' && !allowed.includes(child.component)) || block.component === 'sectionPage');
        }
      }
      if (block.icon) assert.ok(Object.hasOwn(icons, block.icon), block.icon);
    });
  }
  assert.equal(ids.length, new Set(ids).size);
});

test('destinations distinguish NHS App, Patient Access and Accurx and never return to old internal pages', () => {
  const pages = buildCarePages();
  const hrefs = [];
  for (const page of pages) visit(page.content, value => {
    if (value.fieldtype === 'multilink') hrefs.push(value.url);
    if (value.type === 'link') hrefs.push(value.attrs.href);
  });
  assert.ok(hrefs.includes('https://www.nhs.uk/nhs-app/account/'));
  assert.ok(hrefs.includes('https://www.patientaccess.com/'));
  assert.ok(hrefs.includes('https://accurx.nhs.uk/patient-initiated/E84702'));
  assert.ok(hrefs.includes('/appointments'));
  assert.ok(hrefs.includes('tel:02082084141'));
  assert.equal(hrefs.some(href => !href || href === '#' || href.includes('willesdengreensurgery.nhs.uk/')), false);
  assert.ok(Object.keys(carePageSources).length === 3 && carePageReviewNotes.length > 0);
});
