// Every app's releases, read from the changelog pages themselves, for the
// What's New page, its feed and the front page. A changelog is written once, in
// `apps/<app>/changelog.mdx`, and nothing here has to be updated with it.
//
// It reads the `<Release version date>` blocks as text. A block with no date
// (old releases from before dates were kept) is left out.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PRODUCTS } from './sections.mjs';

/** "December 20 – 21, 2026" and "2026-12-21" both give the last day, in UTC. */
function lastDay(text) {
	const iso = text.match(/^\d{4}-\d{2}-\d{2}$/);
	if (iso) return new Date(`${text}T00:00:00Z`);
	const end = text.split('–').at(-1).trim();
	const month = end.match(/^[A-Z][a-z]+/)?.[0] ?? text.match(/^[A-Z][a-z]+/)?.[0];
	const rest = end.replace(/^[A-Z][a-z]+\s*/, '');
	const date = new Date(`${month} ${rest} UTC`);
	if (Number.isNaN(date.getTime())) throw new Error(`Unreadable release date: "${text}"`);
	return date;
}

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The inline Markdown a changelog line uses: code, bold, italic and links. */
export function inline(md) {
	return md
		.split(/(`[^`]+`)/)
		.map((part) =>
			part.startsWith('`')
				? `<code>${escape(part.slice(1, -1))}</code>`
				: escape(part)
						.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
						.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
						.replace(/\*(.+?)\*/g, '<em>$1</em>')
		)
		.join('');
}

/** The same line with the marks taken off, for places that draw plain text. */
export const plain = (md) => md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*+|`/g, '');

function read(product) {
	const file = join(process.cwd(), 'apps', product.slug, 'changelog.mdx');
	if (!existsSync(file)) return [];
	const source = readFileSync(file, 'utf8');
	const releases = [];
	for (const [, attrs, body] of source.matchAll(/<Release\s([^>]*)>([\s\S]*?)<\/Release>/g)) {
		const version = attrs.match(/version="([^"]+)"/)?.[1];
		const date = attrs.match(/date="([^"]+)"/)?.[1];
		if (!version || !date) continue;
		// What the release says about itself before its lists, if it does.
		const intro = body.split('<Changes')[0].trim().split(/\n\s*\n/)[0]?.replace(/\s+/g, ' ') ?? '';
		const items = [];
		for (const [, , list] of body.matchAll(/<Changes\s+type="([^"]+)">([\s\S]*?)<\/Changes>/g)) {
			for (const block of list.split(/^- /m).slice(1)) {
				// A nested list stays in the full notes.
				items.push(block.split(/\n\s*\n|\n\s+[-|]/)[0].replace(/\s+/g, ' ').trim());
			}
		}
		// The same anchor Release.astro gives the block.
		const anchor = version.toLowerCase().replace(/[^a-z0-9]+/g, '-');
		releases.push({ product, version, date, day: lastDay(date), intro, items, href: `/${product.slug}/changelog/#${anchor}` });
	}
	return releases;
}

/** Every dated release of every product, newest first. */
export function readReleases() {
	return PRODUCTS.flatMap(read).sort((a, b) => b.day - a.day);
}
