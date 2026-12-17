import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Where the words live. Three roots, one collection:
//
//   projects/<slug>/index.mdx   → /projects/<slug>/    one folder per project,
//                                                      holding its guide, its
//                                                      photos, its STLs and its
//                                                      CAD source
//   apps/<app>/**.mdx           → /<app>/…             the add-on docs. The
//                                                      `apps/` segment is
//                                                      dropped so /brain/ and
//                                                      /bruh-minecraft/ — which
//                                                      are printed inside the
//                                                      add-ons themselves —
//                                                      keep working
//   site/content/docs/**.mdx    → /…                   the few pages that are
//                                                      neither: 404, the
//                                                      project list, the site
//                                                      changelog, fundamentals
//
// Starlight's own `docsLoader()` is hard-wired to `src/content/docs`, so this
// is a plain glob loader with the same pattern shape (a leading `_` still
// means "not a page") over the three roots.
//
// Only `projects/*/index.md(x)` is a page. A project folder's README.md is for
// people reading the repo on GitHub and is never published — which is what
// lets a project keep both without one of them turning into a stray URL.
const projectsLoader = glob({
	base: '.',
	pattern: [
		'projects/*/index.{md,mdx}',
		'apps/**/[^_]*.{md,mdx}',
		'site/content/docs/**/[^_]*.{md,mdx}',
	],
	generateId: ({ entry }) =>
		entry
			.replace(/\.(md|mdx)$/, '')
			.replace(/^apps\//, '')
			.replace(/^site\/content\/docs\//, '')
			.replace(/(^|\/)index$/, '$1')
			.replace(/\/$/, ''),
});

// Draft pages (`draft: true`) are hidden on the production site and visible on
// Vercel Preview deploys + local dev. Visibility is controlled by the Astro
// build mode, not here: Starlight drops drafts whenever
// `import.meta.env.MODE === 'production'`, and site/scripts/build.mjs maps the
// deploy environment to that mode. We deliberately leave the schema unmodified
// (no rewriting of the `draft` flag) so the content-layer cache can never carry
// a neutralised flag from a Preview build into a Production build and leak
// drafts onto the live site. See site/scripts/build.mjs and astro.config.mjs.
// A project's category and tags are NOT page frontmatter — they live in the
// project's README.md, next to the files they describe, and are read by
// site/catalog.mjs. One fact, one place: the sidebar, the project list and the
// landing page all read that, and a guide page never has to agree with it.
// `print:` is a 3D printed part's print settings, as the part's page and the
// parts library show them. Strings, because the honest answer is often
// "PETG, never PLA" or "0.2 mm (rail key 0.16 mm)" rather than one number.
// `archive:` marks a project that is kept as a record rather than as a build
// to copy: the hardware it is built on has moved on. `archive: true` is
// enough for the banner; the object form adds a sentence on what dated it
// and a "Better options today" list shown before the write-up.
const archiveSchema = z.union([
	z.literal(true),
	z.object({
		note: z.string().optional(),
		instead: z
			.array(
				z.object({
					title: z.string(),
					href: z.string().optional(),
					note: z.string().optional(),
				})
			)
			.optional(),
	}),
]);

export const collections = {
	docs: defineCollection({
		loader: projectsLoader,
		schema: docsSchema({
			extend: z.object({
				print: z
					.object({
						material: z.string(),
						layer: z.string(),
						infill: z.string(),
						walls: z.string().optional(),
						supports: z.string(),
					})
					.optional(),
				archive: archiveSchema.optional(),
			}),
		}),
	}),
};
