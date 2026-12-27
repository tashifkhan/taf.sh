## Development

Deploy the current working tree to `https://taf.sh` with `bun run deploy`.
This targets the production `taf-sh` Worker.
Regenerate Worker binding types after configuration changes with `bunx wrangler types worker/worker-configuration.d.ts --include-runtime false`.

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Project overview

taf.sh is the company/consultancy site (sole proprietorship) — multi-page, static, OpenCode-inspired dark design. It showcases three products: TalentSync AI (job seekers), TalentSync HR (recruiters), and CliniQ (clinical WhatsApp platform).

## Stack & styling

- Astro (static) + Tailwind CSS v4 via `@tailwindcss/vite` (plugin wired in `astro.config.mjs`)
- `build.inlineStylesheets: 'always'` — no page links a stylesheet, every rule ships inside the HTML. A linked stylesheet is a second round trip racing the markup, and Firefox only suppresses painting for ~250ms before rendering unstyled HTML anyway. Costs ~12kB gzipped per page and buys a guarantee: there is no moment where the document exists without its styles. Don't revert it to `auto` to save bytes
- Fonts: IBM Plex Sans / IBM Plex Mono via `@fontsource/*`, imported in `src/layouts/Layout.astro`
- Design tokens (warm grayscale palette) live in `src/styles/global.css` under `@theme` (light values are the default) — use the semantic utilities: `bg-background`, `bg-surface`, `border-border`, `text-foreground`, `text-secondary`, `text-muted`, `text-faint`. Dark values are scoped overrides: OS preference via `prefers-color-scheme`, the visitor's choice via `html[data-theme]`, either half of the reel via `.t-dark`/`.t-light`. Never use `light-dark()` in bundled CSS — the minifier strips its comma and invalidates the token, which is how `bg-accent` once lost its pairing with `text-accent-contrast`. `ThemeScript.astro` (inline, in `<head>`) carries the pre-stylesheet critical block — a `color-scheme` meta, the canvas background/foreground, and `a { color: inherit }` — then applies the stored override by setting both `data-theme` and an inline `color-scheme`. Without it the UA paints white with blue/purple links until `global.css` lands. Its hex values duplicate the `--color-background`/`--color-foreground` tokens by necessity (a token can't style the page before the stylesheet exists) — keep them in sync. `SettingsDock.astro` (bottom-left on every page, mounted by `StudioLayout`) switches system/light/dark, persists to `localStorage["taf-theme"]`, and must keep that inline `color-scheme` in step since it outranks `global.css`. System is the default, so no `data-theme` attribute is set. Outside that one block, never hardcode hex colors in page markup (`.t-dark`/`.t-light` excepted — they live in `global.css`; the dock's style previews, fed from `src/lib/skin-list.ts`, are the other exception)
- The dock also picks a style and a colour, the same model as tashif.codes. There are 13 styles: Studio (the base tokens above, the default, no attribute), Classic, Dump, Sleeck, Material, CodeTrace, Fleet, Zed, Catppuccin, Blueprint, Sketch, Bubblegum and Meow. Each sets `html[data-skin]`, and every colour after a style's first sets `html[data-color]`. They persist to `localStorage["taf-skin"]` and `["taf-skin-colors"]` (one colour per style, as JSON), and `ThemeScript.astro` restores both before paint. Canvas code re-reads colors when `data-theme`, `data-skin` or `data-color` changes
- Catppuccin's flavours and Ayu Mirage exist in one mode only. Such a colour has `mode` and `pair` in the list. Picking it also switches the mode, and in the other mode the dock shows its pair (Mocha is Latte by day)
- Studio, Classic, Dump, Sleeck and Material are in `src/styles/skins.css`, on every page. `scripts/generate-skins.ts` writes that file under the three dark/light sources at `:root` specificity, so it outranks the base blocks regardless of order
- The other eight are in `src/styles/skins/<id>.css` and never in the page. The dock fetches the file when a visitor picks the style and keeps the CSS in `localStorage["taf-skin-css"]` with its hashed URL. `ThemeScript.astro` puts it back as a `<style>` before paint, or as a blocking link when a deploy changed the hash. `scripts/generate-pack-skins.ts` writes them, and the dock's list in `src/lib/skin-list.ts`, from `scripts/skins/skin-pack.json`. That file is a copy: dump-core's `scripts/skin-pack/skin-pack.mjs` builds it for all four sites. Edit the scripts and run `bun run skins`, never the CSS
- A style also swaps `--font-*` and `--radius-*` (Tailwind's `rounded-*` read those) and can stamp cards. Dump, Sleeck, Blueprint and Bubblegum turn pill buttons, and anything round inside them, into boxes. Skin fonts are latin only; `src/styles/skin-fonts.css` declares the two variable faces by hand because the packages' own CSS made Vite inline base64 subsets into every page
- On phones the dock starts folded and opens as a bottom sheet. Dragging its header down, tapping the dimmed page or Escape closes it. On desktop it opens itself near the top of a page with five styles showing; opened by hand it shows all 13
- The dock's other two switches are haptics (`src/scripts/haptics.ts`, which lazy-loads `web-haptics` on the first tap and reads `localStorage["taf-haptics"]`) and reduce motion (`data-reduce-motion` on `<html>`, `localStorage["taf-reduce-motion"]`). `ThemeScript.astro` restores both attributes before paint
- One accent at a time (teal in Studio's default combo): `text-accent`, `bg-accent` + `text-accent-contrast` (fills), `bg-accent-soft` (tints), `border-accent`, `text-accent-strong`. Use it sparingly — `[*]` markers, `Fig N.` captions, terminal `$` prompts and cursor, primary CTAs, link hovers, focus rings
- Conventions: monospace accents with `[*]` list markers, `Fig N.` stat captions, terminal-style cards, otherwise monochrome

## Motion

Most page motion is CSS, with small canvas and pointer effects in `src/scripts/studio.ts`. Navigation uses browser transitions rather than a client router.

- Navigation uses native **cross-document view transitions** (`@view-transition { navigation: auto }` in `global.css`). The current page pulls back while the destination slides over it in 650ms, from the right on desktop and below on smaller screens, like the work panel. `view-transition-name: site-nav` keeps the header still. `PageTransitions.astro` adds CSS exit/entrance classes around normal document navigation in browsers without native support. Its `[data-page-content]` wrapper excludes the header; hash links, downloads, external links and modified clicks keep their normal behavior
- Product names morph between the index list and the product `<h1>`: both ends set `view-transition-name: product-<id>` plus `view-transition-class: product-title`. New product pages must pass a matching `id` to `ProductPage` and add the same `id` to the `products` array in `index.astro`
- Theme switching runs through `document.startViewTransition({ types: ["theme"] })`, and `:active-view-transition-type(theme)` swaps the slide for a circular reveal that grows from the pressed toggle button. While `html[data-theme-switch]` is set, every element drops its `view-transition-name`, so the header and product titles are revealed with the rest of the page
- Section entrances use the `.reveal` utility — a scroll-driven animation (`animation-timeline: view()`), no IntersectionObserver. Note the `--reveal-timeline` indirection in `global.css`: without it Lightning CSS folds the timeline into the `animation` shorthand, a form browsers reject
- Transition defaults (`180ms`, `--ease-site`) come from `@theme`, so bare `transition-colors` utilities are already on-brand
- Everything above is disabled under reduced motion, which has two sources: the OS `prefers-reduced-motion: reduce` and the dock's switch (`html[data-reduce-motion]`). `global.css` redefines the `motion-reduce:` and `motion-safe:` variants to answer to both, and scripts call `motionReduced()` from `src/scripts/prefs.ts` instead of reading the media query. A raw `@media (prefers-reduced-motion)` block in CSS needs a matching `:root[data-reduce-motion]` rule. JS effects read the setting at load, so flipping the switch mid-page stops CSS motion at once and script-driven effects on the next page

## Canvas UI effects

Canvas UI supplies the ambient effect on each product page body: RetroDither on TalentSync, Grid on TalentSync HR, and GlyphRain on rah.clinic. The homepage hero uses its own canvas field in `src/components/studio/Hero.astro`. Canvas UI source lives in `src/lib/canvas-ui/` because the library ships as copy-in components rather than an npm package. `src/lib/canvas-ui/README.md` records what was changed and why. Do not reformat those files.

- Product pages pick theirs with `ProductPage`'s `bodyEffect` prop; the tuning lives in `BODY_OPTIONS` in that file. All three sit over running text, so they run well below their upstream defaults — `baseStrength: 0`, `idleRipples: 0` and `dim: 0.12` respectively, each chosen so the page is legible at rest and only reacts under the pointer
- All of them need the experimental html-in-canvas API, so they run only in Chrome with `chrome://flags/#canvas-draw-element` or an origin trial token. Every other browser gets the plain HTML, untouched. That is the intended fallback, not a degraded one
- `src/components/canvas/CanvasEffect.astro` is the only entry point. It probes for support with a local copy of the check so the effect modules stay behind a dynamic import — an unsupported browser downloads ~2kB and stops, never the ~5kB shader chunk for that page
- The wrapper pins its own height and syncs it with a `ResizeObserver`, because content moves into an absolutely positioned canvas. Upstream instead stretches to `height: 100%` and assumes a fixed-size caller
- Colors are resolved from the CSS tokens at runtime through a throwaway probe span, so subtrees pinned with `.t-dark`/`.t-light` (the reel halves) resolve their own values. They are re-pushed when `data-theme` changes. Do not hardcode hex here either. GlyphRain, Grid and RetroDither want `[r, g, b]` floats rather than CSS strings, which is what `resolveTriplet` is for
- The six `*Object` components in Canvas UI are the only ones that work without the flag, and every one of them imports three.js. That is roughly 170kB gzipped against a 3.6kB page, so they stay out
- Never wrap an element that carries a `view-transition-name` — the product `<h1>` morph breaks if its element moves into a canvas
- Reduced motion skips the upgrade entirely

## ASCII art

`src/components/AsciiArt.astro` plays pieces from the [ascii-magic](https://www.ascii-magic.com/ascii) library (MIT), copied into `src/lib/ascii-magic/`. Current uses: the CI pipeline figure in `Process.astro`, the pulse divider in `StudioFooter.astro`, the fortune cookie on `/about`, a tashif.codes terminal on `/work` (written for this site, in `own/`) and the broken link cloud on the 404 page.

- The build renders one frame into a `<pre>`, so the art shows without JS and under reduced motion. The client script imports a piece once it is near the viewport and pauses it off screen
- `render.ts` folds each piece's hex palette into the text tokens by lightness, with saturated green and blue mapped to the accent. Never pass the hex colours through
- The `<pre>` uses Menlo/Consolas, not Plex Mono. The Fontsource subset has no box-drawing glyphs, and mixing fonts knocks the frames out of line
- Block-shaded pieces (the mascots, the photo halftones) turn to grey mush once the hues are folded into tokens. Prefer line-art pieces

## Indexing and metadata

`site: 'https://taf.sh'` in `astro.config.mjs` is the single source of the canonical origin, and everything below keys off it. Keep it the apex.

- `StudioLayout.astro` is the only `<head>` on the site (`Layout.astro` predates the studio rebuild and nothing renders it). It emits `<link rel="canonical">` and `og:url` from `Astro.url.pathname` resolved against `site`, plus `og:site_name`, `og:image` (the `icon-512.png` mark) and `twitter:card`. Both resolve against `site` so version preview URLs still point to the production page
- The same file emits one `ProfessionalService` JSON-LD node sitewide. Its name, email and `sameAs` profiles have to match the footer, so update both together. Pages passing `noindex` skip it
- `noindex` is a prop on `StudioLayout` and forwarded by `PageLayout`.
- `@astrojs/sitemap` writes `sitemap-index.xml` and filters out `/404` and `/products/cliniq`. `/robots.txt` is a static file in `public/` and points at the absolute index URL
- `public/robots.txt` disallows nothing deliberately. Version previews serve the same file, and a `Disallow` would block the crawl that the Worker's `X-Robots-Tag: noindex` header depends on.
- When adding a page, the sitemap and canonical tags come for free. Only reach for `noindex` if the page should stay out of the index

## Structure

- `src/layouts/StudioLayout.astro` — the HTML shell: head, metadata, theme script, page transitions, film grain. Every page goes through it, directly or via `PageLayout`
- `src/layouts/Layout.astro` — base HTML shell (fonts, meta, Nav + Footer)
- `src/components/` — `Nav.astro`, `Footer.astro`, `Logo.astro` (shell-prompt mark: pixel `>` chevron + blinking accent block cursor), `ProductPage.astro` (shared layout for product pages)
- Inline `<svg>` needs `width`/`height` attributes alongside its sizing class. An SVG with only a `viewBox` lays out at 100% of its container, so while the stylesheet is in flight the mark fills the viewport; the attributes are the CSS-less fallback and the class still wins once styles land
- `src/pages/` — `index`, `services`, `about`, `contact`, `products/{talentsync,talentsync-hr,rah-clinic,systematic-reasoning}`, `work/` (index, one case study per project, `tashif-codes`), `design/` (design lab)
- New product pages should use the `ProductPage` component to stay consistent

## Projects and media

Every project in the reel has one id, and that id names all of its parts. Keep them in step when adding or renaming one.

| Part | Where |
|---|---|
| Reel entry | `reel` in `src/components/studio/data.ts` |
| Page | `/products/<id>` for products and team work, `/work/<id>` for mobile apps and tools. `pageFor()` derives `href` from the group, so a title never points off the site |
| Media the site serves | `public/media/<id>/` |
| Film and screenshot sources | `video/<id>/`, ignored by git and kept on disk only |

- Groups are `product`, `team`, `app` (shown as "Mobile apps") and `shenanigan`. The reel panel, the homepage and `/work` all list by group
- Outbound places (the running app, source, releases, stores, F-Droid) go in `live` and `links`, never in `href`
- Inside `public/media/<id>/`: `demo.mp4` and `poster.jpg` for the main film, `cuts/<name>.mp4` with `cuts/<name>.jpg` for other cuts, `shots/<n>.jpg` (or `.webp`) for the landscape gallery, `store/<platform>/<nn>.webp` for store screenshots at 640px wide, `cards/<nn>.webp` for the designed carousel cards of the web products, and `landing/` for images used only by the case study. The Agentic Browser deck PDF is the one document served from here. Use the `media(id)` helper rather than typing paths
- Web products (TalentSync, TalentSync HR, rah.clinic, Systematic Reasoning, JIIT Tools, Stats APIs, CodeTrace) show designed 1920x1200 cards in the carousel, one per step of the product's flow. `node video/_cards/render.mjs [id]` builds them from `shots/`, with the copy and order in `video/_cards/products.mjs`. The raw `shots/` stay: case studies and old `/reel/` redirects use them
- Only files a page references belong in `public/`. Raw captures, full-size store PNGs, screenshot zips and recordings stay in `video/<id>/assets/`. The site offers no download packs
- Media used to sit flat in `/reel/` and `/work/tashif-codes/`. `worker/media-redirects.json` maps each old URL to its new one, and the Worker answers with a 301 because resume PDFs and tashif.codes still link the old paths. Keep an entry while its target exists. A test fails if a target is missing
- Workers Assets caps each file at 25 MiB. Several films sit near it, so check the size before replacing one. `bun run media:manifest` (part of the build) records MP4 sizes for the range-request shim in `worker/video.ts`
- Case studies were ported from tashif.codes' landing kit and now live here. tashif.codes keeps the repo index, READMEs, releases, docs, the F-Droid repo and the blog
- `/work/tashif-codes` shows a Search Console snapshot from `src/data/search-console.json`. Refresh it with `bun scripts/import-search-console.ts <export.zip>`, as described in `src/data/README.md`

## Design lab

`/design` is a noindexed exploration page for redesign directions. Variants live in `src/components/designs/` (self-contained `.astro` files with scoped styles, shared copy from `data.ts`) and are registered in `src/pages/design/index.astro`. Round 1: Terminal+, Blueprint, Man page, Ledger. Round 2 adds Broadsheet, Bauhaus, Zine, Tategaki, Chat, Wayfinding, Wiki, Deco, Riso. Round 3 adds Label, Patent, Teletext, Desktop, Museum, Gamebook, Ticker, Cassette. Display fonts come from `@fontsource/*` imported inside each variant, never in the main `Layout.astro`. Deep-link a variant with `/design?v=<id>` or `#<id>`; selection persists in localStorage.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
