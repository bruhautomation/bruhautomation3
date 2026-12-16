// The size of an STL, read from the file at build time: the parts library and
// a part's own page say how big a part is from the mesh itself, so the number
// can never drift from the file you download.
//
// Handles binary STL (what every slicer and CAD exporter writes by default) and
// ASCII STL. Returns the bounding box in the file's own units, which for every
// STL in this repo is millimetres.

import { readFileSync } from 'node:fs';

/** `{ x, y, z }` extents of the mesh, or null if the file cannot be read. */
export function stlSize(path) {
	let buf;
	try {
		buf = readFileSync(path);
	} catch {
		return null;
	}
	const min = [Infinity, Infinity, Infinity];
	const max = [-Infinity, -Infinity, -Infinity];
	const add = (x, y, z) => {
		if (x < min[0]) min[0] = x;
		if (y < min[1]) min[1] = y;
		if (z < min[2]) min[2] = z;
		if (x > max[0]) max[0] = x;
		if (y > max[1]) max[1] = y;
		if (z > max[2]) max[2] = z;
	};

	// Binary: 80-byte header, a uint32 triangle count, 50 bytes per triangle.
	// An ASCII file can start with "solid" too, so the size check decides.
	const count = buf.length >= 84 ? buf.readUInt32LE(80) : 0;
	if (buf.length >= 84 && 84 + count * 50 === buf.length) {
		for (let t = 0; t < count; t++) {
			const at = 84 + t * 50 + 12; // skip the normal
			for (let v = 0; v < 3; v++) {
				const o = at + v * 12;
				add(buf.readFloatLE(o), buf.readFloatLE(o + 4), buf.readFloatLE(o + 8));
			}
		}
	} else {
		const text = buf.toString('utf8');
		for (const m of text.matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)) add(+m[1], +m[2], +m[3]);
	}
	if (!Number.isFinite(min[0])) return null;
	return { x: max[0] - min[0], y: max[1] - min[1], z: max[2] - min[2] };
}

/** "206 × 141 × 93 mm", rounded to the millimetre. */
export function formatSize(size) {
	if (!size) return '';
	return `${[size.x, size.y, size.z].map((n) => Math.round(n)).join(' × ')} mm`;
}
