// The What's New page as an RSS feed.
import type { APIRoute } from 'astro';
import { inline, readReleases } from '../../releases.mjs';

const ITEMS = 50;
const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = ({ site }) => {
	const url = (path: string) => new URL(path, site).href;
	// A reader shows the notes away from the site, so their links are spelled out.
	const html = (md: string) => inline(md).replace(/href="\//g, `href="${url('/')}`);

	const items = readReleases()
		.slice(0, ITEMS)
		.map((r) => {
			const body = `${r.intro ? `<p>${html(r.intro)}</p>` : ''}<ul>${r.items.map((i) => `<li>${html(i)}</li>`).join('')}</ul>`;
			return `<item>
<title>${xml(`${r.product.name} ${r.version}`)}</title>
<link>${xml(url(r.href))}</link>
<guid>${xml(url(r.href))}</guid>
<pubDate>${r.day.toUTCString()}</pubDate>
<description>${xml(body)}</description>
</item>`;
		});

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>What's new in the BRUH apps</title>
<link>${url('/whats-new/')}</link>
<atom:link href="${url('/whats-new/feed.xml')}" rel="self" type="application/rss+xml"/>
<description>New releases of brAIn, the other BRUH apps for Home Assistant, Acapella Studio and Keepers.</description>
<language>en</language>
${items.join('\n')}
</channel>
</rss>
`,
		{ headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } }
	);
};
