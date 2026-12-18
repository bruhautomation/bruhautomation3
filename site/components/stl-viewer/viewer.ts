/**
 * The 3D part viewer: one WebGL scene per viewer, the part split into its
 * pieces, and the tools in the floating bar (pieces, measure, colour, cut,
 * reset, full screen). The markup is StlViewer.astro's; this wires it up.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { splitPieces } from './pieces';

/** Piece colours: distinct on both themes, none of them loud. */
const PALETTE = ['#4f8ff7', '#f2a541', '#3fb68b', '#e5646e', '#9b7bf2', '#3cb4c9', '#e57bb5', '#9cc153', '#f0845a', '#6f7ff2'];
const pieceColour = (i: number) =>
	i < PALETTE.length ? PALETTE[i] : `hsl(${Math.round((i * 137.508) % 360)}, 62%, 62%)`;

/** Every model is drawn this many scene units across, whatever its size in mm. */
const SCENE_SIZE = 100;
const VIEW_DIRECTION = new THREE.Vector3(1, 0.85, 1).normalize();
const AXES = { x: 0, y: 1, z: 2 } as const;
type Axis = keyof typeof AXES;

interface PieceView {
	mesh: THREE.Mesh;
	inside: THREE.Mesh;
	material: THREE.MeshStandardMaterial;
	/** Where the piece sits, in mm from the model's centre: the explode direction. */
	centre: THREE.Vector3;
}

export function initViewer(container: HTMLElement) {
	if (container.dataset.stlReady) return;
	const root = container.closest<HTMLElement>('[data-stl-root]');
	const stage = container.closest<HTMLElement>('.stl-stage');
	const first = container.dataset.stlSrc;
	if (!root || !stage || !first) return;
	if (container.clientWidth === 0 || container.clientHeight === 0) return;
	container.dataset.stlReady = '1';

	const $ = <T extends Element>(sel: string) => root.querySelector<T>(sel);
	const $$ = <T extends Element>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
	const baseColour = container.dataset.stlColor || '#4f8ff7';

	container.innerHTML = '';
	const status = document.createElement('div');
	status.className = 'stl-loading';
	status.textContent = 'Loading 3D model…';

	// Scene ---------------------------------------------------------------
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 5000);
	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.setSize(container.clientWidth, container.clientHeight);
	renderer.localClippingEnabled = true;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	renderer.domElement.setAttribute('role', 'img');
	renderer.domElement.setAttribute('aria-label', 'Interactive 3D model. Drag to rotate, scroll to zoom, right-click to pan.');
	container.append(renderer.domElement, status);

	const pmrem = new THREE.PMREMGenerator(renderer);
	const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environment = envMap;
	scene.environmentIntensity = 0.55;
	const key = new THREE.DirectionalLight(0xffffff, 1.6);
	key.position.set(1, 2, 1.2);
	scene.add(key, new THREE.HemisphereLight(0xffffff, 0x8890a0, 0.5));

	const controls = new OrbitControls(camera, renderer.domElement);
	controls.enableDamping = true;
	controls.dampingFactor = 0.1;

	const grid = new THREE.GridHelper(SCENE_SIZE * 2, 20);
	const paintGrid = () => {
		const light = document.documentElement.dataset.theme === 'light';
		const mat = grid.material as THREE.LineBasicMaterial;
		mat.vertexColors = false;
		mat.color.set(light ? 0xc8ccd6 : 0x3a3f4b);
		mat.transparent = true;
		mat.opacity = 0.8;
	};
	paintGrid();
	scene.add(grid);
	const themeWatch = new MutationObserver(paintGrid);
	themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

	const model = new THREE.Group();
	scene.add(model);
	let pieces: PieceView[] = [];
	let sizeMm = new THREE.Vector3();
	let scale = 1;

	// Tool state ------------------------------------------------------------
	let colourMode = 'pieces'; // 'pieces' or a hex colour
	let wireframe = false;
	let explode = 0;
	let cutOn = false;
	let cutAxis: Axis = 'y';
	let cutAt = 0.5; // 0..1 of the model's extent along the axis
	let measuring = false;
	const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);

	// Camera fit: far enough that the part's bounding sphere fits the frame's
	// narrower side, whatever the frame's shape.
	const fitDistance = (radius: number) => {
		const vHalf = THREE.MathUtils.degToRad(camera.fov) / 2;
		const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect);
		return radius / Math.sin(Math.min(vHalf, hHalf));
	};
	function resetView() {
		const radius = (sizeMm.length() * scale) / 2 || SCENE_SIZE / 2;
		camera.position.copy(VIEW_DIRECTION).multiplyScalar(fitDistance(radius));
		controls.target.set(0, 0, 0);
		camera.near = radius / 50;
		camera.far = radius * 60;
		camera.updateProjectionMatrix();
		controls.update();
	}

	// Loading ---------------------------------------------------------------
	const loader = new STLLoader();
	let wanted = '';

	function clearModel() {
		for (const p of pieces) {
			p.mesh.geometry.dispose();
			p.material.dispose();
			(p.inside.material as THREE.Material).dispose();
		}
		model.clear();
		pieces = [];
	}

	function build(geometry: THREE.BufferGeometry) {
		clearModel();
		// STL is Z-up and three.js is Y-up: turned, a part lies on the grid the
		// way it sits on the bed. Centred on the geometry itself, so a part
		// exported far from its own origin still lands in the middle.
		geometry.computeBoundingBox();
		const raw = new THREE.Vector3();
		geometry.boundingBox!.getSize(raw);
		sizeMm = new THREE.Vector3(raw.x, raw.z, raw.y);
		geometry.rotateX(-Math.PI / 2);
		geometry.center();

		const pos = geometry.getAttribute('position').array as Float32Array;
		const nrm = geometry.getAttribute('normal')?.array as Float32Array | undefined;
		const split = splitPieces(pos);
		scale = SCENE_SIZE / (Math.max(sizeMm.x, sizeMm.y, sizeMm.z) || 1);
		model.scale.setScalar(scale);

		split.forEach((piece, i) => {
			let g: THREE.BufferGeometry;
			if (split.length === 1) {
				g = geometry;
			} else {
				const n = piece.triangles.length;
				const p = new Float32Array(n * 9);
				const q = new Float32Array(n * 9);
				for (let k = 0; k < n; k++) {
					const t = piece.triangles[k] * 9;
					p.set(pos.subarray(t, t + 9), k * 9);
					if (nrm) q.set(nrm.subarray(t, t + 9), k * 9);
				}
				g = new THREE.BufferGeometry();
				g.setAttribute('position', new THREE.BufferAttribute(p, 3));
				g.setAttribute('normal', new THREE.BufferAttribute(q, 3));
				if (!nrm) g.computeVertexNormals();
			}
			g.computeBoundingBox();
			const centre = new THREE.Vector3();
			g.boundingBox!.getCenter(centre);
			const material = new THREE.MeshStandardMaterial({
				color: baseColour,
				roughness: 0.48,
				metalness: 0.02,
				clippingPlanes: [clipPlane],
			});
			const mesh = new THREE.Mesh(g, material);
			// The inside of a cut part: back faces, flat and darker, so a slice
			// reads as solid rather than as an empty shell.
			const inside = new THREE.Mesh(
				g,
				new THREE.MeshBasicMaterial({ side: THREE.BackSide, clippingPlanes: [clipPlane] })
			);
			inside.visible = false;
			mesh.add(inside);
			mesh.userData.piece = i;
			model.add(mesh);
			pieces.push({ mesh, inside, material, centre });
		});
		if (split.length > 1) geometry.dispose();

		grid.position.y = (-sizeMm.y * scale) / 2 - 0.01;
		explode = 0;
		const slider = $<HTMLInputElement>('[data-stl-explode]');
		if (slider) slider.value = '0';
		clearMeasure();
		paint();
		applyExplode();
		applyCut();
		renderPieceDots();
		renderReadout();
		resetView();
		status.style.display = 'none';
	}

	function loadModel(src: string) {
		wanted = src;
		status.textContent = 'Loading 3D model…';
		status.style.color = '';
		status.style.display = '';
		loader.load(
			src,
			(geometry) => {
				if (wanted !== src) {
					geometry.dispose();
					return;
				}
				build(geometry);
			},
			undefined,
			(err) => {
				if (wanted !== src) return;
				status.textContent = 'Could not load the 3D model';
				status.style.color = 'var(--sl-color-red)';
				status.style.display = '';
				console.error('STL load error:', err);
			}
		);
	}

	// Appearance ------------------------------------------------------------
	function paint() {
		const multi = colourMode === 'pieces' && pieces.length > 1;
		pieces.forEach((p, i) => {
			const c = multi ? pieceColour(i) : colourMode === 'pieces' ? baseColour : colourMode;
			p.material.color.set(c);
			p.material.wireframe = wireframe;
			(p.inside.material as THREE.MeshBasicMaterial).color.set(c).multiplyScalar(0.45);
		});
		$$<HTMLButtonElement>('[data-stl-colour]').forEach((b) =>
			b.setAttribute('aria-pressed', String(b.dataset.stlColour === colourMode))
		);
		$<HTMLButtonElement>('[data-stl-wire]')?.setAttribute('aria-pressed', String(wireframe));
		renderPieceDots();
	}

	function applyExplode() {
		for (const p of pieces) p.mesh.position.copy(p.centre).multiplyScalar(explode);
		if (cutOn) applyCut();
	}

	/** Keep the spread-out pieces in frame: back the camera off along its own line of sight. */
	function refit() {
		const sphere = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere());
		const dir = camera.position.clone().sub(controls.target).normalize();
		controls.target.copy(sphere.center);
		camera.position.copy(sphere.center).addScaledVector(dir, fitDistance(sphere.radius) * 0.9);
		controls.update();
	}

	function applyCut() {
		const a = AXES[cutAxis];
		for (const p of pieces) p.inside.visible = cutOn && !wireframe;
		if (!cutOn) {
			clipPlane.normal.set(0, -1, 0);
			clipPlane.constant = 1e9;
			return;
		}
		const box = new THREE.Box3().setFromObject(model);
		const lo = box.min.getComponent(a);
		const hi = box.max.getComponent(a);
		const at = lo + (hi - lo) * cutAt;
		clipPlane.normal.set(0, 0, 0).setComponent(a, -1);
		clipPlane.constant = at;
		$$<HTMLButtonElement>('[data-stl-axis]').forEach((b) =>
			b.setAttribute('aria-pressed', String(b.dataset.stlAxis === cutAxis))
		);
	}

	// Readout and piece list --------------------------------------------------
	const mm = (n: number) => (n >= 100 ? Math.round(n).toString() : n.toFixed(n >= 10 ? 0 : 1));
	function renderReadout() {
		const el = $<HTMLElement>('[data-stl-size]');
		if (!el) return;
		el.textContent = `${mm(sizeMm.x)} × ${mm(sizeMm.z)} × ${mm(sizeMm.y)} mm`;
		el.title = 'Width × depth × height of the whole model';
		const count = $<HTMLElement>('[data-stl-count]');
		if (count) {
			count.textContent = pieces.length > 1 ? `${pieces.length} pieces` : '';
			count.hidden = pieces.length < 2;
		}
		const tool = $<HTMLButtonElement>('[data-stl-tool="pieces"]');
		if (tool) tool.hidden = pieces.length < 2;
		if (pieces.length < 2 && openPanel === 'pieces') showPanel(null);
		$$<HTMLButtonElement>('[data-stl-colour="pieces"]').forEach((b) => {
			b.title = pieces.length > 1 ? 'A colour for each piece' : 'Default colour';
		});
	}

	function renderPieceDots() {
		const box = $<HTMLElement>('[data-stl-dots]');
		if (!box) return;
		const multi = colourMode === 'pieces';
		box.replaceChildren(
			...pieces.map((p, i) => {
				const b = document.createElement('button');
				b.type = 'button';
				b.className = 'stl-dot';
				b.style.setProperty('--dot', multi ? pieceColour(i) : colourMode === 'pieces' ? baseColour : colourMode);
				b.setAttribute('aria-pressed', String(p.mesh.visible));
				b.setAttribute('aria-label', `Piece ${i + 1}`);
				b.title = `Piece ${i + 1}: select to ${p.mesh.visible ? 'hide' : 'show'}`;
				b.textContent = String(i + 1);
				b.addEventListener('click', () => {
					p.mesh.visible = !p.mesh.visible;
					b.setAttribute('aria-pressed', String(p.mesh.visible));
					b.title = `Piece ${i + 1}: select to ${p.mesh.visible ? 'hide' : 'show'}`;
				});
				b.addEventListener('pointerenter', () => highlight(i));
				b.addEventListener('pointerleave', () => highlight(-1));
				b.addEventListener('focus', () => highlight(i));
				b.addEventListener('blur', () => highlight(-1));
				return b;
			})
		);
	}

	function highlight(index: number) {
		pieces.forEach((p, i) => {
			p.material.emissive.set(i === index ? 0xffffff : 0x000000);
			p.material.emissiveIntensity = i === index ? 0.22 : 0;
			p.material.transparent = index !== -1 && i !== index;
			p.material.opacity = index !== -1 && i !== index ? 0.25 : 1;
			p.material.depthWrite = !(index !== -1 && i !== index);
		});
	}

	function showAllPieces() {
		for (const p of pieces) p.mesh.visible = true;
		renderPieceDots();
	}

	// Measuring ---------------------------------------------------------------
	const marks = new THREE.Group();
	scene.add(marks);
	const markMat = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false });
	const markRing = new THREE.MeshBasicMaterial({ color: 0x111318, depthTest: false });
	const lineMat = new THREE.MeshBasicMaterial({ color: 0xf5a524, depthTest: false });
	const label = document.createElement('div');
	label.className = 'stl-measure';
	label.hidden = true;
	stage.append(label);
	/** Each point lives on its piece, so it follows the piece when it moves. */
	let points: { mesh: THREE.Object3D; local: THREE.Vector3 }[] = [];

	const worldOf = (p: { mesh: THREE.Object3D; local: THREE.Vector3 }) => p.mesh.localToWorld(p.local.clone());

	function clearMarks() {
		for (const m of marks.children as THREE.Mesh[]) m.geometry.dispose();
		marks.clear();
	}

	function clearMeasure() {
		points = [];
		clearMarks();
		label.hidden = true;
		setHint();
	}

	function drawMeasure() {
		clearMarks();
		const r = SCENE_SIZE * 0.009;
		const world = points.map(worldOf);
		for (const w of world) {
			const outer = new THREE.Mesh(new THREE.SphereGeometry(r * 1.45, 16, 12), markRing);
			const inner = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), markMat);
			outer.position.copy(w);
			inner.position.copy(w);
			outer.renderOrder = 10;
			inner.renderOrder = 11;
			marks.add(outer, inner);
		}
		if (world.length === 2) {
			// A thin rod rather than a GL line: lines are one pixel wide on
			// most GPUs, which is a hairline on a phone.
			const [a, b] = world;
			const rod = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, a.distanceTo(b), 8, 1, true), lineMat);
			rod.position.copy(a).add(b).multiplyScalar(0.5);
			rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
			rod.renderOrder = 9;
			marks.add(rod);
		}
	}

	function placeLabel() {
		if (points.length !== 2) {
			label.hidden = true;
			return;
		}
		const [a, b] = points.map(worldOf);
		const d = a.distanceTo(b) / scale;
		const mid = a.clone().add(b).multiplyScalar(0.5).project(camera);
		const w = container.clientWidth;
		const h = container.clientHeight;
		label.hidden = false;
		label.textContent = `${d >= 100 ? d.toFixed(1) : d.toFixed(2)} mm`;
		label.style.transform = `translate(${((mid.x + 1) / 2) * w}px, ${((1 - mid.y) / 2) * h}px) translate(-50%, -150%)`;
	}

	function setHint() {
		const el = $<HTMLElement>('[data-stl-hint]');
		if (!el) return;
		const text = !measuring ? '' : points.length === 0 ? 'Select a point on the part' : points.length === 1 ? 'Select a second point' : 'Select again to start a new measurement';
		el.textContent = text;
		el.hidden = !text;
	}

	const raycaster = new THREE.Raycaster();
	let down: { x: number; y: number } | null = null;
	renderer.domElement.addEventListener('pointerdown', (e) => {
		down = { x: e.clientX, y: e.clientY };
	});
	renderer.domElement.addEventListener('pointerup', (e) => {
		if (!measuring || !down) return;
		const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
		down = null;
		if (moved > 6) return; // a drag to rotate, not a pick
		const rect = renderer.domElement.getBoundingClientRect();
		const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
		raycaster.setFromCamera(ndc, camera);
		const hits = raycaster
			.intersectObjects(pieces.filter((p) => p.mesh.visible).map((p) => p.mesh), false)
			.filter((h) => !cutOn || clipPlane.distanceToPoint(h.point) >= 0);
		if (!hits.length) return;
		if (points.length === 2) points = [];
		points.push({ mesh: hits[0].object, local: hits[0].object.worldToLocal(hits[0].point.clone()) });
		drawMeasure();
		setHint();
	});

	// The bar and its panels ---------------------------------------------------
	let openPanel: string | null = null;
	function showPanel(name: string | null) {
		openPanel = name;
		$$<HTMLElement>('[data-stl-panel]').forEach((p) => (p.hidden = p.dataset.stlPanel !== name));
		syncTools();
	}
	function syncTools() {
		$$<HTMLButtonElement>('[data-stl-tool]').forEach((b) => {
			const t = b.dataset.stlTool;
			const on = t === openPanel || (t === 'measure' && measuring) || (t === 'cut' && cutOn);
			b.setAttribute('aria-pressed', String(on));
		});
		renderer.domElement.classList.toggle('is-measuring', measuring);
	}

	$$<HTMLButtonElement>('[data-stl-tool]').forEach((b) =>
		b.addEventListener('click', () => {
			const t = b.dataset.stlTool!;
			if (t === 'measure') {
				measuring = !measuring;
				if (!measuring) clearMeasure();
				if (openPanel) showPanel(null);
				setHint();
				syncTools();
				return;
			}
			if (t === 'cut') {
				if (cutOn && openPanel === 'cut') {
					cutOn = false;
					showPanel(null);
				} else {
					cutOn = true;
					showPanel('cut');
				}
				applyCut();
				syncTools();
				return;
			}
			showPanel(openPanel === t ? null : t);
		})
	);

	$$<HTMLButtonElement>('[data-stl-colour]').forEach((b) =>
		b.addEventListener('click', () => {
			colourMode = b.dataset.stlColour!;
			paint();
		})
	);
	$<HTMLButtonElement>('[data-stl-wire]')?.addEventListener('click', () => {
		wireframe = !wireframe;
		paint();
		applyCut();
	});
	$<HTMLInputElement>('[data-stl-explode]')?.addEventListener('input', (e) => {
		explode = Number((e.target as HTMLInputElement).value) / 100;
		applyExplode();
		refit();
	});
	$<HTMLButtonElement>('[data-stl-showall]')?.addEventListener('click', showAllPieces);
	$$<HTMLButtonElement>('[data-stl-axis]').forEach((b) =>
		b.addEventListener('click', () => {
			cutAxis = b.dataset.stlAxis as Axis;
			applyCut();
		})
	);
	$<HTMLInputElement>('[data-stl-cut]')?.addEventListener('input', (e) => {
		cutAt = Number((e.target as HTMLInputElement).value) / 100;
		applyCut();
	});
	$<HTMLButtonElement>('[data-stl-action="reset"]')?.addEventListener('click', resetView);

	/** Set when the frame changes shape on purpose, so the part is fitted to the new frame. */
	let fitOnResize = false;
	// Full screen: the real thing where the browser has it, and a page-filling
	// frame where it does not (Safari on iPhone has no element full screen).
	const fsButton = $<HTMLButtonElement>('[data-stl-action="fullscreen"]');
	const isFull = () => document.fullscreenElement === root || root.classList.contains('is-fullscreen');
	function syncFull() {
		const full = isFull();
		fsButton?.setAttribute('aria-pressed', String(full));
		fsButton?.setAttribute('aria-label', full ? 'Exit full screen' : 'Full screen');
		if (fsButton) fsButton.title = full ? 'Exit full screen (Esc)' : 'Full screen';
		document.documentElement.classList.toggle('stl-lock', root.classList.contains('is-fullscreen'));
		fitOnResize = true;
	}
	fsButton?.addEventListener('click', async () => {
		if (isFull()) {
			if (document.fullscreenElement) await document.exitFullscreen();
			root.classList.remove('is-fullscreen');
		} else if (root.requestFullscreen && document.fullscreenEnabled) {
			await root.requestFullscreen().catch(() => root.classList.add('is-fullscreen'));
		} else {
			root.classList.add('is-fullscreen');
		}
		syncFull();
	});
	const onFullChange = () => {
		syncFull();
		fitOnResize = true;
	};
	document.addEventListener('fullscreenchange', onFullChange);
	const onKey = (e: KeyboardEvent) => {
		if (e.key !== 'Escape') return;
		if (root.classList.contains('is-fullscreen')) {
			root.classList.remove('is-fullscreen');
			syncFull();
		} else if (measuring && points.length) {
			clearMeasure();
		} else if (openPanel && openPanel !== 'cut') {
			showPanel(null);
		}
	};
	document.addEventListener('keydown', onKey);

	// The part picker sits beside the stage, inside the same root.
	$$<HTMLButtonElement>('[data-stl-pick]').forEach((button) =>
		button.addEventListener('click', () => {
			const next = button.dataset.stlPick;
			if (!next || next === wanted) return;
			$$<HTMLButtonElement>('[data-stl-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
			loadModel(next);
		})
	);
	$$<HTMLSelectElement>('[data-stl-select]').forEach((select) =>
		select.addEventListener('change', () => loadModel(select.value))
	);

	loadModel(first);
	syncTools();

	// Loop and lifetime ----------------------------------------------------------
	let frame = 0;
	const animate = () => {
		frame = requestAnimationFrame(animate);
		controls.update();
		renderer.render(scene, camera);
		placeLabel();
	};
	animate();

	const resizeObserver = new ResizeObserver(() => {
		const w = container.clientWidth;
		const h = container.clientHeight;
		if (w === 0 || h === 0) return;
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		renderer.setSize(w, h);
		if (fitOnResize && pieces.length) {
			fitOnResize = false;
			refit();
		}
	});
	resizeObserver.observe(container);

	// Free the WebGL context when the page is swapped out (Astro client
	// navigation). Browsers cap live contexts at around 16, and a leaked one per
	// navigation eventually breaks every viewer on the site.
	function cleanup() {
		cancelAnimationFrame(frame);
		resizeObserver.disconnect();
		themeWatch.disconnect();
		document.removeEventListener('fullscreenchange', onFullChange);
		document.removeEventListener('keydown', onKey);
		document.removeEventListener('astro:before-swap', cleanup);
		document.documentElement.classList.remove('stl-lock');
		clearModel();
		clearMarks();
		markMat.dispose();
		markRing.dispose();
		lineMat.dispose();
		envMap.dispose();
		pmrem.dispose();
		controls.dispose();
		renderer.dispose();
	}
	document.addEventListener('astro:before-swap', cleanup);
}
