// A project's photo: the picture the library card and the share card lead
// with. Kept apart from og.mjs so the library page can use it without loading
// the share-card renderer and its fonts.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readProjects } from './catalog.mjs';

const root = process.cwd();

/**
 * A project's photo: the first picture its guide shows, which is the one the
 * author chose to lead with, or else the first file in its `images/` folder.
 */
export function projectPhoto(slug) {
	const dir = join(root, 'projects', slug);
	// The README can name the picture to lead with (`hero:`), when the guide's
	// first picture is a sketch or a diagram rather than the thing itself.
	const hero = readProjects().find((p) => p.slug === slug)?.hero;
	if (hero && existsSync(join(dir, hero))) return join(dir, hero);
	const isPhoto = (file) => /\.(jpe?g|png|webp)$/i.test(file);
	for (const name of ['index.mdx', 'index.md']) {
		const guide = join(dir, name);
		if (!existsSync(guide)) continue;
		const source = readFileSync(guide, 'utf8');
		// A guide shows a picture either as markdown or as an imported file
		// handed to a component. Whichever appears first in the body wins.
		const imports = [...source.matchAll(/^import\s+(\w+)\s+from\s+'\.\/(images\/[^']+)';?$/gm)];
		const body = source.slice(imports.length ? imports.at(-1).index + imports.at(-1)[0].length : 0);
		const shown = [
			...[...body.matchAll(/\]\(\.\/(images\/[^)\s]+)\)/g)].map((m) => ({ at: m.index, file: m[1] })),
			...imports
				.map(([, ident, file]) => ({ at: body.search(new RegExp(`[={]\\s*${ident}\\b`)), file }))
				.filter((use) => use.at >= 0),
		]
			.filter((use) => isPhoto(use.file) && existsSync(join(dir, use.file)))
			.sort((x, y) => x.at - y.at)[0];
		if (shown) return join(dir, shown.file);
	}
	const images = join(dir, 'images');
	if (!existsSync(images)) return null;
	const first = readdirSync(images)
		.filter(isPhoto)
		.sort()[0];
	return first ? join(images, first) : null;
}

