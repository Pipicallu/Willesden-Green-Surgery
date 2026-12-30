# PPG home section and page

The custom home page renders its `ppgSection` below the map. Its only editable
field is **Next PPG meeting**: enter London local date/time, or leave it empty
to display **Date to be confirmed**. The `/ppg` page reads that same date;
editors do not need to maintain two copies.

The initial committee and meeting-minute links come from the existing public
[PPG page](https://www.willesdengreensurgery.nhs.uk/ppg). Tumas Vassallo is omitted
from the new member list as requested. An expired meeting is not imported as
the next meeting.

With the existing `STORYBLOK_SPACE_ID`, `STORYBLOK_MANAGEMENT_TOKEN` and draft
`STORYBLOK_ACCESS_TOKEN` in `.env`, preview:

```sh
pnpm storyblok:ppg
```

This reads Storyblok and saves a reviewable plan at
`.storyblok/migrations/ppg-SPACE_ID.json`. It does not change the CMS.

Apply the generated plan:

```sh
pnpm storyblok:ppg --apply
```

The command backs up the affected stories and schemas, installs the two PPG
blocks, extends the existing home/page pickers, creates `/ppg` as a draft and
adds the empty-date home block. Existing home content, PPG dates, and compatible
`/ppg` stories are preserved. Locks, route collisions or edits after preview
stop the import. A partly completed import can be rerun with the same plan.

If the old home schema has a restriction flag without an explicit allowlist,
the script leaves that picker exactly unchanged and inserts the single PPG
block through the story API. Its meeting date remains editable in place. The
explicit section-page picker is still extended for the shared meeting notice.

No content is published. Review both drafts and deploy the frontend before
publishing `/ppg`, then publish the home story so its attendance link works.
Normal production builds use published Storyblok content.
