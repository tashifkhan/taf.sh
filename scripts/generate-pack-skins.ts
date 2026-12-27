/*
 * Writes the styles that come from the shared palette pack, one stylesheet
 * each in src/styles/skins/, and the dock's list in src/lib/skin-list.ts.
 * `bun run skins` runs this after generate-skins.ts.
 *
 * These stylesheets are not in the page. The dock fetches one when a visitor
 * picks it and ThemeScript.astro restores it from localStorage before the
 * first paint, so a visitor on Studio pays nothing for the other twelve.
 *
 * scripts/skins/skin-pack.json is a copy. dump-core's
 * scripts/skin-pack/skin-pack.mjs builds it, with every contrast checked, for
 * this site, tashif.codes, git.taf.sh and dump.
 */
import pack from "./skins/skin-pack.json";

type Style = (typeof pack)[number];
type Palette = Style["colors"][number]["light"];
type Vars = Record<string, string>;
interface Extra {
	group?: string;
	groupName?: string;
	mode?: "light" | "dark";
	pair?: string;
}

const LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
/** Latin only and by hand, for the reason given in skin-fonts.css. */
const face = (family: string, file: string, weight: string, variable = false) => `@font-face {
	font-family: "${family}";
	font-style: normal;
	font-display: swap;
	font-weight: ${weight};
	src: url("${file}") format("${variable ? "woff2-variations" : "woff2"}");
	unicode-range: ${LATIN};
}`;
const pkg = (path: string) => `../../../node_modules/${path}`;
const jetbrains = [400, 700].map((w) => face("JetBrains Mono", pkg(`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${w}-normal.woff2`), String(w)));

const paws = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg%3E%3Cellipse cx='40' cy='52' rx='11' ry='9'/%3E%3Ccircle cx='27' cy='38' r='4.5'/%3E%3Ccircle cx='36' cy='31' r='4.5'/%3E%3Ccircle cx='46' cy='31' r='4.5'/%3E%3Ccircle cx='54' cy='38' r='4.5'/%3E%3C/g%3E%3Cg transform='rotate(24 118 116)'%3E%3Cellipse cx='118' cy='122' rx='11' ry='9'/%3E%3Ccircle cx='105' cy='108' r='4.5'/%3E%3Ccircle cx='114' cy='101' r='4.5'/%3E%3Ccircle cx='124' cy='101' r='4.5'/%3E%3Ccircle cx='132' cy='108' r='4.5'/%3E%3C/g%3E%3C/svg%3E")`;
const CARDS = ":is(.rounded-xl, .rounded-2xl, .rounded-3xl).border:not([data-settings-dock] *)";
/** Square-cut buttons, the rule Dump and Sleeck have in skins.css. */
const square = (s: string) => `${s} :is(a, button).rounded-full,
${s} :is(a, button).rounded-full::before {
	border-radius: var(--radius-lg);
}
${s} :is(a, button).rounded-full > .rounded-full {
	border-radius: max(1px, calc(var(--radius-lg) - 2px));
}`;
const radii = (md: number, lg: number, xl: number, x2: number, x3: number): Vars => ({ "--radius-md": `${md}rem`, "--radius-lg": `${lg}rem`, "--radius-xl": `${xl}rem`, "--radius-2xl": `${x2}rem`, "--radius-3xl": `${x3}rem` });

/** What a style is besides its colours: fonts to load, corners, and its own few rules. */
const SHAPES: Record<string, { faces: string[]; radii: Vars; weight: number; tracking: string; css: (s: string) => string }> = {
	codetrace: {
		faces: [face("Space Grotesk Variable", pkg("@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2"), "300 700", true), ...jetbrains],
		radii: radii(0.4, 0.55, 0.7, 0.8, 1), weight: 600, tracking: "-0.035em",
		css: (s) => `/* The app's own indigo glow, top left. */
${s} body {
	background-image: radial-gradient(900px 360px at 16% -10%, color-mix(in srgb, var(--color-accent) 14%, transparent), transparent 62%);
}`,
	},
	fleet: {
		faces: jetbrains,
		radii: radii(0.375, 0.5, 0.625, 0.75, 0.875), weight: 600, tracking: "-0.025em",
		css: (s) => `/* Islands: flat panels on a darker frame, no outline. */
${s} ${CARDS} {
	border-color: transparent;
	background-color: var(--color-surface);
}`,
	},
	zed: { faces: [], radii: radii(0.25, 0.25, 0.375, 0.375, 0.5), weight: 600, tracking: "-0.025em", css: () => "" },
	catppuccin: { faces: jetbrains, radii: radii(0.5, 0.75, 1, 1.25, 1.5), weight: 600, tracking: "-0.02em", css: () => "" },
	blueprint: {
		faces: [],
		radii: radii(0.125, 0.125, 0.125, 0.125, 0.125), weight: 700, tracking: "-0.045em",
		css: (s) => `/* Drafting paper: a heavy line every fifth. */
${s} body {
	--sheet: color-mix(in srgb, var(--color-accent) 9%, transparent);
	--sheet-fine: color-mix(in srgb, var(--color-accent) 5%, transparent);
	background-image:
		linear-gradient(var(--sheet) 1px, transparent 1px), linear-gradient(90deg, var(--sheet) 1px, transparent 1px),
		linear-gradient(var(--sheet-fine) 1px, transparent 1px), linear-gradient(90deg, var(--sheet-fine) 1px, transparent 1px);
	background-size: 120px 120px, 120px 120px, 24px 24px, 24px 24px;
}
/* Crop marks at the top left of every card. */
${s} ${CARDS} {
	border-color: var(--color-border-strong);
	background-image: linear-gradient(var(--skin-second), var(--skin-second)), linear-gradient(var(--skin-second), var(--skin-second));
	background-size: 12px 2px, 2px 12px;
	background-position: 0 0;
	background-repeat: no-repeat;
}
${square(s)}`,
	},
	sketch: {
		faces: [400, 700].map((w) => face("Kalam", pkg(`@fontsource/kalam/files/kalam-latin-${w}-normal.woff2`), String(w))).concat(face("Recursive Mono Casual", "/fonts/recursive/Recursive-MonoCasual.woff2", "300 1000")),
		radii: radii(0.5, 0.6, 0.75, 0.9, 1.1), weight: 400, tracking: "0",
		css: (s) => `/* Pen outlines. */
${s} ${CARDS} {
	border-width: 1.5px;
	border-style: dashed;
}`,
	},
	bubblegum: {
		faces: [face("Antic", pkg("@fontsource/antic/files/antic-latin-400-normal.woff2"), "400"), ...jetbrains],
		radii: radii(0.25, 0.3, 0.375, 0.375, 0.5), weight: 400, tracking: "-0.01em",
		css: (s) => `/* Stamps in the outline's own colour. */
${s} ${CARDS} {
	border-width: 2px;
	border-color: var(--color-border-strong);
	box-shadow: 4px 4px 0 color-mix(in srgb, var(--color-border-strong) 75%, var(--color-foreground));
}
${square(s)}
${s} :is(a, button).rounded-full.border {
	border-width: 2px;
	border-color: var(--color-border-strong);
}`,
	},
	meow: {
		faces: jetbrains,
		radii: radii(0.6, 0.8, 1, 1.25, 1.5), weight: 700, tracking: "-0.03em",
		css: (s) => `/* git.taf.sh's paw prints. A mask, so they take the accent. */
${s} body {
	background-color: transparent;
}
${s} body::before {
	content: "";
	position: fixed;
	inset: 0;
	z-index: -1;
	pointer-events: none;
	background: var(--color-accent);
	opacity: 0.08;
	mask: ${paws} repeat;
}
${s} ${CARDS} {
	border-width: 1.5px;
	box-shadow: 0 3px 0 var(--color-border);
}
${s} ::selection {
	background: var(--skin-second);
	color: var(--skin-on-second);
}`,
	},
};

const tokens = (p: Palette): Vars => ({
	"--color-background": p.paper,
	"--color-surface": p.surface,
	"--color-elevated": p.raised,
	"--color-border": p.line,
	"--color-border-strong": p.edge,
	"--color-foreground": p.ink,
	"--color-secondary": p.soft,
	"--color-muted": p.muted,
	"--color-faint": p.faint,
	"--color-accent": p.link,
	"--color-accent-strong": p.linkStrong,
	"--color-accent-soft": p.tint,
	"--color-accent-contrast": p.onLink,
	"--skin-second": p.highlight,
	"--skin-on-second": p.onHighlight,
});
const decl = (vars: Vars, tab = "\t") => Object.entries(vars).map(([k, v]) => `${tab}${k}: ${v};`).join("\n");

/** The same dark and light sources as scope() in generate-skins.ts. */
const lightRule = (roots: string[], vars: Vars) => `${roots.flatMap((r) => [r, `${r} .t-light`]).join(",\n")} {\n${decl(vars)}\n}`;
const darkRule = (roots: string[], vars: Vars) => `@media (prefers-color-scheme: dark) {
	${roots.map((r) => `${r}:not([data-theme="light"])`).join(",\n\t")} {
${decl(vars, "\t\t")}
	}
}
${roots.flatMap((r) => [`${r}[data-theme="dark"]`, `${r} .t-dark`]).join(",\n")} {
${decl(vars)}
}`;

for (const style of pack) {
	const shape = SHAPES[style.id];
	if (!shape || !("fonts" in style) || !style.fonts) continue;
	const root = `:root[data-skin="${style.id}"]`;
	const [first, ...rest] = style.colors;
	const base = { light: tokens(first.light), dark: tokens(first.dark) };
	const out = [
		`/* ${style.name}. GENERATED by scripts/generate-pack-skins.ts, run \`bun run skins\`. Fetched on demand by the settings dock. */`,
		...shape.faces,
		lightRule([root], base.light),
		darkRule([root], base.dark),
		`${root} {\n${decl({ "--font-display": style.fonts.display, "--font-body": style.fonts.sans, "--font-sans": style.fonts.sans, "--font-mono": style.fonts.mono, ...shape.radii })}\n}`,
		`${root} .font-display {\n\tfont-weight: ${shape.weight};\n\tletter-spacing: ${shape.tracking};\n}`,
		shape.css(root),
	];
	// Later colours write only what they change, the same keys in both modes.
	// Colours that agree in a mode share a rule: every Catppuccin flavour is
	// Latte by day.
	const shared = { light: new Map<string, { roots: string[]; vars: Vars }>(), dark: new Map<string, { roots: string[]; vars: Vars }>() };
	for (const color of rest) {
		const own = { light: tokens(color.light), dark: tokens(color.dark) };
		const keys = Object.keys(own.light).filter((k) => own.light[k] !== base.light[k] || own.dark[k] !== base.dark[k]);
		for (const mode of ["light", "dark"] as const) {
			const vars = Object.fromEntries(keys.map((k) => [k, own[mode][k]]));
			const hit = shared[mode].get(JSON.stringify(vars));
			const selector = `${root}[data-color="${color.id}"]`;
			if (hit) hit.roots.push(selector);
			else shared[mode].set(JSON.stringify(vars), { roots: [selector], vars });
		}
	}
	for (const { roots, vars } of shared.light.values()) out.push(lightRule(roots, vars));
	for (const { roots, vars } of shared.dark.values()) out.push(darkRule(roots, vars));
	await Bun.write(new URL(`../src/styles/skins/${style.id}.css`, import.meta.url), `${out.filter(Boolean).join("\n\n")}\n`);
}

const preview = (style: Style, p: Palette) => [p.paper, p.surface, p.ink, style.id === "sleeck" || style.id === "blueprint" ? p.highlight : p.accent, p.edge];
const list = pack.map((s) => ({
	id: s.id,
	name: s.name,
	radius: s.radius,
	edge: s.edge,
	stamp: s.stamp,
	colors: s.colors.map((c) => {
		const x = c as typeof c & Extra;
		return { id: c.id, name: c.name, ...(x.group && { group: x.group, groupName: x.groupName }), ...(x.mode && { mode: x.mode, pair: x.pair }), light: preview(s, c.light), dark: preview(s, c.dark) };
	}),
}));
await Bun.write(
	new URL("../src/lib/skin-list.ts", import.meta.url),
	`// GENERATED by scripts/generate-pack-skins.ts. The types and helpers are in skins.ts.
import type { SkinStyle } from "./skins";

export const SKIN_STYLES: SkinStyle[] = [
${list.map((s) => `\t{\n\t\tid: "${s.id}",\n\t\tname: "${s.name}",\n\t\tradius: ${s.radius},\n\t\tedge: "${s.edge}",\n\t\tstamp: ${s.stamp},\n\t\tcolors: [\n${s.colors.map((c) => `\t\t\t${JSON.stringify(c)},`).join("\n")}\n\t\t],\n\t},`).join("\n")}
];
`,
);
console.log(`wrote ${Object.keys(SHAPES).length} skins and a list of ${list.length} styles`);
