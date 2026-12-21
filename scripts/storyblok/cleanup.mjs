import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const protectedNames = new Set([
  'page', 'hero', 'herocard', 'team', 'teamcard', 'teamsection',
  'teamcategory', 'teammembercard', 'faqsection', 'faq',
  'registrationoptions', 'registrationcard', 'downloadicon',
]);

async function main() {
  const args = process.argv.slice(2);
  if (args.some(arg => !['--apply', '--help'].includes(arg))) {
    throw new Error('Supported options: --apply, --help. Default: preview only.');
  }
  if (args.includes('--help')) {
    console.log('pnpm storyblok:cleanup          Preview retired CMS schemas.\npnpm storyblok:cleanup --apply  Back up schemas, then delete unused candidates.\nRequires STORYBLOK_SPACE_ID, STORYBLOK_MANAGEMENT_TOKEN and STORYBLOK_ACCESS_TOKEN in .env.');
    return;
  }
  const env = loadEnv('development', root, 'STORYBLOK_');
  const spaceId = env.STORYBLOK_SPACE_ID;
  if (!/^\d+$/.test(spaceId ?? '') || !env.STORYBLOK_MANAGEMENT_TOKEN || !env.STORYBLOK_ACCESS_TOKEN) {
    throw new Error('Set STORYBLOK_SPACE_ID, STORYBLOK_MANAGEMENT_TOKEN and the existing draft STORYBLOK_ACCESS_TOKEN in .env.');
  }
  const retired = JSON.parse(await readFile(new URL('./retired-components.json', import.meta.url), 'utf8'));
  if (!Array.isArray(retired) || retired.some(name => typeof name !== 'string' || !name.trim())) {
    throw new Error('retired-components.json must be an array of component names.');
  }
  const names = new Set(retired.map(name => name.toLowerCase()));
  if ([...names].some(name => protectedNames.has(name))) {
    throw new Error('The deletion list contains a protected component used by an existing page.');
  }
  // This project uses Storyblok's EU region. Credentials never enter logs.
  async function request(path, { management = false, method = 'GET', query = {} } = {}) {
    const url = new URL(path, management ? 'https://mapi.storyblok.com/v1/' : 'https://api.storyblok.com/v2/cdn/');
    if (!management) url.searchParams.set('token', env.STORYBLOK_ACCESS_TOKEN);
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
    let response;
    try {
      response = await fetch(url, {
        method,
        headers: management ? { Authorization: env.STORYBLOK_MANAGEMENT_TOKEN } : {},
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new Error(`Storyblok ${method} request failed for ${path}.`);
    }
    if (!response.ok) throw new Error(`Storyblok returned HTTP ${response.status} for ${method} ${path}.`);
    return response.status === 204 ? null : response.json();
  }
  const { space } = await request('spaces/me');
  if (String(space?.id) !== spaceId) {
    throw new Error('The delivery token and management space ID refer to different spaces.');
  }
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
          ...(space.version ? { cv: String(space.version) } : {}),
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
