# Patient-service pages: section-library trial

The new content definitions are in
`scripts/storyblok/care-pages-content.mjs`. They create editor-built
`sectionPage` stories at `/results`, `/prescriptions` and `/appointments`.
The pages use the existing Astro renderer; there are no hardcoded page templates.

## Section mapping

| Page | Existing sections used | Content |
| --- | --- | --- |
| Results | Page hero, action cards, text, notice, resources | NHS App and Patient Access destinations, current result-viewing instructions, the practice's follow-up timing, reception support and registration help. |
| Prescriptions | Page hero, action cards, notice, accordion, text, resources | Online/in-person requests, red-box process, email restriction, collection timing, EPS/paper prescriptions, medication reviews and urgent repeat requests. |
| Appointments | Page hero, action cards, text + accordion, notices, text, resources | Booking/cancellation, Accurx, appointment types, telephone booking, home visits and the access plan. |

All sections are siblings. Child cards, questions and resources remain inside
their respective sections. Each page has one hero/h1, section h2s, appropriate
child headings, and its own SEO title and description. Disclosures use native
HTML and ordinary links work without section hydration.

No new section type is required for these pages. Ordered rich text covers the
results steps, notices cover important service information, and existing card
actions support external portals and telephone links. A compact contact/hours
section might be useful if repeated contact details grow. An embedded booking or
cancellation tool would need a dedicated integration; these source pages only
link to services, so that is outside this trial.

## Preview and import

Use the existing private `.env` values. The management token needs Stories
read/write and Components read permissions. Install the section schemas first if
they are not already available (`pnpm storyblok:sections --apply`).

```sh
pnpm storyblok:care-pages
```

This makes read-only CMS requests and saves a reviewable plan at
`.storyblok/migrations/care-pages-SPACE_ID.json`. The plan includes populated
content, source URLs, review notes, proposed home-card links and the updated
“Check your results” label. It is git-ignored.

After reviewing the plan:

```sh
pnpm storyblok:care-pages --apply
```

The apply command backs up the home draft and any existing target stories,
creates missing root-level **draft** pages, and updates the three home hero-card
links to `/appointments`, `/prescriptions` and `/results`, and renames the results
card to “Check your results”. It preserves the card IDs and other home content.
Existing page content is not replaced. Edited plans,
source changes, locks and conflicting routes stop the import; failed partial
creation can be retried safely with the same plan.

Nothing is published by this command. Preview the pages on localhost, review the
content and home draft, deploy the frontend, then publish the three target pages
before publishing the home links. Rebuild/redeploy the static site after CMS
publication unless the project's publish webhook already triggers a build.

Localhost enumerates draft routes; production enumerates published routes. There
is no per-load cache-busting. These three pages are reachable through the home
cards and footer, without adding three more top-level navigation items. The
footer's Book Now action also points to `/appointments`.

## Source and content review

Checked on 22 December 2026:

- [Results](https://www.willesdengreensurgery.nhs.uk/results), with current
  [NHS App result-viewing guidance](https://www.nhs.uk/nhs-app/help/test-results/).
- [Prescriptions](https://www.willesdengreensurgery.nhs.uk/prescriptions), with
  [NHS emergency-prescription guidance](https://www.nhs.uk/nhs-services/prescriptions/emergency-prescriptions/).
- [Appointments](https://www.willesdengreensurgery.nhs.uk/appointments), plus its
  linked [booking](https://www.willesdengreensurgery.nhs.uk/lostpage15635) and
  [cancellation](https://www.willesdengreensurgery.nhs.uk/cancel-appointment) pages.
- The practice's [Accurx portal](https://accurx.nhs.uk/patient-initiated/E84702)
  and the official [NHS account entry point](https://www.nhs.uk/nhs-app/account/).

The draft uses newly written copy and keeps the operational facts from the
source. It also resolves destination/label mismatches:

- NHS App links use the official NHS account entry point. Patient Access and its
  registration page are labelled separately. The source often conflates them.
- The results instructions follow current NHS guidance, including the distinction
  between GP-ordered tests and other reports. The older screen-navigation path
  is not copied.
- The source calls its online consultation service eConsult, but the destination
  is Accurx. The draft identifies Accurx and distinguishes submitting at any time
  from its stated two-working-day reading window.
- Booking and cancellation guidance is incorporated into `/appointments` rather
  than linking patients back to the old site's extra pages. The medication-review
  booking link is internal too.

The practice should review the local timings before publishing: results follow-up
after 10 days, prescription collection within 48 hours, urgent repeat calls before
1pm/outcome before 5pm, routine booking up to two days ahead, and home-visit
requests before 11am. The legacy late-order restriction remains in the urgent
repeat draft and needs review alongside the linked NHS emergency-supply guidance.

The linked cancellation page also describes a 21-day booking restriction after
three consecutive missed appointments. This additional policy is not imported;
the practice should explicitly decide whether to retain it before adding it.
Access-plan features are described as aims rather than guaranteed availability.

Run `pnpm test:storyblok` for the content/schema and safe-import tests, and
`pnpm test` for the existing frontend unit checks.
