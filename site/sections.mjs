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
