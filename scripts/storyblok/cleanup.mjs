import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createStoryblokClient, projectRoot as root, verifySpace } from './client.mjs';

const protectedNames = new Set([
  'page', 'hero', 'herocard', 'team', 'teamcard', 'teamsection',
  'teamcategory', 'teammembercard', 'sectionpage', 'pagehero',
  'cardgridsection', 'accordionsection', 'resourcessection',
  'action', 'actioncard', 'accordionitem', 'resourceitem',
  'textsection', 'textimagesection', 'highlightssection', 'textaccordionsection',
  'peoplesection', 'referralsection', 'locationssection', 'noticesection',
  'highlightitem', 'imagecomparison', 'personitem', 'locationitem', 'contactitem',
]);

async function main() {
  const args = process.argv.slice(2);
  if (args.some(arg => !['--apply', '--help', '--migrate-new-patients'].includes(arg))) {
    throw new Error('Supported options: --apply, --help, --migrate-new-patients. Default: preview only.');
  }
  if (args.includes('--help')) {
    console.log('pnpm storyblok:cleanup          Preview retired CMS schemas.\npnpm storyblok:cleanup --apply  Back up schemas, then delete unused candidates.\npnpm storyblok:cleanup --migrate-new-patients          Preview the populated replacement.\npnpm storyblok:cleanup --migrate-new-patients --apply  Create schemas and save the reviewed draft.\nRequires STORYBLOK_SPACE_ID, STORYBLOK_MANAGEMENT_TOKEN and STORYBLOK_ACCESS_TOKEN in .env.');
    return;
  }
  if (args.includes('--migrate-new-patients')) {
    const { migrate } = await import('./migrate-new-patients.mjs');
    await migrate({ apply: args.includes('--apply') });
    return;
  }
  const client = createStoryblokClient();
  const { request, spaceId } = client;
  const retired = JSON.parse(await readFile(new URL('./retired-components.json', import.meta.url), 'utf8'));
  if (!Array.isArray(retired) || retired.some(name => typeof name !== 'string' || !name.trim())) {
    throw new Error('retired-components.json must be an array of component names.');
  }
  const names = new Set(retired.map(name => name.toLowerCase()));
  if ([...names].some(name => protectedNames.has(name))) {
    throw new Error('The deletion list contains a protected component used by an existing page.');
  }
  const space = await verifySpace(client);
  const { components } = await request(`spaces/${spaceId}/components`, { management: true });
  if (!Array.isArray(components)) throw new Error('Storyblok did not return a component inventory.');
  const candidates = components.filter(component => names.has(component.name.toLowerCase()));
  const usage = new Map();
  function collect(value, location) {
    if (!value || typeof value !== 'object') return;
    if (typeof value.component === 'string' && names.has(value.component.toLowerCase())) {
      const name = value.component.toLowerCase();
      if (!usage.has(name)) usage.set(name, new Set());
      usage.get(name).add(location);
    }
    for (const child of Object.values(value)) collect(child, location);
  }
  const languages = [...new Set(['default', ...(space.language_codes ?? [])])];
  for (const version of ['draft', 'published']) {
    for (const language of languages) {
      for (let page = 1; ; page++) {
        const { stories } = await request('stories', { query: {
          version, language, per_page: '100', page: String(page),
        } });
        if (!Array.isArray(stories)) throw new Error('Storyblok did not return a story inventory.');
        for (const story of stories) collect(story.content, `${version}/${language}: ${story.full_slug}`);
        if (stories.length < 100) break;
      }
    }
  }
  console.log(`Space: ${space.name} (${spaceId})`);
  for (const component of candidates) {
    const usedBy = [...(usage.get(component.name.toLowerCase()) ?? [])];
    console.log(`${usedBy.length ? 'BLOCKED' : 'DELETE'} ${component.name} (${component.id})${component.is_root ? ' [content type]' : ''}${usedBy.length ? ` — ${usedBy.join(', ')}` : ''}`);
  }
  for (const name of retired) {
    if (!candidates.some(component => component.name.toLowerCase() === name.toLowerCase())) {
      console.log(`NOT PRESENT ${name}`);
    }
  }
  // is_root describes where a block is allowed, not whether it is in use.
  // Explicitly retired content types follow the same usage checks as nestable blocks.
  const blocked = candidates.filter(component => usage.has(component.name.toLowerCase()));
  if (blocked.length) {
    throw new Error(`Nothing deleted: ${blocked.map(component => component.name).join(', ')} ${blocked.length === 1 ? 'is' : 'are'} used in current draft/published stories. See BLOCKED entries above.`);
  }
  if (!args.includes('--apply')) {
    console.log('Preview only. Nothing deleted. Run with --apply to back up schemas and delete these candidates.');
    return;
  }
  if (!candidates.length) {
    console.log('Nothing to delete.');
    return;
  }
  const backupDirectory = resolve(root, '.storyblok/backups');
  await mkdir(backupDirectory, { recursive: true });
  const backup = resolve(backupDirectory, `${spaceId}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(backup, JSON.stringify({ spaceId, components, candidates }, null, 2), { flag: 'wx', mode: 0o600 });
  console.log(`Schema backup: ${backup}`);
  for (const component of candidates) {
    await request(`spaces/${spaceId}/components/${component.id}`, { management: true, method: 'DELETE' });
    console.log(`DELETED ${component.name}`);
    await new Promise(resolve => setTimeout(resolve, 350));
  }
  console.log('Cleanup complete. Story content was not modified.');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
