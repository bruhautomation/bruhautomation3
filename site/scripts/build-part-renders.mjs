/**
 * Renders every 3D printed part's model into the pictures the parts library
 * shows: `projects/<slug>/render/hero.webp`, one still, and
 * `projects/<slug>/render/spin.webp`, a turntable strip of FRAMES frames that
 * the library plays when a card is hovered.
 *
 * Why pictures and not a live viewer on every card: the library lists every
 * part at once, and a WebGL context per card would download every STL (some
 * are megabytes) before anyone has chosen one. A still is a few kilobytes, the
 * strip loads only on hover, and the part's own page still has the viewer you
 * can spin by hand.
 *
 * It needs a browser with WebGL, so it is NOT part of the site build: run it
 * after adding or changing a part's STL, and commit what it writes, the way
 * build-cad-previews.py is run for CAD.
 *
 *   npm install --no-save playwright && npx playwright install chromium   # once
 *   node site/scripts/build-part-renders.mjs            # every part
 *   node site/scripts/build-part-renders.mjs couch-cupholder   # one part
 *
 * A build whose README names a `render:` model is drawn too, for a CAD hero.
 *
 * Which model is drawn: the README's `render:` file if it names one, else the
 * part's largest STL in `models/` (or `preview/`), which is nearly always the
 * part itself rather than a clip or an insert.
 */

import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import sharp from 'sharp';
import { readProjects } from '../catalog.mjs';

const ROOT = process.cwd();
const FRAMES = 24;
const HERO = { width: 1200, height: 900 };
const FRAME = { width: 400, height: 300 };
// The viewer's own colour (StlViewer.astro), so a card and the page it opens
// show the same object.
const COLOR = '#1e90ff';

const require = createRequire(import.meta.url);
let chromium;
try {
	({ chromium } = require('playwright'));
} catch {
	console.error('build-part-renders: needs Playwright. Run `npm install --no-save playwright` first.');
	process.exit(2);
}

const only = process.argv.slice(2);
// A build is rendered only when named, and only if its README names a `render:`
// model: its CAD then stands in as the hero until there is a photo.
const parts = readProjects().filter((p) =>
	only.length ? only.includes(p.slug) && (p.kind === 'part' || p.render) : p.kind === 'part' || p.render,
);

function heroModel(part) {
	const dir = join(ROOT, 'projects', part.slug);
	const candidates = [];
	for (const sub of ['models', 'preview']) {
		const folder = join(dir, sub);
		if (!existsSync(folder)) continue;
		for (const name of readdirSync(folder)) {
			if (name.toLowerCase().endsWith('.stl')) {
				candidates.push({ path: `projects/${part.slug}/${sub}/${name}`, name, size: statSync(join(folder, name)).size, sub });
			}
		}
	}
	if (part.render) {
		const named = candidates.find((c) => c.name === part.render && c.sub === 'models') ?? candidates.find((c) => c.name === part.render);
		if (!named) throw new Error(`projects/${part.slug}/README.md names render: ${part.render}, which is not in models/ or preview/.`);
		return named.path;
	}
	// models/ wins over preview/: it is the author's own export.
	const pool = candidates.some((c) => c.sub === 'models') ? candidates.filter((c) => c.sub === 'models') : candidates;
	return pool.sort((a, b) => b.size - a.size)[0]?.path;
}

// A file server over the repo, so the page can import three from node_modules
// and fetch the STL. Bound to loopback, gone when the script ends.
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.stl': 'model/stl' };
const server = createServer((req, res) => {
	const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[/\\]+/, '');
	if (path === 'render.html') {
		res.writeHead(200, { 'content-type': 'text/html' });
		return res.end(PAGE);
	}
	const file = join(ROOT, path);
	if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) {
		res.writeHead(404);
		return res.end();
	}
	res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
	res.end(readFileSync(file));
});

const PAGE = `<!doctype html><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<body style="margin:0;background:transparent">
<script type="module">
import * as THREE from 'three';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

window.render = async (url, color, size, frames) => {
	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
	renderer.setPixelRatio(1);
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.setClearColor(0x000000, 0);

	const geometry = new STLLoader().parse(await (await fetch(url)).arrayBuffer());
	// STL files are Z-up, as the slicer has them; the scene is Y-up.
	geometry.rotateX(-Math.PI / 2);
	geometry.computeBoundingBox();
	const box = geometry.boundingBox;
	const centre = box.getCenter(new THREE.Vector3());
	geometry.translate(-centre.x, -centre.y, -centre.z);
	geometry.computeBoundingSphere();
	const radius = geometry.boundingSphere.radius;

	const scene = new THREE.Scene();
	const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.05 }));
	scene.add(mesh);
	scene.add(new THREE.HemisphereLight(0xffffff, 0x2a3442, 1.3));
	const key = new THREE.DirectionalLight(0xffffff, 2.4);
	key.position.set(1.2, 2, 1.6);
	scene.add(key);
	const rim = new THREE.DirectionalLight(0xbfe0ff, 1.1);
	rim.position.set(-1.6, 0.6, -1.4);
	scene.add(rim);

	const shots = [];
	for (const s of [size.hero, ...Array(frames).fill(size.frame)]) {
		renderer.setSize(s.width, s.height, false);
		const camera = new THREE.PerspectiveCamera(30, s.width / s.height, radius / 100, radius * 20);
		const fit = radius / Math.sin(THREE.MathUtils.degToRad(15)) * 1.04;
		const i = shots.length - 1; // -1 for the still
		const turn = i < 0 ? THREE.MathUtils.degToRad(35) : (i / frames) * Math.PI * 2 + THREE.MathUtils.degToRad(35);
		const elevation = THREE.MathUtils.degToRad(24);
		camera.position.set(Math.sin(turn) * Math.cos(elevation) * fit, Math.sin(elevation) * fit, Math.cos(turn) * Math.cos(elevation) * fit);
		camera.lookAt(0, 0, 0);
		key.position.copy(camera.position).add(new THREE.Vector3(radius, radius * 2, 0));
		renderer.render(scene, camera);
		shots.push(renderer.domElement.toDataURL('image/png'));
	}
	const s = box.getSize(new THREE.Vector3());
	return { shots, size: [s.x, s.z, s.y] };
};
window.ready = true;
</script>`;

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`${base}/render.html`);
await page.waitForFunction(() => window.ready === true);

const png = (dataUrl) => Buffer.from(dataUrl.split(',')[1], 'base64');
let done = 0;
for (const part of parts) {
	const model = heroModel(part);
	if (!model) {
		console.log(`  skip ${part.slug}: no STL to draw`);
		continue;
	}
	const { shots } = await page.evaluate(
		([url, color, size, frames]) => window.render(url, color, size, frames),
		[`/${model}`, COLOR, { hero: HERO, frame: FRAME }, FRAMES]
	);
	const out = join(ROOT, 'projects', part.slug, 'render');
	mkdirSync(out, { recursive: true });
	await sharp(png(shots[0])).webp({ quality: 82, alphaQuality: 90 }).toFile(join(out, 'hero.webp'));
	await sharp({
		create: { width: FRAME.width * FRAMES, height: FRAME.height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
	})
		.composite(shots.slice(1).map((shot, i) => ({ input: png(shot), left: i * FRAME.width, top: 0 })))
		.webp({ quality: 70, alphaQuality: 80 })
		.toFile(join(out, 'spin.webp'));
	console.log(`  ${part.slug}: ${model.split('/').pop()}`);
	done++;
}

await browser.close();
server.close();
console.log(`build-part-renders: ${done} part${done === 1 ? '' : 's'} rendered`);
