import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';
import { linkHomeCards, seedCarePages } from './seed-care-pages.mjs';
import { sectionLibrarySchemas } from './section-library-schemas.mjs';

function homeStory() {
  return {
    id: 1, full_slug: 'home', updated_at: '2026-12-22T10:00:00Z',
    content: { component: 'page', _uid: 'home-root', title: 'Keep this title', body: [{
      component: 'Hero', _uid: 'hero', image: { filename: 'existing-image.jpg' }, cards: [
        { component: 'HeroCard', _uid: 'appointment-card', heading: 'Book an appointment', link: '#', description: 'Existing copy', icon: '<svg />' },
        { component: 'HeroCard', _uid: 'prescription-card', heading: 'Order prescription', link: '#' },
        { component: 'HeroCard', _uid: 'results-card', heading: 'Check results', link: '#' },
      ],
    }] },
  };
}
const pages = ['results', 'prescriptions', 'appointments'].map(slug => ({
  slug, name: slug,
  content: {
    component: 'sectionPage', _uid: `${slug}-root`,
    hero: [{ component: 'pageHero', _uid: `${slug}-hero`, title: slug, subtitle: 'Existing service information' }],
    sections: [{ component: 'textSection', _uid: `${slug}-body`, title: 'Information', body: { type: 'doc', content: [] } }],
  },
}));

async function fixture(t) {
  const root = await mkdtemp(resolve(tmpdir(), 'wgs-care-seed-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const definitionFile = resolve(root, 'definitions.mjs');
  await writeFile(definitionFile, '// Test definition source');
  const state = { stories: [homeStory()], components: sectionLibrarySchemas([]), calls: [], failSlug: '', deny: false, changeHomeOnCreation: false, collideDuringCreation: false };
  const client = {
    spaceId: '123',
    async request(path, options = {}) {
      const method = options.method || 'GET';
      state.calls.push({ path, method, body: structuredClone(options.body) });
      if (path === 'spaces/me') return { space: { id: 123, name: 'Test', language_codes: [] } };
      if (state.deny) throw Object.assign(new Error('Forbidden'), { status: 403 });
      if (path === 'spaces/123/components') return { components: structuredClone(state.components) };
      if (path === 'spaces/123/stories') {
        if (method === 'GET') return { stories: structuredClone(state.stories) };
        if (method === 'POST') {
          const desired = options.body.story;
          if (desired.slug === state.failSlug) throw new Error('Simulated page creation failure');
          const created = { ...structuredClone(desired), id: 10 + state.stories.length, full_slug: desired.slug };
          state.stories.push(created);
          if (state.changeHomeOnCreation) state.stories[0].content.title = 'Editor changed home';
          if (state.collideDuringCreation) {
            state.stories.push({ id: 99, full_slug: 'prescriptions', content: { component: 'sectionPage', title: 'Concurrent editor story' } });
            state.collideDuringCreation = false;
          }
          return { story: created };
        }
      }
      const match = path.match(/^spaces\/123\/stories\/(\d+)$/);
      if (match) {
        const story = state.stories.find(story => story.id === Number(match[1]));
        if (method === 'GET') return { story: structuredClone(story) };
        if (method === 'PUT') {
          story.content = structuredClone(options.body.story.content);
          return { story };
        }
      }
      throw new Error(`Unexpected request: ${method} ${path}`);
    },
  };
  const run = apply => seedCarePages({ client, root, definitionFile, pages: structuredClone(pages), apply });
  return {
    state, run, root, definitionFile,
    planPath: resolve(root, '.storyblok/migrations/care-pages-123.json'),
    writes: () => state.calls.filter(call => call.method !== 'GET'),
  };
}

test('home links change only the three hero card link fields', () => {
  const source = homeStory();
  const actual = linkHomeCards(source.content);
  const expected = structuredClone(source.content);
  expected.body[0].cards[0].link = '/appointments';
  expected.body[0].cards[1].link = '/prescriptions';
  expected.body[0].cards[2].link = '/results';
  assert.deepEqual(actual, expected);
  assert.equal(source.content.body[0].cards[0].link, '#');
  assert.deepEqual(linkHomeCards(actual), actual);
  expected.body[0].cards[0].link = '/custom-service';
  assert.throws(() => linkHomeCards(expected), /custom destination/);
});

test('missing or duplicate hero cards are rejected', () => {
  const source = homeStory().content;
  source.body[0].cards.push(structuredClone(source.body[0].cards[0]));
  assert.throws(() => linkHomeCards(source), /more than one/);
  source.body[0].cards = source.body[0].cards.slice(0, 2);
  assert.throws(() => linkHomeCards(source), /three expected/);
});

test('preview writes a reviewable populated plan using read requests only', async t => {
  const f = await fixture(t);
  await f.run(false);
  const plan = JSON.parse(await readFile(f.planPath, 'utf8'));
  assert.equal(plan.pages.length, 3);
  assert.equal(plan.home.content.body[0].cards[0].link, '/appointments');
  assert.deepEqual(f.writes(), []);
});

test('apply backs up first, creates three drafts and updates only home draft links', async t => {
  const f = await fixture(t);
  await f.run(false);
  await f.run(true);
  const creates = f.writes().filter(call => call.method === 'POST');
  assert.equal(creates.length, 3);
  for (const call of creates) {
    assert.equal(call.body.publish, false);
    assert.equal(call.body.story.content.component, 'sectionPage');
    assert.ok(['results', 'prescriptions', 'appointments'].includes(call.body.story.slug));
    assert.equal(call.path, 'spaces/123/stories');
  }
  const updates = f.writes().filter(call => call.method === 'PUT');
  assert.equal(updates.length, 1);
  assert.equal(updates[0].path, 'spaces/123/stories/1');
  assert.equal(updates[0].body.publish, false);
  assert.equal(updates[0].body.story.content.title, 'Keep this title');
  assert.equal(f.writes().some(call => call.method === 'DELETE'), false);
  const [name] = await readdir(resolve(f.root, '.storyblok/backups'));
  const backup = JSON.parse(await readFile(resolve(f.root, '.storyblok/backups', name), 'utf8'));
  assert.equal(backup.home.content.body[0].cards[0].link, '#');
  const writes = f.writes().length;
  await f.run(true);
  assert.equal(f.writes().length, writes);
});

test('an existing compatible page is kept exactly as written by its editor', async t => {
  const f = await fixture(t);
  const existing = { ...structuredClone(pages[0]), id: 77, full_slug: 'results' };
  existing.content.sections[0].title = 'Editor-owned results copy';
  const before = structuredClone(existing);
  f.state.stories.push(existing);
  await f.run(false);
  await f.run(true);
  assert.equal(f.writes().filter(call => call.method === 'POST').length, 2);
  assert.deepEqual(f.state.stories.find(story => story.id === 77), before);
});

test('existing unrelated page, folder, missing schemas and insufficient permissions stop preview', async t => {
  const f = await fixture(t);
  f.state.stories.push({ id: 77, full_slug: 'results', content: { component: 'legacyPage' } });
  await assert.rejects(f.run(false), /another content type/);
  f.state.stories.at(-1).is_folder = true;
  f.state.stories.at(-1).full_slug = 'results/';
  await assert.rejects(f.run(false), /folder/);
  f.state.stories.pop();
  f.state.components = [];
  await assert.rejects(f.run(false), /Install the section schemas/);
  f.state.deny = true;
  await assert.rejects(f.run(false), /Stories read\/write/);
  assert.deepEqual(f.writes(), []);
});

test('edited home, edited plan and changed definitions stop before any writes', async t => {
  const f = await fixture(t);
  await f.run(false);
  const oldHome = structuredClone(f.state.stories[0]);
  f.state.stories[0].content.title = 'Editor change';
  await assert.rejects(f.run(true), /home draft changed/);
  f.state.stories[0] = oldHome;
  const plan = JSON.parse(await readFile(f.planPath, 'utf8'));
  plan.pages[0].content.hero[0].title = 'Edited local plan';
  await writeFile(f.planPath, JSON.stringify(plan));
  await assert.rejects(f.run(true), /plan or content definition changed/);
  await f.run(false);
  await writeFile(f.definitionFile, '// Edited definitions');
  await assert.rejects(f.run(true), /plan or content definition changed/);
  assert.deepEqual(f.writes(), []);
});

test('locks and new route collisions stop all writes', async t => {
  const f = await fixture(t);
  await f.run(false);
  f.state.stories[0].locked = true;
  await assert.rejects(f.run(true), /locked/);
  delete f.state.stories[0].locked;
  f.state.stories.push({ id: 88, full_slug: 'appointments', content: { component: 'sectionPage', title: 'Unrelated new story' } });
  await assert.rejects(f.run(true), /exists or changed/);
  assert.deepEqual(f.writes(), []);
});

test('changed pre-existing page is not overwritten and stops all writes', async t => {
  const f = await fixture(t);
  f.state.stories.push({ ...structuredClone(pages[0]), id: 77, full_slug: 'results' });
  await f.run(false);
  f.state.stories.at(-1).content.sections[0].title = 'Edited after preview';
  await assert.rejects(f.run(true), /exists or changed/);
  assert.deepEqual(f.writes(), []);
});

test('partial page creation can resume safely without duplicate stories', async t => {
  const f = await fixture(t);
  await f.run(false);
  f.state.failSlug = 'prescriptions';
  await assert.rejects(f.run(true), /Simulated page creation failure/);
  assert.equal(f.state.stories.length, 2);
  assert.equal(f.state.stories[0].content.body[0].cards[0].link, '#');
  f.state.failSlug = '';
  await f.run(true);
  assert.equal(f.state.stories.length, 4);
  assert.equal(new Set(f.state.stories.map(story => story.full_slug)).size, 4);
});

test('an editor change to a partly created page is preserved on retry', async t => {
  const f = await fixture(t);
  await f.run(false);
  f.state.failSlug = 'prescriptions';
  await assert.rejects(f.run(true), /Simulated page creation failure/);
  f.state.stories.at(-1).content.sections[0].title = 'Editor updated the new page';
  f.state.failSlug = '';
  const before = f.writes().length;
  await assert.rejects(f.run(true), /exists or changed/);
  assert.equal(f.writes().length, before);
});

test('home edits during page creation are not replaced', async t => {
  const f = await fixture(t);
  await f.run(false);
  f.state.changeHomeOnCreation = true;
  await assert.rejects(f.run(true), /home draft changed during/);
  assert.equal(f.state.stories[0].content.title, 'Editor changed home');
  assert.equal(f.writes().some(call => call.method === 'PUT'), false);
});

test('a route created concurrently is detected before its create request', async t => {
  const f = await fixture(t);
  await f.run(false);
  f.state.collideDuringCreation = true;
  await assert.rejects(f.run(true), /appeared during creation/);
  assert.equal(f.writes().filter(call => call.method === 'POST').length, 1);
  assert.equal(f.writes().some(call => call.method === 'PUT'), false);
  assert.equal(f.state.stories.find(story => story.id === 99).content.title, 'Concurrent editor story');
});
