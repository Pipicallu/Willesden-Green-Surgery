import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';
import { contentHash, migrateNewPatients } from './new-patients-content.mjs';
import { migrate } from './migrate-new-patients.mjs';
import { newPatientsSchemas } from './new-patients-schemas.mjs';

const url = value => ({ fieldtype: 'multilink', linktype: 'url', url: value, cached_url: value });
function legacyStory() {
  const cards = [
    { title: 'Register online', description: 'Existing registration instructions.', buttonText: 'Register now', link: url('https://example.com/register') },
    { title: 'Register in person', description: 'Bring the completed form.', buttonText: 'Download form', link: url('https://example.com/form.pdf'), isDownload: true },
  ];
  return {
    id: 42, full_slug: 'new-patients', updated_at: '2026-12-22T10:00:00Z',
    content: {
      component: 'page', _uid: 'old-root', Title: 'Existing page title', subtitle: 'Existing introduction', banner: [],
      body: [
        { component: 'FaqSection', registrationOptions: cards, linkToPdf: 'https://example.com/form.pdf', faqs: [
          { question: 'Who can register?', answer: 'Existing first paragraph.\n\nExisting second paragraph.' },
          { question: 'How can I register?', answer: 'Use the form.', showLink: true, href: 'https://example.com/register', linkCta: 'Register online' },
        ] },
        { component: 'downloadIcon', label: 'Existing form label', href: url('https://example.com/form.pdf') },
        { component: 'registrationOptions', registrationCard: cards },
      ],
    },
  };
}

async function fixture(t) {
  const root = await mkdtemp(resolve(tmpdir(), 'wgs-migration-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const state = { story: legacyStory(), components: [], calls: [], denyStories: false, failCreate: '', lockLatest: false, storyReads: 0 };
  const client = {
    spaceId: '123',
    async request(path, options = {}) {
      const method = options.method || 'GET';
      state.calls.push({ path, method, body: structuredClone(options.body) });
      if (path === 'spaces/me') return { space: { id: 123, name: 'Test space', language_codes: [] } };
      if (path === 'stories/new-patients') return { story: structuredClone(state.story) };
      if (path === 'spaces/123/components') {
        if (method === 'GET') return { components: structuredClone(state.components) };
        if (method === 'POST') {
          if (options.body.component.name === state.failCreate) throw new Error('Simulated API failure');
          const component = { ...structuredClone(options.body.component), id: 100 + state.components.length };
          state.components.push(component);
          return { component };
        }
      }
      if (path === 'spaces/123/stories/42') {
        if (state.denyStories) throw Object.assign(new Error('Forbidden'), { status: 403 });
        if (method === 'GET') {
          state.storyReads++;
          return { story: { ...structuredClone(state.story), locked: state.lockLatest && state.storyReads > 1 } };
        }
        if (method === 'PUT') {
          state.story.content = structuredClone(options.body.story.content);
          return { story: state.story };
        }
      }
      throw new Error(`Unexpected request: ${method} ${path}`);
    },
  };
  const run = apply => migrate({ client, root, apply });
  const planPath = resolve(root, '.storyblok/migrations/new-patients-123.json');
  const writes = () => state.calls.filter(call => call.method !== 'GET');
  return { state, run, planPath, root, writes };
}

test('maps existing copy, inline destinations and rendered cards into four flat sections', () => {
  const source = legacyStory();
  const result = migrateNewPatients(source.content);
  assert.equal(result.hero[0].title, source.content.Title);
  assert.equal(result.hero[0].subtitle, source.content.subtitle);
  assert.deepEqual(result.sections.map(section => section.component), ['cardGridSection', 'accordionSection', 'resourcesSection']);
  assert.equal(result.sections[0].cards.length, 2); // The hidden duplicate list is not copied twice.
  assert.deepEqual(result.sections[0].cards[0].action[0].link, source.content.body[2].registrationCard[0].link);
  assert.equal(result.sections[1].items[0].body.content[1].content[0].text, 'Existing second paragraph.');
  assert.equal(result.sections[1].items[1].body.content[1].content[0].marks[0].attrs.href, 'https://example.com/register');
  assert.equal(result.sections[2].items.length, 1);
  assert.equal(result.sections[2].items[0].title, 'Existing form label');
  assert.equal(source.content.component, 'page');
});

test('refuses an already migrated page and unmapped sections instead of discarding content', () => {
  assert.throws(() => migrateNewPatients({ component: 'sectionPage' }), /already uses/);
  const source = legacyStory().content;
  source.body.push({ component: 'unexpectedSection' });
  assert.throws(() => migrateNewPatients(source), /unrecognised/);
  const nested = legacyStory().content;
  nested.body[0].body = [{ component: 'downloadIcon' }];
  assert.throws(() => migrateNewPatients(nested), /nested content/);
  const formatted = legacyStory().content;
  formatted.body[0].faqs[0].answer = { type: 'doc', content: [] };
  assert.throws(() => migrateNewPatients(formatted), /answer format changed/);
});

test('schemas restrict child slots and never give editors layout controls', () => {
  const schemas = newPatientsSchemas(['MonitorCheck', 'FileDown']);
  assert.equal(schemas.length, 9);
  const root = schemas.find(schema => schema.name === 'sectionPage');
  assert.equal(root.is_root, true);
  assert.deepEqual(root.schema.hero.component_whitelist, ['pageHero']);
  assert.equal(root.schema.hero.maximum, 1);
  assert.deepEqual(root.schema.sections.component_whitelist, ['cardGridSection', 'accordionSection', 'resourcesSection']);
  for (const schema of schemas) {
    assert.equal(Object.keys(schema.schema).some(key => /columns|spacing|alignment|animation/i.test(key)), false);
  }
  assert.equal(schemas.find(schema => schema.name === 'cardGridSection').schema.cards.maximum, undefined);
});

test('preview writes a populated local plan without any remote mutations', async t => {
  const f = await fixture(t);
  await f.run(false);
  const plan = JSON.parse(await readFile(f.planPath, 'utf8'));
  assert.equal(plan.content.component, 'sectionPage');
  assert.equal(plan.sourceHash, contentHash(f.state.story.content));
  assert.deepEqual(f.writes(), []);
});

test('apply creates nine schemas, backs up the story and changes only its draft', async t => {
  const f = await fixture(t);
  await f.run(false);
  await f.run(true);
  assert.equal(f.writes().filter(call => call.method === 'POST').length, 9);
  const updates = f.writes().filter(call => call.method === 'PUT');
  assert.equal(updates.length, 1);
  assert.equal(updates[0].path, 'spaces/123/stories/42');
  assert.equal(updates[0].body.publish, false);
  assert.equal(updates[0].body.story.content.component, 'sectionPage');
  assert.equal(f.writes().some(call => call.method === 'DELETE'), false);
  const backups = await readdir(resolve(f.root, '.storyblok/backups'));
  const backup = JSON.parse(await readFile(resolve(f.root, '.storyblok/backups', backups[0]), 'utf8'));
  assert.equal(backup.story.content.component, 'page');
  await assert.rejects(f.run(false), /already uses/);
});

test('refuses edited source, edited plans and insufficient permissions before any writes', async t => {
  const f = await fixture(t);
  await f.run(false);
  const original = structuredClone(f.state.story);
  f.state.story.content.subtitle = 'Edited since preview';
  await assert.rejects(f.run(true), /changed after preview/);
  f.state.story = original;
  const plan = JSON.parse(await readFile(f.planPath, 'utf8'));
  plan.content.hero[0].title = 'Edited plan';
  await writeFile(f.planPath, JSON.stringify(plan));
  await assert.rejects(f.run(true), /plan was edited/);
  await f.run(false);
  f.state.denyStories = true;
  await assert.rejects(f.run(true), /Stories as well as Components/);
  assert.deepEqual(f.writes(), []);
});

test('rejects schema collisions before creating anything', async t => {
  const f = await fixture(t);
  await f.run(false);
  f.state.components.push({ ...newPatientsSchemas([]).at(-1), id: 999 });
  await assert.rejects(f.run(true), /was not created by this plan/);
  assert.deepEqual(f.writes(), []);
});

test('resumes its own partial schema creation without duplicating schemas', async t => {
  const f = await fixture(t);
  await f.run(false);
  f.state.failCreate = 'accordionItem';
  await assert.rejects(f.run(true), /Simulated API failure/);
  assert.equal(f.state.components.length, 2);
  assert.equal(f.writes().some(call => call.method === 'PUT'), false);
  f.state.failCreate = '';
  // Simulate metadata added by Storyblok to the returned schema fields.
  f.state.components[0].schema.label.pos = 0;
  await f.run(true);
  assert.equal(f.state.components.length, 9);
  assert.equal(new Set(f.state.components.map(component => component.name)).size, 9);
});

test('does not replace content if an editor locks the story during schema creation', async t => {
  const f = await fixture(t);
  await f.run(false);
  f.state.lockLatest = true;
  await assert.rejects(f.run(true), /changed or became locked/);
  assert.equal(f.writes().some(call => call.method === 'PUT'), false);
  assert.equal(f.state.story.content.component, 'page');
});
