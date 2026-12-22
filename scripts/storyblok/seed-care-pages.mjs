import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createStoryblokClient, projectRoot, verifySpace } from './client.mjs';
import { cleanContent, contentHash } from './new-patients-content.mjs';

const definitionFileDefault = fileURLToPath(new URL('./care-pages-content.mjs', import.meta.url));
const destinations = {
  'book an appointment': '/appointments',
  'order prescription': '/prescriptions',
  'check results': '/results',
};
const targetSlugs = ['appointments', 'prescriptions', 'results'];
const normalize = value => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const routeSlug = value => String(value ?? '').replace(/\/+$/, '');
const assertUnlocked = story => {
  if (story.locked || story.locked_by) throw new Error(`${story.full_slug} is locked for editing. Close its editor before applying.`);
};

export function linkHomeCards(content) {
  const result = cleanContent(content);
  const found = new Set();
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (normalize(value.component) === 'hero') {
      for (const card of value.cards ?? []) {
        const key = normalize(card.heading);
        const destination = destinations[key];
        if (!destination) continue;
        if (found.has(key)) throw new Error(`The home page has more than one ${key} card. Review its links manually.`);
        if (![undefined, null, '', '#', destination].includes(card.link)) {
          throw new Error(`The ${key} card has a custom destination. It will not be overwritten.`);
        }
        found.add(key);
        card.link = destination;
      }
    }
    for (const child of Object.values(value)) visit(child);
  }
  visit(result);
  if (found.size !== targetSlugs.length) throw new Error('The three expected home hero cards were not found. Nothing will replace other cards.');
  return result;
}

async function inventory(request, path) {
  const result = [];
  for (let page = 1; ; page++) {
    const { stories } = await request(path, { management: true, query: { per_page: '100', page: String(page) } });
    if (!Array.isArray(stories)) throw new Error('Storyblok did not return a story inventory.');
    result.push(...stories);
    if (stories.length < 100) return result;
  }
}

function validateSchemas(components, pages) {
  const names = new Set(components.map(component => component.name));
  const used = new Set();
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (typeof value.component === 'string') used.add(value.component);
    for (const child of Object.values(value)) visit(child);
  }
  for (const page of pages) visit(page.content);
  const missing = [...used].filter(name => !names.has(name));
  const pageSchema = components.find(component => component.name === 'sectionPage');
  const allowed = pageSchema?.schema?.sections?.component_whitelist ?? [];
  const sections = new Set(pages.flatMap(page => page.content.sections.map(section => section.component)));
  if (missing.length || [...sections].some(section => !allowed.includes(section))) {
    throw new Error(`Install the section schemas first with pnpm storyblok:sections --apply.${missing.length ? ` Missing: ${missing.join(', ')}.` : ' The page section picker is incomplete.'}`);
  }
}

function validateDefinitions(pages) {
  if (!Array.isArray(pages) || pages.length !== 3 || new Set(pages.map(page => page.slug)).size !== 3 || pages.some(page => !targetSlugs.includes(page.slug))) {
    throw new Error('The page definition must contain exactly appointments, prescriptions and results.');
  }
  for (const page of pages) {
    if (!page.name || page.content?.component !== 'sectionPage' || page.content.hero?.length !== 1 ||
        page.content.hero[0].component !== 'pageHero' || !page.content.sections?.length) {
      throw new Error(`Invalid section-page definition for ${page.slug}.`);
    }
  }
}

function proposal(plan) {
  return { spaceId: plan.spaceId, definitionHash: plan.definitionHash, pages: plan.pages, home: plan.home, review: plan.review };
}

export async function seedCarePages({ apply = false, client = createStoryblokClient(), root = projectRoot, definitionFile = definitionFileDefault, pages } = {}) {
  const { spaceId } = client;
  const request = async (...args) => {
    try { return await client.request(...args); }
    catch (error) {
      if (error.status === 403) throw new Error('The management token needs Stories read/write and Components read permissions. No existing content was overwritten.');
      throw error;
    }
  };
  const space = await verifySpace({ ...client, request });
  if ((space.language_codes ?? []).length) throw new Error('This import targets the default language. Review translated stories before importing this space.');
  const storiesPath = `spaces/${spaceId}/stories`;
  const componentsPath = `spaces/${spaceId}/components`;
  const planPath = resolve(root, '.storyblok/migrations', `care-pages-${spaceId}.json`);
  const definitionHash = contentHash(await readFile(definitionFile, 'utf8'));
  const stories = await inventory(request, storiesPath);
  const matches = slug => stories.filter(story => routeSlug(story.full_slug) === slug);
  const getStory = async summary => {
    const { story } = await request(`${storiesPath}/${summary.id}`, { management: true });
    if (!story || story.id !== summary.id || story.full_slug !== summary.full_slug || story.is_folder || story.parent_id) {
      throw new Error(`The ${summary.full_slug} route changed, is a folder or is not a root story. It will not be replaced.`);
    }
    return story;
  };

  if (!apply) {
    let review;
    if (!pages) {
      const definitions = await import(pathToFileURL(definitionFile).href);
      pages = definitions.buildCarePages;
      review = { sources: definitions.carePageSources, notes: definitions.carePageReviewNotes };
    }
    const definitions = cleanContent(typeof pages === 'function' ? pages() : pages);
    validateDefinitions(definitions);
    const { components } = await request(componentsPath, { management: true });
    if (!Array.isArray(components)) throw new Error('Storyblok did not return a schema inventory.');
    validateSchemas(components, definitions);
    const homes = matches('home');
    if (homes.length !== 1) throw new Error('Expected one root home story. Nothing will be changed.');
    const home = await getStory(homes[0]);
    const desiredHome = linkHomeCards(home.content);
    const entries = [];
    for (const definition of definitions) {
      const existing = matches(definition.slug);
      if (existing.length > 1) throw new Error(`Multiple stories claim /${definition.slug}. Resolve the collision first.`);
      const current = existing.length ? await getStory(existing[0]) : undefined;
      if (current && current.content.component !== 'sectionPage') throw new Error(`/${definition.slug} already uses another content type. It will not be replaced.`);
      entries.push({ ...definition, baseline: current ? { id: current.id, hash: contentHash(current.content) } : null });
    }
    const plan = {
      spaceId, definitionHash, pages: entries,
      home: { id: home.id, sourceHash: contentHash(home.content), content: desiredHome },
      ...(review ? { review } : {}),
    };
    plan.proposalHash = contentHash(proposal(plan));
    await mkdir(resolve(root, '.storyblok/migrations'), { recursive: true });
    await writeFile(planPath, JSON.stringify(plan, null, 2), { mode: 0o600 });
    console.log(`Space: ${space.name} (${spaceId})\nPreview saved: ${planPath}`);
    for (const page of entries) console.log(`${page.baseline ? 'KEEP existing' : 'CREATE draft'} /${page.slug} — ${page.content.sections.length} sections`);
    console.log('Update only the three home hero-card links in the home draft.');
    console.log('Preview only. Apply with: pnpm storyblok:care-pages --apply');
    return plan;
  }

  let plan;
  try { plan = JSON.parse(await readFile(planPath, 'utf8')); }
  catch { throw new Error('Run pnpm storyblok:care-pages first to create a reviewable local plan.'); }
  if (plan.spaceId !== spaceId || plan.definitionHash !== definitionHash || plan.proposalHash !== contentHash(proposal(plan))) {
    throw new Error('The plan or content definition changed. Generate a new preview before applying.');
  }
  validateDefinitions(plan.pages);
  const { components } = await request(componentsPath, { management: true });
  if (!Array.isArray(components)) throw new Error('Storyblok did not return a schema inventory.');
  validateSchemas(components, plan.pages);
  const home = await getStory({ id: plan.home.id, full_slug: 'home' });
  assertUnlocked(home);
  const homeHash = contentHash(home.content);
  const homeTargetHash = contentHash(plan.home.content);
  if (![plan.home.sourceHash, homeTargetHash].includes(homeHash)) throw new Error('The home draft changed after preview. Generate a new plan before applying.');
  const existingPages = [];
  const pending = [];
  // Complete every collision/edit/lock check before the first write.
  for (const page of plan.pages) {
    const existing = matches(page.slug);
    if (existing.length > 1) throw new Error(`Multiple stories claim /${page.slug}. Nothing will be overwritten.`);
    const current = existing.length ? await getStory(existing[0]) : undefined;
    if (current) {
      assertUnlocked(current);
      const expected = page.baseline?.hash ?? contentHash(page.content);
      if ((page.baseline && page.baseline.id !== current.id) || contentHash(current.content) !== expected || current.content.component !== 'sectionPage') {
        throw new Error(`/${page.slug} exists or changed after preview. Its content will not be overwritten.`);
      }
      existingPages.push(current);
    } else if (page.baseline) {
      throw new Error(`/${page.slug} was removed after preview. Review before applying.`);
    } else pending.push(page);
  }
  if (!pending.length && homeHash === homeTargetHash) { console.log('All care pages and home links are already in place. Nothing changed.'); return; }

  const directory = resolve(root, '.storyblok/backups');
  await mkdir(directory, { recursive: true });
  const backup = resolve(directory, `care-pages-${spaceId}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(backup, JSON.stringify({ home, existingPages, plan }, null, 2), { flag: 'wx', mode: 0o600 });
  console.log(`Backup saved: ${backup}`);
  for (const page of pending) {
    // Recheck the destination immediately before creating it. Storyblok has no
    // multi-story transaction, so a concurrent route must never be replaced.
    const latestInventory = await inventory(request, storiesPath);
    const conflict = latestInventory.filter(story => routeSlug(story.full_slug) === page.slug);
    if (conflict.length) {
      if (conflict.length !== 1) throw new Error(`/${page.slug} appeared during creation. Review the route collision before retrying.`);
      const existing = await getStory(conflict[0]);
      assertUnlocked(existing);
      if (contentHash(existing.content) !== contentHash(page.content)) throw new Error(`/${page.slug} appeared during creation. Its content was not replaced.`);
      console.log(`KEEP existing draft /${page.slug}`);
      continue;
    }
    const { story } = await request(storiesPath, {
      management: true, method: 'POST',
      body: { story: { name: page.name, slug: page.slug, content: page.content }, publish: false },
    });
    if (!story?.id || story.full_slug !== page.slug) throw new Error(`Unexpected response creating /${page.slug}. Review before retrying.`);
    console.log(`CREATED draft /${page.slug}`);
    await new Promise(resolve => setTimeout(resolve, 350));
  }
  if (homeHash !== homeTargetHash) {
    const latest = await getStory({ id: home.id, full_slug: 'home' });
    assertUnlocked(latest);
    if (contentHash(latest.content) !== homeHash || latest.updated_at !== home.updated_at) throw new Error('The home draft changed during page creation. Its links were not replaced.');
    await request(`${storiesPath}/${home.id}`, {
      management: true, method: 'PUT', body: { story: { content: plan.home.content }, publish: false },
    });
    console.log('UPDATED the three home hero-card links in DRAFT.');
  }
  console.log('Draft import complete. Review the pages, deploy the frontend, then publish the pages before publishing the home links.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    console.log('pnpm storyblok:care-pages          Preview populated care pages and home-card links.\npnpm storyblok:care-pages --apply  Back up stories, create missing drafts and update home draft links.');
  } else if (args.some(arg => arg !== '--apply')) {
    console.error('Supported options: --apply, --help. Default: preview only.');
    process.exitCode = 1;
  } else {
    seedCarePages({ apply: args.includes('--apply') }).catch(error => { console.error(error.message); process.exitCode = 1; });
  }
}
