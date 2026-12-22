import { createHash, randomUUID } from 'node:crypto';

export function cleanContent(value) {
  if (Array.isArray(value)) return value.map(cleanContent);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().filter(key => key !== '_editable').map(key => [key, cleanContent(value[key])]));
  }
  return value;
}

export const contentHash = content => createHash('sha256').update(JSON.stringify(cleanContent(content))).digest('hex');
const block = (component, fields) => ({ _uid: randomUUID(), component, ...fields });
const paragraph = text => ({ type: 'paragraph', content: text ? [{ type: 'text', text }] : [] });
const richText = value => ({ type: 'doc', content: String(value ?? '').trim().split(/\n\s*\n/).map(paragraph) });
const linkValue = value => typeof value === 'string' ? value : value?.url || value?.cached_url || '';
const multilink = value => typeof value === 'object' && value ? cleanContent(value) : { fieldtype: 'multilink', linktype: 'url', url: value, cached_url: value, id: '' };

export function migrateNewPatients(content) {
  if (content.component === 'sectionPage') throw new Error('New patients already uses sectionPage. Its content will not be replaced.');
  if (content.component !== 'page') throw new Error(`Unexpected new-patients content type: ${content.component}.`);
  const body = content.body ?? [];
  const allowed = new Set(['FaqSection', 'downloadIcon', 'registrationOptions']);
  if (body.some(item => !allowed.has(item.component))) throw new Error('New patients contains an unrecognised section; review its migration manually.');
  if (content.banner?.length) throw new Error('New patients has a banner that needs mapping before migration.');
  const faqSections = body.filter(item => item.component === 'FaqSection');
  if (faqSections.some(section => section.body?.length)) throw new Error('A legacy FAQ section has nested content that needs mapping before migration.');
  const faqSection = faqSections[0];
  const questions = faqSections.flatMap(item => item.faqs ?? []);
  const options = body.filter(item => item.component === 'registrationOptions').flatMap(item => item.registrationCard ?? []);
  // Prefer the currently rendered registration options over legacy duplicate data.
  const oldCards = options.length ? options : faqSections.flatMap(item => item.registrationOptions ?? []);
  if (!faqSection || !questions.length || !oldCards.length) throw new Error('Expected FAQ and registration content was not found.');
  const cards = oldCards.map(card => {
    if (!card.title || typeof card.description !== 'string' || !card.description.trim() || !card.buttonText || !linkValue(card.link)) throw new Error('A registration option is incomplete or its description format changed. Nothing will be replaced.');
    return block('actionCard', {
      title: card.title, description: richText(card.description),
      icon: card.isDownload ? 'FileDown' : 'MonitorCheck',
      action: [block('action', { label: card.buttonText, link: multilink(card.link) })],
    });
  });
  const items = questions.map(question => {
    if (!question.question || typeof question.answer !== 'string' || !question.answer.trim()) throw new Error('A FAQ is incomplete or its answer format changed. Nothing will be replaced.');
    const answer = richText(question.answer);
    if (question.showLink) {
      const href = question.href || linkValue(question.link);
      if (!href || !question.linkCta) throw new Error('A visible FAQ link is incomplete. Nothing will be replaced.');
      answer.content.push({ type: 'paragraph', content: [{
        type: 'text', text: question.linkCta,
        marks: [{ type: 'link', attrs: { href, target: '_blank', linktype: 'url' } }],
      }] });
    }
    return block('accordionItem', { title: question.question, body: answer });
  });
  const resources = body.filter(item => item.component === 'downloadIcon').map(item => {
    const href = linkValue(item.href);
    if (!href) throw new Error('A download has no destination. Nothing will be replaced.');
    return block('resourceItem', {
      title: item.label || 'Registration form', description: 'Open the registration form',
      link: multilink(item.href), kind: 'document',
    });
  });
  for (const faq of faqSections) {
    if (linkValue(faq.linkToPdf) && !resources.some(resource => linkValue(resource.link) === linkValue(faq.linkToPdf))) {
      resources.push(block('resourceItem', { title: 'Registration form', description: 'Open the registration form', link: multilink(faq.linkToPdf), kind: 'document' }));
    }
  }
  if (!resources.length) throw new Error('No registration document found. Nothing will be replaced.');
  const title = content.Title || content.title || faqSection.title;
  const subtitle = content.subtitle || faqSection.subtitle;
  if (!title || !subtitle) throw new Error('A title and introduction are required for the page hero.');
  return block('sectionPage', {
    hero: [block('pageHero', { title, subtitle })],
    sections: [
      block('cardGridSection', { title: 'Registration options', cards }),
      block('accordionSection', { title: 'Registration questions', items }),
      block('resourcesSection', { title: 'Registration forms', items: resources }),
    ],
    seoTitle: `${title} | Willesden Green Surgery`, seoDescription: subtitle,
  });
}
