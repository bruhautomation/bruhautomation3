// The text files for AI assistants (starlight-llms-txt) pad every table cell out
// to its column's widest one, so a third of brAIn's file was spaces. This takes
// the padding out after the build. Code blocks are left as they are.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/** A Markdown document with its table rows unpadded. */
export function unpadTables(text) {
	let fence = '';
	return text
		.split('\n')
		.map((line) => {
			const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
			if (mark && !fence) fence = mark;
			else if (mark && mark.startsWith(fence) && line.trim() === mark) fence = '';
			if (fence || !/^\s*\|.*\|$/.test(line)) return line;
			const row = line.replace(/ {2,}(?=\|)/g, ' ').replace(/\| {2,}/g, '| ');
			return /^[\s|:-]+$/.test(row) ? row.replace(/-{3,}/g, '---') : row;
		})
		.join('\n');
}

/** An Astro integration, listed before Starlight's so it runs on the built files. */
export const compactTables = () => ({
	name: 'compact-llms-tables',
	hooks: {
		'astro:build:done': async ({ dir }) => {
			const root = fileURLToPath(dir);
			const files = (await readdir(root, { recursive: true })).filter((f) => /(^|[\\/])(llms(-\w+)?|_llms-txt[\\/].+)\.txt$/.test(f));
			for (const file of files) {
				const path = root + file;
				const text = await readFile(path, 'utf8');
				await writeFile(path, unpadTables(text));
			}
		},
	},
});
