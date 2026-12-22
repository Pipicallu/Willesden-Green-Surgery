const text = (display_name, required = false) => ({ type: 'text', display_name, required });
const intro = { type: 'textarea', display_name: 'Introduction' };
const richText = {
  type: 'richtext', required: true, customize_toolbar: true,
  toolbar: ['bold', 'italic', 'link', 'bullet_list', 'ordered_list', 'undo', 'redo'],
  restrict_components: true, component_whitelist: [],
};
const blocks = (names, extra = {}) => ({
  type: 'bloks', restrict_components: true, component_whitelist: names, ...extra,
});
const link = { type: 'multilink', required: true, allow_email: true, allow_asset: true };
const headings = { eyebrow: text('Eyebrow'), title: text('Heading', true), subtitle: intro };
const component = (name, display_name, schema, is_root = false) => ({
  name, display_name, is_root, is_nestable: !is_root, schema,
});

export function newPatientsSchemas(iconNames) {
  return [
    component('action', 'Action', { label: text('Label', true), link }),
    component('actionCard', 'Action card', {
      title: text('Title', true), description: { ...richText, display_name: 'Description' },
      icon: {
        type: 'option', display_name: 'Lucide icon', source: 'self',
        description: 'Optional. Preview names in Storybook → AvailableIcons.',
        options: iconNames.map(name => ({ name, value: name })),
      },
      action: blocks(['action'], { display_name: 'Action', maximum: 1 }),
    }),
    component('accordionItem', 'Expandable item', {
      title: text('Question or title', true), body: { ...richText, display_name: 'Answer' },
    }),
    component('resourceItem', 'Resource', {
      title: text('Title', true), description: { type: 'textarea', display_name: 'Description' }, link,
      kind: {
        type: 'option', required: true, default_value: 'document',
        options: ['document', 'video', 'link'].map(value => ({ name: value, value })),
      },
    }),
    component('pageHero', 'Page introduction', {
      eyebrow: text('Eyebrow'), title: text('Page title', true), tagline: text('Tagline'),
      subtitle: { ...intro, required: true }, image: { type: 'asset', filetypes: ['images'] },
      action: blocks(['action'], { maximum: 1 }),
    }),
    component('cardGridSection', 'Action cards', {
      ...headings, title: text('Heading'),
      cards: blocks(['actionCard'], { required: true, minimum: 1 }),
    }),
    component('accordionSection', 'Expandable list', {
      ...headings, items: blocks(['accordionItem'], { required: true, minimum: 1 }),
    }),
    component('resourcesSection', 'Documents and links', {
      ...headings, items: blocks(['resourceItem'], { required: true, minimum: 1 }),
    }),
    component('sectionPage', 'Section page', {
      hero: blocks(['pageHero'], { display_name: 'Page introduction', required: true, minimum: 1, maximum: 1 }),
      sections: blocks(['cardGridSection', 'accordionSection', 'resourcesSection'], { required: true, minimum: 1 }),
      seoTitle: text('Search engine title'), seoDescription: { type: 'textarea', display_name: 'Search engine description' },
    }, true),
  ];
}
