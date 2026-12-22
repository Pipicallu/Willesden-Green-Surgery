import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { icons } from 'lucide-react';
import { createStoryblokClient, projectRoot, verifySpace } from './client.mjs';
import { contentHash } from './new-patients-content.mjs';
import { sectionLibrarySchemas } from './section-library-schemas.mjs';

function validateField(component, name, expected) {
  const actual = component.schema?.[name];
  const reject = reason => {
    throw new Error(`Existing ${component.name}.${name} ${reason}. It will not be overwritten.`);
  };
  if (actual?.type !== expected.type) reject('is missing or has a different type');
  if (expected.required && actual.required !== true) reject('must be required');
  if (expected.type === 'bloks' || expected.type === 'richtext') {
    if (actual.restrict_components !== true || !Array.isArray(actual.component_whitelist)) reject('must restrict its allowed child blocks');
    // The page picker is extended below. Child slots must stay limited to the
    // exact child types their section knows how to render.
    if (!(component.name === 'sectionPage' && name === 'sections')) {
      const allowed = new Set(actual.component_whitelist);
      if (allowed.size !== expected.component_whitelist.length || expected.component_whitelist.some(child => !allowed.has(child))) {
        reject('has incompatible allowed child blocks');
      }
    }
    for (const constraint of ['minimum', 'maximum']) {
      if (expected[constraint] !== undefined && Number(actual[constraint]) !== expected[constraint]) {
        reject(`must retain ${constraint} ${expected[constraint]}`);
      }
    }
  }
  if (expected.type === 'richtext') {
    if (actual.customize_toolbar !== true || !Array.isArray(actual.toolbar) ||
        !actual.toolbar.includes('link') || actual.toolbar.some(item => !expected.toolbar.includes(item))) {
      reject('has an incompatible rich-text toolbar');
    }
  }
  if (expected.type === 'option' && expected.options) {
    const expectedValues = new Set(expected.options.map(option => option.value));
    const actualValues = new Set(Array.isArray(actual.options) ? actual.options.map(option => option.value) : []);
    // Editors may deliberately offer fewer known Lucide icons. Other choices
    // represent statuses or resource kinds and must match the renderer.
    if (!Array.isArray(actual.options) || [...actualValues].some(value => !expectedValues.has(value)) ||
        (name !== 'icon' && actualValues.size !== expectedValues.size) ||
        (expected.source === 'self' && actual.source !== 'self')) {
      reject('has incompatible option values');
    }
  }
}

export function planSectionInstallation(components, iconNames) {
  const definitions = sectionLibrarySchemas(iconNames);
  const create = [];
  let update;
  for (const definition of definitions) {
    const existing = components.find(component => component.name.toLowerCase() === definition.name.toLowerCase());
    if (!existing) { create.push(definition); continue; }
    if (existing.name !== definition.name || existing.is_root !== definition.is_root) {
      throw new Error(`Existing ${existing.name} conflicts with ${definition.name}. Review it before installing.`);
    }
    if (definition.is_nestable && !existing.is_nestable) {
      throw new Error(`Existing ${existing.name} cannot be nested in a page. Review it before installing.`);
    }
    for (const [field, schema] of Object.entries(definition.schema)) {
      validateField(existing, field, schema);
    }
    if (definition.name === 'sectionPage') {
      const field = existing.schema.sections;
      if (!field.restrict_components || !Array.isArray(field.component_whitelist)) {
        throw new Error('sectionPage.sections is not a restricted section picker. Review its configuration before installing.');
      }
      const allowed = [...new Set([...field.component_whitelist, ...definition.schema.sections.component_whitelist])];
      if (allowed.length !== field.component_whitelist.length) {
        update = {
          previous: existing,
          schema: { ...existing.schema, sections: { ...field, component_whitelist: allowed } },
        };
      }
    }
  }
  return { create, update };
}

export async function installSections({ apply = false, client = createStoryblokClient(), root = projectRoot } = {}) {
  const space = await verifySpace(client);
  const path = `spaces/${client.spaceId}/components`;
  const { components } = await client.request(path, { management: true });
  if (!Array.isArray(components)) throw new Error('Storyblok did not return a component inventory.');
  const plan = planSectionInstallation(components, Object.keys(icons));
  console.log(`Space: ${space.name} (${client.spaceId})`);
  for (const definition of plan.create) console.log(`CREATE ${definition.name}`);
  if (plan.update) console.log('UPDATE sectionPage.sections: append the new sections to the existing picker.');
  if (!plan.create.length && !plan.update) { console.log('The section library is already installed.'); return; }
  if (!apply) { console.log('Preview only. Apply with: pnpm storyblok:sections --apply'); return; }

  const directory = resolve(root, '.storyblok/backups');
  await mkdir(directory, { recursive: true });
  const backup = resolve(directory, `sections-${client.spaceId}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(backup, JSON.stringify({ spaceId: client.spaceId, components, plan }, null, 2), { flag: 'wx', mode: 0o600 });
  console.log(`Backup saved: ${backup}`);
  // Children precede their parent sections; the new page type is created last.
  for (const component of plan.create) {
    await client.request(path, { management: true, method: 'POST', body: { component } });
    console.log(`CREATED ${component.name}`);
    await new Promise(resolve => setTimeout(resolve, 350));
  }
  if (plan.update) {
    const target = `${path}/${plan.update.previous.id}`;
    const { component } = await client.request(target, { management: true });
    if (component?.id !== plan.update.previous.id || component.name !== plan.update.previous.name ||
        component.is_root !== plan.update.previous.is_root || component.is_nestable !== plan.update.previous.is_nestable ||
        contentHash(component.schema) !== contentHash(plan.update.previous.schema)) {
      throw new Error('The page schema changed during installation. New blocks exist, but its picker was not updated. Review and rerun.');
    }
    await client.request(target, {
      management: true, method: 'PUT',
      body: { component: { name: component.name, schema: plan.update.schema } },
    });
    console.log('UPDATED sectionPage.sections');
  }
  console.log('Section library installed. Existing stories and other schemas were not changed.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    console.log('pnpm storyblok:sections          Preview missing section schemas and picker additions.\npnpm storyblok:sections --apply  Back up schemas, create missing blocks and extend the section-page picker.');
  } else if (args.some(arg => arg !== '--apply')) {
    console.error('Supported options: --apply, --help. Default: preview only.');
    process.exitCode = 1;
  } else {
    installSections({ apply: args.includes('--apply') }).catch(error => { console.error(error.message); process.exitCode = 1; });
  }
}
