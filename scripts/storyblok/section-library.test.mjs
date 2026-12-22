import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';
import { icons } from 'lucide-react';
import { newPatientsSchemas } from './new-patients-schemas.mjs';
import { additionalSectionNames, sectionLibrarySchemas } from './section-library-schemas.mjs';
import { installSections, planSectionInstallation } from './install-sections.mjs';

test('all eight new sections have restricted, flat slots and preserve the original migration schemas', () => {
  const original = newPatientsSchemas([]);
  const schemas = sectionLibrarySchemas([]);
  assert.equal(new Set(schemas.map(schema => schema.name)).size, schemas.length);
  assert.equal(additionalSectionNames.length, 8);
  assert.deepEqual(newPatientsSchemas([]), original);
  const root = schemas.find(schema => schema.name === 'sectionPage');
  assert.deepEqual(root.schema.hero.component_whitelist, ['pageHero']);
  assert.equal(root.schema.sections.component_whitelist.length, 11);
  for (const definition of schemas.filter(schema => schema.name !== 'sectionPage')) {
    for (const field of Object.values(definition.schema)) {
      if (field.type === 'bloks') {
        assert.equal(field.restrict_components, true);
        assert.ok(field.component_whitelist.every(name => !additionalSectionNames.includes(name)));
      }
      if (field.type === 'richtext') assert.equal(field.toolbar.includes('heading'), false);
    }
  }
});

test('installation preserves custom schema fields and previously allowed sections', () => {
  const inventory = newPatientsSchemas([]).map((schema, id) => ({ ...schema, id }));
  inventory.at(-1).schema.customMetadata = { type: 'text' };
  inventory.at(-1).schema.sections.component_whitelist.push('customExistingSection');
  const before = structuredClone(inventory);
  const plan = planSectionInstallation(inventory, []);
  assert.equal(plan.create.length, 13);
  assert.equal(plan.update.schema.customMetadata.type, 'text');
  assert.ok(plan.update.schema.sections.component_whitelist.includes('customExistingSection'));
  assert.deepEqual(inventory, before);
});

test('installation is repeatable and refuses incompatible existing field types', () => {
  const schemas = sectionLibrarySchemas([]);
  assert.deepEqual(planSectionInstallation(schemas, []), { create: [], update: undefined });
  schemas.find(schema => schema.name === 'textSection').schema.body.type = 'textarea';
  assert.throws(() => planSectionInstallation(schemas, []), /different type/);
});

test('installation rejects incompatible editor restrictions before any mutation', async t => {
  const cases = [
    ['unrestricted child slot', schemas => { schemas.find(item => item.name === 'textAccordionSection').schema.items.restrict_components = false; }, /restrict its allowed child blocks/],
    ['nested section in a child slot', schemas => { schemas.find(item => item.name === 'highlightsSection').schema.comparison.component_whitelist = ['textSection']; }, /incompatible allowed child blocks/],
    ['multiple comparison blocks', schemas => { schemas.find(item => item.name === 'highlightsSection').schema.comparison.maximum = 2; }, /maximum 1/],
    ['missing required action', schemas => { schemas.find(item => item.name === 'referralSection').schema.action.minimum = 0; }, /minimum 1/],
    ['required content made optional', schemas => { schemas.find(item => item.name === 'personItem').schema.name.required = false; }, /must be required/],
    ['unknown notice status', schemas => { schemas.find(item => item.name === 'noticeSection').schema.status.options.push({ name: 'Critical', value: 'critical' }); }, /incompatible option values/],
    ['unknown contact kind', schemas => { schemas.find(item => item.name === 'contactItem').schema.kind.options.push({ name: 'Website', value: 'website' }); }, /incompatible option values/],
    ['missing resource kind', schemas => { schemas.find(item => item.name === 'resourceItem').schema.kind.options.pop(); }, /incompatible option values/],
    ['rich-text headings', schemas => { schemas.find(item => item.name === 'textSection').schema.body.toolbar.push('heading'); }, /incompatible rich-text toolbar/],
    ['unlimited actions', schemas => { delete schemas.find(item => item.name === 'actionCard').schema.action.maximum; }, /maximum 1/],
  ];
  for (const [name, mutate, pattern] of cases) {
    await t.test(name, () => {
      // Simulate detached JSON returned by Storyblok; schema factories share
      // immutable toolbar arrays internally.
      const schemas = structuredClone(sectionLibrarySchemas([]));
      mutate(schemas);
      assert.throws(() => planSectionInstallation(schemas, []), pattern);
    });
  }
});

test('installation preserves labels, extra fields and a smaller set of valid icons', () => {
  const schemas = sectionLibrarySchemas(['Check', 'MapPin']);
  const section = schemas.find(item => item.name === 'highlightsSection');
  section.display_name = 'Our benefits';
  section.schema.title.display_name = 'Your heading';
  section.schema.editorNotes = { type: 'textarea' };
  schemas.find(item => item.name === 'highlightItem').schema.icon.options.pop();
  const before = structuredClone(schemas);
  assert.deepEqual(planSectionInstallation(schemas, ['Check', 'MapPin']), { create: [], update: undefined });
  assert.deepEqual(schemas, before);
});

test('preview sends only reads; apply backs up and only extends the page picker', async t => {
  const root = await mkdtemp(resolve(tmpdir(), 'wgs-sections-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const components = sectionLibrarySchemas([]).map((schema, id) => ({ ...schema, id }));
  const page = components.find(component => component.name === 'sectionPage');
  page.schema.sections.component_whitelist = ['cardGridSection', 'accordionSection', 'resourcesSection'];
  const calls = [];
  const client = { spaceId: '123', async request(path, options = {}) {
    calls.push({ path, ...options });
    if (path === 'spaces/me') return { space: { id: 123, name: 'Test' } };
    if (path.endsWith('/components')) return { components: structuredClone(components) };
    if (options.method === 'PUT') return { component: options.body.component };
    return { component: structuredClone(page) };
  } };
  await installSections({ client, root });
  assert.ok(calls.every(call => !call.method));
  await installSections({ client, root, apply: true });
  const writes = calls.filter(call => call.method);
  assert.equal(writes.length, 1);
  assert.equal(writes[0].method, 'PUT');
  assert.equal(writes[0].path, `spaces/123/components/${page.id}`);
  assert.equal(writes[0].body.component.schema.sections.component_whitelist.length, 11);
  const [backup] = await readdir(resolve(root, '.storyblok/backups'));
  const saved = JSON.parse(await readFile(resolve(root, '.storyblok/backups', backup), 'utf8'));
  assert.equal(saved.components.find(component => component.name === 'sectionPage').schema.sections.component_whitelist.length, 3);
});

test('apply resumes partial creation and creates each schema once without editing stories', async t => {
  const root = await mkdtemp(resolve(tmpdir(), 'wgs-sections-retry-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const components = newPatientsSchemas(Object.keys(icons)).map((schema, id) => ({ ...schema, id: id + 1 }));
  const originalChildren = structuredClone(components.filter(item => item.name !== 'sectionPage'));
  const page = components.find(item => item.name === 'sectionPage');
  page.schema.editorNotes = { type: 'textarea' };
  const calls = [];
  let failingName = 'imageComparison';
  const client = { spaceId: '123', async request(path, options = {}) {
    calls.push({ path, ...options });
    if (path === 'spaces/me') return { space: { id: 123, name: 'Test' } };
    if (path === 'spaces/123/components') {
      if (!options.method) return { components: structuredClone(components) };
      assert.equal(options.method, 'POST');
      if (options.body.component.name === failingName) throw new Error('Simulated creation failure');
      const component = { ...structuredClone(options.body.component), id: components.length + 1 };
      components.push(component);
      return { component };
    }
    assert.equal(path, `spaces/123/components/${page.id}`);
    if (!options.method) return { component: structuredClone(page) };
    assert.equal(options.method, 'PUT');
    page.schema = structuredClone(options.body.component.schema);
    return { component: structuredClone(page) };
  } };
  await assert.rejects(installSections({ client, root, apply: true }), /Simulated creation failure/);
  assert.equal(components.filter(component => component.name === 'highlightItem').length, 1);
  assert.equal(page.schema.sections.component_whitelist.length, 3);
  failingName = '';
  await installSections({ client, root, apply: true });
  assert.equal(components.length, sectionLibrarySchemas([]).length);
  assert.equal(new Set(components.map(component => component.name)).size, components.length);
  assert.deepEqual(components.filter(component => originalChildren.some(original => original.id === component.id)), originalChildren);
  assert.equal(page.schema.editorNotes.type, 'textarea');
  assert.equal(page.schema.sections.component_whitelist.length, 11);
  const writesBeforeRerun = calls.filter(call => call.method).length;
  await installSections({ client, root, apply: true });
  assert.equal(calls.filter(call => call.method).length, writesBeforeRerun);
  assert.equal(calls.some(call => call.path.includes('/stories') || call.method === 'DELETE'), false);
  assert.equal((await readdir(resolve(root, '.storyblok/backups'))).length, 2);
});

test('does not update a page schema renamed while its installation was in progress', async t => {
  const root = await mkdtemp(resolve(tmpdir(), 'wgs-sections-concurrent-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const components = sectionLibrarySchemas(Object.keys(icons)).map((schema, id) => ({ ...schema, id }));
  const page = components.find(item => item.name === 'sectionPage');
  page.schema.sections.component_whitelist = ['cardGridSection', 'accordionSection', 'resourcesSection'];
  const calls = [];
  const client = { spaceId: '123', async request(path, options = {}) {
    calls.push({ path, ...options });
    if (path === 'spaces/me') return { space: { id: 123, name: 'Test' } };
    if (path.endsWith('/components')) return { components: structuredClone(components) };
    return { component: { ...structuredClone(page), name: 'renamedPage' } };
  } };
  await assert.rejects(installSections({ client, root, apply: true }), /page schema changed/);
  assert.equal(calls.some(call => call.method), false);
});
