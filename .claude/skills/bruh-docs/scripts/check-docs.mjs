#!/usr/bin/env node
/**
 * check-docs.mjs — the mechanical half of reviewing a docs page.
 *
 *   node check-docs.mjs                  every page on the site
 *   node check-docs.mjs apps/brain       only pages under a folder
 *   node check-docs.mjs README.md        one file (works in any repository)
 *   node check-docs.mjs --style …        also warn about filler and sales words
 *
 * Run from the repository root. Errors exit 1; warnings never do.
 *
 * Checks, per page: `title` and `description` frontmatter, a description that
 * breaks YAML, a second H1, skipped heading levels, relative links, images and
 * imports that point at nothing, internal links to pages that do not exist,
 * anchors that no heading produces, images with no alt text.
 *
 * It reads no config and runs no build, so it is quick and knows nothing about
 * redirects: a link to a retired address is reported as missing, which is the
 * right answer for a link written today.
 *
 * What it cannot check: whether the page is true, and whether it reads well.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const args = process.argv.slice(2);
const STYLE = args.includes('--style');
const targets = args.filter((a) => !a.startsWith('--'));
const CWD = process.cwd();

// The site's three content roots and how a file becomes a URL. Mirrors
// site/content.config.ts; if that changes, this does.
const IS_SITE = existsSync('site/content.config.ts');
const PAGE_PATTERNS = [
	// A folder whose README says `kind: part` is published under /parts/.
	[/^projects\/([^/]+)\/index\.mdx?$/, (m) => `${isPart(m[1]) ? 'parts' : 'projects'}/${m[1]}`],
	[/^apps\/((?:[^/]+\/)*)([^_/][^/]*)\.mdx?$/, (m) => m[1] + m[2]],
	[/^site\/content\/docs\/((?:[^/]+\/)*)([^_/][^/]*)\.mdx?$/, (m) => m[1] + m[2]],
];

function isPart(slug) {
	const readme = join('projects', slug, 'README.md');
	if (!existsSync(readme)) return false;
	const head = readFileSync(readme, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
	return /^kind:\s*part\s*$/m.test(head);
}

const FILLER = [
	'simply', 'obviously', 'of course', 'as you can see', 'please note', 'note that',
	"it's worth noting", 'in order to', 'leverage', 'utilize', 'seamless', 'seamlessly',
	'robust', 'powerful', 'effortless', 'effortlessly', 'blazing', 'delve', 'easy', 'easily',
];

const findings = [];
const report = (level, file, line, message) => findings.push({ level, file, line, message });

function* walk(dir) {
	for (const entry of readdirSync(dir)) {
		if (entry === 'node_modules' || entry.startsWith('.')) continue;
		const path = join(dir, entry);
		if (statSync(path).isDirectory()) yield* walk(path);
		else if (/\.mdx?$/.test(entry)) yield path;
	}
}

function routeOf(file) {
	if (!IS_SITE) return null;
	const rel = relative(CWD, resolve(file)).split('\\').join('/');
	for (const [re, toId] of PAGE_PATTERNS) {
		const m = rel.match(re);
		if (!m) continue;
		if (m[1]?.split('/').some((part) => part.startsWith('_'))) return null;
		const id = toId(m).replace(/(^|\/)index$/, '$1').replace(/\/$/, '');
		return id === '' ? '/' : `/${id}/`;
	}
	return null;
}

/** The same slugs Starlight makes: github-slugger. */
function slugger() {
	const seen = new Map();
	return (text) => {
		const base = text
			.toLowerCase()
			.replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
			.replace(/ /g, '-');
		const n = seen.get(base) ?? 0;
		seen.set(base, n + 1);
		return n ? `${base}-${n}` : base;
	};
}

const plain = (heading) =>
	heading
		.replace(/<[^>]+>/g, '')
		.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[`*~]/g, '')
		// `_emphasis_`, but not the underscore in `bright.party_mode`.
		.replace(/(^|\s)_([^_]+)_(?=\s|$)/g, '$1$2')
		.trim();

/** Split a file into frontmatter and body lines, with code fences blanked. */
function read(file) {
	const raw = readFileSync(file, 'utf8').split(/\r?\n/);
	let bodyStart = 0;
	const front = {};
	if (raw[0] === '---') {
		const end = raw.indexOf('---', 1);
		if (end > 0) {
			bodyStart = end + 1;
			for (let i = 1; i < end; i++) {
				const m = raw[i].match(/^([A-Za-z][\w-]*):\s*(.*)$/);
				if (m) front[m[1]] = { value: m[2], line: i + 1 };
			}
		}
	}
	const lines = raw.map((l, i) => (i < bodyStart ? '' : l));
	let fence = null;
	for (let i = bodyStart; i < lines.length; i++) {
		const m = lines[i].match(/^\s*(`{3,}|~{3,})/);
		if (fence) {
			if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = null;
			lines[i] = '';
		} else if (m) {
			fence = m[1];
			lines[i] = '';
		} else if (!/^#{1,6}\s/.test(lines[i])) {
			// Inline code is not prose and not a link. Headings keep theirs:
			// the code is part of the anchor.
			lines[i] = lines[i].replace(/`[^`]*`/g, (s) => ' '.repeat(s.length));
		}
	}
	return { front, lines, hasFrontmatter: bodyStart > 0 };
}

function anchorsOf(lines) {
	const slug = slugger();
	const anchors = new Set();
	for (const line of lines) {
		const h = line.match(/^#{1,6}\s+(.+?)\s*#*$/);
		if (h) anchors.add(slug(plain(h[1])));
		for (const m of line.matchAll(/\bid=["']([^"']+)["']/g)) anchors.add(m[1]);
	}
	return anchors;
}

// ── The map of what exists ────────────────────────────────────────────────
const pages = new Map(); // route → { file, anchors, opaque }
const prefixes = []; // routes made by dynamic .astro pages
if (IS_SITE) {
	for (const root of ['projects', 'apps', 'site/content/docs']) {
		if (!existsSync(root)) continue;
		for (const file of walk(root)) {
			const route = routeOf(file);
			if (!route) continue;
			const { lines } = read(file);
			// A page that draws headings from components or data has anchors
			// this script cannot see.
			const opaque = lines.some((l) => /^import .*\.(astro|mjs|json)['"]/.test(l));
			pages.set(route, { file, anchors: anchorsOf(lines), opaque });
		}
	}
	const walkAstro = (dir, base) => {
		for (const entry of readdirSync(dir)) {
			const path = join(dir, entry);
			if (statSync(path).isDirectory()) walkAstro(path, `${base}${entry}/`);
			else if (entry.includes('[')) prefixes.push(base);
			else if (/\.astro$/.test(entry)) {
				const name = entry.replace(/\.astro$/, '');
				pages.set(name === 'index' ? base : `${base}${name}/`, { file: path, anchors: new Set(), opaque: true });
			}
		}
	};
	if (existsSync('site/pages')) walkAstro('site/pages', '/');
}

function checkInternal(file, line, target) {
	const [path, hash] = target.split('#');
	if (path && existsSync(join('site/public', path))) return;
	if (path && /\.[a-z0-9]{2,5}$/i.test(path)) {
		// A file the build makes (a share card, a model synced into public/).
		if (!prefixes.some((p) => path.startsWith(p)) && !path.startsWith('/models/')) {
			report('warn', file, line, `${path} is not in site/public — check it is produced by the build`);
		}
		return;
	}
	let route = path || routeOf(file);
	if (!route) return;
	if (!route.endsWith('/')) {
		report('warn', file, line, `link ${path} has no trailing slash`);
		route += '/';
	}
	const page = pages.get(route);
	if (!page) {
		if (prefixes.some((p) => p !== '/' && route.startsWith(p))) return;
		report('error', file, line, `link to ${route} — no such page (moved or retired?)`);
		return;
	}
	if (hash && !page.anchors.has(hash)) {
		report(page.opaque ? 'warn' : 'error', file, line,
			`anchor #${hash} not found on ${route}` + (page.opaque ? ' (the page builds some headings from components; check by eye)' : ''));
	}
}

function checkFile(file) {
	const { front, lines, hasFrontmatter } = read(file);
	const route = routeOf(file);
	const isPage = route !== null;
	const dir = dirname(file);

	if (isPage) {
		if (!front.title?.value) report('error', file, 1, 'no `title` in frontmatter');
		const d = front.description;
		if (!d?.value) report('error', file, 1, 'no `description` — it is the search snippet and the link preview');
		else {
			if (!/^['"|>]/.test(d.value) && /:\s/.test(d.value)) {
				report('error', file, d.line, 'unquoted `description` contains ": " — invalid YAML, quote the whole value');
			}
			const length = d.value.replace(/^['"]|['"]$/g, '').length;
			if (length < 50) report('warn', file, d.line, `description is ${length} characters — say what the page lets the reader do`);
		}
	} else if (hasFrontmatter === false && /README\.md$/i.test(file)) {
		if (!lines.some((l) => /^#\s/.test(l))) report('warn', file, 1, 'README has no top-level heading');
	}

	let previous = isPage ? 1 : 0;
	const text = lines.join('\n');
	lines.forEach((line, i) => {
		const n = i + 1;
		const h = line.match(/^(#{1,6})\s+\S/);
		if (h) {
			const level = h[1].length;
			if (isPage && level === 1) report('error', file, n, 'body has an H1 — `title` is already the H1');
			if (previous && level > previous + 1) report('warn', file, n, `heading jumps from h${previous} to h${level}`);
			previous = level;
		}

		const links = [
			...[...line.matchAll(/(!?)\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map((m) => ({ image: m[1] === '!', label: m[2], target: m[3] })),
			...[...line.matchAll(/\b(?:href|src)=["']([^"'{}]+)["']/g)].map((m) => ({ target: m[1], html: true })),
		];
		for (const { image, label, target, html } of links) {
			if (image && !label.trim()) report('warn', file, n, `image ${target} has no alt text`);
			if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target) || target.includes('{')) continue;
			if (target.startsWith('#')) {
				if (!isPage && !/README\.md$/i.test(file)) continue;
				if (!anchorsOf(lines).has(target.slice(1)) && !lines.some((l) => /^import .*\.(astro|mjs|json)['"]/.test(l))) {
					report('error', file, n, `anchor ${target} not found on this page`);
				}
			} else if (target.startsWith('/')) {
				if (IS_SITE && (isPage || html)) checkInternal(file, n, target);
			} else {
				const path = decodeURIComponent(target.split('#')[0].split('?')[0]);
				if (path && !existsSync(join(dir, path))) {
					report('error', file, n, `${target} — nothing at that path, relative to this file`);
				}
			}
		}

		const imp = line.match(/^import\s.*?from\s+['"](\.{1,2}\/[^'"]+)['"]/);
		if (imp && !existsSync(join(dir, imp[1].split('?')[0]))) {
			report('error', file, n, `import ${imp[1]} — no such file`);
		}

		if (STYLE) {
			for (const word of FILLER) {
				if (new RegExp(`(^|[^\\w-])${word}([^\\w-]|$)`, 'i').test(line)) {
					report('warn', file, n, `"${word}" — cut it, or say the concrete thing`);
				}
			}
		}
	});

	for (const m of text.matchAll(/<(Image|img)\b([^>]*)>/g)) {
		if (!/\balt=/.test(m[2])) {
			report('warn', file, text.slice(0, m.index).split('\n').length, `<${m[1]}> has no alt attribute`);
		}
	}
}

// ── Run ───────────────────────────────────────────────────────────────────
const files = [];
const roots = targets.length
	? targets
	: IS_SITE
		? ['projects', 'apps', 'site/content/docs'].filter((root) => existsSync(root))
		: ['.'];
for (const target of roots) {
	if (!existsSync(target)) {
		console.error(`check-docs: nothing at ${target}`);
		process.exit(2);
	}
	if (statSync(target).isDirectory()) {
		for (const file of walk(target)) {
			// With no target, a project's README is the repository's business,
			// not the site's; name it to have it checked.
			if (targets.length || !IS_SITE || routeOf(file)) files.push(file);
		}
	} else files.push(target);
}
for (const file of files) checkFile(file);

const errors = findings.filter((f) => f.level === 'error');
const warnings = findings.filter((f) => f.level === 'warn');
for (const f of [...errors, ...warnings]) {
	console.log(`${f.level === 'error' ? 'ERROR' : 'warn '} ${relative(CWD, resolve(f.file))}:${f.line}  ${f.message}`);
}
console.log(`\nchecked ${files.length} file(s): ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
