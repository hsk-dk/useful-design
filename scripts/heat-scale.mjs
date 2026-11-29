#!/usr/bin/env node
// Derives a five-step heat scale (D32) from one colour and checks it against the D28 requirements.
// Usage: node scripts/heat-scale.mjs '#224b81'        prints --heat-1…5 and --heat-on-1…5 (CSS) and the measured values
//        node scripts/heat-scale.mjs '#224b81' --css  prints only the CSS, ready for a scope class in the app
// The rule: step N is the colour on the line from white to the colour (or from the colour to black, when the step is darker than
// the colour) that has CIE L* 96, 81, 65, 46 and 28. Value text is dark (--color-text) on steps 1-3 and white on 4-5.
import { fileURLToPath } from 'node:url';

export const TARGETS = [96, 81, 65, 46, 28];
export const DARK_TEXT = '#243140';
const M = {
	normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
	protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
	deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
	tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => '#' + a.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('');
export function lab(h, kind = 'normal') {
	const l = rgb(h).map((x) => lin(x / 255));
	const [R, G, B] = M[kind].map((r) => Math.min(1, Math.max(0, r[0] * l[0] + r[1] * l[1] + r[2] * l[2])));
	let X = 0.4124564 * R + 0.3575761 * G + 0.1804375 * B;
	const Y = 0.2126729 * R + 0.7151522 * G + 0.072175 * B;
	let Z = 0.0193339 * R + 0.119192 * G + 0.9503041 * B;
	const f = (x) => (x > 216 / 24389 ? Math.cbrt(x) : ((24389 / 27) * x + 16) / 116);
	X /= 0.95047; Z /= 1.08883;
	return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
export const L = (h) => lab(h)[0];
export const dE = (a, b, k) => Math.hypot(...lab(a, k).map((x, i) => x - lab(b, k)[i]));
const lum = (h) => { const [r, g, b] = rgb(h).map((x) => lin(x / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

function at(base, target) {
	const [from, to] = target >= L(base) ? [[255, 255, 255], rgb(base)] : [rgb(base), [0, 0, 0]];
	let lo = 0, hi = 1;
	for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (L(hex(mix(from, to, m))) > target) lo = m; else hi = m; }
	return hex(mix(from, to, (lo + hi) / 2));
}
export function deriveScale(base) {
	const steps = TARGETS.map((t) => at(base.toLowerCase(), t));
	return { steps, on: steps.map((_, i) => (i < 3 ? DARK_TEXT : '#ffffff')) };
}
// The D28 requirements, measured on any five steps and their text colours
export function measure(steps, on, border = '#6b7a8c') {
	let lightness = Infinity, colourVision = Infinity;
	for (let i = 0; i < 4; i++) {
		lightness = Math.min(lightness, L(steps[i]) - L(steps[i + 1]));
		for (const k of Object.keys(M)) colourVision = Math.min(colourVision, dE(steps[i], steps[i + 1], k));
	}
	return {
		lightness, colourVision,
		text: Math.min(...steps.map((s, i) => ratio(on[i], s))),
		border: ratio(border, steps[0]),
	};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const base = process.argv[2];
	if (!/^#[0-9a-fA-F]{6}$/.test(base || '')) { console.error("Usage: node scripts/heat-scale.mjs '#rrggbb' [--css]"); process.exit(2); }
	const { steps, on } = deriveScale(base);
	if (process.argv.includes('--css')) {
		console.log(steps.map((s, i) => `--heat-${i + 1}: ${s};`).join('\n'));
		console.log(on.map((s, i) => `--heat-on-${i + 1}: ${s};`).join('\n'));
	} else {
		const m = measure(steps, on);
		steps.forEach((s, i) => console.log(`step ${i + 1}  ${s}  text ${on[i]}  L* ${L(s).toFixed(1)}  text ${ratio(on[i], s).toFixed(2)}:1`));
		console.log(`smallest step in L*  ${m.lightness.toFixed(1)}  (D28: 9)`);
		console.log(`smallest delta E     ${m.colourVision.toFixed(0)}  (D28: 10, all four kinds of colour vision)`);
		console.log(`lowest text contrast ${m.text.toFixed(2)}  (D28: 4.5)`);
		console.log(`border on step 1     ${m.border.toFixed(2)}  (D28: 3)`);
		const ok = m.lightness >= 9 && m.colourVision >= 10 && m.text >= 4.5 && m.border >= 3;
		console.log(ok ? 'OK: meets D28' : 'FAIL: does not meet D28; use a different colour or adjust the steps by hand');
		process.exit(ok ? 0 : 1);
	}
}
