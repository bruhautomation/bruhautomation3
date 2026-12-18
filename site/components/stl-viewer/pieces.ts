/**
 * Splits an STL's triangles into the separate bodies it holds.
 *
 * An STL is a bag of triangles with no record of which body each belongs to,
 * but a body is a closed shell: its triangles share corners with each other and
 * with nothing else. So two triangles that share a corner are the same body,
 * and a body is a connected group of triangles. Corners are matched on their
 * exact float bits, which is how every CAD exporter writes a shared corner.
 *
 * Two kinds of group are not bodies a person would call a piece:
 * - the inside wall of a sealed hollow, which is its own shell facing inward
 *   (it encloses negative volume), and belongs to the body around it;
 * - crumbs, a handful of triangles or a sliver of the volume, which are mesh
 *   noise and go to the nearest body.
 * Pieces fused into one solid share corners, so they stay one piece. Nothing
 * here can split those, because the file does not say where one ends.
 */

export interface Piece {
	/** Triangle indices into the source geometry. */
	triangles: Uint32Array;
	/** Enclosed volume, in the file's units cubed. */
	volume: number;
	min: [number, number, number];
	max: [number, number, number];
}

/** More pieces than this is a lattice, text or a mesh of loose triangles, not an assembly. */
export const MAX_PIECES = 40;

export function splitPieces(position: Float32Array): Piece[] {
	const triCount = Math.floor(position.length / 9);
	const vertCount = triCount * 3;
	if (triCount === 0) return [];
	const bits = new Uint32Array(position.buffer, position.byteOffset, triCount * 9);

	// Weld identical corners with an open-addressing hash on the float bits.
	let size = 1;
	while (size < vertCount * 2) size <<= 1;
	const mask = size - 1;
	const table = new Int32Array(size).fill(-1);
	const firstSeen = new Uint32Array(vertCount); // unique id -> vertex index
	const vid = new Uint32Array(vertCount); // vertex index -> unique id
	let unique = 0;
	for (let v = 0; v < vertCount; v++) {
		const o = v * 3;
		const a = bits[o], b = bits[o + 1], c = bits[o + 2];
		let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & mask;
		for (;;) {
			const id = table[h];
			if (id === -1) {
				table[h] = unique;
				firstSeen[unique] = v;
				vid[v] = unique++;
				break;
			}
			const p = firstSeen[id] * 3;
			if (bits[p] === a && bits[p + 1] === b && bits[p + 2] === c) {
				vid[v] = id;
				break;
			}
			h = (h + 1) & mask;
		}
	}

	// Union-find over the welded corners.
	const parent = new Uint32Array(unique);
	for (let i = 0; i < unique; i++) parent[i] = i;
	const find = (x: number) => {
		while (parent[x] !== x) {
			parent[x] = parent[parent[x]];
			x = parent[x];
		}
		return x;
	};
	const union = (x: number, y: number) => {
		const rx = find(x), ry = find(y);
		if (rx !== ry) parent[rx] = ry;
	};
	for (let t = 0; t < triCount; t++) {
		union(vid[t * 3], vid[t * 3 + 1]);
		union(vid[t * 3 + 1], vid[t * 3 + 2]);
	}

	// One group per root: its triangles, signed volume and bounds.
	const groupOf = new Int32Array(unique).fill(-1);
	const triGroup = new Uint32Array(triCount);
	const groups: { count: number; volume: number; min: number[]; max: number[] }[] = [];
	for (let t = 0; t < triCount; t++) {
		const root = find(vid[t * 3]);
		let g = groupOf[root];
		if (g === -1) {
			g = groupOf[root] = groups.length;
			groups.push({ count: 0, volume: 0, min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] });
		}
		triGroup[t] = g;
		const G = groups[g];
		G.count++;
		const o = t * 9;
		const ax = position[o], ay = position[o + 1], az = position[o + 2];
		const bx = position[o + 3], by = position[o + 4], bz = position[o + 5];
		const cx = position[o + 6], cy = position[o + 7], cz = position[o + 8];
		G.volume += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
		for (let k = 0; k < 9; k++) {
			const axis = k % 3;
			const val = position[o + k];
			if (val < G.min[axis]) G.min[axis] = val;
			if (val > G.max[axis]) G.max[axis] = val;
		}
	}

	if (groups.length === 1) return [whole(triCount, groups[0])];

	// Decide which groups are pieces and where the rest go.
	const total = groups.reduce((s, g) => s + Math.max(0, g.volume), 0);
	const isPiece = groups.map((g) => g.volume > 0 && g.count >= 12 && g.volume >= total * 0.0005);
	const pieceIds = groups.map((_, i) => i).filter((i) => isPiece[i]);
	if (pieceIds.length < 2 || pieceIds.length > MAX_PIECES) {
		return [whole(triCount, mergeAll(groups))];
	}
	const contains = (outer: { min: number[]; max: number[] }, inner: { min: number[]; max: number[] }) =>
		[0, 1, 2].every((a) => outer.min[a] <= inner.min[a] + 1e-4 && outer.max[a] >= inner.max[a] - 1e-4);
	const centre = (g: { min: number[]; max: number[] }) => [0, 1, 2].map((a) => (g.min[a] + g.max[a]) / 2);
	const owner = new Int32Array(groups.length);
	groups.forEach((g, i) => {
		if (isPiece[i]) {
			owner[i] = i;
			return;
		}
		// The smallest piece that wraps it, else the piece whose centre is nearest.
		let best = -1;
		let bestScore = Infinity;
		for (const p of pieceIds) {
			if (contains(groups[p], g) && groups[p].volume < bestScore) {
				best = p;
				bestScore = groups[p].volume;
			}
		}
		if (best === -1) {
			const c = centre(g);
			for (const p of pieceIds) {
				const pc = centre(groups[p]);
				const d = (pc[0] - c[0]) ** 2 + (pc[1] - c[1]) ** 2 + (pc[2] - c[2]) ** 2;
				if (d < bestScore) {
					best = p;
					bestScore = d;
				}
			}
		}
		owner[i] = best;
	});

	const slot = new Map<number, number>();
	pieceIds.forEach((p, i) => slot.set(p, i));
	const counts = new Uint32Array(pieceIds.length);
	for (let t = 0; t < triCount; t++) counts[slot.get(owner[triGroup[t]])!]++;
	const lists = Array.from(counts, (n) => new Uint32Array(n));
	const fill = new Uint32Array(pieceIds.length);
	for (let t = 0; t < triCount; t++) {
		const s = slot.get(owner[triGroup[t]])!;
		lists[s][fill[s]++] = t;
	}
	const pieces = pieceIds.map((p, i) => ({
		triangles: lists[i],
		volume: groups[p].volume,
		min: groups[p].min as [number, number, number],
		max: groups[p].max as [number, number, number],
	}));
	// Biggest first: it keeps the first colour, and it is the part a person means.
	return pieces.sort((a, b) => b.volume - a.volume);
}

function mergeAll(groups: { count: number; volume: number; min: number[]; max: number[] }[]) {
	const m = { count: 0, volume: 0, min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
	for (const g of groups) {
		m.count += g.count;
		m.volume += g.volume;
		for (let a = 0; a < 3; a++) {
			m.min[a] = Math.min(m.min[a], g.min[a]);
			m.max[a] = Math.max(m.max[a], g.max[a]);
		}
	}
	return m;
}

function whole(triCount: number, g: { volume: number; min: number[]; max: number[] }): Piece {
	const triangles = new Uint32Array(triCount);
	for (let t = 0; t < triCount; t++) triangles[t] = t;
	return { triangles, volume: g.volume, min: g.min as [number, number, number], max: g.max as [number, number, number] };
}
