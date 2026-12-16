import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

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
// A folder whose README says `kind: part` is a 3D printed part, published in
// the parts library at /parts/<slug>/ rather than /projects/<slug>/ (see
// site/catalog.mjs). The folder stays where it is: only the URL follows the
// kind, so filing something as a part or a project is a one-line edit.
function isPart(slug: string) {
	const readme = join(process.cwd(), 'projects', slug, 'README.md');
	if (!existsSync(readme)) return false;
	const head = readFileSync(readme, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
	return /^kind:\s*part\s*$/m.test(head);
}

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
			.replace(/^projects\/([^/]+)\//, (all, slug) => (isPart(slug) ? `parts/${slug}/` : all))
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
			}),
		}),
	}),
};
