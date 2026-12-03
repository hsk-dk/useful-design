#!/usr/bin/env node
// Builds themes/actual-budget/actual.css: a custom theme for Actual Budget (https://actualbudget.org) in the Useful look.
//
// Actual only accepts one `:root { ... }` block of custom properties whose values are literal colours, lengths, keywords or
// var(--name) (no url(), no gradients, no fallbacks, no at-rules). So the theme cannot load useful.css; instead every value is
// copied from src/tokens.css here, and the mapping below names the Useful token behind each Actual variable. A changed token
// changes the theme on the next build, and `--check` fails in CI if the committed file is stale, breaks Actual's rules, or a
// text pairing drops below WCAG 2.2 AA.
//
// Usage: node scripts/build-actual-theme.mjs [--check]
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const version = readFileSync(join(root, 'VERSION'), 'utf8').trim();
const css = readFileSync(join(root, 'src', 'tokens.css'), 'utf8');
const tokens = {};
for (const m of css.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) tokens[m[1]] = m[2].trim();
const token = (name) => {
	if (name.startsWith('=')) return name.slice(1); // a literal with no Useful token behind it (alpha shadows and overlays)
	if (!(name in tokens)) throw new Error(`Unknown Useful token --${name}`);
	return tokens[name];
};

// Actual variable (without --color-) -> Useful token (without --). Grouped as in Actual's variable reference
// (https://actualbudget.org/docs/custom-themes-variables). Everything not listed keeps Actual's own derivation from these.
const groups = [
	['Accent: one blue for buttons, links, focus and selection', {
		accent: 'color-action-strong',
		accentHover: 'color-action-hover',
		accentContrast: 'color-on-action',
		accentText: 'color-action-strong',
		accentBorder: 'color-focus-outline',
		accentSubtle: 'heat-1',
		accentSubtleText: 'color-action-hover',
	}],
	['Surfaces: paper page, white cards and tables, opaque menus', {
		backgroundPage: 'color-paper',
		background: 'color-surface',
		backgroundRaised: 'color-surface',
		backgroundHover: 'color-surface-muted',
		backgroundSelected: 'heat-1',
		border: 'color-border',
		borderStrong: 'color-border-control',
	}],
	['Text: Useful has two levels, so hints use the muted level too', {
		text: 'color-text',
		textSecondary: 'color-text-muted',
		textTertiary: 'color-text-muted',
	}],
	['Text everywhere: the light base theme keeps its own navy here unless set', {
		pageText: 'color-text',
		pageTextDark: 'color-text',
		pageTextLight: 'color-text-muted',
		pageTextSubdued: 'color-text-muted',
		tableText: 'color-text',
		tableTextItemAdded: 'color-text',
		tableTextSelected: 'color-text',
		tableTextSubdued: 'color-text-muted',
		tableTextLight: 'color-text-muted',
		tableRowHeaderText: 'color-text',
		tableRowBackgroundHighlightText: 'color-text',
		budgetNumberNeutral: 'color-text',
		budgetNumberPositive: 'color-text',
		budgetNumberZero: 'color-text-muted',
		buttonBareText: 'color-text',
		buttonBareTextHover: 'color-text',
		buttonNormalText: 'color-text',
		buttonNormalTextHover: 'color-text',
		formInputText: 'color-text',
		formInputTextPlaceholder: 'color-text-muted',
		menuItemText: 'color-text',
		menuItemTextHover: 'color-text',
		tooltipText: 'color-text',
		settingsCardText: 'color-text',
		settingsCardTextSubdued: 'color-text-muted',
		settingsNavItemText: 'color-text',
		reportsLabel: 'color-text',
		reportsInnerLabel: 'color-text',
		mobileNavItem: 'color-text-muted',
		mobileAccountText: 'color-action-strong',
		pillTextHighlighted: 'color-action-strong',
	}],
	['Pinned: Actual derives these from the base theme, so on a phone in dark mode (Theme: System default) they would stay dark navy', {
		cardBackground: 'color-surface',
		tableBackground: 'color-surface',
		tableRowBackgroundAlternate: 'color-surface',
		settingsCardBackground: 'color-surface',
		menuBackground: 'color-surface',
		modalBackground: 'color-surface',
		mobileNavBackground: 'color-surface',
		tooltipBackground: 'color-surface',
		formLabelBackground: 'color-surface',
		formInputBackgroundSelected: 'color-surface',
		formInputTextReadOnlySelection: 'color-surface-muted',
		formInputTextPlaceholderSelected: 'color-text-muted',
		buttonNormalBackground: 'color-surface',
		buttonNormalBackgroundHover: 'color-surface-muted',
		buttonNormalDisabledBackground: 'color-surface',
		buttonNormalDisabledBorder: 'color-border-control',
		buttonNormalShadow: '=rgba(36, 49, 64, 0.2)',
		buttonPrimaryShadow: '=rgba(36, 49, 64, 0.3)',
		buttonPrimaryDisabledText: 'color-on-action',
		buttonBareBackgroundHover: 'color-border',
		buttonBareBackgroundActive: '=rgba(36, 49, 64, 0.2)',
		buttonMenuText: 'color-on-night-muted',
		buttonMenuTextHover: 'color-on-night',
		menuItemTextHeader: 'color-action-strong',
		menuKeybindingText: 'color-action-strong',
		noticeTextMenu: 'text-good',
		errorTextMenu: 'text-bad',
		checkboxToggleDisabled: 'color-border-control',
		noteTagBackgroundHover: 'heat-2',
		sidebarItemBackgroundSelected: 'heat-5',
		sidebarBackgroundFailedSubtle: '=rgba(181, 43, 39, 0.16)',
		settingsNavItemBackgroundHover: 'color-surface-muted',
		mobileHeaderTextSubdued: '=rgba(255, 255, 255, 0.75)',
		markdownNormal: '=rgba(68, 110, 168, 0.3)',
	}],
	['Status: the text colours, not the bright fills, because Actual derives text from these', {
		success: 'text-good',
		warning: 'text-warn',
		error: 'text-bad',
		info: 'color-action-strong',
	}],
	['Messages: the chip tints (D20)', {
		noticeBackground: 'chip-good-bg',
		noticeBackgroundLight: 'chip-good-bg',
		noticeText: 'chip-good-text',
		noticeTextLight: 'text-good',
		noticeTextDark: 'chip-good-text',
		noticeBorder: 'chip-good-border',
		warningBackground: 'chip-warn-bg',
		warningText: 'chip-warn-text',
		warningTextDark: 'chip-warn-text',
		warningBorder: 'chip-warn-border',
		errorBackground: 'chip-bad-bg',
		errorText: 'text-bad',
		errorTextDark: 'chip-bad-text',
		errorTextDarker: 'chip-bad-text',
		errorBorder: 'chip-bad-border',
		infoBackground: 'chip-info-bg',
		infoText: 'chip-info-text',
	}],
	['Figures: good, bad and neutral amounts', {
		numberPositive: 'text-good',
		numberNegative: 'text-bad',
		numberNeutral: 'color-text-muted',
		budgetNumberNegative: 'text-bad',
		templateNumberUnderFunded: 'text-warn',
		toBudgetPositive: 'text-good',
		toBudgetZero: 'text-good',
		toBudgetNegative: 'text-bad',
	}],
	['Sidebar: the night blue of the Useful brand surface (D31)', {
		sidebarBackground: 'color-night',
		sidebarItemText: 'color-on-night',
		sidebarItemBackgroundHover: 'heat-5',
		sidebarItemAccentSelected: 'color-action',
		sidebarItemTextSelected: 'color-action',
		sidebarBudgetName: 'color-on-night',
		sidebarHeaderText: 'color-on-night-muted',
		sidebarTextSubdued: 'color-on-night-muted',
		sidebarTextMuted: 'color-on-night-muted',
		sidebarItemBackgroundFailed: 'color-error',
		sidebarItemBackgroundPositive: 'color-success',
		sidebarTextPositive: 'color-success',
		sidebarItemBackgroundPending: 'color-warning',
		sidebarRedesignBackground: 'color-night',
		sidebarRedesignItemText: 'color-on-night',
		sidebarRedesignItemBackgroundHover: 'heat-5',
		sidebarRedesignItemAccentSelected: 'color-action',
		sidebarRedesignItemTextSelected: 'color-on-night',
		sidebarRedesignItemBackgroundSelected: 'heat-5',
		sidebarRedesignHeaderText: 'color-on-night-muted',
		sidebarRedesignTextSubdued: 'color-on-night-muted',
		sidebarRedesignTextMuted: 'color-on-night-muted',
		sidebarRedesignItemBackgroundFailed: 'color-error',
		sidebarRedesignRightBorder: 'color-night',
	}],
	['Tables and the budget grid', {
		cardBorder: 'color-border',
		tableBorder: 'color-border',
		tableHeaderBackground: 'color-surface-muted',
		tableHeaderText: 'color-text-muted',
		tableRowHeaderBackground: 'color-surface-muted',
		tableTextInactive: 'color-text-muted',
		tableRowBackgroundHighlight: 'heat-1',
		pageBackground: 'color-paper',
		tableRowBackgroundHover: 'color-surface-muted',
		tableBorderSeparator: 'color-border-control',
		cardShadow: 'color-text',
		budgetCurrentMonth: 'color-surface',
		budgetOtherMonth: 'color-surface-muted',
		budgetHeaderCurrentMonth: 'color-surface-muted',
		budgetHeaderOtherMonth: 'color-surface-muted',
	}],
	['Menus, autocomplete, modals and tooltips: white surfaces with dark text', {
		menuItemBackgroundHover: 'color-surface-muted',
		menuBorder: 'color-border',
		menuAutoCompleteBackground: 'color-surface',
		menuAutoCompleteBackgroundHover: 'heat-1',
		menuAutoCompleteText: 'color-text',
		menuAutoCompleteTextHover: 'color-text',
		menuAutoCompleteTextHeader: 'color-action-strong',
		menuAutoCompleteItemText: 'color-text',
		menuAutoCompleteItemTextHover: 'color-text',
		modalBorder: 'color-border',
		tooltipBorder: 'color-border',
	}],
	['Date picker', {
		calendarBackground: 'color-surface',
		calendarText: 'color-text',
		calendarItemBackground: 'color-surface-muted',
		calendarItemText: 'color-text',
		calendarCellBackground: 'color-surface-muted',
	}],
	['Buttons and fields: control border and the focus glow (D13)', {
		buttonNormalBorder: 'color-border-control',
		formInputBorder: 'color-border-control',
		formInputBackground: 'color-surface',
		buttonNormalDisabledText: 'color-neutral',
		buttonBareDisabledText: 'color-neutral',
		buttonPrimaryDisabledBackground: 'color-neutral',
		buttonPrimaryDisabledBorder: 'color-neutral',
		checkboxToggleBackground: 'color-neutral',
		formInputBorderSelected: 'color-focus-outline',
		formInputShadowSelected: 'color-focus',
		checkboxShadowSelected: 'color-focus',
	}],
	['Pills: the neutral chip', {
		pillBackground: 'chip-neutral-bg',
		pillBackgroundLight: 'chip-neutral-bg',
		pillText: 'chip-neutral-text',
		pillBorder: 'chip-neutral-border',
		pillBorderDark: 'color-border-control',
	}],
	['Phone: header in the app-header blue on the paper page', {
		mobileHeaderBackground: 'color-action-hover',
		mobileHeaderText: 'color-on-header',
		mobilePageBackground: 'color-paper',
	}],
	['Login and welcome background', {
		pageBackgroundTopLeft: 'color-paper',
		pageBackgroundBottomRight: 'heat-2',
		pageBackgroundLineTop: 'color-surface',
		pageBackgroundLineMid: 'heat-1',
		pageBackgroundLineBottom: 'heat-2',
	}],
	['Reports: domain colours first, then the series colours (D23, D24)', {
		reportsBlue: 'data-1',
		reportsGreen: 'text-good',
		reportsRed: 'text-bad',
		reportsGray: 'color-neutral',
		chartQual1: 'data-1',
		chartQual2: 'data-2',
		chartQual3: 'data-3',
		chartQual4: 'data-4',
		chartQual5: 'series-2',
		chartQual6: 'series-5',
		chartQual7: 'series-3',
		chartQual8: 'series-1',
		chartQual9: 'series-6',
	}],
];

const fontFamily = token('font-family-base');
const lines = [
	':root {',
	`\t/* Useful for Actual Budget, useful-design v${version} - https://github.com/hsk-dk/useful-design */`,
	'\t/* Generated by scripts/build-actual-theme.mjs from src/tokens.css. Do not edit; see themes/actual-budget/README.md */',
	'',
	'\t/* Type: the system stack (D6) */',
	`\t--font-family: ${fontFamily};`,
];
const values = {};
for (const [title, map] of groups) {
	lines.push('', `\t/* ${title} */`);
	for (const [name, tok] of Object.entries(map)) {
		if (`color-${name}` in values) throw new Error(`--color-${name} is mapped twice`);
		values[`color-${name}`] = token(tok);
		lines.push(`\t--color-${name}: ${token(tok)}; /* --${tok} */`);
	}
}
lines.push('}');
const output = lines.join('\n') + '\n';

// ---- Actual's validation rules (packages/desktop-client, validateThemeCss), so a theme that CI passes also installs ----------
function validate(text) {
	const cleaned = text.replace(/\/\*[\s\S]*?\*\//g, '').trim();
	const m = cleaned.match(/^:root\s*\{([^{}]*)\}$/);
	if (!m) throw new Error('Theme must be exactly one :root { ... } block');
	if (/@[a-z-]+/i.test(m[1])) throw new Error('At-rules are not allowed');
	const simple = [
		/^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?([0-9a-fA-F]{2})?$/,
		/^rgba?\(\s*\d+%?\s*,\s*\d+%?\s*,\s*\d+%?\s*(,\s*[\d.]+)?\s*\)$/,
		/^var\s*\(\s*--[a-zA-Z0-9_-]*[a-zA-Z0-9_]\s*\)$/,
	];
	for (const decl of m[1].split(';').map((d) => d.trim()).filter(Boolean)) {
		const i = decl.indexOf(':');
		const [prop, value] = [decl.slice(0, i).trim(), decl.slice(i + 1).trim()];
		if (!prop.startsWith('--')) throw new Error(`Not a custom property: ${prop}`);
		if (/^--font-/.test(prop)) {
			if (value.split(',').some((f) => !f.trim().replace(/^['"]|['"]$/g, '') || f.includes('('))) throw new Error(`Bad font list: ${value}`);
		} else if (!simple.some((re) => re.test(value))) throw new Error(`Value Actual rejects: ${prop}: ${value}`);
	}
}

// ---- Contrast of the pairings Actual draws with these colours (WCAG 2.2 AA) ------------------------------------------------
function luminance(hex) {
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
		.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
const pairs = [
	['text', 'background', 4.5], ['textSecondary', 'background', 4.5], ['textTertiary', 'backgroundPage', 4.5],
	['text', 'cardBackground', 4.5], ['text', 'menuBackground', 4.5], ['text', 'buttonNormalBackground', 4.5], ['text', 'mobileNavBackground', 4.5],
	['buttonMenuText', 'sidebarBackground', 4.5], ['textSecondary', 'backgroundHover', 4.5], ['pageTextSubdued', 'pageBackground', 4.5], ['tableTextSubdued', 'tableRowHeaderBackground', 4.5],
	['sidebarTextPositive', 'sidebarBackground', 4.5], ['mobileNavItem', 'background', 4.5], ['accentText', 'background', 4.5], ['accentText', 'backgroundPage', 4.5],
	['accentContrast', 'accent', 4.5], ['accentContrast', 'accentHover', 4.5], ['accentSubtleText', 'accentSubtle', 4.5],
	['text', 'backgroundSelected', 4.5], ['accentBorder', 'background', 3],
	['numberPositive', 'background', 4.5], ['numberNegative', 'background', 4.5], ['numberNegative', 'backgroundSelected', 4.5],
	['noticeText', 'noticeBackground', 4.5], ['warningText', 'warningBackground', 4.5], ['errorTextDark', 'errorBackground', 4.5],
	['infoText', 'infoBackground', 4.5], ['pillText', 'pillBackground', 4.5],
	['sidebarItemText', 'sidebarBackground', 4.5], ['sidebarItemText', 'sidebarItemBackgroundHover', 4.5],
	['sidebarItemTextSelected', 'sidebarBackground', 4.5], ['sidebarHeaderText', 'sidebarBackground', 4.5],
	['menuAutoCompleteText', 'menuAutoCompleteBackgroundHover', 4.5], ['menuAutoCompleteTextHeader', 'menuAutoCompleteBackground', 4.5],
	['mobileHeaderText', 'mobileHeaderBackground', 4.5], ['tableHeaderText', 'tableHeaderBackground', 4.5],
	...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [`chartQual${i}`, 'background', 3]),
];

const check = process.argv.includes('--check');
const target = join(root, 'themes', 'actual-budget', 'actual.css');
let failed = 0;
try { validate(output); } catch (e) { console.error(`FAIL  Actual would reject the theme: ${e.message}`); failed++; }
for (const [fg, bg, min] of pairs) {
	const r = ratio(values[`color-${fg}`], values[`color-${bg}`]);
	if (r < min) { console.error(`FAIL  ${r.toFixed(2)} (min ${min})  --color-${fg} on --color-${bg}`); failed++; }
}
if (check) {
	if (!existsSync(target) || readFileSync(target, 'utf8') !== output) {
		console.error('themes/actual-budget/actual.css is out of date. Run: node scripts/build-actual-theme.mjs');
		failed++;
	}
} else if (!failed) {
	mkdirSync(dirname(target), { recursive: true });
	writeFileSync(target, output);
	console.log(`wrote themes/actual-budget/actual.css (${Object.keys(values).length} colours, v${version})`);
}
if (failed) process.exit(1);
if (check) console.log(`Actual theme is up to date, valid and passes ${pairs.length} contrast pairings`);
