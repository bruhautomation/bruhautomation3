// The link-preview card for a page: what a chat app, a forum or a social feed
// draws when someone pastes a URL from this site.
//
// Every page used to share one image that said "BRUH Automation" and nothing
// else, so a link to the multisensor and a link to brAIn's changelog looked the
// same. A card is drawn per page instead, at build time: which part of the site
// it is, the page's own title and description, and the project's photo or the
// app's icon when there is one.
//
// Drawn with satori (layout → SVG) and resvg (SVG → pixels) rather than a
// headless browser or sharp's text renderer, because both of those draw with
// whatever fonts the build machine happens to have. Satori is handed the font
// file, so the card is the same on Vercel as it is on a laptop.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { APP_LIST, APPS, CATEGORIES, readProjects } from './catalog.mjs';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const require = createRequire(import.meta.url);
const font = (weight) =>
	readFileSync(require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`));
const fonts = [400, 600, 800].map((weight) => ({
	name: 'Inter',
	data: font(weight),
	weight,
	style: 'normal',
}));

const root = process.cwd();
const dataUri = (buffer, mime) => `data:${mime};base64,${buffer.toString('base64')}`;
const logo = dataUri(readFileSync(join(root, 'site/assets/bruh-logo-light.svg')), 'image/svg+xml');

const projects = new Map(readProjects().map((p) => [p.slug, p]));
const categoryLabel = new Map(CATEGORIES.map((c) => [c.id, c.label]));
const apps = new Map(APP_LIST.map((a) => [a.slug, a]));

/** The file name a page's card is served under: `/og/<name>.jpg`. */
export function ogName(id) {
	return id === '' ? 'index' : id;
}

/**
 * A project's photo: the first picture its guide shows, which is the one the
 * author chose to lead with, or else the first file in its `images/` folder.
 */
function projectPhoto(slug) {
	const dir = join(root, 'projects', slug);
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

/** Which part of the site a page belongs to, and the picture that goes with it. */
function context(id) {
	const [first, second] = id.split('/');
	if (first === 'parts' && projects.has(second)) {
		// A part with no photo yet still has a picture: its render.
		const render = join(root, 'projects', second, 'render', 'hero.webp');
		return { eyebrow: '3D Parts Library', photo: projectPhoto(second) ?? (existsSync(render) ? render : null) };
	}
	if (first === 'parts') return { eyebrow: '3D Parts Library' };
	if (first === 'projects' && projects.has(second)) {
		const project = projects.get(second);
		return { eyebrow: categoryLabel.get(project.category) ?? 'Projects', photo: projectPhoto(second) };
	}
	if (apps.has(first)) {
		const app = apps.get(first);
		const icon = join(root, 'site/public', app.icon);
		return {
			eyebrow: second ? `${APPS.label} · ${app.name}` : APPS.label,
			icon: existsSync(icon) ? icon : null,
		};
	}
	if (first === 'acapella-studio') return { eyebrow: second ? 'Acapella Studio' : 'Desktop app' };
	return { eyebrow: 'Smart home, 3D prints and lab builds' };
}

const el = (type, style, children, props = {}) => ({ type, props: { style, children, ...props } });

/** Cut text to a length a card can hold, on a word boundary. */
function clip(text, max) {
	if (!text || text.length <= max) return text ?? '';
	return `${text.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:.\s]+$/, '')}…`;
}

/**
 * Render one card as a JPEG buffer.
 *
 * @param {{ id: string, title: string, description?: string }} page
 */
export async function renderOgImage({ id, title, description }) {
	const { eyebrow, photo, icon } = context(id);

	// Satori takes PNG and JPEG, not WebP, so pictures are re-encoded on the way in.
	const photoUri = photo
		? dataUri(
				await sharp(photo).rotate().resize(480, OG_HEIGHT, { fit: 'cover' }).jpeg({ quality: 85 }).toBuffer(),
				'image/jpeg'
			)
		: null;
	const iconUri = icon
		? dataUri(await sharp(icon).resize(160, 160).png().toBuffer(), 'image/png')
		: null;

	const titleText = clip(title, 70);
	const titleSize = titleText.length > 44 ? 56 : titleText.length > 26 ? 68 : 84;

	const text = el(
		'div',
		{
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'space-between',
			flex: 1,
			padding: '64px 64px 56px 72px',
		},
		[
			el('div', { display: 'flex', flexDirection: 'column' }, [
				el('div', { display: 'flex', alignItems: 'center', marginBottom: 28 }, [
					...(iconUri
						? [el('img', { width: 72, height: 72, borderRadius: 16, marginRight: 24 }, undefined, { src: iconUri })]
						: []),
					el(
						'div',
						{ fontSize: 28, fontWeight: 600, color: '#4aa8ff', letterSpacing: '0.02em' },
						eyebrow
					),
				]),
				el(
					'div',
					{ fontSize: titleSize, fontWeight: 800, color: '#ffffff', lineHeight: 1.08, letterSpacing: '-0.02em' },
					titleText
				),
				el(
					'div',
					{ fontSize: 30, fontWeight: 400, color: '#aab4c3', lineHeight: 1.4, marginTop: 28 },
					clip(description, photoUri ? 120 : 170)
				),
			]),
			el('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
				el('img', { width: 290, height: 74 }, undefined, { src: logo }),
				el('div', { fontSize: 26, fontWeight: 600, color: '#6b7789' }, 'bruhautomation.com'),
			]),
		]
	);

	const card = el(
		'div',
		{
			display: 'flex',
			width: OG_WIDTH,
			height: OG_HEIGHT,
			backgroundColor: '#0d1117',
			backgroundImage: 'linear-gradient(135deg, #0d1117 0%, #111b2b 100%)',
			fontFamily: 'Inter',
			borderTop: '10px solid #1e90ff',
		},
		[
			text,
			...(photoUri
				? [el('img', { width: 480, height: OG_HEIGHT - 10, objectFit: 'cover' }, undefined, { src: photoUri })]
				: []),
		]
	);

	const svg = await satori(card, { width: OG_WIDTH, height: OG_HEIGHT, fonts });
	const png = new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH } }).render().asPng();
	return sharp(png).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
}
