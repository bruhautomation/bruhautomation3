// Points each page's link-preview tags at its own card (site/og.mjs) instead of
// the one site-wide image the Starlight `head` config sets for every page, and
// puts the app's name in the title of its inner pages: "Quick Start" alone is
// the title of nine pages here (site/sections.mjs).
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { ogName } from './og.mjs';
import { crumbs, fullTitle, productOf } from './sections.mjs';

export const onRequest = defineRouteMiddleware((context) => {
	const { entry, head, pagination } = context.locals.starlightRoute;
	if (!entry || entry.id === '404') return;

	const image = new URL(`/og/${ogName(entry.id)}.jpg`, context.site).href;
	const title = fullTitle(entry.id, entry.data.title);
	const alt = entry.data.description ? `${title} — ${entry.data.description}` : `${title} — BRUH Automation`;

	for (const tag of head) {
		if (tag.tag === 'title') tag.content = `${title} | BRUH Automation`;
		if (tag.tag !== 'meta') continue;
		if (tag.attrs?.property === 'og:title') tag.attrs.content = title;
		if (tag.attrs?.property === 'og:image') tag.attrs.content = image;
		if (tag.attrs?.property === 'og:image:alt') tag.attrs.content = alt;
	}
	// X reads og:image, but several chat apps only draw the large card when the
	// twitter:* pair is spelled out.
	head.push(
		{ tag: 'meta', attrs: { name: 'twitter:image', content: image } },
		{ tag: 'meta', attrs: { name: 'twitter:image:alt', content: alt } }
	);

	// The sidebar runs one app into the next, so an app's first page offered the
	// app before's Changelog as "Previous". An app's pages lead only to its own.
	const product = productOf(entry.id);
	for (const side of ['prev', 'next'] as const) {
		const href = pagination[side]?.href;
		if (product && href && productOf(href.replace(/^\//, '')) !== product) pagination[side] = undefined;
	}

	// The way here, for search engines, which draw it in place of the URL.
	const trail = [...crumbs(entry.id), { label: entry.data.title, href: `/${entry.id}/` }];
	if (trail.length > 1) {
		head.push({
			tag: 'script',
			attrs: { type: 'application/ld+json' },
			content: JSON.stringify({
				'@context': 'https://schema.org',
				'@type': 'BreadcrumbList',
				itemListElement: trail.map((c, i) => ({
					'@type': 'ListItem',
					position: i + 1,
					name: c.label,
					item: new URL(c.href, context.site).href,
				})),
			}).replace(/</g, '\\u003c'),
		});
	}
});
