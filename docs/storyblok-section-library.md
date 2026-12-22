# Storyblok section library

Editors will create pages by adding and ordering complete sections. Each section
owns its typography, spacing, colours, image treatment and responsive column
layout. No editor fields for columns, width, gaps, alignment, button sizes or
animation are planned.

The home, health centre and team pages remain custom pages. Their components and
existing Storyblok integrations are outside this migration. The ultrasound page
is a design reference; it does not need to be changed to start this work.

## Cleanup completed

The published and draft Content Delivery API inventories were checked before
removing CMS renderers. Both currently contain the home, team and new-patients
stories. None use the blocks removed below.

- Removed unused Storyblok adapters: Banner, Button, DetailsCard, EyebrowLabel,
  Feature, Grid, Heading, ImageCard, Link, Paragraph, RichTextBlok, Table, Teaser
  and Wrapper.
- Removed their otherwise-unused presentation components: Detail, DetailsCard,
  Heading, Paragraph, EyebrowLabel, Link, Wrapper, CustomTable and its table
  primitives, together with the corresponding stories.
- Removed the unused SimpleAccordion prototype, LabeledSwitch and switch
  primitive, their stories, and the direct `@radix-ui/react-switch` dependency.
- Kept the shared Button, Banner and ImageCard implementations because custom
  pages use them. Only their unused Storyblok adapters were removed.
- Kept Page, Hero, TeamSection, TeamCategory, TeamMemberCard, FaqSection,
  RegistrationOptions and DownloadIcon adapters because existing CMS content
  depends on them. The legacy FAQ and registration implementation can be retired
  after the new-patients migration.

This cleanup changes local code only. Before making the new library available to
editors, remove the corresponding unused block schemas from Storyblok, or remove
them from the allowed blocks of the old page/body fields. Local file deletion
does not remove entries from Storyblok's block picker. Do not remove active
home/team/new-patients schemas while their stories still use them.

### Run the CMS cleanup from the terminal

The deletion list is versioned in `scripts/storyblok/retired-components.json`.
The script matches technical names case-insensitively (for example `ImageCard`
and `imageCard`), verifies the delivery token belongs to the specified space,
and rechecks current draft/published stories in the space's configured languages.
It refuses to delete protected blocks or candidates used in those stories.
Unused content types explicitly listed in the deletion JSON may be deleted too;
being marked as a content type does not itself mean the schema is in use.
Scheduled releases and historical story versions are outside this check.

Add these private values to the existing ignored `.env` file:

```dotenv
STORYBLOK_SPACE_ID=your_numeric_space_id
STORYBLOK_MANAGEMENT_TOKEN=your_personal_access_token
```

Keep the existing `STORYBLOK_ACCESS_TOKEN` (a draft/preview delivery token).
Generate a Management API personal access token in Storyblok's account settings,
limited to this space with Components permission. The page migration below also
requires Stories permission. If an existing token lacks that scope, create a new
one with both scopes and replace `STORYBLOK_MANAGEMENT_TOKEN` locally.
Neither token needs a `PUBLIC_` prefix; do not paste tokens into chat.

Preview the proposed deletion list:

```sh
pnpm storyblok:cleanup
```

Apply the same cleanup after reviewing the preview:

```sh
pnpm storyblok:cleanup --apply
```

The apply command repeats the checks and saves a schema backup under the ignored
`.storyblok/backups/` directory before issuing deletions. Existing blocks not in
the JSON list are left alone. Deletion is sequential, so an API failure can leave
a partially completed cleanup; rerunning previews the remaining candidates.
It does not edit stories or update other blocks' allowed-component lists.

References: [Delete a component](https://www.storyblok.com/docs/api/management/components/delete-a-component)
and [Management API access tokens](https://www.storyblok.com/docs/concepts/access-tokens).

## First sections: new patients trial

The presentation components, Storybook examples and Astro adapters for these
four sections now exist. The route supports both the legacy content and the new
`sectionPage` content type during migration.

| Block name | Editor label | Content fields | Layout owned by the section |
| --- | --- | --- | --- |
| `pageHero` | Page introduction | Eyebrow (optional), title, introduction, image (optional), action (optional) | One h1; text-only when no image; text and image stack on mobile and sit alongside one another on larger screens. |
| `accordionSection` | Expandable list | Heading, introduction (optional), items with title and rich-text body | Full-width native details/summary list; matching plus/minus indicators; independent grouping per section. Suitable for FAQs. |
| `cardGridSection` | Action cards | Heading (optional), introduction (optional), cards with title, description, optional icon and action | Cards stack on mobile and use a responsive grid on larger screens; button appearance and placement are fixed. Suitable for registration options. |
| `resourcesSection` | Documents and links | Heading, introduction (optional), resources with title, optional description, resource kind and destination | Consistent document/video/link rows, readable labels and fixed responsive spacing. |

### Current frontend components

`PageHero`, `CardGridSection`, `AccordionSection` and `ResourcesSection` live in
`src/components/organisms/`. Each owns its markup and renders child items inline;
there are no nested section renderers or editor-controlled layout props.

- The new sections use `eyebrow`, `title` and `subtitle` for their headings,
  matching the naming style of `PageHero`. The CMS adapters can map the schema's
  heading/introduction fields to those props.
- `CardGridSection.cards` accepts objects with `id`, `title`, `description`, an
  optional `icon: LucideIcon`, and optional `action: { label, link }`. Import the
  component normally and pass it directly, for example `icon: Laptop`. Icons are
  decorative inline SVGs with the section's fixed colour and size.
- **Storyblok sections / AvailableIcons / All Icons** lists every icon in the
  installed Lucide library. Its labelled search input filters names regardless of
  case, spaces or hyphens. Hover a tile for its full name. Only this reference
  story sends the entire collection to the browser. The CMS icon field is a
  single option containing the installed Lucide names. Its Astro adapter resolves
  the selected name on the server; only that icon's SVG is sent to the browser.
- `AccordionSection.items` accepts `id`, `title` and `body`. Native disclosures
  allow one answer open per section; independent sections have independent groups.
- `ResourcesSection.items` accepts `id`, `title`, optional `description`, `link`
  and `kind` (`document`, `video`, `link`). Each complete resource row is a link.
- Map a child block's Storyblok `_uid` to its frontend `id`; editors do not need
  another ID field. Card descriptions and accordion bodies accept plain strings
  or formatted React content. They do not parse raw HTML or Storyblok rich-text
  JSON themselves; rich-text conversion belongs in the CMS adapter.
- The new sections need no client hydration when rendered by Astro. `useId`
  supplies accessible heading IDs and native disclosure group names during SSR.

The individual section stories cover omitted optional fields, formatted content,
long labels and independent FAQ groups. Storybook example destinations use
`example.com`; the migration takes actual destinations from the existing story.

An action is a reusable **child block** with a label and Storyblok link field. It
is only available in the action slots of sections/cards, not in the page's section
picker. A section can limit its action slot to one item. The label and destination
are editable; size, colour and position are not.

Similarly, accordion items, cards and resources are child blocks available only
inside their parent section. Images use Storyblok assets with alt text and an
optional caption where the design calls for one. Rich text is for written content,
lists and links, with a restricted toolbar; it is not a layout builder.

The trial page can be assembled as:

1. Page introduction.
2. Action cards for registration options.
3. Expandable list for registration questions.
4. Documents and links for the registration form and related information.

Editors can reorder the body sections. The page introduction remains the single
hero slot so that a page cannot accidentally contain several main headings.

### Migrate the populated new-patients page

Generate a local preview from the current Storyblok draft:

```sh
pnpm storyblok:cleanup --migrate-new-patients
```

This reads Storyblok without changing it. It saves the proposed schemas and
populated content to `.storyblok/migrations/new-patients-SPACE_ID.json`, which is
git-ignored. The replacement contains one hero, registration cards, a native
accordion and a resources section as siblings. Existing copy, form URLs and FAQ
links are retained. Hidden duplicate registration options are not copied twice.

After reviewing that JSON, apply the saved plan:

```sh
pnpm storyblok:cleanup --migrate-new-patients --apply
```

The apply command checks that the page still matches the preview, checks Stories
permission and editing locks, backs up the current story and schemas, creates
the nine new schemas, and saves the replacement **as a draft**. It does not
publish, delete schemas, change the shared `page` schema or modify home/team.
The first version targets the default language; it stops for configured
translations or an unexpected legacy section rather than dropping that content.

Existing schema names are never overwritten. A failed apply can be retried with
the same plan; it records IDs of schemas it successfully created. If editors
change the source page, stop and review before generating another plan. Running
the migration again after the page already uses `sectionPage` refuses to replace
the editor's new content.

Deploy this frontend before publishing the migrated draft. Review it on localhost
or in the Storyblok preview, then publish it in Storyblok. Production continues
using the published legacy page until publication.

Once the published page also uses the new sections, retire the old schemas:

```sh
pnpm storyblok:cleanup
pnpm storyblok:cleanup --apply
```

The retired list now includes `FaqSection`, `faq`, `registrationOptions`,
`registrationCard`, `downloadIcon` and the unused `Regisration Options` content
type. Cleanup blocks all deletions while any candidate remains in any current
draft or published story. The shared home/team types remain protected. Legacy
local adapters are kept until publication so deploying before migration works.

Run `pnpm test:storyblok` to check content mapping, previews, draft-only updates,
backups, collisions, changed content, permissions and recovery from API failures.

## Later sections: broader service pages

Build these as real page requirements arise, rather than creating every block
before testing the first four.

| Block name | Editor label | Content fields and purpose |
| --- | --- | --- |
| `textSection` | Text | Heading, optional introduction and rich text in a fixed reading width. |
| `textImageSection` | Text and image | Heading, rich text, image and optional caption/action; fixed text/media arrangement with mobile stacking. |
| `highlightsSection` | Introduction and highlights | Heading, rich text, optional comparison disclosure, and repeatable benefits/highlights; fixed introduction/list arrangement. |
| `textAccordionSection` | Introduction and expandable list | Heading, introduction and expandable items; fixed introduction-left/list-right arrangement on larger screens. Shares native disclosure rendering with `accordionSection`. |
| `peopleSection` | People | Heading, optional introduction and selected people; standard responsive portrait cards. Does not replace the custom team directory. |
| `referralSection` | Referral information | Explanation, eligibility list, referral document/action and contact details; a fixed layout for this recurring service-page pattern. |
| `locationsSection` | Locations | Heading, optional introduction and selected locations with addresses and map destinations. |
| `noticeSection` | Notice | Heading (optional), message and meaningful status such as information or warning. Status determines the visual treatment. |

An `imageComparison` child block (two images and captions) can support the
ultrasound incision comparison inside an approved disclosure. It should not be
another general-purpose page layout block.

People and locations should become shared records when reused across pages.
Optional navigation labels on sections can generate service-page jump links;
editors should not have to maintain matching anchor IDs and URLs manually.

## Page model and implementation boundaries

- Use one section-page content type with a single hero slot, a restricted ordered
  sections field, and page metadata. Keep the older page type working while
  existing content is migrated.
- Restrict the section picker to implemented sections. Restrict child slots to
  their relevant items. Do not allow arbitrary recursive wrappers or sections
  inside sections.
- Validate required fields in Storyblok. Avoid silently removing incomplete
  cards or displaying fields that the frontend does not use.
- Use thin Storyblok adapters to normalise links, assets, rich text and editing
  attributes before passing content to shared presentation components.
- Ordinary sections should render as HTML through Astro without `client:*`.
  React presentation components can still be reused in Storybook without being
  hydrated on the website. Use native details for simple expandable content.
- Keep existing blocks used by current published or draft stories until those
  stories are migrated. Removing a local adapter does not remove the schema
  from the Storyblok space; unused schemas must also be retired there.

## Storybook catalogue: following phase

Reuse the existing Storybook installation for section examples and assembled page
examples. The editor catalogue should show the same presentation components used
by Astro, with mobile/tablet/desktop previews and clear field descriptions. It
should not expose developer controls for layout, spacing, size or animation.

Run `pnpm storybook` locally. For hosting, `pnpm build-storybook` produces the
static `storybook-static` directory. Publish it in a separate hosting project so
the catalogue has its own URL and does not change the production website's build
settings. The migration command creates CMS schemas only with its explicit
`--apply` flag; catalogue deployment is a separate step.
