// Which part of the site a page belongs to, and what to call it away from there.
//
// Nine apps have a page titled "Quick Start". Under that app's name in the
// sidebar it is clear; in a search result, a browser tab or a search engine it
// is one of nine identical lines. `fullTitle` is the name for those places. The
// page's own heading stays short, with the app above it (see PageTitle.astro).
import { APPS, APP_LIST, LIBRARY, OTHER_PROJECTS, SOFTWARE_LIST } from './catalog.mjs';

/** Every product with its own docs section: the Home Assistant apps, then the software. */
export const PRODUCTS = [
	...APP_LIST.map((p) => ({ ...p, section: { label: APPS.label, href: '/apps/' } })),
	...SOFTWARE_LIST.map((p) => ({ ...p, section: { label: OTHER_PROJECTS.label } })),
];

/** The product a page documents, or undefined. */
export const productOf = (id) => PRODUCTS.find((p) => p.slug === id.split('/')[0]);

/** A page's title with the product it belongs to, when the title does not say. */
export function fullTitle(id, title) {
	if (id === 'changelog') return 'Site Changelog';
	const product = productOf(id);
	if (!product || id === product.slug) return title;
	// "Using Boxes" already says BRUH Boxes.
	if (new RegExp(`\\b${product.name.replace('BRUH ', '')}\\b`).test(title)) return title;
	return `${title} · ${product.name}`;
}

/** The links that lead to a page, outermost first, without the page itself. */
export function crumbs(id) {
	if (/^projects\/./.test(id)) return [{ label: LIBRARY.label, href: '/projects/' }];
	const product = productOf(id);
	if (!product || id === product.slug) return product?.section.href ? [product.section] : [];
	const own = { label: product.name, href: product.href };
	return product.section.href ? [product.section, own] : [own];
}

/**
 * What people type for a page that does not use those words often itself, given
 * to site search by PageTitle.astro and weighted in site/ranking.mjs. An app's
 * front page is mostly pictures, so its inner pages, which repeat the words,
 * outrank it. Add a line when a search comes back with the wrong page first.
 */
const SEARCH_WORDS = {
	apps: 'install add-on repository url',
	brain: 'claude ai',
	'brain/morph': 'dashboard',
	'brain/quickstart': 'install brain claude',
	bright: 'light show music lights',
	'bruh-photos': 'google photos icloud shared album sync photo frame',
	'bruh-print': 'label printer',
	keepers: 'photo culling picker sort photos blurry',
	openigor: 'openigor open igor hey igor alexa replacement echo dot echo show wall tablet voice assistant intercom',
	'projects/couch-cupholder': 'cup holder',
};

/** The extra search words for a page, or undefined. */
export const searchWords = (id) => SEARCH_WORDS[id];

// Where each product's docs say what to do when it goes wrong. One without a
// line here has no such section yet, and its pages offer only the other two.
const TROUBLESHOOTING = {
	'acapella-studio': '/acapella-studio/reference/#troubleshooting',
	boxes: '/boxes/guide/#troubleshooting',
	bright: '/bright/reference/#when-nothing-plays',
	'bruh-bambu-studio': '/bruh-bambu-studio/troubleshooting/',
	'bruh-books': '/bruh-books/guide/#troubleshooting',
	'bruh-browser': '/bruh-browser/guide/#troubleshooting',
	'bruh-cast': '/bruh-cast/guide/#troubleshooting',
	'bruh-cooking': '/bruh-cooking/reference/#troubleshooting',
	'bruh-garden': '/bruh-garden/guide/#troubleshooting',
	'bruh-minecraft': '/bruh-minecraft/quickstart/#fix-a-first-install-problem',
	'bruh-photos': '/bruh-photos/guide/#troubleshooting',
	'bruh-print': '/bruh-print/reference/#troubleshooting',
	'bruh-task-manager': '/bruh-task-manager/guide/#troubleshooting',
	'bruh-twinkly': '/bruh-twinkly/guide/#troubleshooting',
	keepers: '/keepers/reference/#troubleshooting',
	openigor: '/openigor/reference/#troubleshooting',
};

/** Where to go when a product's page did not answer the question (Footer.astro). */
export function helpFor(product) {
	const own = product.repo; // software with a repository of its own
	const repo = `https://github.com/bruhautomation/${own ?? 'BRUH-HA-Apps'}`;
	return {
		fix: TROUBLESHOOTING[product.slug],
		report: own ? `${repo}/issues/new/choose` : `${repo}/issues/new?template=bug_report.yml&addon=${encodeURIComponent(product.name)}`,
		ask: own ? undefined : `${repo}/discussions/new?category=q-a`,
	};
}
