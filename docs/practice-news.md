# Practice news

The desktop home page has a right-edge Practice news tab. Its drawer shows up
to three pinned article previews and an All practice news link. On smaller
screens, two compact previews sit below Register New Patient inside the
scrolling navigation menu; there is no floating news tab.

Articles use the `newsArticle` content type inside the `news` folder. Editors
control the title, summary, image, body and **Pinned** boolean. The public
archive is `/news`; articles have addresses such as `/news/article-slug`.
Only pinned articles appear in the compact previews. All published articles
appear on the archive, with the newest first. Leave Publication date empty to
use the Storyblok publication date. Content and pinning are read during the
Astro build, so publishing changes requires a rebuild/deployment.

The optional setup script stays local and is ignored by Git:

```sh
node scripts/storyblok/news.mjs
node scripts/storyblok/news.mjs --apply
```

The first command reads the CMS and saves a reviewable plan under
`.storyblok/migrations`. Apply backs up existing schema/story data, creates
the missing content type and news folder, uploads three local thumbnails to
the Storyblok asset library, and creates three unpublished draft articles.
The assets use file-content hashes and a local upload manifest so a partly
completed import can resume. Existing articles are preserved. No article is
published by the script. The management token requires Stories, Components
and Assets read/write permissions.

If asset permissions are unavailable, use the explicit no-thumbnail mode for
both preview and apply:

```sh
node scripts/storyblok/news.mjs --without-thumbnails
node scripts/storyblok/news.mjs --apply --without-thumbnails
```

This mode never reads or writes the asset library. The drafts have empty image
fields; editors can add their images in Storyblok later. The website uses a
news icon while an image is missing. A saved preview cannot change modes during
apply. Existing articles, images and pinning choices remain untouched.

The starter articles cover the General Practice Awards 2026 win, HSJ Awards
2026 win, and the Patient Participation Group. Their award images and practice
photo come from the project. No unconfirmed Christmas hours are imported.
Review the drafts, deploy the frontend, then publish the articles and rebuild.
