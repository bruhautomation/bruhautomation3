# Starlight, on this site

Stack when this was written (December 2026): Astro 7.3, Starlight 0.42, deployed static to
Vercel. Read `package.json` for what is installed now; do not trust this line.

## Where things are

This site is not laid out like a default Starlight project. `srcDir` is `site/`, and the
content collection reads three roots (`site/content.config.ts`):

| Source | URL | What |
| --- | --- | --- |
| `projects/<slug>/index.mdx` | `/projects/<slug>/` | A build guide, beside its photos, STLs and CAD |
| `apps/<app>/**.mdx` | `/<app>/…` (the `apps/` segment is dropped) | App docs. `/brain/`, `/bruh-print/` and the rest are printed inside the apps, so they cannot move |
| `site/content/docs/**` | `/…` | The few pages that are neither |
| `site/pages/*.astro` | as named | Landing page and other hand-built pages |

- A project's `README.md` is for GitHub and is never published. Its frontmatter holds
  `category`, `tags` and `status`; `site/catalog.mjs` reads them to build the sidebar, the
  project list and the landing page. Adding a project is adding a folder.
- A file or folder starting with `_` is not a page.
- App sidebars are written out in `astro.config.mjs`; a new app page needs an entry there.
  A new app also needs an entry in `APP_LIST` in `site/catalog.mjs`.
- `draft: true` hides a page on production and shows it on preview deploys and in dev.
  There is no published-but-unfinished state: a page is ready and live, or it is a draft.
  A hidden project's URL redirects to the list that links its files, and comes back by
  itself when the draft is published.
- Every project, printed parts included, is at `/projects/<folder>/` and in the Project
  Library at `/projects/`. A folder whose README says `kind: part` is a 3D printed part, and
  its page opens with the part sheet (model, size, print settings from the page's `print:`
  frontmatter, downloads). `hero: images/<file>` in the README picks the library card's photo,
  and a printed part's page opens on it, with the model below. Give it a `heroAlt:` too.
  After adding or changing a part's STL, run `node site/scripts/build-part-renders.mjs
  <folder>` and commit the `render/` pictures it writes.
- `archive:` in a project page's frontmatter marks a project kept as a record, not as a
  build to copy, because the hardware it uses has moved on. The page opens with an orange
  "Archived project" notice, the library card gets an **Archived** pill, and the library's
  **Archived** filter lists it. Archived projects sort after current ones. `archive: true`
  is enough; the object form adds a sentence on what dated it and a "Better options today"
  box before the write-up:

  ```yaml
  archive:
    note: The NodeMCU and the DHT22 are both long superseded.
    instead:
      - title: An ESP32 with an mmWave presence sensor
        href: /projects/some-page/   # optional; root-relative or https
        note: sees people who are sitting still.
  ```

  Archiving is the owner's call, page by page: propose it, do not add it. An archived page
  stays published and keeps its URL. Its own text should not still call it "the one to
  build today".
- Imports in a page are relative to the page: `../../site/components/…` from
  `apps/<app>/x.mdx`, one more `../` for each folder deeper.

## Moving or removing a page

Every old URL gets a redirect in `astro.config.mjs` (`retiredAppUrls`, `retiredBrainPages`,
`retiredProjectUrls`), pointing at the section that took the content in, never a bare
index. Then search the site for links to the old address and point them at the new one: a
link that goes through a redirect works, and is still wrong. `check-docs.mjs` reports a link
to a page that does not exist; a redirected address is one of those.

Heading text is an anchor other pages and the apps link to. Before rewording a heading,
search for `#its-old-slug`.

## Pages

- `.mdx` when the page uses a component; `.md` otherwise. Aside directives (`:::note`) work
  in both.
- `title` is the H1. Never write a `# Heading` in the body. Body headings start at `##` and
  do not skip a level.
- `description` on every page. Quote it if it contains a colon followed by a space:
  unquoted, that is invalid YAML and the build error does not mention frontmatter.
- Internal links are root-relative with a trailing slash: `/brain/quickstart/#updating`.
- A URL the reader is meant to type goes in backticks, or Markdown turns it into a link.
- Images: import them and use `<Image>` from `astro:assets`, or plain Markdown `![alt](./images/x.webp)`
  with a relative path, so they are sized and optimised at build. Alt text says what the
  picture shows, not "screenshot". `starlight-image-zoom` is installed, so body images zoom
  on click.

## Components

Import Starlight's from `@astrojs/starlight/components`.

| Need | Use |
| --- | --- |
| Steps the reader follows in order | `<Steps>` around an ordered list, not bold "Step 1" headings |
| The same thing two ways (OS, package manager) | `<Tabs syncKey="os">` so the choice sticks across pages |
| A folder layout | `<FileTree>`, not an ASCII tree in a code block |
| A caveat | `:::note`, `:::tip`, `:::caution`. `:::danger` only for data loss or a safety risk |
| Onward links | `<LinkCard>` / `<CardGrid>`, two or three, at the end |
| A primary action | `<LinkButton>` |
| "New" or "Experimental" beside a heading or sidebar entry | `<Badge>`, sparingly |

The site's own, in `site/components/`: `ProjectFiles` (the downloads and 3D viewer for a
project), `StlViewer`, `ImagePlaceholder` (a picture that is still needed: also add it to
`docs/IMAGES-NEEDED.md`), `AffiliateDisclosure` (on any page with product links), and under
`brain/` the landing-page pieces (`Hero`, `Section`, `Bento`, `Tile`, `Split`, `Shot`,
`Stats`, `Demo`, `Try`). `<Try where="Ask">…</Try>` is a prompt the reader can copy. Read a
component's source before using it; do not guess its props.

Use a component because it carries information. A page that is all cards and asides is
harder to read than plain prose, and asides are the first thing a skimming reader, and a
machine summary, drops: never put the essential fact only in an aside.

## Code blocks

Starlight renders code with Expressive Code. A language tag and a `title="path/to/file"` are
enough for most blocks. For highlighted lines, diffs, collapsed sections or anything else,
read `references/expressive-code.md` first: unknown or wrong meta is silently ignored, and
no build catches an off-by-one range. `check-fences.mjs` does.

`collapse=` and `showLineNumbers` need plugins that are not installed here. Do not use them
without adding the plugin.

## What the site has, and what it lacks

Has: Pagefind search on every page and the landing page, ranked by title and description
(`site/components/PageTitle.astro`, `site/ranking.mjs`; when a search puts the wrong page first,
add words to `SEARCH_WORDS` in `site/sections.mjs`), a help line on every product page (add a new
troubleshooting section to `TROUBLESHOOTING` there), `/llms.txt` with one plain-text file per app
(`starlight-llms-txt`, set up in `astro.config.mjs`), a What's New page and feed read from
each app's changelog (`site/releases.mjs`), a pull-request check
(`.github/workflows/check.yml`), per-page share cards (`site/og.mjs`, `site/routeData.ts`),
image zoom, a sitemap, last-updated dates, edit links, redirects for every retired URL,
light, dark and auto themes.

Lacks, in the order worth doing. Each is a proposal to make to the user, not something to
add in passing:

1. **Link checking in the build.** `starlight-links-validator` fails the build on a broken
   internal link or anchor. With about 135 pages and three redirect maps this is the largest gap.
   Pages under `site/pages/` are not content entries, so links into them need `exclude`.
2. **Per-page Markdown.** No `.md` beside each page and no `<link rel="alternate"
   type="text/markdown">`. `starlight-page-actions` adds copy-as-Markdown buttons and serves
   the files.
3. **Page transitions** are a design decision, covered in `design-and-motion.md`.

Before proposing any plugin, check it supports what is installed:

```sh
npm view starlight-links-validator version peerDependencies
```

A plugin whose `peerDependencies` exclude the installed Astro or Starlight does not work,
whatever its README says. Starlight's plugin list changes monthly; this file's list will go
stale, and the registry is the truth.

## Looking at a page

```sh
npm install        # first time
npm run dev        # http://localhost:4321
```

Screenshot with the pre-installed Playwright at 1440 and 390 wide. Themes are set with
`document.documentElement.dataset.theme = 'dark' | 'light'`. The 3D viewer's canvas may not
paint in a headless screenshot; that is the capture, not a bug.
