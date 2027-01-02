// @ts-check
import { readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightImageZoom from 'starlight-image-zoom';
import starlightLlmsTxt from 'starlight-llms-txt';
import vercel from '@astrojs/vercel';
import { APPS, LIBRARY, OTHER_PROJECTS, WEBSITES, WEBSITE_LIST, iconMaskUrl, pagePath, readProjects } from './site/catalog.mjs';
import { PRODUCTS } from './site/sections.mjs';
import { SEARCH_RANKING } from './site/ranking.mjs';
import { compactTables } from './site/llms.mjs';

// Draft workflow (see site/scripts/build.mjs and site/content.config.ts):
// A page with `draft: true` is HIDDEN on the Vercel production deployment (the
// live site) and VISIBLE on every Vercel Preview deployment and in local dev.
// Page visibility is enforced by Starlight via the Astro build mode
// (site/scripts/build.mjs maps the deploy env to `--mode`); this flag only
// mirrors that decision for the dev-only "Hidden drafts" sidebar group below,
// so the nav matches the pages that were actually built. The build wrapper
// exports SHOW_DRAFTS during builds; force it manually with
// SHOW_DRAFTS=true|false. To take a draft live, set `draft: false` — it moves
// into its category group, or into the parts library, on its own. There is no
// published-but-unfinished state: a page is ready and live, or hidden.
const showDrafts =
	process.env.SHOW_DRAFTS != null
		? process.env.SHOW_DRAFTS === 'true'
		: process.env.VERCEL_ENV !== 'production';

// The project sidebar is read from the project folders themselves: each
// project's README says which category it belongs to, so adding a project is
// adding a folder and nothing else, and re-filing one is a one-line edit
// inside that folder. See site/catalog.mjs.
const allProjects = readProjects().filter((p) => p.guide);
// Three sections. The Project Library is one link: the library page is where
// projects and printed parts are browsed and filtered by category, so the
// sidebar does not repeat it as a list.
const libraryLink = { label: LIBRARY.label, slug: 'projects' };

const draftProjects = allProjects
	.filter((p) => p.draft)
	.sort((a, b) => a.title.localeCompare(b.title))
	.map((p) => ({ label: p.title, slug: pagePath(p).replace(/^\/|\/$/g, '') }));

// Sidebar group icons.
//
// Starlight gives a sidebar group no hook of its own — no id, no class, nothing
// a stylesheet can match on — so the only way to reach one from CSS is by
// position. That is fine as long as the positions are counted from the same
// list that builds the sidebar, and a disaster when they are typed into a
// stylesheet by hand: adding Mounts & Enclosures and Workshop & Garage slid
// every icon one group along (Around the House wore the flask) and pushed the
// Apps icon off the end, where it silently rendered as nothing.
//
// So the rules are generated here. `sidebarIcons` is the running order of the
// four top-level sections (the Project Library, Home Assistant Apps, Software
// and Sites I've Built), and the nth-child index falls out of it. The dev-only drafts
// group is last and iconless, so it needs no entry; a section added between
// these does, or the glyphs slide again.
// The Project Library is a link, not a group, so its icon sits on the link.
const sidebarIcons = [LIBRARY.icon, APPS.icon, OTHER_PROJECTS.icon, WEBSITES.icon];
const sidebarIconCss = sidebarIcons
	.map((icon, i) =>
		icon
			? `.top-level > li:nth-child(${i + 1}) > details > summary > .group-label > .large::before,
.top-level > li:nth-child(${i + 1}) > a > span::before {
	content: '';
	display: inline-block;
	width: 1.1em;
	height: 1.1em;
	flex-shrink: 0;
	background-color: currentColor;
	opacity: 0.6;
	-webkit-mask: ${iconMaskUrl(icon)} center / contain no-repeat;
	mask: ${iconMaskUrl(icon)} center / contain no-repeat;
	margin-inline-end: 0.5em;
	vertical-align: -0.15em;
}`
			: ''
	)
	.filter(Boolean)
	.join('\n');

// BRUH Terminal (`/bruh-claude/`) and BRUH Insights (`/bruh-insights/`) were
// merged into brAIn (`/brain/`). Those URLs are in the wild — in the add-on
// changelogs, in YouTube descriptions, in people's bookmarks — so every one of
// them keeps working. Old pages with no direct successor land on the section of
// the merged docs that now covers them, never on a bare index.
const retiredAppUrls = {
	'/bruh-claude/': '/brain/',
	'/bruh-claude/quickstart/': '/brain/quickstart/',
	'/bruh-claude/memory/': '/brain/memory/',
	'/bruh-claude/voice/': '/brain/voice/',
	'/bruh-claude/automations/': '/brain/automate/',
	'/bruh-claude/mcp/': '/brain/reference/tools/#mcp-tools',
	'/bruh-claude/cli/': '/brain/reference/tools/#cli',
	'/bruh-claude/reference/': '/brain/reference/',
	'/bruh-claude/how-claude-controls-ha/': '/brain/under-the-hood/#how-brain-controls-home-assistant',
	// The two add-ons are one now, so "using them together" has no successor
	// page; what survived of it is the shared-memory model.
	'/bruh-claude/better-together/': '/brain/memory/',
	'/bruh-claude/changelog/': '/brain/archive/bruh-terminal-changelog/',
	'/bruh-claude/power-tools/': '/brain/reference/actions/',
	'/bruh-insights/': '/brain/',
	'/bruh-insights/quickstart/': '/brain/quickstart/',
	'/bruh-insights/how-it-works/': '/brain/ask/#insight-cards',
	'/bruh-insights/reference/': '/brain/reference/',
	'/bruh-insights/changelog/': '/brain/archive/bruh-insights-changelog/',
	// Pages folded into others when the app docs were rebuilt (November 2026).
	'/bruh-print/labels/': '/bruh-print/designer/',
	// The add-on's PLUGINS.md links here.
	'/bruh-minecraft/commands/': '/bruh-minecraft/command-generator/',
	// BRUH Garden's first name (December 2026).
	'/gardenrx/': '/bruh-garden/',
	'/gardenrx/quickstart/': '/bruh-garden/quickstart/',
	'/gardenrx/guide/': '/bruh-garden/guide/',
	'/gardenrx/home-assistant/': '/bruh-garden/home-assistant/',
	'/gardenrx/changelog/': '/bruh-garden/changelog/',
	// Igor installs by itself now (December 2026).
	'/igor/from-techo5/': '/igor/devices/#move-from-techo5',
	// Igor's first address (December 2026).
	'/openigor/': '/igor/',
	'/openigor/quickstart/': '/igor/quickstart/',
	'/openigor/devices/': '/igor/devices/',
	'/openigor/settings/': '/igor/settings/',
	'/openigor/panels/': '/igor/panels/',
	'/openigor/voice/': '/igor/voice/',
	'/openigor/home-assistant/': '/igor/home-assistant/',
	'/openigor/reference/': '/igor/reference/',
	'/openigor/changelog/': '/igor/changelog/',
};

// brAIn's docs were 77 pages and are 16 (December 2026). Every page that went
// has a line here, pointing at the section of the page that took it in, so a
// link from the add-on, a forum post or a bookmark still lands on the answer.
const retiredBrainPages = {
	'first-ten-minutes': 'quickstart/#your-first-ten-minutes',
	'everything': '',
	'straight-answers': 'safety/#straight-answers',
	'updating-and-removing': 'quickstart/#updating',
	'troubleshooting': 'help/',
	'support': 'help/',
	'reflexes-and-thoughts': 'safety/#reflexes-and-thoughts',
	'features': 'safety/#the-four-switches',
	'compare': 'safety/#straight-answers',
	'checks': 'watch/#house-checks',
	'resident': 'watch/',
	'needs-you': 'watch/#needs-you',
	'findings': 'watch/#needs-you',
	'notifications': 'watch/#notifications',
	'self-healing': 'watch/#self-healing',
	'playbooks': 'watch/#emergency-playbooks',
	'terminal': 'ask/',
	'insights': 'ask/#insight-cards',
	'ideas': 'ask/#insight-cards',
	'activity': 'ask/#timeline',
	'learning': 'memory/#learning',
	'measurements': 'memory/#measurements',
	'climate': 'memory/#heating-and-climate',
	'upkeep': 'memory/#upkeep',
	'actions': 'reference/actions/',
	'automations': 'automate/',
	'proposals': 'automate/#suggestions',
	'intents': 'automate/#rules-and-one-offs',
	'scenes': 'automate/#scenes',
	'replay': 'automate/#replay',
	'power-tools': 'reference/actions/',
	'morph/quickstart': 'morph/#quick-start',
	'morph/using': 'morph/',
	'morph/tell-brain': 'morph/#tell-brain',
	'morph/home-assistant-dashboards': 'morph/#on-home-assistant-dashboards',
	'morph/learning': 'morph/#how-it-learns',
	'morph/settings': 'morph/#settings',
	'esphome': 'apps/#esphome',
	'music-assistant': 'apps/#music-assistant',
	'how-brain-controls-ha': 'under-the-hood/#how-brain-controls-home-assistant',
	'mcp': 'reference/tools/#mcp-tools',
	'cli': 'reference/tools/#cli',
	'doctor': 'under-the-hood/#deep-check',
	'corpus': 'under-the-hood/#corpus',
	'development-loop': 'under-the-hood/#development-loop',
	'reference/options': 'reference/#options',
	'reference/panel': 'reference/#panel-settings',
	'reference/entities-and-events': 'reference/#entities',
	'reference/commands-and-tools': 'reference/tools/',
	'reference/files-and-ports': 'reference/#files-and-ports',
	'reference/permissions-and-privacy': 'reference/#permissions-and-privacy',
	'glossary': 'reference/#glossary',
	'power-tools/areas-and-floors': 'reference/actions/',
	'power-tools/labels': 'reference/actions/',
	'power-tools/entities': 'reference/actions/',
	'power-tools/devices-and-integrations': 'reference/actions/',
	'power-tools/helpers': 'reference/actions/',
	'power-tools/zones-and-persons': 'reference/actions/',
	'power-tools/blueprints-and-statistics': 'reference/actions/',
	'power-tools/dashboards': 'reference/actions/',
	'power-tools/users': 'reference/actions/',
	'power-tools/diagnostics-and-repairs': 'reference/actions/',
	'power-tools/system': 'reference/actions/',
};
for (const [from, to] of Object.entries(retiredBrainPages)) {
	retiredAppUrls[`/brain/${from}/`] = `/brain/${to}`;
}

const powerToolsPages = [
	'areas-and-floors',
	'labels',
	'entities',
	'devices-and-integrations',
	'helpers',
	'zones-and-persons',
	'blueprints-and-statistics',
	'dashboards',
	'users',
	'diagnostics-and-repairs',
];

for (const page of powerToolsPages) {
	retiredAppUrls[`/bruh-claude/power-tools/${page}/`] =
		'/brain/reference/actions/';
}

// Projects used to be filed by three sections — `/smart-home-projects/`,
// `/home-projects/`, `/lab-projects/` — with a `3d-prints/` sub-section under
// two of them, so a project's URL encoded both what it was for and how it was
// made. Every project now lives at `/projects/<folder>/`, flat, because the
// category is frontmatter: re-filing a project is a one-line edit and the link
// people saved still works. These are in the wild — in YouTube descriptions,
// in the GitHub READMEs, in bookmarks — so every one of them keeps working.
const retiredProjectUrls = {
	'/smart-home-projects/bruh-playhouse/': 'playhouse',
	'/smart-home-projects/hype-button/': 'hype-button',
	'/smart-home-projects/irrigation-system/': 'irrigation-system',
	'/smart-home-projects/smart-candlet/': 'smart-candle',
	'/home-projects/beautiful-childproof-doorknob/': 'childproof-doorknob',
	'/home-projects/tablet-wall-mount/': 'tablet-wall-mount',
	'/home-projects/led-light-for-lawnmower/': 'lawnmower-led-light',
	'/home-projects/3d-prints/couch-cupholder/': 'couch-cupholder',
	'/lab-projects/50ml-tube-mixer/': '50ml-tube-mixer',
	'/lab-projects/96-well-plate-inverter/': '96-well-plate-inverter',
	'/lab-projects/cellcube-bioreactor-controller/': 'cellcube-bioreactor-controller',
	'/lab-projects/peristaltic-dosing-pump/': 'peristaltic-dosing-pump',
	'/lab-projects/3d-prints/10ml-syringe-puller/': 'syringe-puller',
	'/lab-projects/3d-prints/15ml-tube-megarack/': '15ml-tube-megarack',
	'/lab-projects/3d-prints/bsc-bottle-holder/': 'bsc-bottle-holder',
	'/lab-projects/3d-prints/lab-tape-dispenser-clip/': 'tape-dispenser-clip',
	'/lab-projects/3d-prints/tube-rack-for-cedex-bioht/': 'cedex-tube-rack',
	'/lab-projects/3d-prints/uv-flashlight/': 'uv-flashlight',
};

// Where a folder's URL lands in this build. A page that is built is the
// answer; a hidden one lands on the Project Library, which lists a hidden
// project's files, rather than a
// 404, because every one of these was a live page at some point. When a
// hidden page is finished and its `draft:` comes off, its URL starts landing
// on it again by itself.
const bySlug = new Map(readProjects().map((p) => [p.slug, p]));
const isBuilt = (p) => p.guide && (showDrafts || !p.draft);
function landing(slug) {
	const p = bySlug.get(slug);
	if (!p) return '/projects/';
	if (isBuilt(p)) return pagePath(p);
	return '/projects/';
}

const projectRedirects = {
	// The project list moved to /projects/ when the parts got a library.
	'/project-list/': '/projects/',
	// Smart Home Fundamentals was an essay that dated fast and fit none of the
	// four sections; its address goes home.
	'/smart-home-fundamentals/': '/',
	// The two old "3D prints" index pages were link lists of printed parts.
	'/home-projects/3d-prints/overview/': '/projects/',
	'/lab-projects/3d-prints/overview/': '/projects/',
	// The 3D parts library lived at /parts/ for a day before it became the
	// Project Library at /projects/; its addresses go there.
	'/parts/': '/projects/',
	// The Honda cupholder was removed in December 2026; both of its addresses
	// go to the Project Library.
	'/projects/honda-cupholder/': '/projects/',
	'/parts/honda-cupholder/': '/projects/',
	// The UniFi camera mount was removed in December 2026.
	'/projects/unifi-camera-mount/': '/projects/',
	'/parts/unifi-camera-mount/': '/projects/',
	// The COB panel bracket is the lawnmower light's, and its page became a
	// section of that build's in December 2026.
	'/projects/cob-panel-mount/': landing('lawnmower-led-light'),
	'/parts/cob-panel-mount/': landing('lawnmower-led-light'),
	// Stock ESPHome configs for off-the-shelf Sonoff devices, removed in
	// December 2026: ESPHome's own device library has them.
	'/projects/sonoff-s20/': '/projects/',
	'/projects/sonoff-s31/': '/projects/',
	'/projects/sonoff-rf-bridge/': '/projects/',
	...Object.fromEntries(Object.entries(retiredProjectUrls).map(([from, slug]) => [from, landing(slug)])),
};
// Every part's /parts/<folder>/ from its day there, and on the live site every
// hidden page's /projects/<folder>/, which were live until drafted pages ended.
for (const p of bySlug.values()) {
	if (p.kind === 'part') projectRedirects[`/parts/${p.slug}/`] = landing(p.slug);
	if (!isBuilt(p)) projectRedirects[`/projects/${p.slug}/`] = landing(p.slug);
}

// The page ids of one app's docs, without its release notes: brAIn's alone are
// half as long again as everything that explains it.
const docsOf = (slug) =>
	readdirSync(`apps/${slug}`, { recursive: true })
		.map((file) => file.split('\\').join('/'))
		.filter((file) => /\.mdx?$/.test(file) && !/(^|\/)_|^changelog\.|^archive\//.test(file))
		.map((file) => `${slug}/${file.replace(/\.mdx?$/, '')}`.replace(/\/index$/, ''));

// https://astro.build/config
export default defineConfig({
	// The host the site is actually served from. The bare domain answers with a
	// redirect to this one, and a link-preview crawler that is handed a
	// redirecting image URL often draws no image at all — so the canonical URL,
	// the sitemap and every og: tag are built on the `www` host.
	site: 'https://www.bruhautomation.com',
	output: 'static',
	// Every <Image> and every Markdown picture gets a srcset. Without it a
	// project photo went out at the camera's own 6000 px, 600 KB to 1.5 MB
	// each, to fill a 230 px gallery slot. A few breakpoints keep the build
	// quick; 2400 covers a full-width photo on a 2x screen.
	image: {
		layout: 'constrained',
		breakpoints: [480, 800, 1200, 1600, 2400],
		responsiveStyles: false,
	},
	adapter: vercel({
		webAnalytics: { enabled: true }
	}),
	// The repo is sorted by project: `projects/` and `apps/` hold the words,
	// pictures and files; `site/` holds the machinery that renders them.
	srcDir: './site',
	publicDir: './site/public',
	// On the `apps` stage the project URLs have nothing to land on, so they are
	// dropped rather than pointed at a missing page, and the root goes to the
	// add-on docs — the reason the site is up at that stage.
	redirects: { ...retiredAppUrls, ...projectRedirects },
	integrations: [
		compactTables(),
		starlight({
			// The pages live outside src/content/docs (see site/content.config.ts), and
			// Starlight only turns `:::note` and `:::caution` into boxes in folders it
			// is told about. Without this they print as plain paragraphs.
			markdown: {
				// That setting would also put a link icon beside every heading.
				headingLinks: false,
				processedDirs: ['projects', 'apps', 'site/content/docs'],
			},
			plugins: [
				starlightImageZoom(),
				// The docs as plain text for AI assistants: /llms.txt is the index,
				// with one file per app, because an assistant handed the whole
				// site answers about the wrong one.
				starlightLlmsTxt({
					description:
						'Docs for the BRUH Automation apps for Home Assistant (brAIn and the apps around it), for Acapella Studio and Keepers, and for a library of smart home builds and 3D printed parts.',
					details:
						'Each app is separate, with its own options and version. To answer about one, read the set with its name. Every app for Home Assistant installs from https://github.com/bruhautomation/BRUH-HA-Apps.',
					customSets: [
						...PRODUCTS.map((p) => ({
							label: p.name,
							description: p.blurb,
							paths: docsOf(p.slug),
						})),
						{ label: LIBRARY.label, description: LIBRARY.blurb, paths: ['projects/*'] },
					],
					// The per-app files keep their line breaks, notes and folded parts.
					minify: { whitespace: false, note: false, tip: false, details: false },
					promote: ['apps', 'brain', 'brain/quickstart'],
					demote: ['**/changelog', 'changelog', 'whats-new', 'brain/archive/**'],
					exclude: ['**/changelog', 'changelog', 'whats-new', 'brain/archive/**', '404'],
				}),
			],
			title: 'BRUH Automation',
			editLink: { baseUrl: 'https://github.com/bruhautomation/bruhautomation3/edit/main/' },
			lastUpdated: true,
			pagefind: { ranking: SEARCH_RANKING },
			routeMiddleware: './site/routeData.ts',
			components: {
				ThemeSelect: './site/components/ThemeToggle.astro',
				// Adds the site version to the header, linking to /changelog/.
				// The changelog is not in the sidebar: a "what changed on the
				// docs site" page does not deserve the same weight as the
				// projects people come here for.
				SocialIcons: './site/components/SocialIcons.astro',
				// The title, plus the part sheet (model, size, print settings,
				// downloads) on every 3D printed part's page.
				PageTitle: './site/components/PageTitle.astro',
				// The default footer, plus a "something missing or wrong?" line
				// on brAIn's pages that leads to Getting help.
				Footer: './site/components/Footer.astro',
			},
			logo: {
				dark: './site/assets/bruh-logo-light.svg',
				light: './site/assets/bruh-logo-dark.svg',
				replacesTitle: true,
			},
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/bruhautomation' },
				{ icon: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@BRUHAutomation1' },
			],
			customCss: [
				'./site/styles/custom.css',
				'./site/styles/brain.css',
			],
			head: [
				// The sidebar group icons, generated above from the sidebar's own
				// running order so the two can never drift apart again.
				{ tag: 'style', content: sidebarIconCss },
				// The favicon is the BRUH lockup, cut from the same vector as the
				// header wordmark. Starlight emits the SVG link itself; this is
				// the fallback for anything that won't take an SVG icon, and for
				// the bare `/favicon.ico` request a browser makes anyway.
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '32x32' } },
				// iOS composites a home-screen icon onto an opaque tile of its
				// own choosing; this is a deliberate one instead of a guess. It
				// is drawn square, because iOS rounds it again on the way in.
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
				{
					tag: 'link',
					attrs: { rel: 'alternate', type: 'application/rss+xml', title: "What's new in the BRUH apps", href: '/whats-new/feed.xml' },
				},
				// Vercel Web Analytics. This is the same script the
				// `@vercel/analytics` package loads at runtime and nothing else —
				// on a static multi-page site there is no client router to hook,
				// so the package buys a dependency and a build step to arrive at
				// this one tag. Served by Vercel itself at the edge, so it 404s
				// harmlessly in local dev and on any other host.
				//
				// The package's own Astro component was tried first and does not
				// work here: it renders a `<vercel-analytics>` custom element
				// whose client `<script>` never made it into the bundle, so the
				// element shipped on every page with nothing to define it. That
				// failure is silent — no error, no request — which is the whole
				// reason to prefer a tag you can see in `view-source`.
				{ tag: 'script', attrs: { src: '/_vercel/insights/script.js', defer: true } },
				// Amazon OneLink. Product links are written once, tagged for the US
				// store (`brau01-20`); this rewrites them per reader to whichever
				// Amazon marketplace actually ships to them. Without it a reader in
				// the UK follows a link to amazon.com and is told the item cannot be
				// delivered — most of the audience for a 3D print is not in the US.
				// `defer` because it only rewrites anchors already in the document.
				{
					tag: 'script',
					attrs: {
						src: 'https://z-na.amazon-adsystem.com/widgets/onejs?MarketPlace=US&adInstanceId=brau01-20',
						defer: true,
					},
				},
				// Note: no global `description` meta — every page (docs frontmatter,
				// index.astro, command-generator.astro) sets its own, so a global one
				// here would emit a duplicate <meta name="description"> on every page.
				{
					tag: 'meta',
					attrs: {
						property: 'og:type',
						content: 'website',
					},
				},
				{
					tag: 'meta',
					attrs: {
						property: 'og:site_name',
						content: 'BRUH Automation',
					},
				},
				{
					tag: 'meta',
					attrs: {
						property: 'og:image',
						// The fallback. A docs page replaces it with its own card:
						// see site/routeData.ts and site/og.mjs.
						content: 'https://www.bruhautomation.com/og/home.jpg',
					},
				},
				{
					tag: 'meta',
					attrs: {
						property: 'og:image:width',
						content: '1200',
					},
				},
				{
					tag: 'meta',
					attrs: {
						property: 'og:image:height',
						content: '630',
					},
				},
				{
					tag: 'meta',
					attrs: {
						property: 'og:image:alt',
						content: 'BRUH Automation — smart home, maker, and lab projects',
					},
				},
				{
					tag: 'meta',
					attrs: {
						name: 'twitter:card',
						content: 'summary_large_image',
					},
				},
				{
					tag: 'meta',
					attrs: {
						name: 'twitter:site',
						content: '@braborern',
					},
				},
				{
					tag: 'meta',
					attrs: {
						name: 'theme-color',
						content: '#1e90ff',
					},
				},
				{
					tag: 'meta',
					attrs: {
						name: 'apple-mobile-web-app-capable',
						content: 'yes',
					},
				},
			],
			sidebar: [
				// Three sections. The logo goes home.
				libraryLink,
				{
					label: APPS.label,
					collapsed: true,
					// All apps, what changed in them, then brAIn (the others plug into it), then A–Z.
					items: [
						{ label: 'All apps', slug: 'apps' },
						{ label: "What's New", slug: 'whats-new' },
						{
							label: 'Igor',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'igor' },
								{ label: 'Quick Start', slug: 'igor/quickstart' },
								{ label: "What's What", slug: 'igor/whats-what' },
								{ label: 'Devices & Installing', slug: 'igor/devices' },
								{ label: 'Google Home Hub', slug: 'igor/nest-hub', badge: { text: 'In development', variant: 'caution' } },
								{ label: 'iPad & Android Apps', slug: 'igor/tablet-apps' },
								{ label: 'Compared With Others', slug: 'igor/compare' },
								{ label: 'Changing Settings', slug: 'igor/settings' },
								{ label: 'Panels', slug: 'igor/panels' },
								{ label: 'Faces, Themes & Sounds', slug: 'igor/customize' },
								{ label: 'Voice, Intercom & Music', slug: 'igor/voice' },
								{ label: 'Home Assistant', slug: 'igor/home-assistant' },
								{ label: 'Reference', slug: 'igor/reference' },
								{ label: 'Privacy', slug: 'igor/privacy' },
								{ label: 'Changelog', slug: 'igor/changelog' },
							],
						},
						{
							label: 'brAIn',
							items: [
								// One level, in the order someone meets it: what it does, what to
								// ask, getting it running, then one page per thing it does. It was
								// 77 pages in ten groups, and nobody could find the page they were
								// on. The look-up pages are the only group, and it starts shut.
								{ label: 'Overview', slug: 'brain' },
								{ label: 'Things to Ask It', slug: 'brain/examples' },
								{ label: 'Get Started', slug: 'brain/quickstart' },
								{ label: 'Notice & Fix', slug: 'brain/watch' },
								{ label: 'Ask & Insights', slug: 'brain/ask' },
								{ label: 'Memory & Learning', slug: 'brain/memory' },
								{ label: 'Automate', slug: 'brain/automate' },
								{ label: 'Voice', slug: 'brain/voice' },
								{ label: 'Morph Dashboard', slug: 'brain/morph' },
								{ label: 'Other Apps & Devices', slug: 'brain/apps' },
								{ label: 'Safety & Straight Answers', slug: 'brain/safety' },
								{ label: 'Help', slug: 'brain/help' },
								{
									label: 'Reference',
									collapsed: true,
									items: [
										{ label: 'Options, Entities & Glossary', slug: 'brain/reference' },
										{ label: 'Actions, Triggers & Conditions', slug: 'brain/reference/actions' },
										{ label: 'MCP Tools & CLI', slug: 'brain/reference/tools' },
										{ label: 'Under the Hood', slug: 'brain/under-the-hood' },
										{ label: 'Changelog', slug: 'brain/changelog' },
									],
								},
							],
						},
						{
							label: 'BRUH Bambu Studio',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-bambu-studio' },
								{ label: 'Quick Start', slug: 'bruh-bambu-studio/quickstart' },
								{ label: 'Printing & Jobs', slug: 'bruh-bambu-studio/printing' },
								{ label: 'Designing Parts with brAIn', slug: 'bruh-bambu-studio/design' },
								{ label: 'Print Failure Detection', slug: 'bruh-bambu-studio/failure-detection' },
								{ label: 'The Studio', slug: 'bruh-bambu-studio/studio' },
								{ label: 'Home Assistant Integration', slug: 'bruh-bambu-studio/home-assistant' },
								{ label: 'Voice & brAIn', slug: 'bruh-bambu-studio/voice' },
								{ label: 'Reference', slug: 'bruh-bambu-studio/reference' },
								{ label: 'Troubleshooting', slug: 'bruh-bambu-studio/troubleshooting' },
								{ label: 'Changelog', slug: 'bruh-bambu-studio/changelog' },
							],
						},
						{
							label: 'BRUH Books',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-books' },
								{ label: 'Quick Start', slug: 'bruh-books/quickstart' },
								{ label: 'Reading & the Shelf', slug: 'bruh-books/guide' },
								{ label: 'Make a Book', slug: 'bruh-books/make-a-book' },
								{ label: 'Changelog', slug: 'bruh-books/changelog' },
							],
						},
						{
							label: 'BRUH Boxes',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'boxes' },
								{ label: 'Quick Start', slug: 'boxes/quickstart' },
								{ label: 'Using Boxes', slug: 'boxes/guide' },
								{ label: 'Home Assistant & brAIn', slug: 'boxes/home-assistant' },
								{ label: 'Changelog', slug: 'boxes/changelog' },
							],
						},
						{
							label: 'BRUH BRight',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bright' },
								{ label: 'Quick Start', slug: 'bright/quickstart' },
								{ label: 'Light Map, Lab & Calibration', slug: 'bright/light-map' },
								{ label: 'Effects', slug: 'bright/effects' },
								{ label: 'How a Show Is Built', slug: 'bright/shows' },
								{ label: 'Manual Mode', slug: 'bright/manual' },
								{ label: 'Parties', slug: 'bright/parties' },
								{ label: 'Reference', slug: 'bright/reference' },
								{ label: 'Changelog', slug: 'bright/changelog' },
							],
						},
						{
							label: 'BRUH Browser',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-browser' },
								{ label: 'Quick Start', slug: 'bruh-browser/quickstart' },
								{ label: 'Errands & Purchases', slug: 'bruh-browser/guide' },
								{ label: 'Changelog', slug: 'bruh-browser/changelog' },
							],
						},
						{
							label: 'BRUH Cast',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-cast' },
								{ label: 'Quick Start', slug: 'bruh-cast/quickstart' },
								{ label: 'Using Cast', slug: 'bruh-cast/guide' },
								{ label: 'Design Room Controls', slug: 'bruh-cast/layouts' },
								{ label: 'Home Assistant & brAIn', slug: 'bruh-cast/home-assistant' },
								{ label: 'Changelog', slug: 'bruh-cast/changelog' },
							],
						},
						{
							label: 'BRUH Cooking',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-cooking' },
								{ label: 'Quick Start', slug: 'bruh-cooking/quickstart' },
								{ label: 'Cooking with It', slug: 'bruh-cooking/guide' },
								{ label: 'Entities, Services & Options', slug: 'bruh-cooking/reference' },
								{ label: 'Changelog', slug: 'bruh-cooking/changelog' },
							],
						},
						{
							label: 'BRUH Garden',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-garden' },
								{ label: 'Quick Start', slug: 'bruh-garden/quickstart' },
								{ label: 'Using BRUH Garden', slug: 'bruh-garden/guide' },
								{ label: 'Cards, Sensors & Services', slug: 'bruh-garden/home-assistant' },
								{ label: 'Changelog', slug: 'bruh-garden/changelog' },
							],
						},
						{
							label: 'BRUH Minecraft',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-minecraft' },
								{ label: 'Quick Start', slug: 'bruh-minecraft/quickstart' },
								{ label: 'Add-on Browser', slug: 'bruh-minecraft/addons' },
								{ label: 'Bedrock Players', slug: 'bruh-minecraft/bedrock' },
								{ label: 'The Companion & BRUH Sight', slug: 'bruh-minecraft/companion' },
								{ label: 'Worlds & Backups', slug: 'bruh-minecraft/worlds' },
								{ label: 'Home Assistant Integration', slug: 'bruh-minecraft/home-assistant' },
								{ label: 'Command Generator', link: '/bruh-minecraft/command-generator/' },
								{ label: 'Reference', slug: 'bruh-minecraft/reference' },
								{ label: 'Changelog', slug: 'bruh-minecraft/changelog' },
							],
						},
						{
							label: 'BRUH Photos',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-photos' },
								{ label: 'Quick Start', slug: 'bruh-photos/quickstart' },
								{ label: 'Albums & Settings', slug: 'bruh-photos/guide' },
								{ label: 'Home Assistant', slug: 'bruh-photos/home-assistant' },
								{ label: 'Changelog', slug: 'bruh-photos/changelog' },
							],
						},
						{
							label: 'BRUH Print',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-print' },
								{ label: 'Quick Start', slug: 'bruh-print/quickstart' },
								{ label: 'Quick & the Designer', slug: 'bruh-print/designer' },
								{ label: 'Templates', slug: 'bruh-print/templates' },
								{ label: 'Rolls, Stock & Twin Turbo', slug: 'bruh-print/rolls' },
								{ label: 'Dashboard Card', slug: 'bruh-print/card' },
								{ label: 'Reference', slug: 'bruh-print/reference' },
								{ label: 'Changelog', slug: 'bruh-print/changelog' },
							],
						},
						{
							label: 'BRUH Task Manager',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-task-manager' },
								{ label: 'Quick Start', slug: 'bruh-task-manager/quickstart' },
								{ label: 'Guide & Reference', slug: 'bruh-task-manager/guide' },
								{ label: 'Changelog', slug: 'bruh-task-manager/changelog' },
							],
						},
						{
							label: 'BRUH Twinkly',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'bruh-twinkly' },
								{ label: 'Quick Start', slug: 'bruh-twinkly/quickstart' },
								{ label: 'Looks & Memory', slug: 'bruh-twinkly/guide' },
								{ label: 'Home Assistant & brAIn', slug: 'bruh-twinkly/home-assistant' },
								{ label: 'Changelog', slug: 'bruh-twinkly/changelog' },
							],
						},
					],
				},
				// Desktop software whose docs do live here (under `apps/`,
				// published at `/acapella-studio/` and `/keepers/`).
				{
					label: OTHER_PROJECTS.label,
					collapsed: true,
					items: [
						{
							label: 'Acapella Studio',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'acapella-studio' },
								{ label: 'Quick Start', slug: 'acapella-studio/quickstart' },
								{ label: 'User Guide', slug: 'acapella-studio/guide' },
								{ label: 'Writing & AI Tools', slug: 'acapella-studio/ai-tools' },
								{ label: 'Shortcuts & Troubleshooting', slug: 'acapella-studio/reference' },
								{ label: 'Changelog', slug: 'acapella-studio/changelog' },
								{ label: 'Download', link: 'https://github.com/bruhautomation/acapella-studio/releases/latest' },
							],
						},
						{
							label: 'Keepers',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'keepers' },
								{ label: 'Quick Start', slug: 'keepers/quickstart' },
								{ label: 'User Guide', slug: 'keepers/guide' },
								{ label: 'Shortcuts & Troubleshooting', slug: 'keepers/reference' },
								{ label: 'Changelog', slug: 'keepers/changelog' },
								{ label: 'Download', link: 'https://github.com/bruhautomation/Keepers/releases/latest' },
							],
						},
					],
				},
				// Finished sites that document themselves, so they are links out.
				// Those open in the same tab and carry no external marker, which
				// is what every other off-site link here does.
				{
					label: WEBSITES.label,
					collapsed: true,
					items: WEBSITE_LIST.map((w) => ({ label: w.name, link: w.href })),
				},
				// Dev-only: in-development (draft) pages, visible under `npm run dev`,
				// omitted from production builds. See `showDrafts` at the top.
				...(showDrafts && draftProjects.length > 0
					? [
							{
								label: 'Hidden drafts',
								badge: { text: 'Dev only', variant: 'caution' },
								items: draftProjects,
							},
						]
					: []),
				// The site's own changelog is deliberately NOT here. It is
				// reached from the version number in the header (see the
				// SocialIcons override) — a page about what changed on the
				// docs site does not belong beside the projects.
			],
		}),
	],
});
