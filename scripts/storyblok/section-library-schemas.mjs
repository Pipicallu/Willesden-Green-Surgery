import { newPatientsSchemas } from './new-patients-schemas.mjs';

const text = (display_name, required = false) => ({ type: 'text', display_name, required });
const richText = {
  type: 'richtext', required: true, customize_toolbar: true,
  toolbar: ['bold', 'italic', 'link', 'bullet_list', 'ordered_list', 'undo', 'redo'],
  restrict_components: true, component_whitelist: [],
};
const blocks = (names, extra = {}) => ({ type: 'bloks', restrict_components: true, component_whitelist: names, ...extra });
const image = { type: 'asset', filetypes: ['images'] };
const headings = {
  eyebrow: text('Eyebrow'), title: text('Heading', true),
  subtitle: { type: 'textarea', display_name: 'Introduction' },
};
const component = (name, display_name, schema) => ({ name, display_name, is_root: false, is_nestable: true, schema });

export const additionalSectionNames = [
  'textSection', 'textImageSection', 'highlightsSection', 'textAccordionSection',
  'peopleSection', 'referralSection', 'locationsSection', 'noticeSection',
];

export function sectionLibrarySchemas(iconNames) {
  const original = newPatientsSchemas(iconNames);
  const root = structuredClone(original.at(-1));
  root.schema.sections.component_whitelist.push(...additionalSectionNames);
  return [
    ...original.slice(0, -1),
    component('highlightItem', 'Highlight', {
      title: text('Title', true), description: { ...richText, required: false, display_name: 'Description' },
      icon: {
        type: 'option', display_name: 'Lucide icon', source: 'self',
        options: iconNames.map(name => ({ name, value: name })),
      },
    }),
    component('imageComparison', 'Image comparison', {
      title: text('Disclosure label', true),
      firstImage: { ...image, required: true }, firstCaption: text('First caption'),
      secondImage: { ...image, required: true }, secondCaption: text('Second caption'),
    }),
    component('personItem', 'Person', {
      name: text('Name', true), role: text('Role', true), organisation: text('Organisation'), image,
    }),
    component('locationItem', 'Location', {
      name: text('Name', true), address: { type: 'textarea', display_name: 'Address', required: true },
      mapLink: { type: 'multilink', display_name: 'Place in maps', required: true },
    }),
    component('contactItem', 'Contact', {
      label: text('Label', true), value: text('Email address or phone number', true),
      kind: {
        type: 'option', required: true, default_value: 'email',
        options: ['email', 'phone'].map(value => ({ name: value, value })),
      },
    }),
    component('textSection', 'Text', { ...headings, body: { ...richText, display_name: 'Body' } }),
    component('textImageSection', 'Text and image', {
      ...headings, body: { ...richText, display_name: 'Body' }, image, caption: text('Caption'),
      action: blocks(['action'], { maximum: 1 }),
    }),
    component('highlightsSection', 'Introduction and highlights', {
      ...headings, body: { ...richText, display_name: 'Body' },
      highlights: blocks(['highlightItem'], { required: true, minimum: 1 }),
      comparison: blocks(['imageComparison'], { maximum: 1 }),
    }),
    component('textAccordionSection', 'Introduction and expandable list', {
      ...headings, body: { ...richText, display_name: 'Body', required: false },
      items: blocks(['accordionItem'], { required: true, minimum: 1 }),
    }),
    component('peopleSection', 'People', {
      ...headings, people: blocks(['personItem'], { required: true, minimum: 1 }),
    }),
    component('referralSection', 'Referral information', {
      ...headings, body: { ...richText, required: false, display_name: 'Body' },
      eligibilityTitle: text('Eligibility disclosure label'),
      eligibility: { ...richText, required: false, display_name: 'Eligibility information' },
      resourceTitle: text('Referral resource title', true),
      resourceDescription: { type: 'textarea', display_name: 'Referral resource description' },
      action: blocks(['action'], { required: true, minimum: 1, maximum: 1 }),
      contacts: blocks(['contactItem']),
    }),
    component('locationsSection', 'Locations', {
      ...headings, title: text('Heading'),
      locations: blocks(['locationItem'], { required: true, minimum: 1 }),
    }),
    component('noticeSection', 'Notice', {
      title: text('Heading'), body: { ...richText, display_name: 'Message' },
      status: {
        type: 'option', required: true, default_value: 'information',
        options: ['information', 'warning'].map(value => ({ name: value, value })),
      },
    }),
    root,
  ];
}
