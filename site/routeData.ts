// Points each page's link-preview tags at its own card (site/og.mjs) instead of
// the one site-wide image the Starlight `head` config sets for every page.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { ogName } from './og.mjs';

export const onRequest = defineRouteMiddleware((context) => {
	const { entry, head } = context.locals.starlightRoute;
	if (!entry || entry.id === '404') return;

	const image = new URL(`/og/${ogName(entry.id)}.jpg`, context.site).href;
	const alt = entry.data.description
		? `${entry.data.title} — ${entry.data.description}`
		: `${entry.data.title} — BRUH Automation`;

	for (const tag of head) {
		if (tag.tag !== 'meta') continue;
		if (tag.attrs?.property === 'og:image') tag.attrs.content = image;
		if (tag.attrs?.property === 'og:image:alt') tag.attrs.content = alt;
	}
	// X reads og:image, but several chat apps only draw the large card when the
	// twitter:* pair is spelled out.
	head.push(
		{ tag: 'meta', attrs: { name: 'twitter:image', content: image } },
		{ tag: 'meta', attrs: { name: 'twitter:image:alt', content: alt } }
	);
});
