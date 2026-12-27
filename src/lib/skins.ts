/**
 * The site's looks, as two choices: a style and a colour. Same model, names
 * and palettes as tashif.codes.
 *
 * A style is a design language: its type, corners, edges and shadows. A
 * colour is a palette inside that style. Studio is the default style and sets
 * no attribute; the others set `data-skin` on <html>. The first colour of each
 * style is its default and sets no attribute; the others set `data-color`.
 *
 * Studio, Classic, Dump, Sleeck and Material are in src/styles/skins.css, on
 * every page. The rest are in src/styles/skins/<id>.css and load on demand
 * (LAZY_SKINS below). The list is generated from the shared palette pack into
 * skin-list.ts by scripts/generate-pack-skins.ts.
 */
import { SKIN_STYLES } from "./skin-list";

export { SKIN_STYLES };

export type Mode = "light" | "dark";
/** Page, card, text, accent and outline, for the dock's previews. */
export type SkinPreview = [paper: string, card: string, ink: string, accent: string, edge: string];

export interface SkinColor {
	id: string;
	name: string;
	/** Catppuccin's flavour. The dock shows one group at a time. */
	group?: string;
	groupName?: string;
	/** Set when the colour only exists in one mode: Mocha is dark, Latte light. */
	mode?: Mode;
	/** The colour that stands in for it in the other mode. */
	pair?: string;
	light: SkinPreview;
	dark: SkinPreview;
}

export interface SkinStyle {
	id: "studio" | "classic" | "dump" | "sleeck" | "material" | "codetrace" | "fleet" | "zed" | "catppuccin" | "blueprint" | "sketch" | "bubblegum" | "meow";
	name: string;
	/** How the dock draws this style's sample card. */
	radius: number;
	edge: "hair" | "ink" | "line" | "dash" | "none";
	stamp: boolean;
	colors: SkinColor[];
}

export type SkinId = SkinStyle["id"];

export const DEFAULT_SKIN: SkinId = "studio";
export const SKIN_KEY = "taf-skin";
/** One saved colour per style, as JSON: { studio: "amber", ... }. */
export const SKIN_COLORS_KEY = "taf-skin-colors";
/** The active lazy style's stylesheet, as JSON: { href, css }. */
export const SKIN_CSS_KEY = "taf-skin-css";

/** Style id to its non-default colour ids, for the head script. */
export const SKIN_COLOR_IDS: Record<string, string[]> = Object.fromEntries(
	SKIN_STYLES.map((style) => [style.id, style.colors.slice(1).map((c) => c.id)]),
);

export const styleOf = (id: string | undefined): SkinStyle => SKIN_STYLES.find((s) => s.id === id) ?? SKIN_STYLES[0];

/** The colour on screen. In light mode Mocha shows as its pair, Latte. */
export function shownColor(style: SkinStyle, id: string | undefined, mode: Mode): SkinColor {
	const picked = style.colors.find((c) => c.id === id) ?? style.colors[0];
	if (!picked.mode || picked.mode === mode) return picked;
	return style.colors.find((c) => c.id === picked.pair) ?? picked;
}

/** A style's groups, each as the colour that keeps the current accent. */
export function groupsOf(style: SkinStyle, shown: SkinColor): SkinColor[] {
	const accent = shown.group ? shown.id.slice(shown.group.length + 1) : "";
	return [...new Set(style.colors.flatMap((c) => c.group ?? []))].map(
		(group) => style.colors.find((c) => c.id === `${group}-${accent}`) ?? style.colors.find((c) => c.group === group)!,
	);
}
