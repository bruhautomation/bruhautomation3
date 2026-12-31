// The project taxonomy, and the reader that turns the `projects/` folders into
// the sidebar, the project list and the landing page counts.
//
// A project's category lives in the frontmatter of its own README.md — one
// fact, one place, inside the folder it describes — so re-categorising is a
// one-line edit that never moves a file or changes a URL. Project URLs are flat
// (`/projects/<folder>/`) for the same reason: the category is metadata, not a
// path segment. Every project folder has a README (it is what GitHub shows when
// you open the folder); only the ones with a written guide also have an
// `index.md(x)`, and that is the only file the site publishes as a page.
//
// This module is imported by `astro.config.mjs` (to build the sidebar) and by
// the pages, so it is plain Node with no dependencies — the Astro content
// collection does not exist yet while the config is still being read.

import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Where every project folder lives.
 *
 * Resolved from the working directory, not from `import.meta.url`: the pages
 * that import this module are bundled into `dist/` before they run, so a path
 * relative to this file would point inside the build output. Astro is always
 * invoked from the repo root — by `npm run dev`, by `npm run build`, and by
 * Vercel — so the working directory is the one fixed point both callers share.
 */
export const PROJECTS_DIR = join(process.cwd(), 'projects');

/**
 * The five categories, in the order they appear everywhere on the site.
 *
 * They describe what a project is *for*, not how it was made — a 3D print is a
 * technique, not a category, and sorting by technique is what left one bucket
 * holding a doorknob, a router sled and a lab tube rack. How it was made is a
 * tag (`3d-print`, `esphome`, `arduino`, `laser-cut`), and a project can carry
 * as many of those as it needs.
 */
export const CATEGORIES = [
	{
		id: 'home-automation',
		label: 'Home Automation',
		blurb: 'Connected devices built with ESPHome and Home Assistant.',
		icon: `<path d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V10.5z"/><path d="M9 16.5a4 4 0 0 1 6 0"/><path d="M7.5 14a7 7 0 0 1 9 0"/><circle cx="12" cy="19" r="0.5" fill="currentColor"/>`,
	},
	{
		id: 'mounts-enclosures',
		label: 'Mounts & Enclosures',
		blurb: 'Mounts, brackets, and cases for gear you already own.',
		icon: `<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>`,
	},
	{
		id: 'around-the-house',
		label: 'Around the House',
		blurb: 'Fixes, organisers, and upgrades for everyday household annoyances.',
		icon: `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>`,
	},
	{
		id: 'workshop-garage',
		label: 'Workshop & Garage',
		blurb: 'Tool holders, jigs, and vehicle parts for the shop.',
		// A hammer, not a second wrench: Around the House already has the wrench,
		// and two entries with the same glyph read as one category split in half.
		icon: `<path d="M14.5 5.5 18 2l4 4-3.5 3.5-1.8-1.8-2.4 2.4-2-2 2.4-2.4z"/><path d="m13.3 8.7-9.6 9.6a1.7 1.7 0 0 0 2.4 2.4l9.6-9.6"/>`,
	},
	{
		id: 'lab-science',
		label: 'Lab & Science',
		blurb: 'Bench equipment and automation for the biotech lab.',
		icon: `<path d="M9 3h6v6l3 9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2l3-9V3z"/><line x1="8" y1="3" x2="16" y2="3"/><path d="M10 15h4"/>`,
	},
];

/**
 * Every Home Assistant app, in the order the site shows them. They live in the
 * BRUH-HA-Apps repository, unless an entry names its own in `repo`. The order: Igor, then brAIn (the others plug
 * into it), then the rest. The landing page, the /apps/ hub and the front-page count all read this list, so adding an app is one entry here
 * plus its docs folder under `apps/`.
 *
 * `shot` puts an app in the front page's showcase: a wide picture from the app's own `images/` folder, described by
 * `shotAlt`.
 *
 * `icon` is the add-on's own icon.png, resized into site/public/images/apps/.
 */
export const APP_LIST = [
	{
		slug: 'igor',
		name: 'Igor',
		tagline: 'Bring your old hardware back to life.',
		blurb:
			'Turns an old Echo or tablet into a Home Assistant voice assistant and wall panel: wake words on the device, room pages you draw yourself, an intercom, and every device set up from one page.',
		tags: ['Voice', 'Dashboard'],
		shot: 'family.webp',
		shotAlt: 'Igor on three devices: an aurora screensaver with the time, a living room panel with scenes, light sliders and music, and an Echo Dot with its ring lit',
		repo: 'igor', // installs from a repository of its own
	},
	{
		slug: 'brain',
		name: 'brAIn',
		tagline: 'Give your house a mind.',
		blurb:
			'Claude with the full run of Home Assistant — a dashboard that knows what matters right now and says why, a Resident that notices and investigates, one memory that learns your house, voice, chat and a real terminal.',
		tags: ['AI', 'Dashboard', 'Voice'],
		shot: 'overview-home-dark.webp',
		shotAlt: "brAIn's Home tab: the Morph dashboard, with the house summed up in a sentence and live controls for each room",
	},
	{
		slug: 'bright',
		name: 'BRUH BRight',
		tagline: 'Light shows that listen.',
		blurb:
			'Analyses your music once, choreographs LIFX bulbs over the LAN plus switch-driven party lights, and keeps the show in sync with the speaker.',
		tags: ['Lighting', 'Music'],
	},
	{
		slug: 'bruh-print',
		name: 'BRUH Print',
		tagline: 'Labels from anywhere in the house.',
		blurb:
			'A DYMO LabelWriter driver and full label designer in the sidebar, fill-in-the-blank templates, Twin Turbo roll selection and a Lovelace card.',
		tags: ['Printing', 'Organisation'],
	},
	{
		slug: 'bruh-minecraft',
		name: 'BRUH Minecraft',
		tagline: 'A server the whole family can run.',
		blurb:
			'Minecraft Java Edition with Bedrock cross-play, git-versioned worlds, a Modrinth add-on browser, an in-game brAIn companion and deep Home Assistant integration.',
		tags: ['Games', 'Family'],
		shot: 'panel-dashboard.webp',
		shotAlt: 'The BRUH Minecraft panel: a server online with two players, its performance and quick commands',
	},
	{
		slug: 'bruh-bambu-studio',
		name: 'BRUH Bambu Studio',
		tagline: 'Describe it. See it. Print it.',
		blurb:
			'Bambu Studio in your sidebar and Bambu Lab printers over the LAN — design a part with brAIn, slice, upload, start and watch prints from Home Assistant.',
		tags: ['3D printing', 'Maker'],
		shot: 'design.webp',
		shotAlt: 'A headphone hook designed by describing it, turning in 3D beside the conversation that made it',
	},
	{
		slug: 'bruh-garden',
		name: 'BRUH Garden',
		tagline: 'The right spray, on the right day.',
		blurb:
			'A spray decision engine for a home orchard and garden — crops, growth stages, weather, treatments, tank mixes, inventory and harvests — with dashboard cards.',
		tags: ['Garden', 'Planning'],
	},
	{
		slug: 'bruh-task-manager',
		name: 'BRUH Task Manager',
		tagline: 'What is my Home Assistant doing?',
		blurb:
			'CPU, memory, network and disk app by app — and, if you choose, process by process — with restart, stop and a runaway-app sensor.',
		tags: ['System'],
	},
	{
		slug: 'bruh-cooking',
		name: 'BRUH Cooking',
		tagline: 'Dinner, on cue.',
		blurb:
			'Breville+ and Sage appliances — Joule sous vide, Joule Turbo and the Joule Oven Air Fryer Pro — in Home Assistant and brAIn, with a panel that draws each one.',
		tags: ['Kitchen'],
		shot: 'overview-dark.webp',
		shotAlt: 'A Joule oven air frying and a sous vide cooking, each drawn with its temperature and time left',
	},
	{
		slug: 'bruh-browser',
		name: 'BRUH Browser',
		tagline: "brAIn's hands on the web.",
		blurb:
			'A real Chrome with Claude in Chrome, so brAIn can run errands on websites — and stop for your approval before anything is bought.',
		tags: ['AI'],
	},
	{
		slug: 'bruh-twinkly',
		name: 'BRUH Twinkly',
		tagline: 'Calm looks for your Twinkly tree.',
		blurb:
			'Slow twinkles, warm whites and classic colors for Twinkly lights, made in a simple editor and written into the lights\' own memory, so they keep playing with Home Assistant off.',
		tags: ['Lighting'],
		shot: 'looks.webp',
		shotAlt: 'Ten warm and cool white looks, each drawn on a small tree',
	},
	{
		slug: 'bruh-books',
		name: 'BRUH Books',
		tagline: 'The books your family makes, on every tablet.',
		blurb:
			'A bookshelf for homemade books: read-aloud video storybooks that wait for you to turn the page, picture-book PDFs with pages that turn, and a novel reader, served to any tablet at home.',
		tags: ['Family'],
	},
	{
		slug: 'boxes',
		name: 'BRUH Boxes',
		tagline: 'The whole house, in boxes.',
		blurb:
			'The projects around your house, each with a date, hours, a cost and steps. Add one in a line, drag it to another month, or work from a calendar, a to-do list, dashboard cards or brAIn.',
		tags: ['Planning'],
	},
	{
		slug: 'bruh-cast',
		name: 'BRUH Cast',
		tagline: 'Your dashboards, on any screen.',
		blurb:
			'Home Assistant dashboards on an Echo Show running TECHO5, a tablet, a TV or an old phone, by touch. Set up with one button or a six-digit code, and changed from automations or by asking brAIn.',
		tags: ['Dashboard'],
	},
	{
		slug: 'bruh-photos',
		name: 'BRUH Photos',
		tagline: 'Add a photo on your phone. It turns up at home.',
		blurb:
			"Copies a shared Google Photos or iCloud album into Home Assistant's media folder and keeps it in step. Paste the link; there is no account, sign-in or API key.",
		tags: ['Family', 'Media'],
	},
].map((app) => ({ ...app, href: `/${app.slug}/`, icon: `/images/apps/${app.slug}.webp` }));

/**
 * The Project Library: every published project, printed parts and builds
 * alike, at /projects/. A folder whose README says `kind: part` is a 3D printed
 * part, whose page opens with the part sheet; the library files everything by
 * its category.
 */
export const LIBRARY = {
	id: 'library',
	label: 'Project Library',
	blurb: 'Everything I have built, from printed parts to ESPHome devices, each with its files.',
	icon: `<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5"/><path d="M12 22V12"/>`,
};

/** The add-ons. Not a project category, but it sits beside them in the nav. */
export const APPS = {
	id: 'apps',
	label: 'Home Assistant Apps',
	blurb: `${APP_LIST.length} Home Assistant apps — Igor, brAIn, Morph, BRUH BRight, BRUH Print, Minecraft, Bambu Studio and more.`,
	icon: `<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>`,
};

/**
 * Software of mine that is not a Home Assistant app: Acapella Studio and
 * Keepers, desktop software whose docs live under `apps/` (published at
 * `/acapella-studio/` and `/keepers/`) but which is not in APP_LIST, the list behind the "Home Assistant apps"
 * counts and hub.
 */
export const OTHER_PROJECTS = {
	id: 'other-projects',
	label: 'Software',
	blurb: 'Free apps for Windows and Mac: Acapella Studio, for a cappella singers, and Keepers, for picking the good photos out of a folder.',
	icon: `<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 18v3"/><path d="M7 9h4"/><path d="M7 12h7"/>`,
};

/** The software in that section, in the shape of an APP_LIST entry. */
export const SOFTWARE_LIST = [
	{
		slug: 'acapella-studio',
		name: 'Acapella Studio',
		blurb: 'A free recording app for a cappella singers, on Windows and Mac.',
		href: '/acapella-studio/',
		repo: 'acapella-studio',
	},
	{
		slug: 'keepers',
		name: 'Keepers',
		blurb: 'A free app for picking the good photos out of a folder, on Windows and Mac.',
		href: '/keepers/',
		repo: 'Keepers',
	},
];

/**
 * Sites I have built that are neither software to install nor a build.
 * Each is a finished site that explains itself, so the sidebar entries are
 * links out and never pages here: a stub page for a site explained better on
 * its own is a second copy to keep true.
 */
export const WEBSITE_LIST = [
	{
		name: 'Endless',
		href: 'https://endless-devotional.vercel.app/',
		blurb: 'A family devotional pairing scientific wonders with Scripture.',
	},
	{
		name: 'Pray His Promises',
		href: 'https://prayhispromises.com/',
		blurb: 'Every promise God makes in Scripture, browsable by topic.',
	},
];

export const WEBSITES = {
	id: 'websites',
	label: "Sites I've Built",
	blurb: 'Endless, a family devotional, and Pray His Promises, every promise in Scripture by topic.',
	// An arrow leaving a box: everything under this heading goes off-site.
	icon: `<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h6"/>`,
};

/**
 * An icon's paths wrapped into a full SVG, as a CSS `url()` for `mask-image`.
 *
 * The same markup draws the card on the landing page and the glyph in the
 * sidebar. They were separate copies before, pinned to sidebar positions in a
 * stylesheet — so adding two categories silently slid every sidebar icon one
 * place along and pushed the Apps icon off the end entirely.
 */
export function iconMaskUrl(icon) {
	const svg =
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" ` +
		`stroke="currentColor" stroke-width="2" stroke-linecap="round" ` +
		`stroke-linejoin="round">${icon}</svg>`;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

/** Tag → display label. Tags say how a project was built. */
export const TAGS = {
	'3d-print': '3D Print',
	esphome: 'ESPHome',
	'home-assistant': 'Home Assistant',
	arduino: 'Arduino',
	'laser-cut': 'Laser Cut',
	nextion: 'Nextion',
	electronics: 'Electronics',
};

/**
 * Minimal frontmatter reader: top-level `key: value` pairs only, which is all
 * the sidebar needs. Indented lines (Starlight's `hero:` block, for example)
 * belong to the key above them and are skipped.
 */
function readFrontmatter(file) {
	const raw = readFileSync(file, 'utf8');
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!match) return {};
	const data = {};
	for (const line of match[1].split(/\r?\n/)) {
		const pair = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
		if (!pair) continue; // indented or blank — part of the value above
		let [, key, value] = pair;
		value = value.trim().replace(/\s+#.*$/, '');
		if (value === '') data[key] = '';
		else if (value === 'true' || value === 'false') data[key] = value === 'true';
		else if (value.startsWith('[')) {
			data[key] = value
				.replace(/^\[|\]$/g, '')
				.split(',')
				.map((v) => v.trim().replace(/^['"]|['"]$/g, ''))
				.filter(Boolean);
		} else data[key] = value.replace(/^['"]|['"]$/g, '');
	}
	return data;
}

/**
 * Extensions that make a folder worth visiting: something to print, cut, flash
 * or open in CAD. Images and the README don't count — a project list saying
 * "files" about a folder holding a README is the list telling you something
 * false, and it is the one sentence on that page a reader acts on.
 */
const BUILDABLE = ['.stl', '.step', '.stp', '.f3d', '.yaml', '.yml', '.ino', '.h', '.cpp', '.dxf', '.svg', '.hmi', '.fzz'];

/** Whether the folder holds anything buildable, at any depth. */
function hasBuildableFiles(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (entry.name === 'images') continue;
		const path = join(dir, entry.name);
		if (entry.isDirectory()) {
			if (hasBuildableFiles(path)) return true;
		} else if (BUILDABLE.some((ext) => entry.name.toLowerCase().endsWith(ext))) {
			return true;
		}
	}
	return false;
}

/** The `# Heading` and the paragraph under it, for a README with no guide. */
function readHeadings(file) {
	const body = readFileSync(file, 'utf8').replace(/^---[\s\S]*?\n---\n/, '');
	const title = body.match(/^#\s+(.+)$/m)?.[1]?.trim();
	const summary = body
		.split(/\r?\n/)
		.slice(body.split(/\r?\n/).findIndex((l) => l.startsWith('# ')) + 1)
		.find((l) => l.trim() && !l.startsWith('#'))
		?.trim();
	return { title, summary };
}

/**
 * Every project folder, as `{ slug, kind, title, summary, category, tags,
 * status, guide, draft, files, render }`.
 *
 * `kind` is `part` for a 3D printed part, whose page opens with the part
 * sheet, and `project` for everything else. Both are at `/projects/<folder>/`
 * and in the Project Library. It is a line in the README like the category, so
 * moving something between the two is a one-line edit that moves no file.
 *
 * `guide` is true when the folder has an `index.md(x)`, which is the only thing
 * that makes it a page on the site; the rest are source files people find
 * through the project list and read on GitHub. A project whose README is
 * missing or has no known `category` throws — a project that quietly vanishes
 * from the sidebar is worse than a build that stops and says which folder.
 */
export function readProjects() {
	const projects = [];
	for (const slug of readdirSync(PROJECTS_DIR, { withFileTypes: true })
		.filter((e) => e.isDirectory())
		.map((e) => e.name)
		.sort()) {
		const readme = join(PROJECTS_DIR, slug, 'README.md');
		if (!existsSync(readme)) {
			throw new Error(`projects/${slug}: every project folder needs a README.md.`);
		}

		const meta = readFrontmatter(readme);
		if (!CATEGORY_IDS.includes(meta.category)) {
			throw new Error(
				`projects/${slug}/README.md needs \`category:\` set to one of ` +
					`${CATEGORY_IDS.join(', ')} (got ${JSON.stringify(meta.category)}).`
			);
		}

		// A guide's own frontmatter wins for title and summary, so the sidebar
		// entry and the page heading can never disagree.
		const guideFile = ['index.mdx', 'index.md']
			.map((name) => join(PROJECTS_DIR, slug, name))
			.find(existsSync);
		const guide = guideFile ? readFrontmatter(guideFile) : null;
		const fallback = readHeadings(readme);

		if (meta.kind && !KINDS.includes(meta.kind)) {
			throw new Error(`projects/${slug}/README.md has kind: ${meta.kind}; it must be one of ${KINDS.join(', ')}.`);
		}

		projects.push({
			slug,
			kind: meta.kind || 'project',
			// The STL the library draws, when the largest one is not it.
			render: meta.render || '',
			// The picture the library card leads with, when the guide's first
			// picture is not the right one (a path inside the folder).
			hero: meta.hero || '',
			// What that picture shows, for the top of a printed part's page.
			heroAlt: meta.heroAlt || '',
			title: guide?.title || fallback.title || slug,
			summary: guide?.description || fallback.summary || '',
			category: meta.category,
			tags: Array.isArray(meta.tags) ? meta.tags : [],
			status: meta.status || 'complete',
			guide: Boolean(guideFile),
			// Hidden on the live site, shown on Vercel previews and in local dev.
			// A page is either ready and published, or not ready and hidden;
			// there is no published-but-unfinished middle any more.
			draft: guide?.draft === true,
			// Kept as a record: the hardware it is built on has moved on.
			archived: guide ? 'archive' in guide : false,
			files: hasBuildableFiles(join(PROJECTS_DIR, slug)),
		});
	}
	return projects;
}

/**
 * Projects grouped into `CATEGORIES` order, titles A–Z within a group. Empty
 * categories are dropped — a heading with nothing under it is a dead end.
 */
export function groupByCategory(projects) {
	return CATEGORIES.map((category) => ({
		...category,
		projects: projects
			.filter((p) => p.category === category.id)
			.sort((a, b) => a.title.localeCompare(b.title)),
	})).filter((group) => group.projects.length > 0);
}

/** `project` for builds, `part` for 3D printed parts in the parts library. */
export const KINDS = ['project', 'part'];

/**
 * The library's first filter: how much there is to a thing. A guide walks
 * through a whole build (which may well include printed parts); a part is one
 * file to print. `kind:` in the README picks one.
 */
export const KIND_LABELS = {
	project: { id: 'guides', label: 'Guides', one: 'Guide' },
	part: { id: 'parts', label: 'Parts', one: 'Part' },
};

/** A folder's page on the site: every kind lives at /projects/<folder>/. */
export function pagePath(project) {
	return `/projects/${project.slug}/`;
}

/** The folder on GitHub: where the files are, whether or not there is a page. */
export function folderUrl(project) {
	return `${REPO_URL}/tree/main/projects/${project.slug}`;
}

/** Where a project is read: its page if it has a published one, its folder if not. */
export function projectHref(project) {
	return project.guide && !project.draft ? pagePath(project) : folderUrl(project);
}

export const REPO_URL = 'https://github.com/bruhautomation/bruhautomation3';
