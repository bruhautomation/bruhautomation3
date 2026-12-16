// The drawings behind Acapella Studio's overview, worked out at build time so
// the page ships them as plain SVG: the six tracks of the hero (each one's
// written part and the take that replaces it) and the Practice pass.
//
// Track names and colours follow the demo song in the app's own screenshots
// (apps/acapella-studio/images/overview.webp, mixer.webp). The waveforms are
// drawn, not recorded: they are seeded, so every build draws the same ones.

export const W = 600; // lane width, SVG units
export const H = 40; // lane height

function rng(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// Each kind of part sings differently: a lead in syllables, harmonies in long
// held chords, a bass in pulses, vocal percussion in hits.
const KINDS = {
	lead: { len: [1, 3], gap: [0, 1], rows: [1, 4], shape: 'syllable' },
	harmony: { len: [5, 9], gap: [0, 1], rows: [0, 4], shape: 'held' },
	bass: { len: [1, 2], gap: [1, 2], rows: [0, 3], shape: 'pulse' },
	perc: { len: [1, 1], gap: [0, 2], rows: [2, 2], shape: 'hit' },
};

export const TRACKS = [
	{ name: 'Lead', kind: 'lead', color: 'gold', from: 6, seed: 11 },
	{ name: 'High harmony', kind: 'harmony', color: 'rose', from: 0, seed: 23 },
	{ name: 'Mid harmony', kind: 'harmony', color: 'rose', from: 0, seed: 37 },
	{ name: 'Low harmony', kind: 'harmony', color: 'rose', from: 0, seed: 41 },
	{ name: 'Bass', kind: 'bass', color: 'blue', from: 8, seed: 53 },
	{ name: 'Vocal percussion', kind: 'perc', color: 'orange', from: 16, seed: 67 },
];

// The song is 48 steps long: Intro, Verse and Chorus, as in the app's section strip.
const STEPS = 48;
export const SECTIONS = [
	{ name: 'Intro', from: 0, to: 8 },
	{ name: 'Verse', from: 8, to: 28 },
	{ name: 'Chorus', from: 28, to: 48 },
];
const sx = (step) => (step / STEPS) * W;

function between(r, [lo, hi]) {
	return lo + Math.floor(r() * (hi - lo + 1));
}

export function track(t) {
	const k = KINDS[t.kind];
	const r = rng(t.seed);
	const notes = [];
	for (let s = t.from; s < STEPS; ) {
		const len = Math.min(between(r, k.len), STEPS - s);
		notes.push({ s, len, row: between(r, k.rows) });
		s += len + between(r, k.gap);
	}
	// The written part, as the app draws it under a track before it is sung.
	const written = notes.map((n) => ({
		x: sx(n.s) + 1,
		w: Math.max(2, sx(n.len) - 2),
		y: 6 + (4 - n.row) * 6.5,
	}));
	// The take: one bar every 3 units, loud where a note is sung.
	let d = '';
	const mid = H / 2;
	for (let x = sx(t.from) + 1.5; x < W; x += 3) {
		const step = (x / W) * STEPS;
		const n = notes.find((q) => step >= q.s && step < q.s + q.len);
		if (!n) continue;
		const p = (step - n.s) / n.len; // 0..1 through the note
		let a;
		if (k.shape === 'syllable') a = Math.sin(Math.PI * Math.min(1, p * 1.15)) * (0.55 + r() * 0.4);
		else if (k.shape === 'held') a = Math.min(1, p * 8, (1 - p) * 10) * (0.62 + r() * 0.16);
		else if (k.shape === 'pulse') a = Math.exp(-p * 3) * (0.7 + r() * 0.25);
		else a = p < 0.35 ? 0.9 - p * 2 + r() * 0.1 : 0.05;
		a = Math.max(0.06, Math.min(0.95, a));
		const h = a * (H - 8);
		d += `M${x.toFixed(1)} ${(mid - h / 2).toFixed(1)}v${h.toFixed(1)}`;
	}
	return { ...t, written, wave: d, clipX: sx(t.from), clipW: W - sx(t.from) };
}

// ── Practice ──────────────────────────────────────────────────────────────
// One pass on an alto line. `cents` is how far the sung note's centre was from
// the written one; the colours are the app's own rule (acapella/core/practice.py,
// Normal level): green within ±40 cents, amber close, red beyond. The score is
// the app's: the share of the sung note time that was in tune.

export const PRACTICE = {
	part: 'Alto',
	notes: [
		{ name: 'A3', semi: 0, beats: 1, cents: 4 },
		{ name: 'B3', semi: 2, beats: 1, cents: -6 },
		{ name: 'C♯4', semi: 4, beats: 1, cents: 2 },
		{ name: 'B3', semi: 2, beats: 1, cents: 52 },
		{ name: 'D4', semi: 5, beats: 2, cents: -3 },
		{ name: 'C♯4', semi: 4, beats: 1, cents: -85 },
		{ name: 'B3', semi: 2, beats: 1, cents: 7 },
		{ name: 'A3', semi: 0, beats: 2, cents: -2 },
	],
};

export function status(cents) {
	const c = Math.abs(cents);
	return c <= 40 ? 'green' : c <= 65 ? 'amber' : 'red';
}

// What the meter under the banner says, in the app's words (ui/practice_view.py).
export function meter(n) {
	const s = status(n.cents);
	const c = `${n.cents > 0 ? '+' : n.cents < 0 ? '−' : '±'}${Math.abs(n.cents)}¢`;
	if (s === 'green') return { head: 'ON PITCH ✓', detail: `${n.name} ${c}` };
	if (s === 'amber') return { head: `A little ${n.cents > 0 ? 'sharp ↓' : 'flat ↑'}`, detail: `${n.name} ${c}` };
	return { head: `Too ${n.cents > 0 ? 'high ↓' : 'low ↑'}`, detail: `${n.name} ${c} · aim for ${n.name}` };
}

export function practice() {
	const P = { x0: 56, x1: 624, top: 18, row: 22 };
	const top = Math.max(...PRACTICE.notes.map((n) => n.semi)) + 1;
	const total = PRACTICE.notes.reduce((a, n) => a + n.beats, 0);
	const bx = (P.x1 - P.x0) / total;
	let beat = 0;
	let inTune = 0;
	const notes = PRACTICE.notes.map((n, i) => {
		const x = P.x0 + beat * bx;
		const w = n.beats * bx;
		const y = P.top + (top - n.semi) * P.row;
		const s = status(n.cents);
		if (s === 'green') inTune += n.beats;
		beat += n.beats;
		// The sung line: a small scoop in, a gentle vibrato, offset by the cents.
		const yc = y - (n.cents / 100) * P.row;
		const pts = [];
		for (let k = 0; k <= 24; k++) {
			const px = x + 3 + (k / 24) * (w - 6);
			const scoop = k < 4 ? (4 - k) * 2.2 : 0;
			const vib = k > 5 ? Math.sin(k * 1.35 + i) * 1.6 : 0;
			pts.push(`${px.toFixed(1)} ${(yc + scoop + vib).toFixed(1)}`);
		}
		return { ...n, i, x, w, y, yc, s, end: pts[pts.length - 1].split(' ').map(Number), d: `M${pts.join('L')}`, meter: meter(n) };
	});
	const rows = Array.from({ length: top + 2 }, (_, k) => P.top + (k - 0.5) * P.row);
	return { P, notes, rows, score: Math.round((inTune / total) * 100), height: P.top * 2 + (top + 1) * P.row };
}
