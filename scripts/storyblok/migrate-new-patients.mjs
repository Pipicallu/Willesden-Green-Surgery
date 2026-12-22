import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { icons } from 'lucide-react';
import { createStoryblokClient, projectRoot, verifySpace } from './client.mjs';
import { contentHash, migrateNewPatients } from './new-patients-content.mjs';
import { newPatientsSchemas } from './new-patients-schemas.mjs';

// Storyblok adds field metadata to schema responses. Compare the planned fields,
// while allowing that metadata when resuming our own partially completed run.
function matchesPlan(actual, expected) {
  if (Array.isArray(expected)) return Array.isArray(actual) && actual.length === expected.length && expected.every((value, index) => matchesPlan(actual[index], value));
  if (expected && typeof expected === 'object') return actual && Object.entries(expected).every(([key, value]) => matchesPlan(actual[key], value));
  return actual === expected || (expected === false && actual === undefined);
}

export async function migrate({ apply = false, client = createStoryblokClient(), root = projectRoot } = {}) {
  const { request, spaceId } = client;
  const space = await verifySpace(client);
  if ((space.language_codes ?? []).length) throw new Error('This migration targets the default-language page. Review translated content before migrating this space.');
  const { story } = await request('stories/new-patients', { query: { version: 'draft' } });
  if (!story || story.full_slug !== 'new-patients') throw new Error('The expected new-patients story was not found.');
  const { components } = await request(`spaces/${spaceId}/components`, { management: true });
  const directory = resolve(root, '.storyblok/migrations');
  const planPath = resolve(directory, `new-patients-${spaceId}.json`);
  if (!apply) {
    const content = migrateNewPatients(story.content);
    const schemas = newPatientsSchemas(Object.keys(icons));
    const collisions = schemas.filter(schema => components.some(existing => existing.name.toLowerCase() === schema.name.toLowerCase()));
    if (collisions.length) throw new Error(`New schema names already exist: ${collisions.map(schema => schema.name).join(', ')}. They will not be overwritten.`);
    const plan = {
      spaceId, storyId: story.id, sourceHash: contentHash(story.content), sourceStory: story,
      schemas, content, proposalHash: contentHash({ schemas, content }), createdSchemaIds: {},
    };
    await mkdir(directory, { recursive: true });
    await writeFile(planPath, JSON.stringify(plan, null, 2), { mode: 0o600 });
    console.log(`Space: ${space.name} (${spaceId})\nPreview saved: ${planPath}`);
    console.log(`Create ${schemas.length} schemas; replace the draft with a hero and ${content.sections.length} sibling sections.`);
    console.log(`Preserve ${content.sections[0].cards.length} registration options, ${content.sections[1].items.length} FAQs and ${content.sections[2].items.length} registration document(s).`);
    console.log('Existing copy and destinations are retained; duplicate legacy option lists are collapsed.');
    console.log('Preview only. No Storyblok changes. Apply with: pnpm storyblok:cleanup --migrate-new-patients --apply');
    return;
  }
  let plan;
  try { plan = JSON.parse(await readFile(planPath, 'utf8')); }
  catch { throw new Error('Run the new-patients migration preview first to create a reviewable plan.'); }
  if (plan.spaceId !== spaceId || plan.storyId !== story.id || plan.sourceHash !== contentHash(story.content)) {
    throw new Error('The source page or space changed after preview. Generate a new plan before applying.');
  }
  if (plan.proposalHash !== contentHash({ schemas: plan.schemas, content: plan.content }) ||
      contentHash(plan.schemas) !== contentHash(newPatientsSchemas(Object.keys(icons)))) {
    throw new Error('The migration plan was edited or its schema definitions changed. Generate a new preview.');
  }
  // Check Stories permission and locks before creating any schemas.
  let current;
  try { ({ story: current } = await request(`spaces/${spaceId}/stories/${story.id}`, { management: true })); }
  catch (error) {
    if (error.status === 403) throw new Error('The management token needs Stories as well as Components permissions. No changes made.');
    throw error;
  }
  if (current.locked || current.locked_by) throw new Error('The story is locked for editing. Close its editor before applying.');
  if (contentHash(current.content) !== plan.sourceHash) throw new Error('Management and delivery content differ. Generate a fresh preview before applying.');
  // Refuse all unrelated collisions before making the first remote change.
  for (const schema of plan.schemas) {
    const existing = components.find(component => component.name.toLowerCase() === schema.name.toLowerCase());
    if (existing && (plan.createdSchemaIds?.[schema.name] !== existing.id || !matchesPlan(existing, schema))) {
      throw new Error(`Existing ${schema.name} was not created by this plan or differs from it. It will not be overwritten.`);
    }
  }
  const directoryBackup = resolve(root, '.storyblok/backups');
  await mkdir(directoryBackup, { recursive: true });
  const backupPath = resolve(directoryBackup, `new-patients-${spaceId}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(backupPath, JSON.stringify({ story: current, components, plan }, null, 2), { flag: 'wx', mode: 0o600 });
  console.log(`Backup saved: ${backupPath}`);
  for (const schema of plan.schemas) {
    const existing = components.find(component => component.name.toLowerCase() === schema.name.toLowerCase());
    if (existing) {
      console.log(`KEEP ${schema.name}`);
    } else {
      const { component } = await request(`spaces/${spaceId}/components`, { management: true, method: 'POST', body: { component: schema } });
      if (!component?.id) throw new Error(`No ID returned for ${schema.name}. Stop and review the saved backup.`);
      plan.createdSchemaIds[schema.name] = component.id;
      await writeFile(planPath, JSON.stringify(plan, null, 2), { mode: 0o600 });
      console.log(`CREATED ${schema.name}`);
      await new Promise(resolve => setTimeout(resolve, 350));
    }
  }
  const { story: latest } = await request(`spaces/${spaceId}/stories/${story.id}`, { management: true });
  if (latest.locked || latest.locked_by || latest.updated_at !== current.updated_at || contentHash(latest.content) !== plan.sourceHash) {
    throw new Error('The story changed or became locked while schemas were being created. Its content was not replaced.');
  }
  await request(`spaces/${spaceId}/stories/${story.id}`, {
    management: true, method: 'PUT', body: { story: { content: plan.content }, publish: false },
  });
  console.log('Saved the replacement as a DRAFT. The published story is unchanged.');
  console.log('Deploy the frontend, review and publish the draft, then run pnpm storyblok:cleanup --apply to retire unused old schemas.');
}
