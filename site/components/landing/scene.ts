// The rules every landing-page animation follows, in one place, so a scene
// only says what it shows. Used from a scene component's <script>:
//
//   import { scene } from '../scene';
//   document.querySelectorAll<HTMLElement>('[data-ld-scene="print"]').forEach((el) =>
//     scene(el, async ({ wait, alive }) => { ...; await wait(400); if (!alive()) return; ... })
//   );
//
// - Reduced motion: `play` never runs; the element gets `is-done`, and the
//   scene's CSS shows its finished state.
// - It starts when half of it is on screen, and `wait` holds while the tab is
//   hidden or the scene is scrolled off, so a loop stops on its own.
// - While it is off screen the element has `is-off`, so a CSS loop can stop
//   with `.is-off * { animation-play-state: paused }`.
// - `loop: true` plays again after `rest` ms; a `[data-ld-again]` button
//   inside restarts it.
// - Nothing is hidden before this runs: scenes hide their start state only
//   under `.ld-motion` on <html>, which Hero's early script sets and takes off
//   again if this never runs.

export type Tools = {
	wait: (ms: number) => Promise<void>;
	alive: () => boolean;
	el: HTMLElement;
};

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function scene(
	el: HTMLElement,
	play: (t: Tools) => Promise<void> | void,
	opts: { loop?: boolean; rest?: number; threshold?: number } = {}
) {
	if (calm) {
		el.classList.add('is-done');
		return;
	}
	document.documentElement.classList.add('ld-ready');
	let run = 0;
	let visible = false;
	const raw = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
	async function go() {
		const me = ++run;
		const alive = () => me === run;
		const wait = async (ms: number) => {
			const end = performance.now() + ms;
			while (alive()) {
				const left = end - performance.now();
				if (left <= 0 && visible && !document.hidden) return;
				await raw(Math.max(16, Math.min(left, 250)));
				if (!visible || document.hidden) {
					// Paused: push the end out by however long we were away.
					const t0 = performance.now();
					while (alive() && (!visible || document.hidden)) await raw(250);
					return wait(Math.max(0, end - t0));
				}
			}
		};
		el.classList.remove('is-done');
		el.classList.add('is-playing');
		try {
			await play({ wait, alive, el });
		} finally {
			if (alive()) {
				el.classList.remove('is-playing');
				el.classList.add('is-done');
			}
		}
		if (opts.loop && alive()) {
			await wait(opts.rest ?? 2500);
			if (alive()) go();
		}
	}
	el.querySelector('[data-ld-again]')?.addEventListener('click', () => go());
	let started = false;
	new IntersectionObserver(
		(entries) => {
			visible = entries.some((e) => e.isIntersecting);
			el.classList.toggle('is-off', !visible);
			if (visible && !started) {
				started = true;
				go();
			}
		},
		{ threshold: opts.threshold ?? 0.35 }
	).observe(el);
}
