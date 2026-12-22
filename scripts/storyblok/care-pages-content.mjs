import { randomUUID } from 'node:crypto';

const block = (component, fields) => ({ _uid: randomUUID(), component, ...fields });
const text = value => ({ type: 'text', text: value });
const paragraph = (...content) => ({ type: 'paragraph', content: content.map(value => typeof value === 'string' ? text(value) : value) });
const doc = (...content) => ({ type: 'doc', content });
const linked = (label, href) => ({ type: 'text', text: label, marks: [{ type: 'link', attrs: { href, linktype: 'url' } }] });
const list = (type, items) => ({ type, content: items.map(value => ({ type: 'list_item', content: [paragraph(value)] })) });
const destination = url => ({ fieldtype: 'multilink', linktype: 'url', url, cached_url: url, id: '' });
const action = (label, url) => [block('action', { label, link: destination(url) })];
const card = (title, description, icon, label, url) => block('actionCard', {
  title, description, icon, ...(label && url ? { action: action(label, url) } : {}),
});
const item = (title, body) => block('accordionItem', { title, body });
const resource = (title, description, url) => block('resourceItem', { title, description, kind: 'link', link: destination(url) });

export const carePageSources = {
  results: ['https://www.willesdengreensurgery.nhs.uk/results', 'https://www.nhs.uk/nhs-app/help/test-results/'],
  prescriptions: ['https://www.willesdengreensurgery.nhs.uk/prescriptions', 'https://www.nhs.uk/nhs-services/prescriptions/emergency-prescriptions/'],
  appointments: ['https://www.willesdengreensurgery.nhs.uk/appointments', 'https://www.willesdengreensurgery.nhs.uk/lostpage15635', 'https://www.willesdengreensurgery.nhs.uk/cancel-appointment', 'https://accurx.nhs.uk/patient-initiated/E84702'],
};

export const carePageReviewNotes = [
  'Source pages were checked on 22 December 2026. The copy is newly written from their operational information, not a clinical-policy review.',
  'Old NHS App labels sometimes lead to Patient Access. NHS App actions now use the official NHS account page; Patient Access is labelled separately.',
  'Results: use current NHS guidance (Test results, then the sensitive-information notice), rather than the older Your Health / GP health record path. Not all hospital reports are visible in the app.',
  'Confirm local timings before publishing: results follow-up after 10 days; prescriptions up to 48 hours; urgent repeat requests before 1pm and response before 5pm; routine bookings up to two days ahead; home-visit requests before 11am.',
  'The source restriction on emergency repeat requests being unavailable for late routine orders is retained in draft copy. Review this alongside current NHS emergency-supply guidance before publication.',
  'The linked cancellation page describes a 21-day booking restriction after three consecutive missed appointments. That additional policy is not imported into these three main pages; the practice should explicitly review it before deciding whether to add it.',
  'The old eConsult button actually opens Accurx. The draft names Accurx and distinguishes round-the-clock submission from its stated two-working-day response window.',
  'The access-plan features are presented as a plan, not as guarantees of appointment availability.',
];

const NHS_APP = 'https://www.nhs.uk/nhs-app/account/';
const NHS_APP_HELP = 'https://www.nhs.uk/nhs-app/';
const PATIENT_ACCESS = 'https://www.patientaccess.com/';
const PATIENT_ACCESS_REGISTER = 'https://app.patientaccess.com/registration';
const ACCURX = 'https://accurx.nhs.uk/patient-initiated/E84702';
const PHONE = 'tel:02082084141';
const EMERGENCY_MEDICINES = 'https://www.nhs.uk/nhs-services/prescriptions/emergency-prescriptions/';

const page = (slug, name, title, subtitle, sections) => ({
  slug, name,
  content: block('sectionPage', {
    hero: [block('pageHero', { eyebrow: 'Patient services', title, subtitle })],
    sections, seoTitle: `${title} | Willesden Green Surgery`, seoDescription: subtitle,
  }),
});

export function buildCarePages() {
  return [
    page('results', 'Results', 'Test results', 'Check your results online and find out how to get help from the practice.', [
      block('cardGridSection', { title: 'Check your results online', cards: [
        card('NHS App', doc(paragraph('View results shared with your GP record through the NHS App or your NHS account.')), 'FileCheck', 'Open NHS App', NHS_APP),
        card('Patient Access', doc(paragraph('Already use Patient Access? Sign in to view the information available in your online record.')), 'Laptop', 'Open Patient Access', PATIENT_ACCESS),
      ] }),
      block('textSection', { title: 'Find results in the NHS App', body: doc(
        paragraph('For tests ordered by your GP practice:'),
        list('ordered_list', ['Sign in to the NHS App or your NHS account.', 'Choose Test results.', 'Read the sensitive-information notice, then choose Continue.']),
        paragraph('Blood-test and scan reports can appear once they have been added to your GP record. Availability varies; ', linked('read the NHS guidance on viewing results', 'https://www.nhs.uk/nhs-app/help/test-results/'), '.'),
      ) }),
      block('noticeSection', { title: 'Still waiting for a result?', status: 'information', body: doc(
        paragraph('If a result is still unavailable after 10 days, ', linked('call reception on 0208 208 4141', PHONE), '.'),
        paragraph('Reception can also help you get set up with online services during opening hours.'),
      ) }),
      block('resourcesSection', { title: 'Help getting online', items: [
        resource('NHS App help', 'Find out how to download, register and use the NHS App.', NHS_APP_HELP),
        resource('Register for Patient Access', 'Set up Patient Access if you wish to use that service.', PATIENT_ACCESS_REGISTER),
      ] }),
    ]),
    page('prescriptions', 'Prescriptions', 'Repeat prescriptions', 'Request your regular medicines, plan collections and find help with urgent supplies.', [
      block('cardGridSection', { title: 'Request your repeat medicines', subtitle: 'Allow up to 48 hours before collecting from your nominated pharmacy.', cards: [
        card('Request online', doc(paragraph('Order and follow your request through the NHS App or ', linked('Patient Access', PATIENT_ACCESS), '.')), 'Pill', 'Open NHS App', NHS_APP),
        card('Request in person', doc(paragraph('Keep the right-hand slip from your last prescription. Tick the medicines needed and leave it in the red box outside the front door. No appointment is needed.')), 'FileText'),
      ] }),
      block('noticeSection', { title: 'No email requests', status: 'information', body: doc(paragraph('The practice does not accept prescription requests by email from patients or pharmacies.')) }),
      block('accordionSection', { title: 'Prescription options', items: [
        item('Electronic Prescription Service (EPS)', doc(paragraph('With EPS, electronically signed prescriptions go to your nominated pharmacy. Ask about signing up. This can reduce waiting, trips to the surgery and lost paper prescriptions.'))),
        item('Paper prescriptions', doc(paragraph('Collect paper prescriptions from reception. You can still request them and check progress online.'))),
      ] }),
      block('textSection', { title: 'Medication reviews', body: doc(
        paragraph('Repeat medicines are reviewed annually by a GP or pharmacist. Your prescription slip shows when your review is due. Arrange it in advance to avoid delays.'),
        paragraph(linked('Find out how to book an appointment', '/appointments'), '.'),
      ) }),
      block('noticeSection', { title: 'Need medicine urgently?', status: 'warning', body: doc(
        paragraph('For an urgent repeat request, ', linked('phone reception', PHONE), ' before 1pm. The practice will contact you with an outcome before 5pm that day.'),
        paragraph('This route is for essential repeat medicines that have run out, rather than late routine orders. Examples include insulin, inhalers, anti-epileptic medicines, oral contraception and adrenaline pens.'),
        paragraph('At weekends, contact your pharmacy or ', linked('call 111', 'tel:111'), '. ', linked('NHS emergency-prescription guidance', EMERGENCY_MEDICINES), ' explains other ways to seek help.'),
      ) }),
      block('resourcesSection', { title: 'Online-service help', items: [
        resource('NHS App help', 'Guidance on getting started with NHS App services.', NHS_APP_HELP),
        resource('Register for Patient Access', 'Registration for the alternative Patient Access service.', PATIENT_ACCESS_REGISTER),
      ] }),
    ]),
    page('appointments', 'Appointments', 'Appointments', 'Book, cancel or change an appointment and choose the right way to contact the practice.', [
      block('cardGridSection', { title: 'What would you like to do?', cards: [
        card('Book an appointment', doc(paragraph('Use the NHS App, or ', linked('Patient Access', PATIENT_ACCESS), ' if you already use that service.')), 'CalendarDays', 'Open NHS App', NHS_APP),
        card('Cancel an appointment', doc(paragraph('Cancel through the NHS App or tell reception as early as possible if you cannot attend.')), 'Phone', 'Call to cancel', PHONE),
        card('Send an online request', doc(paragraph('Use Accurx for a health concern, administrative query or general question.')), 'MessageSquare', 'Contact us through Accurx', ACCURX),
      ] }),
      block('textAccordionSection', { title: 'Appointment types', subtitle: 'Contact reception to discuss the appointment you need.', items: [
        item('Routine appointments', doc(paragraph('Telephone and face-to-face routine clinics can be booked online up to two days ahead.'))),
        item('Same-day appointments', doc(paragraph('Speak to reception about a same-day doctor appointment.'))),
        item('Urgent appointments', doc(paragraph('The duty doctor provides same-day urgent appointments. ', linked('Contact reception', PHONE), ' to discuss your request.'))),
      ] }),
      block('noticeSection', { title: 'Online request times', status: 'information', body: doc(
        paragraph('Accurx accepts requests throughout the day; the portal says they are read within two working days. For more urgent help, call the practice. When it is closed, use NHS 111. For an emergency, call 999.'),
      ) }),
      block('textSection', { title: 'Booking by phone', body: doc(paragraph('Phone ', linked('0208 208 4141', PHONE), ' during opening hours to book or discuss an appointment.')) }),
      block('textSection', { title: 'Home visits', body: doc(
        paragraph('Home visits are considered when it is unsafe for a patient to leave home or they are too unwell to attend the surgery. The practice encourages attendance where possible because more facilities are available.'),
        paragraph('Call reception before 11am to request a visit. A GP will phone back to assess the situation and urgency. Transport difficulties alone are not a reason for a home visit.'),
      ) }),
      block('textSection', { title: 'Improving access', body: doc(
        paragraph('Working with the Federation and Primary Care Network, the practice’s access plan aims to provide:'),
        list('bullet_list', ['Same-day and next-day telephone and face-to-face care.', 'Follow-up appointments that can be booked ahead.', 'PCN clinical triage and treatment clinics.', 'Weekday telephone support, including a switchboard in thirteen languages and clinical-team assistance.']),
      ) }),
      block('resourcesSection', { title: 'Help with online booking', items: [
        resource('NHS App help', 'Guidance on registering and using NHS App services.', NHS_APP_HELP),
        resource('Register for Patient Access', 'Use this if you choose to register for Patient Access.', PATIENT_ACCESS_REGISTER),
      ] }),
    ]),
  ];
}
