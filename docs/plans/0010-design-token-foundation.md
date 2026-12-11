# Plan 0010: Design-token foundation for the Portfolio OS visual theme

- Status: `draft`
- Date: 2026-10-12
- Spec: none — see [Inputs](#inputs) for the recorded override
- Audience: [coding-agents, uxd, governance-agents, adr-architect, humans]

## Progress

Executing agents keep this block current. It is the entry point for any agent resuming this plan.

- Current effort: E-08 December UXD visual-role migration
- Completed efforts: E-01, E-02, E-03, E-04, E-05, E-06
- Blocked tasks: none
- Next recommended task: T-08.5 final cross-theme verification and governance review
- Last updated: 2026-12-11

| Effort | Title | Tasks | Done | Status |
| --- | --- | --- | --- | --- |
| E-01 | Design inputs, decisions, and baseline | 4 | 4 | done |
| E-02 | Token layer structure (no visual change) | 4 | 4 | done |
| E-03 | Light theme, typography, radius, elevation values | 5 | 5 | done |
| E-04 | Remove hard-coded visual values from shared layers | 7 | 6 | done |
| E-05 | Remaining four themes | 4 | 4 | done |
| E-06 | Accessibility verification and drift review | 4 | 4 | done |
| E-07 | Theme selection and persistence | 4 | 3 | pending closeout (T-07.4 cancelled) |
| E-08 | December UXD visual-role migration | 9 | 8 | in progress |

## Summary

Introduce a single semantic CSS-custom-property token layer, driven by the Figma Foundations (color, font families, type, spacing/radius, elevation), that every existing stylesheet and Tailwind utility consumes. The five Figma themes become `[data-theme]` blocks that redefine the same semantic tokens; Tailwind remains a consumer of those variables rather than a second source of truth. This is a visual skin swap: no layout, routing, data, or behavior changes. Theme selection UI and persistence are described but deferred.

The completed E-01 through E-07 history remains intact. The approved December UXD handoff adds E-08 for the next bounded visual-role migration. Its permanent reference is [visual-design-decisions-2026-12.md](../uxd/research/visual-design-decisions-2026-12.md), with exact machine-readable values in [visual-design-decisions-2026-12.json](../uxd/flows/visual-design-decisions-2026-12.json). The handoff resolves the previously open mappings; do not reopen them or infer additional roles. Optional `prefers-contrast` and forced-colors work remains out of scope.

## Inputs

- **Spec readiness at planning time:** No spec exists. **User override recorded 2026-10-12:** the user explicitly requested this plan from a direct brief (Vy Hoang's Figma design system and styling plan). This plan uses number 0010 because 0009 is reserved for another feature. If `business-requirements` later writes a spec for this work, it should take number 0010 so the pairing holds (see R-2).
- **Figma (source of truth):** file `4ffzXpXtH6B9JEAzZtSzmW` ("Portfolio-operating-system-Wireframes"); Foundations nodes Color `613:8`, Font families `637:2`, Type `614:4528`, Spacing and radius `614:4599`, Elevation `614:4675`. Supplied exports were inventoried in [design-token-foundations.md](../uxd/research/design-token-foundations.md) and [design-tokens.json](../uxd/flows/design-tokens.json).
- **December UXD handoff:** [permanent decision record](../uxd/research/visual-design-decisions-2026-12.md), from the user-supplied "Visual design decisions (Dec 2026)" handoff; visual reference [Portfolio Engineering Prototypes, node 782:2](https://www.figma.com/design/4ffzXpXtH6B9JEAzZtSzmW/Portfolio-Engineering-Prototypes?node-id=782-2). Exact approved values are in [the December token fixture](../uxd/flows/visual-design-decisions-2026-12.json). The fixture preserves handoff provenance and does not claim independent live Figma extraction.
- **ADRs reviewed:** 0001–0018. Applicable: [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md). Context only: [0013](../ADRs/0013-deployment-modes-and-passwordless-local-profiles.md) (local mode informs font hosting), [0007](../ADRs/0007-use-cwl-editor-behind-an-owned-markdown-editor.md)/[0012](../ADRs/0012-defer-wysiwyg-engine-selection-behind-an-owned-markdown-editor.md) (editor styling, conditional in T-04.4), [0017](../ADRs/0017-standardize-data-grid-list-behaviors.md) (grid behaviors must not change). Not applicable: 0001–0004, 0006, 0008–0011, 0014–0016 (no data, routing, auth, or content work).
- **UX artifacts used:** [ui-scaffold-contract.json](../uxd/flows/ui-scaffold-contract.json) — `constraints.theming.currentState = "single-light-theme"`, `themeSwitcher = "planned-preferences-surface-only"`, `implementationRule = "use-semantic-design-tokens"`. No design-handoff accessibility document was found in the repo (R-10).
- **Schema reference:** not applicable until E-07 (per-profile persistence, if chosen).
- **Intersecting tech debt:** [checklist.md](../tech-debt/checklist.md) TD-016 (source-regex UI tests break on class-name refactors — E-04 class changes may trip these tests in `SecurityMasterPage.test.tsx`). No styling-specific debt items exist.

### Codebase facts this plan relies on (verified 2026-10-12)

| Fact | Evidence |
| --- | --- |
| Tailwind **v3.4** is an active, load-bearing part of styling. `@tailwind base/components/utilities` are at the top of `index.css`; PostCSS runs `tailwindcss` + `autoprefixer`. | [index.css](../../apps/frontend/src/index.css), [postcss.config.js](../../apps/frontend/postcss.config.js), [package.json](../../apps/frontend/package.json) |
| Styling is hybrid: `App.css` (~250 lines) owns shell/workspace/settings classes; `components/ui/*` and feature components (e.g. `HelpTooltip`, `JournalReviewTable`, `MarkdownViewer`, `SecurityMasterPage`) use Tailwind utilities. | [App.css](../../apps/frontend/src/App.css), [components/](../../apps/frontend/src/components) |
| A semantic token vocabulary already exists in `:root` (`--color-text-*`, `--color-bg-canvas`, `--color-surface-*`, `--color-border-subtle`, `--color-action-primary[-soft]`, `--color-state-*`, `--shadow-elevation-soft`) plus legacy short aliases (`--text`, `--bg`, `--accent`, `--panel-bg`, …). | [index.css](../../apps/frontend/src/index.css) |
| `tailwind.config.ts` maps those variables into `theme.extend.colors`/`boxShadow`, and hard-codes `fontFamily`, `borderRadius` (sm/md/lg), and `spacing` (xs–xl) literals. `darkMode: ['class']` is set but unused. `@tailwindcss/typography` is enabled. | [tailwind.config.ts](../../apps/frontend/tailwind.config.ts) |
| `App.css` colors are almost fully tokenized (one `#ffffff`), but radii and spacing are literals. Only breakpoint: `@media (min-width: 768px)`. | [App.css](../../apps/frontend/src/App.css) |
| UI primitives reference **undefined** Tailwind tokens: `ring-ring`, `ring-offset-background` (focus rings currently render without the intended color), and `tailwindcss-animate` classes (`animate-in`, `fade-in-0`, `zoom-in-95`, …) with the plugin not installed. Also literals: `text-white`, `bg-black/50`, `shadow-lg`, alpha modifiers on var colors (`bg-action-primary/90`). | [button.tsx](../../apps/frontend/src/components/ui/button.tsx), [input.tsx](../../apps/frontend/src/components/ui/input.tsx), [dialog.tsx](../../apps/frontend/src/components/ui/dialog.tsx), [HelpTooltip.tsx](../../apps/frontend/src/components/HelpTooltip.tsx) |
| `MarkdownViewer` uses `prose prose-slate` (hard-coded slate palette). | [MarkdownViewer.tsx](../../apps/frontend/src/components/MarkdownViewer.tsx) |
| `body` has a hard-coded `rgba(79, 70, 229, 0.09)` radial gradient; `color-scheme: light` is fixed on `:root`. | [index.css](../../apps/frontend/src/index.css) |
| No fonts are loaded (`index.html` has no font links; `public/` has no font files). No theme switching, `data-theme`, or `prefers-color-scheme` handling exists. | [index.html](../../apps/frontend/index.html) |
| No visual-regression or a11y tooling; frontend tests run via `tsx --test` with an explicit file list in the `test` script. | [package.json](../../apps/frontend/package.json) |
| `packages/ui` exports `NotYetImplemented`, consumed by `JournalPage.tsx`. | [packages/ui/src](../../packages/ui/src) |

## Applicable ADRs

| ADR | Applies because | Binds efforts |
| --- | --- | --- |
| [0005 Tailwind CSS + shadcn/ui](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) | All work changes frontend styling, tokens, Tailwind config, and `components/ui` primitives. | E-02, E-03, E-04, E-05, E-06, E-07 |
| [0018 Figma semantic tokens](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md) | Multi-theme token architecture, deterministic CSS names/units, `data-theme` contract, font hosting, and authorization for the deliberate style-only pass. | E-02 onward |

Key ADR 0005 bindings used throughout:
- **Do:** "Map semantic application design tokens to Tailwind theme tokens and use semantic token names in components."
- **Do:** "Preserve or improve keyboard interaction, visible focus, … contrast, and responsive behavior."
- **Do:** "Run the frontend's existing typecheck, lint, and build commands after changing the UI foundation."
- **Do Not:** "add a second utility CSS framework, component library, or conflicting token system without a new ADR."
- **Do Not:** "introduce new component-specific CSS files or expand App.css for ordinary component styling." (Token files are global base styles, which the ADR's applicability carve-out permits.)
- **Do Not:** "replace existing semantic tokens with arbitrary literal colors, spacing, or typography values."
- **Do Not:** "perform a broad style-only rewrite of working frontend pages merely to migrate to Tailwind CSS." — This plan is a deliberate restyle, not a Tailwind migration; it must **not** convert `App.css` classes into Tailwind utilities. ADR 0018 records the authorization (R-7).

## Approach

### 1. Token layer location and structure

New directory `apps/frontend/src/styles/` holding global base styles only:

| File | Contents |
| --- | --- |
| `styles/tokens.css` | Theme-invariant tokens on `:root`: font families, type scale (size/line-height/weight/letter-spacing), spacing, radii, and shared elevation. No primitive palette layer is present in the supplied exports. |
| `styles/themes.css` | One block per theme redefining the **same** semantic color-token set. Light is also the `:root` default; the exported elevations remain shared. |
| `index.css` (modified) | Becomes the single CSS entry point: `@import` of the two token files, then `@tailwind` directives, then global element base styles (`body`, `h1`, `h2`, `code`, …) rewritten to consume tokens. |

Rejected alternatives: tokens in `tailwind.config.ts` (would make Tailwind the source of truth and leave `App.css` unable to consume them); a TS/JS token object or CSS-in-JS (a second competing architecture); `packages/ui` (only one consumer app; revisit if a second app appears).

### 2. Theme → semantic custom-property mapping

- Theme attribute on `<html>` uses `light`, `dark-orchid`, `pathfinder`, `warm-orchid`, and `high-contrast`, mapped respectively to Figma modes `Light`, `Dark / Orchid`, `Pathfinder`, `Warm / Orchid`, and `High contrast`. The attribute is absent until E-07, so `:root` (Light) applies by default.
- Selectors: `:root, [data-theme="light"] { … }` and `[data-theme="<other-slug>"] { … }`. Every theme block must define exactly the same Figma semantic color-token paths (enforced by the T-02.3 contract test).
- Preserve exact Figma `com.figma.codeSyntax.WEB` names where present (for example `--bg-page`, `--text-primary`, `--border-subtle`). For tokens without exported CSS names, use ADR 0018's deterministic rule: prefix `--` and flatten `.` or `/` path separators to `-`, preserving hyphens within path segments. Examples: `bg.scrim` → `--bg-scrim`, `status.positive-subtle` → `--status-positive-subtle`. Typography variables append their property name to the flattened style path; elevation uses its flattened token path. No ad hoc names or unexported semantic tokens.
- Elevation is the three shared styles in `styles.tokens.json`; the supplied export has no theme-specific shadows. Do not vary shadows per theme unless an approved design source later requires it.
- Existing `--color-*` names may be temporary compatibility aliases only when their mapping is reviewed; aliases must not imply false equivalence. The detailed direct/candidate/unresolved mapping is recorded in `design-tokens.json`. Legacy short aliases (`--text`, `--bg`, …) are removed only after a zero-reference check.
- Prefer exported state tokens over Tailwind alpha modifiers. `bg.inverse-subtle-light` is described as the hover shade for primary buttons and selected chips; use it only for matching states after assigning its CSS name. Do not invent hover/pressed variants for which the exports provide no token (R-9).
- Components never branch on theme. No Tailwind `dark:` variants; `darkMode` config is left as-is (unused).

### 3. Typography, spacing, radii, elevation

| Category | CSS representation | Tailwind exposure |
| --- | --- | --- |
| Font families | Exported families/fallbacks: IBM Plex Sans + `system-ui, sans-serif`; IBM Plex Mono + `ui-monospace, monospace`. CSS names follow ADR 0018's path/property rule. | `fontFamily.sans/mono` → CSS variables |
| Type scale | 15 named styles are inventoried with exported family, weight, size, line-height, and letter spacing. CSS names follow the flattened style path plus property (e.g. `--typography-heading-h1-font-size`). | Map styles to Tailwind; preserve existing layout utilities. |
| Spacing | Exported names `space/2`…`space/64`, numeric values, no unit or CSS syntax in export. CSS realization appends `px`, e.g. `space/8` → `--space-8: 8px`. | Map to semantic variables; do not change computed layout spacing. |
| Radii | Exported names `radius/sm`, `md`, `lg`, `xl`, `full`; numeric values, no unit or CSS syntax in export. CSS realization appends `px`, e.g. `radius/md` → `--radius-md: 6px`. | Map to semantic variables. |
| Elevation | Three shared shadows: menu, popover, dialog, defined in `styles.tokens.json`; no theme variants. | Map to `--elevation-1-menu`, `--elevation-2-popover`, `--elevation-3-dialog`; do not derive theme-specific variants. |
| Fonts loading | Self-host IBM Plex via `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono` (only weights Figma uses), imported once in `main.tsx`, `font-display: swap`. Self-hosting works in local/offline mode ([ADR 0013](../ADRs/0013-deployment-modes-and-passwordless-local-profiles.md)) and avoids third-party requests. |

### 4. Cascade entry

`main.tsx` → `index.css` → `@import './styles/tokens.css'; @import './styles/themes.css';` (Vite inlines `@import` before PostCSS/Tailwind run) → `@tailwind base` (preflight) → `@tailwind components` → `@tailwind utilities` → global element styles. `App.css` (imported by `App.tsx`, later in the cascade) consumes the variables unchanged in structure. Token declarations are plain custom properties on `:root`/`[data-theme]`, so preflight and utilities cannot override them; the theme attribute selector has higher specificity than `:root` alone and is declared later.

### 5. Tailwind decision

Tailwind **is** part of the current architecture (v3.4, actively used by `components/ui` and feature components). Required integration is limited to `tailwind.config.ts`:
- point `colors`, `fontFamily`, `fontSize`, `borderRadius`, `boxShadow`, and named `spacing` at approved CSS variables;
- define the currently-undefined `ring` and `background` color keys after they are mapped to an exported token; do not assume Figma supplied `on-accent` or `overlay` tokens (the existing scrim is a background token);
- add a token-driven typography (prose) theme so `MarkdownViewer` stops using `prose-slate`.

Out of scope: upgrading to Tailwind v4, adding `tailwindcss-animate`, converting `App.css` to utilities, or using `dark:` variants.

### 6. Later theme selection/persistence (E-07, deferred)

Described only. A future spec decides scope (per browser vs per profile), default (Light vs `prefers-color-scheme`), and placement (Settings preferences surface per the scaffold contract). Expected mechanics: a small `applyTheme(slug)` utility that sets `document.documentElement.dataset.theme`; an inline pre-paint script in `index.html` that reads the stored choice to avoid a flash of the wrong theme; `localStorage` for pre-auth/per-browser; per-profile persistence would require `database-design` and a backend preference endpoint. Nothing in E-01–E-06 depends on E-07; themes are exercised by setting `data-theme` manually in devtools.

### Layout-preservation rule (applies to every task)

Diffs to `.css` files and `className` strings may change only: color, background(-color/-image), border-color, border-radius, box-shadow, outline/ring, font-family, font-size, font-weight, line-height, letter-spacing, text-decoration, opacity, and `color-scheme`. They must not change `display`, grid/flex properties, `gap`, widths/heights, `margin`/`padding` values, positioning, media queries, or element order — unless R-5 is resolved otherwise. Before and after implementation, manually verify representative routes at 375px and 1280px against the committed pre-styling baseline revision recorded in [the T-01.3 audit](../uxd/research/0010-styling-baseline.md). Git history/worktrees may provide the direct comparison; screenshots are optional review evidence unless a reviewer requests them.

### Standard frontend checks (referred to as "standard checks")

`corepack pnpm --filter @portfolio-engineering/frontend typecheck`, `… lint`, `… build`, `… test`.

## Non-goals

- Page layout, grid/flex structure, breakpoints, column widths, component order, content, routing, APIs, data, or application logic.
- Converting `App.css` to Tailwind utilities; Tailwind v4 upgrade; adding animation plugins or motion changes.
- Building the theme switcher or persisting theme choice (E-07 is deferred).
- Page-by-page visual redesign beyond token adoption.
- New visual-regression tooling (R-11).

---

## E-01: Design inputs, decisions, and baseline

**Goal:** Turn the Figma Foundations into a reviewable in-repo token inventory, record the architecture decision, identify the committed pre-styling source baseline, and complete the styling audit before anything changes.

**Exit gate:** T-01.1 inventory merged with values for all five themes; ADR 0018 accepted; the pre-styling commit SHA recorded and confirmed; the source-wide styling audit in T-01.3 complete with file/line findings; representative routes manually checked at 375px and 1280px before styling; the decisions in T-01.4 recorded. Screenshots are optional review evidence unless requested. Open items explicitly scoped to later tasks do not block E-02.

**Depends on:** none

### T-01.1: Extract Figma Foundations into a token inventory

- **Status:** done
- **Owner:** uxd
- **Depends on:** none
- **Files:**
  - `docs/uxd/research/design-token-foundations.md` (new) — human-readable inventory and rationale
  - `docs/uxd/flows/design-tokens.json` (new) — machine-readable token set consumed by E-02/E-03/E-05 and the T-02.3 test
- **Intent:** From the supplied Figma token exports `Light.tokens.json`, `Dark _ Orchid.tokens.json`, `Pathfinder.tokens.json`, `Warm _ Orchid.tokens.json`, `High contrast.tokens.json`, `Default.tokens.json`, and `styles.tokens.json`, record every semantic token with its value per theme, type styles, shared spacing/radius steps, elevation, font families/weights, export token names, intended CSS variable names, and accessibility requirements explicitly present in the exports. Include a mapping table from every existing `--color-*`/`--shadow-*` token in `index.css` to its Figma semantic equivalent (or "retire"). Do not infer missing values or claim requirements not present in exports.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do: "Map semantic application design tokens to Tailwind theme tokens"; Do Not: "conflicting token system".
- **Verify:** JSON lists the same semantic color-token keys for all five themes with no empty values; shared spacing, radius, typography, and elevation data are captured; Figma token names and intended CSS variable names are preserved; every existing `--color-*` and `--shadow-elevation-soft` token appears in the mapping table; values are sourced verbatim (no invented/inferred values); node IDs are cited per section. If exports omit accessibility requirements, record that absence and leave contrast/a11y values unasserted pending confirmation.
- **Notes:** Verified all five theme maps have the same 29 non-empty semantic color paths. Inventoried shared spacing/radii, 15 typography styles, two font stacks, and three shared elevation styles. Exact Figma code-syntax names and token references are preserved; tokens without code syntax remain marked as not supplied by Figma, with deterministic application naming defined in ADR 0018. Exports do not contain a complete contrast matrix or theme-specific elevation. Updated later-task assumptions and open items below; application code unchanged.

### T-01.2: Record the multi-theme token architecture ADR

- **Status:** done
- **Owner:** adr-architect
- **Depends on:** T-01.1
- **Files:**
  - `docs/ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md` (new)
- **Intent:** Decide and record: CSS custom properties as the single runtime token interface; exact Figma CSS names plus deterministic fallback naming; `px` realization for spacing/radii while preserving layout; `data-theme` on `<html>` with the five identifiers; Tailwind as consumer only; no theme-name branches; shared elevation; temporary migration aliases; self-hosted IBM Plex; theme switching deferred; authorization of this deliberate style-only pass relative to ADR 0005.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do Not: "conflicting token system without a new ADR".
- **Verify:** ADR exists with template sections `Applicable When`, `Context`, `Decision Statement`, `Do`, and `Do Not`, plus rationale, consequences, audience guidance, and follow-up; status accepted; references ADR 0005 without contradiction.
- **Notes:** Accepted on 2026-10-13 under the user's explicit direction to execute T-01.2 and determine these conventions. No runtime code changed.

### T-01.3: Record source baseline and complete hard-coded-value audit

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** none
- **Files:**
  - `docs/uxd/research/0010-styling-baseline.md` (modified) — baseline commit SHA, representative route checks, and source audit
- **Intent:** Record the committed pre-styling Git revision as the reproducible source baseline. Manually check representative routes before implementation at 375px and 1280px; after styling, compare the same routes against this revision, using Git history/worktrees as needed. Screenshots are optional review evidence unless specifically requested. Complete a source-wide audit of hard-coded visual values outside token files, including Tailwind palette classes (`text-white`, `bg-black/*`, `*-slate-*`, `*-red-*`, …), `shadow-lg`, `prose-slate`, alpha modifiers on token colors, undefined token classes, literals in `App.css`/`index.css`, focus rings, typography, gradients, shadows/elevation, and `packages/ui`.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do: "Preserve or improve … responsive behavior when migrating UI."
- **Verify:** The document records the full pre-styling commit SHA and manual pre-styling checks for representative routes at both widths; the source-wide audit covers all in-scope frontend styling and records file:line → literal/class → proposed semantic token or documented non-mapping; no application code changed. Post-styling manual comparison at those widths is required by styling-task exit gates. No screenshot is required unless requested by a reviewer.
- **Notes:** Recorded pre-styling HEAD `dad2b60716fdadf9df342405c9f7d404a0daf44a`; application source had no worktree changes at capture time. Completed the source-wide static audit of `apps/frontend/src` and `packages/ui`, with file/line findings and token/non-mapping dispositions in [the baseline audit](../uxd/research/0010-styling-baseline.md). The user reported manually reviewing every listed representative route/state at 375px and 1280px against the baseline on 2026-10-14, including the specified dialog behavior and keyboard focus, with no notable existing layout issues. Screenshots are optional and do not block completion. No application code changed.

### T-01.4: Confirm open decisions with the user

- **Status:** done
- **Owner:** uxd
- **Depends on:** T-01.1
- **Files:**
  - `docs/plans/0010-design-token-foundation.md` (modified — Risks table and Revisions)
- **Intent:** Record resolutions and dispositions for R-3, R-4, R-5, R-6, R-10, R-11, R-14, R-15, and R-16. Record open items as scoped to their later task where they do not block E-02.
- **ADRs:** none
- **Verify:** Each listed risk row has a recorded decision and date.
- **Notes:** Decisions and scoped follow-ups recorded 2026-10-13. No additional architectural decision blocks E-02; T-01.3 baseline remains an E-01 exit gate.

---

## E-02: Token layer structure (no visual change)

**Goal:** Move the token layer into its permanent location and wire Tailwind to it while the Light theme still holds today's values, so the structural change is reviewable separately from the visual change.

**Exit gate:** `index.css` imports `styles/tokens.css` and `styles/themes.css`; Tailwind theme values are all `var(...)`; the token contract test runs in `pnpm test`; manually compare representative routes against pre-styling commit `dad2b60716fdadf9df342405c9f7d404a0daf44a` at 375px and 1280px and confirm no unintended layout regressions (focus rings may become visible). Screenshots are optional unless requested by a reviewer.

**Depends on:** E-01

### T-02.1: Create the token files and wire them into the cascade

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-01.2, T-01.4
- **Files:**
  - `apps/frontend/src/styles/tokens.css` (new)
  - `apps/frontend/src/styles/themes.css` (new)
  - `apps/frontend/src/index.css` (modified)
- **Intent:** Move the `:root` token block out of `index.css`; introduce the exact Figma code-syntax names where provided and use ADR 0018's deterministic path rule for all remaining names. Keep E-02 visually neutral: legacy component-facing variables may temporarily retain current values until consumers migrate; alias only semantically matched values and keep unmatched legacy roles explicit and temporary. Represent spacing/radius numeric values as CSS px without substituting values that alter computed layout. Add `@import`s above `@tailwind base`; tokenise the body gradient and `code` styles without changing their appearance.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do Not: "replace existing semantic tokens with arbitrary literal … values"; Do Not: "introduce new component-specific CSS files" (these are global base files). ADR 0018.
- **Verify:** Standard checks pass; built CSS contains token declarations before preflight; `getComputedStyle(document.body)` colors/fonts equal the pre-styling baseline where expected; manually compare representative routes at 375px and 1280px against commit `dad2b60716fdadf9df342405c9f7d404a0daf44a` and confirm no unintended layout change. Screenshots optional unless requested.
- **Notes:** Added `styles/tokens.css` and `styles/themes.css`, moved the existing legacy token declarations out of `index.css`, and imported both before Tailwind directives. Added exported semantic Light colors, shared spacing/radius/elevation, typography variables, and compatibility values; gradient/code declarations now reference values that preserve the prior CSS literals. The user reports the frontend tests, typecheck, lint, production build, and `git diff --check` pass. The user also completed the representative-route comparison against baseline commit `dad2b60716fdadf9df342405c9f7d404a0daf44a` at 375px and 1280px, including navigation, dialog, focus, and overflow checks, with no notable unintended layout changes. No application logic/layout changed.

### T-02.2: Point Tailwind theme values at CSS variables

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-02.1
- **Files:**
  - `apps/frontend/tailwind.config.ts` (modified)
- **Intent:** Replace literal `fontFamily`, `borderRadius`, named `spacing` with approved `var(...)` references; add font-size keys per Figma styles; map `ring`/`background` to existing exported semantic tokens where applicable; add box-shadow entries for the three shared elevation styles; keep existing keys only as compatibility aliases where mapped. Retain legacy spacing and radius magnitudes via compatibility variables until E-03 so E-02 does not change computed layout geometry.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do: "Map semantic application design tokens to Tailwind theme tokens and use semantic token names in components."
- **Verify:** Standard checks pass; built CSS contains rules for `.ring-ring` and `.ring-offset-background` resolving to token vars; no literal hex/rem values remain in `tailwind.config.ts` except Tailwind defaults left intentionally; manually compare representative routes at 375px and 1280px against the recorded pre-styling commit, allowing intended focus-ring visibility but no unintended layout regressions.
- **Notes:** Updated Tailwind font-family, color, shadow, font-size, radius, and named-spacing mappings to CSS variables; added `ring` and `background` mappings. Legacy Tailwind color keys remain backed by their existing variables, and current spacing/radius values remain the values consumed by existing utility keys. The user reports frontend tests, typecheck, lint, production build, and `git diff --check` pass, and completed the representative-route comparison against baseline at 375px and 1280px with no notable unintended visual or layout changes.

### T-02.3: Add a token contract test

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-02.1
- **Files:**
  - `apps/frontend/src/styles/tokens.test.ts` (new)
  - `apps/frontend/package.json` (modified — append the file to the `test` script)
- **Intent:** Without new dependencies, assert (a) all five exported theme inventories define the same semantic token set, (b) the runtime Light block defines every canonical CSS name, using the ADR 0018 naming rule where Figma supplied no code name, and (c) documented text contrast requirements meet 4.5:1 and documented non-text contrast requirements meet 3:1 per exported theme. E-02 creates only the Light runtime block; E-05 adds the remaining runtime theme blocks. Do not claim a general WCAG conformance level or test unprovided pairings as design requirements.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do: "Preserve or improve … contrast".
- **Verify:** `pnpm --filter @portfolio-engineering/frontend test` runs the new test and passes; deliberately deleting one Light CSS token or changing one exported theme token set makes it fail.
- **Notes:** The user reported an initial 39/40 test result with only Warm / Orchid `status.negative` on `status.negative-subtle` failing at 4.75:1 against an unsupported 5:1 assertion. The test was corrected to the user-confirmed UXD text contrast threshold of 4.5:1 while retaining 3:1 for non-text accent pairs; exported token values were not changed. The user now reports the frontend test suite passes.

### T-02.4: Remove unused legacy short aliases

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-02.1
- **Files:**
  - `apps/frontend/src/styles/tokens.css` (modified)
- **Intent:** Use a repository-wide CSS custom-property reference search to determine whether compatibility aliases are safe to remove. Remove only aliases with no consumers; retain every alias/property that remains referenced.
- **ADRs:** none
- **Verify:** Repository-wide search results are recorded; no referenced property is removed; frontend checks pass.
- **Notes:** The user reports the repository-wide custom-property reference search is complete and confirms compatibility properties remain consumed, including legacy `--color-*`, spacing/radius, and `--shadow-elevation-soft` references in `tailwind.config.ts`, `index.css`, and `App.css`. The zero-reference removal condition is not met. All compatibility declarations are retained; no alias/property was removed. The user reports frontend tests, typecheck, lint, and production build pass.

---

## E-03: Light theme, typography, radius, and elevation values

**Goal:** Apply Figma Light-theme values, IBM Plex typography, shared spacing/radii, and shared elevations through the token layer only.

**Exit gate:** Light theme matches the supplied foundations; the explicitly specified contrast assertions pass; manual representative-route comparisons at 375px and 1280px against the recorded pre-styling Git revision show only intended visual skin changes and no unintended layout regressions within R-5 tolerance. Screenshots are optional unless requested by a reviewer.

**Depends on:** E-02

### T-03.1: Self-host IBM Plex Sans and IBM Plex Mono

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-02.1
- **Files:**
  - `apps/frontend/package.json` (modified — `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`)
  - `pnpm-lock.yaml` (modified)
  - `apps/frontend/src/main.tsx` (modified — font CSS imports only)
  - `apps/frontend/src/styles/tokens.css` (existing family stacks reused; no change required)
- **Intent:** Load only the weights/styles Figma uses and point `--font-family-sans/-mono` at them.
- **ADRs:** [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md) (font hosting). [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do Not: "add a second … component library" (fonts packages are not one).
- **Verify:** Standard checks pass; the production build bundles the font files from the app's installed packages; browser network confirms fonts are served from the app origin with no third-party font requests; approved weights and existing family variables/fallbacks are confirmed. Applying those families to `body`/`code` remains part of T-03.3 and is intentionally not done in T-03.1.
- **Notes:** Added frontend dependencies for `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono`, and imported only weights 400/500/600 for Sans and 400/500 for Mono in `main.tsx`. The lockfile resolves both packages to 5.3.0. Existing `--font-family-sans` and `--font-family-mono` variables already name IBM Plex with system fallbacks and were left unchanged. The user reports frontend tests pass (40/40), typecheck passes, lint passes (6 warnings, 0 errors), production build passes, `git diff --check` passes, and browser/network inspection confirms locally served font assets with no CDN. No global typography or layout styles changed; actual font application remains in T-03.3.

### T-03.2: Apply Figma Light color values

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-02.3, T-03.1
- **Files:**
  - `apps/frontend/src/styles/themes.css` (modified — Light block only)
  - `apps/frontend/src/styles/tokens.test.ts` (modified — assert Light export parity and approved compatibility mappings)
- **Intent:** Replace Light semantic color values with the T-01.1 values; set `color-scheme: light`.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do: "Preserve or improve … contrast".
- **Verify:** Contrast test passes; values equal `design-tokens.json`; manual representative-route comparison against the baseline at 375px and 1280px shows no unintended layout regression. Screenshots optional unless requested.
- **Notes:** The Light token values in `themes.css` match the inventory. Added `color-scheme: light` and connected only the four legacy values marked direct semantic equivalents in `design-tokens.json`: text primary changes from `#334155` to `#121212`, text muted from `#475569` to `#6B6B6B`, page background from `#f8fafc` to `#FFFFFF`, and subtle border from `#dbe4f0` to `#D9D9D9`. Candidate or unmapped values remain on their existing compatibility declarations. Strengthened `tokens.test.ts` to assert every Light CSS token value against the export and verify the approved aliases and light color scheme. The user reports `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, representative route comparison at 375px and 1280px, and dialog/keyboard-focus checks all pass. Expected visual changes are limited to primary text, muted text, page background, and subtle borders; no unintended layout, overflow, navigation, control-size, or interaction regressions were observed. No layout, spacing, typography, font application, behavior, or component changes were made.

### T-03.3: Apply the type scale to global element styles

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-03.1
- **Files:**
  - `apps/frontend/src/styles/tokens.css` (modified)
  - `apps/frontend/src/index.css` (modified — `:root` font shorthand, `h1`, `h2`, `code`)
  - `apps/frontend/src/App.css` (modified — typographic properties only, e.g. `.eyebrow`, `.settings-metric-value`, `.settings-metric-label`, `.nav-group h3`)
- **Intent:** Replace literal font sizes/weights/line-heights/letter-spacing with type tokens matching the closest Figma style.
- **ADRs:** [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md); [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do Not: "replace existing semantic tokens with arbitrary literal … typography values".
- **Verify:** No literal `font-size`/`font-weight`/`line-height`/`letter-spacing` remains in `index.css`/`App.css`; manually inspect representative routes at 375px and 1280px against the baseline for clipping, overflow, or structural layout changes. Record natural text reflow caused by the Figma font metrics (R-5); screenshots optional unless requested.
- **Notes:** A side-by-side comparison with baseline commit `dad2b60716fdadf9df342405c9f7d404a0daf44a` found an unintended global geometry regression: setting `:root` font-size to Body/Default's 14px changed the rem basis from 16px to 14px and shrank rem-based layout. Corrected `index.css` to use `--font-size-root-legacy: 16px` on `:root` and apply Body/Default's 14px font size on `body`, preserving rem geometry while retaining IBM Plex and approved body type metrics. On 2026-10-19, the user reported fresh passing `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, computed root 16px/body 14px, and side-by-side baseline comparisons at 375px and 1280px. The user confirmed the application-wide shrinkage is no longer present and rem geometry is restored. No specific natural text reflow observation was provided; no clipping, overflow, or structural regression was reported. T-03.3 is complete. No routing, component structure, or behavior changes.

### T-03.4: Apply radius and elevation values

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-02.2
- **Files:**
  - `apps/frontend/src/styles/tokens.css` (existing radius/elevation custom properties consumed)
  - `apps/frontend/src/App.css` (modified — radius declarations only; existing unmatched legacy shadows retained)
  - `apps/frontend/src/components/ui/dialog.tsx` (modified — established dialog radius/elevation role)
- **Intent:** Map radius literals to the approved CSS names/units for Figma's shared radius values; map surfaces to the three shared elevation levels where their intended usage matches. Do not create theme-specific elevation values.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do Not: arbitrary literal values.
- **Verify:** No literal `border-radius`/`box-shadow` in `App.css`; manual representative-route comparison at 375px and 1280px shows only intended radius/shadow changes and no unintended layout regressions.
- **Notes:** Replaced App.css radius literals with the existing shared tokens by documented role: cards use `--radius-lg` (10px), hero/status/settings panels use `--radius-xl` (12px), and navigation links/buttons use `--radius-md` (6px). The established Dialog primitive now uses `--radius-xl` and the existing `shadow-elevation-dialog` Tailwind utility, backed by `--elevation-3-dialog` (`0 16px 40px 0 rgba(0, 0, 0, 0.45)`). No menu or popover component role was identified, so those elevations were not applied. Existing `--shadow-elevation-soft` remains on static hero/status/section cards because its role has no approved Figma elevation match; compatibility declarations are retained. Spacing, dimensions, component order, and behavior were not changed. The user reports `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, and representative-route comparisons at 375px and 1280px passed, including dialog behavior and keyboard focus. Approved radius changes and dialog elevation render as expected; no unintended layout, spacing, overflow, navigation, control-size, or interaction regressions were observed. Static cards retain the unmatched legacy shadow. Marked T-03.4 complete; T-03.5 is next and was not started.

### T-03.5: Define spacing tokens without changing layout

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-02.2
- **Files:**
  - `apps/frontend/src/styles/tokens.css` (existing exported spacing properties reused)
  - `apps/frontend/src/App.css` (modified — exact computed-value matches only)
  - `apps/frontend/tailwind.config.ts` (modified — named spacing keys only)
- **Intent:** Publish Figma spacing values using ADR 0018's path naming and px realization. Replace `App.css` spacing literals with tokens **only where the computed value is identical**; leave others as-is and list them in Notes for a later, explicitly approved density pass.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do: "Preserve … responsive behavior".
- **Verify:** Element bounding boxes on representative baseline routes are unchanged (spot-check via devtools/Playwright at 375px and 1280px); standard checks pass.
- **Notes:** The shared spacing properties `--space-2` through `--space-64` and named Tailwind keys were already present. The prior audit incorrectly used a 14px root size; baseline uses 16px, so the audit was redone and matching `App.css` literals were replaced with exact CSS custom properties: `0.25rem` (4px)→`--space-4`, `0.5rem` (8px)→`--space-8`, `0.75rem` (12px)→`--space-12`, `1rem` (16px)→`--space-16`, `1.25rem` (20px)→`--space-20`, `1.5rem` (24px)→`--space-24`, `2rem` (32px)→`--space-32`, `3rem` (48px)→`--space-48`, and `4rem` (64px)→`--space-64`. Non-matching values such as `0.35rem`, `0.4rem`, `0.45rem`, `0.6rem`, `0.65rem`, `0.8rem`, `0.9rem`, and `1.1rem` remain unchanged. Existing layout dimensions expressed in rem were not treated as spacing-token candidates. On 2026-10-19, the user confirmed fresh standard checks passed (`git diff --check`, frontend tests 40/40, typecheck, lint with 6 warnings and 0 errors, and production build), and representative baseline comparisons passed at 375px and 1280px. The exact-match substitutions preserve their previous computed pixel lengths under the restored 16px root. T-03.5 is complete.

---

## E-04: Remove hard-coded visual values from shared layers

**Goal:** Ensure every color/shadow in the app flows from tokens, so the other four themes work without per-component changes.

**Exit gate:** Re-run of the T-01.3 audit shows zero hard-coded visual values outside `styles/`, except documented exceptions.

**Depends on:** E-03

### T-04.1: Tokenise remaining App.css and index.css literals

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-03.4
- **Files:**
  - `apps/frontend/src/App.css` (modified — `#ffffff` in `.primary-button` → approved mapping for `text.on-inverse`; gradients via tokens)
  - `apps/frontend/src/index.css` (modified — body radial gradient via token)
- **Intent:** Remove the last literal colors so all themes apply. Visual properties only.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do Not: "expand App.css for ordinary component styling" (edits only, no new rules).
- **Verify:** No hex/rgb/hsl literals in `App.css`/`index.css`; diff touches no layout properties.
- **Notes:** Replaced the only direct color literal found in App.css/index.css, `.primary-button { color: #ffffff; }`, with the approved canonical `var(--text-on-inverse)` mapping; the Light token is `#FFFFFF`, preserving the current computed color. `index.css` already uses the existing `--gradient-canvas-accent` custom property for the radial gradient and contains no raw hex/rgb/hsl color, so it was left unchanged. The gradient has no approved Figma equivalent and remains a documented exception (R-14); warning roles, generic shadows, and other unmatched values were not remapped. Source review confirms no hex/rgb/hsl literals remain in App.css or index.css and the code diff changes only a color declaration. The user reports `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), and production build all passed. Marked T-04.1 complete; T-04.2 is next and was not started.

### T-04.2: Tokenise components/ui primitives

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-02.2
- **Files:**
  - `apps/frontend/src/components/ui/button.tsx`, `card.tsx`, `dialog.tsx`, `input.tsx`, `select.tsx`, `textarea.tsx`, `alert.tsx`, `copy-button.tsx` (modified as needed)
  - `apps/frontend/tailwind.config.ts` (modified — semantic token utilities)
- **Intent:** Replace `text-white`, `bg-black/50`, `shadow-lg`, and alpha-modifier hovers with the matching exported tokens (`text.on-inverse`, `bg.scrim`, the appropriate shared elevation level, and `bg.inverse-subtle-light` where its described hover role matches). Use ADR 0018's deterministic CSS names for tokens without exported code syntax and map focus rings to `accent.strong`. Do not invent `on-accent`, `overlay`, or hover tokens absent from the export; do not change variants, sizes, props, Radix usage, or layout classes.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do Not: "assume a shadcn/ui component is accessible after customization; retain and verify its accessible behavior."
- **Verify:** Standard checks pass; keyboard focus visible on Button/Input/Select/Textarea/Dialog close; Dialog still traps focus and closes on Escape.
- **Notes:** Added Tailwind semantic utilities backed by canonical CSS variables. Review found a Tailwind key-prefix mismatch: keys named `bg-inverse`, `bg-subtle`, `bg-scrim`, `bg-inverse-subtle-light`, and `text-on-inverse` generated `bg-bg-*`/`text-text-*`, not the classes used by the primitives. Corrected the keys to `inverse`, `subtle`, `scrim`, `inverse-subtle-light`, and `on-inverse`, preserving the canonical values and producing the intended utility names. `border-muted` remains the correct key for `border-border-muted`; `accent-strong` remains the correct key for `ring-accent-strong`, while `ring` itself resolves to `--accent-strong`. Button's default background uses `bg.inverse` (Figma describes it for primary buttons), its foreground uses `text.on-inverse`, and its hover uses `bg.inverse-subtle-light`. Card and Dialog surfaces plus Input, Select, and Textarea backgrounds use `bg.subtle`, whose export description covers cards, panels, and inputs; those three controls use the exported `border.muted` input-border role. Dialog overlay uses `bg.scrim`, and its dialog elevation/radius remain the approved T-03.4 mappings. Button, Input, Select, and Textarea focus rings use `accent.strong`. The corrected 16px root basis was checked during this review; the color-only utility changes add no rem sizing, spacing, or geometry declarations. Variants, dimensions, props, markup, Radix behavior, and layout classes are unchanged. Destructive button `text-white` and `/90` hover remain because no approved on-error or destructive-hover token exists. Button outline/secondary/ghost surfaces, Alert alpha borders and dark-mode variants, and Card's generic `shadow-elevation` remain where no exact role mapping is established. Browser/source review confirmed T-04.2 changes the shared UI primitives; feature-level raw HTML controls and legacy/custom styling are outside this task and belong to T-04.3. On 2026-10-19, the user reported `git diff --check`, frontend tests (40/40), typecheck, lint (6 existing warnings and 0 errors), and production build passed; generated CSS contains the expected semantic Button, surface, scrim, and border utilities; the shared Primary Button renders with Light-theme tokens; keyboard focus states pass; Dialog scrim, focus trap, and Escape dismissal pass; and 375px/1280px geometry comparisons pass. Marked T-04.2 complete. T-04.3 is next and was not started.

### T-04.3: Tokenise feature components and Markdown prose

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-01.3, T-02.2
- **Files:**
  - `apps/frontend/tailwind.config.ts` (modified — token-driven typography theme)
  - `apps/frontend/src/components/MarkdownViewer.tsx`, `HelpTooltip.tsx`, `HelpTopicLink.tsx` (modified)
- **Intent:** First bounded feature pass: replace Markdown `prose-slate` with token-driven prose and migrate approved color/shadow/focus-token usages in HelpTooltip and HelpTopicLink. The audit found 19 files with feature-level styling findings, including audit-only retained dispositions, exceeding the ~10-file threshold. Related work is split into T-04.5 through T-04.7; the user approved the split on 2026-10-19. This execution is limited to these three Help/Markdown components and the Tailwind token config.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do: "use semantic token names in components". [0017](../ADRs/0017-standardize-data-grid-list-behaviors.md) — grid behaviors must not change.
- **Verify:** Audit re-run clean for touched files; standard checks pass; Markdown colors are token-driven; HelpTooltip/HelpTopicLink focus is visible and HelpTooltip elevation matches its established popover role.
- **Notes:** Browser/source review during T-04.2 found feature-level controls using raw HTML elements and legacy/custom styling. The user approved the split into Help/Markdown, Dashboard/placeholder and profile, Journal, and AI/Security Master passes on 2026-10-19. In the Help/Markdown batch, `MarkdownViewer` replaces `prose-slate` with `prose`; Tailwind typography colors now use canonical text and border tokens, while code/pre retain `--color-text-strong` and `--color-surface-code` compatibility values because Figma defines no code-surface token. The non-empty Markdown panel background now uses `bg-subtle`; the empty-state `bg-surface-muted` remains because there is no direct Figma surface-muted mapping. `HelpTooltip` maps focus to `accent.strong`, Learn more to `text.link`, and its anchored tooltip shadow to `elevation.2-popover`; its unmatched surface remains unchanged. `HelpTopicLink` uses `bg.subtle`, `bg.selected` on hover, `text.link` for prose links, and `accent.strong` for focus; its action-colored hover border remains because no matching border-hover token is defined. No element semantics, dimensions, spacing, routing, or behavior changed. User-reported verification on 2026-10-19: `git diff --check`, frontend tests, typecheck, lint (existing warnings only), production build, Markdown token-driven prose styling and code readability, HelpTooltip elevation/focus/link styling, HelpTopicLink hover/focus/navigation, and 375px/1280px geometry comparisons all pass. T-04.3 is complete; T-04.5 is next and has not started.

### T-04.4: Theme the Markdown editor surface (conditional)

- **Status:** cancelled
- **Owner:** frontend coding
- **Depends on:** T-01.3
- **Files:**
  - `apps/frontend/src/JournalPage.tsx` (audit only)
  - `packages/ui/src/NotYetImplemented.tsx` (audit only)
  - `apps/frontend/package.json` (dependency audit only)
- **Intent:** If the editor engine injects hard-coded colors, map its theme hooks to tokens inside the owned wrapper. Cancel this task with a reason if the audit finds none.
- **ADRs:** [0007](../ADRs/0007-use-cwl-editor-behind-an-owned-markdown-editor.md), [0012](../ADRs/0012-defer-wysiwyg-engine-selection-behind-an-owned-markdown-editor.md) — keep engine specifics behind the owned editor.
- **Verify:** Editor text, caret, selection, and gutter read correctly in Light and (after E-05) every theme.
- **Notes:** Cancelled after the required audit found no WYSIWYG/editor engine or owned editor wrapper to theme. ADR 0012 confirms that no engine was installed and the Journal uses direct Markdown authoring, an owned read-only `MarkdownViewer`, and the shared planned-feature placeholder for deferred WYSIWYG. The active editor in `JournalPage.tsx` is a native `<textarea>` with app-authored `bg-surface-default`, `text-text-primary`, `border-border-subtle`, and `focus:ring-accent-strong` classes; its resizable height/persistence is app-managed. No editor-engine DOM, classes, inline colors, caret/selection styling, gutter, or custom placeholder styling were found. Browser-native caret/selection/placeholder rendering is not an engine hook, so no token mapping or code change is applicable. The T-04.3 Markdown preview was not changed. WYSIWYG-specific Light/theme checks are not applicable; this cancellation makes no claim that a browser appearance check of the existing native textarea was performed.

### T-04.5: Tokenise Dashboard and profile feature styling

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-04.3
- **Files:**
  - `apps/frontend/src/PlaceholderPage.tsx` (audit-only for inherited Dashboard/placeholder styling unless a direct mapped literal is found)
  - `apps/frontend/src/components/ConfigurationErrorPanel.tsx`
  - `apps/frontend/src/components/EmptyProfileAlert.tsx`
  - `apps/frontend/src/components/emptyProfileAlertUtils.ts`
  - `apps/frontend/src/components/emptyProfileAlertUtils.ts`
  - `apps/frontend/src/components/ProfilePicker.tsx`
  - `apps/frontend/src/components/ProfileSwitcher.tsx`
  - `apps/frontend/src/InvestorProfilePage.tsx`
  - `apps/frontend/src/App.css` (modified — directly mappable Dashboard button styling)
  - `apps/frontend/tailwind.config.ts` (modified — supporting-text semantic utility and shared-package content scan)
  - `packages/ui/src/NotYetImplemented.tsx`
- **Intent:** Replace approved color/shadow literals and legacy visual classes in Dashboard/Placeholder and profile/configuration flows, including directly mappable Dashboard `primary-button`/`secondary-button` styling. `PlaceholderPage.tsx` remains audit-only unless a directly mapped literal or legacy visual class is found. Preserve raw-control semantics, form behavior, layout, spacing, and dimensions. Retain warning/info, unmatched shadows, and alpha roles without approved equivalents.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** Standard checks pass; verify visible focus on migrated native controls; rerun related UI tests. Do not invent warning, info, or unmatched shadow tokens.
- **Notes:** Started after the T-04.3 source change was confirmed committed as `97b4d6e` ("Tokenize help and markdown styling"). User explicitly included the Dashboard Glossary/Training Hub buttons in this task's bounded scope. Implemented the approved Dashboard primary-button mapping to `bg.inverse`/`text.on-inverse`; mapped secondary-button text to `text.primary`; tokenized profile text, panel surfaces, selected-row fills, semantic borders, and approved link colors; and added `accent.strong` focus indicators to migrated native controls. Tailwind now scans `packages/ui` so the shared `NotYetImplemented` semantic utility classes are emitted. Warning/info palettes, generic success/error colors, alpha roles, and unmatched card shadows/surfaces remain unchanged: the exported positive/negative status colors are described for investment gains/losses, with no approved generic UI-state mapping. `PlaceholderPage.tsx` was audited and remains unchanged; its Dashboard buttons are styled in `App.css`. User-reported verification on 2026-10-22: `git diff --check`, frontend tests (40/40), targeted profile tests (3/3; rerun with `TSX_TSCONFIG_PATH` after the first invocation did not load `tsconfig.app.json`), typecheck, lint (6 existing warnings and 0 errors), production build, generated semantic utility checks (`text.link`, `text.secondary`, `hover:bg.selected`, and `focus-visible:ring-accent.strong`), Dashboard/Profile browser review, native keyboard focus, preserved interactions, and 375px/1280px geometry all pass. Marked T-04.5 complete; T-04.6 is next and was not started.

### T-04.6: Tokenise Journal feature styling

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-04.5
- **Files:**
  - `apps/frontend/src/JournalPage.tsx`
  - `apps/frontend/src/components/JournalReviewTable.tsx`
  - `apps/frontend/src/components/JournalAnalysisPanel.tsx`
- **Intent:** Replace approved literal color/shadow/focus styling only. Preserve Journal editor resize/storage behavior, URL state, table dimensions/overflow, responsive preview grid, and feature behavior. Retain unmatched warning, emphasis, and alpha roles.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0017](../ADRs/0017-standardize-data-grid-list-behaviors.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** Standard checks and Journal tests pass; compare table and editor geometry; preserve keyboard focus and row/table behavior.
- **Notes:** Replaced paired `bg-action-primary`/`text-white` styling on Journal's active content-mode, scope, and Save controls with `bg.inverse`/`text.on-inverse`; the Save hover now uses the exported `bg.inverse-subtle-light` role. Added `accent.strong` visible focus rings to raw Journal editor-mode/scope/save/download controls, the editor, and the review-table selection checkboxes. `JournalAnalysisPanel` had no direct literal/legacy color or shadow mapping to apply; its shared controls already inherit primitive token styling. Warning, success/error status colors, alpha backgrounds, `surface-muted`/`surface-emphasis`, action-colored checkbox fill, and generic shadows remain unchanged because no approved role mapping applies. URL, storage, editor sizing, table structure, and responsive grid logic were not changed. User-reported verification on 2026-10-29: `git diff --check`, frontend tests (40/40), typecheck, lint (6 existing warnings and 0 errors), production build, generated `bg.inverse`, `text.on-inverse`, `hover:bg.inverse-subtle-light`, and `focus-visible:ring-accent.strong` utilities, plus browser checks for Journal active controls, Save default/hover/focus, native keyboard focus, editor resizing/persisted sizing, URL state/navigation, table selection/row actions/overflow, responsive preview grid, and 375px/1280px geometry all pass. Intentionally retained unmatched roles were accepted. Marked T-04.6 complete; T-04.7 is next and was not started.

### T-04.7: Tokenise AI and Security Master feature styling

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-04.6
- **Files:**
  - `apps/frontend/src/components/AiConnectionForm.tsx`
  - `apps/frontend/src/components/AiConnectionList.tsx`
  - `apps/frontend/src/components/AiProviderCatalog.tsx` (audit retained opacity/state treatment)
  - `apps/frontend/src/YourAiPage.tsx`
  - `apps/frontend/src/HelpRefreshControl.tsx`
  - `apps/frontend/src/SecurityMasterPage.tsx`
- **Intent:** Replace approved color/shadow classes and resolve undefined semantic utilities only where mappings are established. Preserve state announcements, status text, filter/URL behavior, table horizontal scrolling, dimensions, and feature behavior. Leave warning and unmatched roles unchanged.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0017](../ADRs/0017-standardize-data-grid-list-behaviors.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** Re-run feature styling audit and standard checks; related tests pass, including TD-016 assertions in `SecurityMasterPage.test.tsx`. Update class-name assertions only if necessary for intended style changes; retain behavior assertions.
- **Notes:** Re-ran the scoped styling audit. Replaced only Security Master and Help Refresh anchor link foregrounds with the configured `text-text-link` utility (`text.link`) and added visible accent focus rings; preserved URLs, handlers, return paths, and markup. The focus classes use `focus-visible:ring-ring`, which generates the verified `ring-ring` utility mapped to `var(--accent-strong)`; the initially attempted `focus-visible:ring-accent-strong` class did not generate CSS and was corrected without changing the semantic focus color. `SecurityFieldError` still references undefined `text-text-danger`: no Figma token establishes a generic form-error color, and mapping it to financial `status.negative` would violate the task's status semantics, so it remains unresolved rather than receiving an invented mapping. `AiConnectionForm` uses shared Input/Select/Button primitives for focus; its generic error role remains. `AiConnectionList` generic success/error messages remain on existing state utilities. Help refresh warning styling, `AiProviderCatalog` opacity/planned state, and other existing unmatched status/surface/shadow roles remain unchanged. No TD-016 assertions were edited; table/layout and behavioral structures were preserved. On 2026-10-29, the user reported `git diff --check`, frontend tests (40/40), typecheck, lint (6 existing warnings and 0 errors), and production build passing; generated `text.link` and focus-ring utilities were confirmed, with `ring-ring` mapped to `var(--accent-strong)`. Browser verification passed for Security Master links/focus, filters and URL behavior, return paths, table overflow and row actions, forms/validation/delete dialog, Help Refresh interactions/announcements, AI connection/provider flows, and representative 375px/1280px geometry. T-04.7 is complete. T-04.4 remains the next unresolved task; no later task has started.

---

## E-05: Remaining four themes

**Goal:** Add the four non-default theme blocks.

**Exit gate:** All five blocks pass the parity and contrast test; every baseline route renders correctly with each `data-theme` set manually.

**Depends on:** E-04

### T-05.1: Dark / Orchid theme

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-04.1, T-04.2, T-04.3
- **Files:**
  - `apps/frontend/src/styles/themes.css` (modified)
- **Intent:** Add the theme's exported color values under the approved runtime slug. Continue using the shared elevation tokens from `styles.tokens.json`; set `color-scheme` only after mode behavior is confirmed.
- **ADRs:** [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md); [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do: "Preserve or improve … contrast".
- **Verify:** Token contract test and standard frontend test/typecheck/lint/build checks pass. Set `data-theme="dark-orchid"` manually and verify representative baseline routes plus Button/Input/Select/Textarea/Card/Dialog, HelpTooltip, focus rings, selected/hover states, native controls, and scrollbars; compare geometry at 375px and 1280px. Confirm native control/scrollbar mode behavior separately before making any `color-scheme` change.
- **Notes:** Added the 29 exported Dark / Orchid semantic colors under `[data-theme="dark-orchid"]` in `themes.css`, preserving canonical variable names and resolving icon aliases to their referenced text tokens. Values are copied from the `Dark / Orchid` entry in `design-tokens.json`; shared elevation remains in `tokens.css`. No component theme branches, layout, spacing, dimensions, routing, data, or behavior changed. Did not set `color-scheme`: plan/ADR defer that until native mode behavior is confirmed. Extended `tokens.test.ts` to compare the complete runtime block against the export and assert `color-scheme` remains unset. Automated and browser verification are pending in this environment; T-05.1 remains blocked and T-05.2 has not started.
  - 2026-11-01 compatibility correction: browser review found partially Light surfaces and contrast loss. Explicitly added the four established direct aliases under Dark / Orchid (`--color-text-primary` to `--text-primary`, `--color-text-muted` to `--text-muted`, `--color-bg-canvas` to `--bg-page`, and `--color-border-subtle` to `--border-subtle`), matching Light. Extended contract assertions to require these aliases while preserving exact canonical values. The inventory still marks strong text/default surface as candidates, and muted/emphasis/code surfaces as unmatched. Prior component-specific surface migrations do not approve global aliases. Retained these variables, action/state roles, shadows, gradients, and their related aliases unchanged. This bounded fix does not resolve all Light surfaces; T-05.1 remains blocked on mapping decisions and fresh verification. `color-scheme` is unchanged; native controls/scrollbars remain a separate check.
  - 2026-11-01 selector-level correction: used the exported role descriptions in `design-tokens.json` rather than global aliases. `App.css` panel/card backgrounds (shared hero/status rule including sidebar, user-details panels, settings tabs/cards/metrics, placeholder cards and route notes) now use `bg.subtle`; navigation hover uses `bg.selected`. Status headings, user detail values, active navigation labels and metric values use `text.primary`; global h1/h2 in `index.css` use the same heading/body token. Added a focused CSS contract test, including assertions that code styling stays unchanged. Existing hero/overview gradient overrides still win and remain intentionally unchanged, as do active navigation action/alpha styling, secondary-button surface, code roles, generic shadows/status/warning roles and feature-level legacy classes outside these selectors. No geometry, behavior, global legacy mapping, or `color-scheme` changed. Standard checks and Light/Dark browser verification remain pending; do not begin T-05.2.
  - 2026-11-01 remaining active utility audit: migrated approved Help, profile, Journal, AI connection, default Alert and Dialog-title surface/text roles; page wrappers use the established page alias. Journal/Security Master row hover uses `bg.selected`. Replaced obsolete focus ring class spellings throughout reviewed frontend/shared UI with `ring-ring`, retaining the Journal textarea's existing `focus:` gate. Added recursive production-TSX audit assertions for focus and the explicitly retained legacy-utility exceptions. Changed only two TD-016 class assertions to the intended row hover token, preserving all layout/behavior assertions. The [baseline audit](../uxd/research/0010-styling-baseline.md) records each mapping and residual. No Figma Button variant/state or Dark / Orchid page-gradient reference is available in the Foundations inventory, and Figma tools are unavailable: Outline/Secondary/Ghost, `.secondary-button`, and both linear gradient overrides remain blocked rather than guessed. Profile sign-in alpha overlay and configuration code/alpha panel remain unmatched. No global aliases, geometry, feature logic or `color-scheme` changed. All command, generated-CSS and browser checks remain pending; T-05.1 is not complete.
  - 2026-11-01 supplied-reference correction: user supplied Button 455:49 state mappings and Account Settings 539:1232 / AI settings 539:1300 flat section surfaces. Applied Primary disabled roles, Secondary/Outline default-hover-disabled background/text/border roles, and Ghost transparent/default-hover-disabled roles in the shared Button. Approved disabled variants override the legacy 50% opacity to render exact token colors; destructive/link remain unchanged. Secondary uses a 1px inset border-color stroke instead of adding box-model border width, preserving geometry; Outline retains its existing border width. Focus remains the existing 2px `ring-ring` mapped to `accent.strong`. Added Tailwind consumers for existing disabled tokens and updated source contract tests. `YourAiOverviewPage` confirms the overview card is a settings-section surface: replaced only its gradient with `bg.subtle` / `border.subtle`. Generic hero gradient and legacy `.secondary-button` remain unchanged. The [baseline](../uxd/research/0010-styling-baseline.md) records the node references and verification matrix. No `color-scheme`, application behavior, props or size variants changed; fresh tests/typecheck/lint/build/generated-CSS/browser verification cannot be run with the available tools. T-05.1 remains blocked; T-05.2 not started.

  - 2026-11-01 selected-navigation correction: user supplied Settings nav item 632:5474. Confirmed Settings horizontal tabs, workspace sidebar and AI subnav use Router-controlled `.nav-link.active`; replaced its action-soft background with `bg.selected` and action-primary border with `accent.strong`, retaining `text.primary` and existing border width/geometry. Added a 2px `accent.strong` outline with 2px offset on `.nav-link:focus-visible`. No solid accent fill, non-navigation action changes, markup, routing, behavior or `color-scheme` changes. Extended source contract assertions; standard command checks and Light/Dark selected-hover-focus/navigation/375px/1280px verification remain pending because execution/browser tools are unavailable. T-05.1 remains blocked; T-05.2 not started.

  - 2026-11-01 legacy Dashboard Secondary correction: applied confirmed Button 455:49 mappings to `.secondary-button`: default `bg.subtle` / `text.primary` / `border.muted`, enabled hover `bg.selected`, disabled `bg.disabled` / `text.disabled` / `border.muted`. Existing 2px `accent.strong` focus outline remains. Added exact contract assertions for these states. No primary-button, geometry, markup, click/disabled behavior, routing or `color-scheme` changes. This supersedes prior retention of the legacy secondary surface. Commands/browser verification remain unavailable and pending; T-05.1 is incomplete, T-05.2 not started.

  - 2026-11-10 native mode decision: user reports final Dark / Orchid browser QA passed for app-authored surfaces/text/navigation/Button/focus/hover and native controls, with only the browser scrollbar remaining Light. Applied the explicitly approved `color-scheme: dark` to the Dark / Orchid theme and retained default/Light `color-scheme: light`. Removed the later duplicate Light declaration in `index.css` because its equal-specificity `:root` rule would override the theme block. Contract now requires the dark native mode, allows that declaration alongside exact exported tokens/aliases, preserves the Light assertion, and rejects a global override in `index.css`. No token values, layout, routing or component behavior changed; generic hero styling remains retained without inventing a mapping. The exact-selector test-helper fix from the preceding correction is also awaiting execution. No command runner is available, so frontend tests/build have not been run and T-05.1 cannot yet be marked complete under the user's conditional approval. Confirm the scrollbar and native controls after this change; T-05.2 remains pending and unstarted.

  - 2026-11-10 final verification: user confirms frontend tests, typecheck, lint and production build pass on the current implementation. Final browser QA also passes after the `color-scheme: dark` correction, including Dark / Orchid scrollbar and native controls, in addition to the previously confirmed app-authored surfaces, text, navigation, Button states and focus/hover behavior. This supersedes earlier pending verification notes; T-05.1 is done. E-05 is 1/4 complete. T-05.2 Pathfinder is next but remains pending and unstarted.

### T-05.2: Pathfinder theme

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-05.1
- **Files:**
  - `apps/frontend/src/styles/themes.css` (modified)
  - `apps/frontend/src/styles/tokens.test.ts` (modified)
- **Intent:** Add `[data-theme="pathfinder"]`.
- **ADRs:** as T-05.1
- **Verify:** as T-05.1
- **Notes:** 2026-11-10: implemented all 29 exported Pathfinder semantic colors under the approved `pathfinder` slug using `design-tokens.json`, preserving icon references as canonical CSS aliases and the exact exported scrim alpha. Included the same four approved compatibility aliases as Light/Dark (`color-text-primary`, `color-text-muted`, `color-bg-canvas`, `color-border-subtle`) so legacy consumers resolve Pathfinder values. Shared elevation, typography, spacing, dimensions, routing, component behavior and unmatched legacy roles are unchanged; no theme-specific component branches or later-theme work. Extended the existing runtime contract checks through a shared Dark/Pathfinder test loop to verify exact export values, variable-set parity and approved aliases while preserving Dark's approved native mode. Pathfinder has no theme-specific `color-scheme`; default Light browser scheme remains effective. User-confirmed final verification on 2026-11-16: frontend `git diff --check`, tests, typecheck, lint and production build pass; browser QA passes across representative routes/shared controls, focus/hover/selected/disabled states and 375px/1280px geometry. Native controls and scrollbar render appropriately with the existing Light/default scheme. T-05.2 is done; E-05 is 2/4 complete. T-05.3 is next and remains pending.

### T-05.3: Warm / Orchid theme

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-05.1
- **Files:**
  - `apps/frontend/src/styles/themes.css` (modified)
  - `apps/frontend/src/styles/tokens.test.ts` (modified)
- **Intent:** Add `[data-theme="warm-orchid"]`.
- **ADRs:** as T-05.1
- **Verify:** as T-05.1
- **Notes:** 2026-11-16: implemented the complete Warm / Orchid runtime block under `data-theme="warm-orchid"` from `design-tokens.json`, preserving all 29 exported semantic values, exact scrim alpha, icon aliases, and the same four approved compatibility aliases. Extended the contract loop to verify exact runtime/export values, token-set parity, aliases, and no theme-specific `color-scheme`. Shared elevation and all layout/spacing/routing/component behavior are unchanged; no theme-specific component branches or T-05.4 work. Automated/browser verification remains pending; inspect native controls and scrollbar before any color-scheme decision. Do not mark done or begin T-05.4 until verification passes.
  - 2026-11-16 Settings tab hover/focus correction: audited `.settings-tabs` NavLinks. `--color-action-primary` is the legacy blue root value but is not referenced by the Settings navigation selectors. `.nav-link.active` and `.nav-link:focus-visible` already use `--accent-strong`; the hover border used the legacy `--color-border-subtle` compatibility alias. Added scoped Settings-tab hover/active/focus rules using `--bg-selected`, `--text-primary`, and `--accent-strong` for border/focus indicator. No solid accent fill, dimensions, layout, markup or routing changed. Added exact selector token assertions. Confirm Light, Dark / Orchid, Pathfinder and Warm / Orchid still resolve their own theme tokens; automated/browser checks are pending. Do not begin T-05.4.
  - 2026-11-16 Help interaction correction: audited Help topic cards and topic-page links. The blue card hover border came from `hover:border-action-primary` (`--color-action-primary` legacy blue); no action-primary ring was present. Figma token metadata defines `border.subtle` for card edges but supplies no separate Help hover-border token, so the existing card edge remains `border.subtle`; `bg.selected` remains the hover surface. Help links now use `text.link`; all topic-page links have visible focus through `focus-visible:ring-ring` (accent.strong). No global action mapping, dimensions, markup, layout, routing or behavior changes. Added a contract test for absence of legacy action classes and required semantic hover/focus classes. Browser confirmation in Light, Dark / Orchid, Pathfinder and Warm / Orchid remains pending; do not begin T-05.4.

  - 2026-11-16 final verification: user confirms automated checks pass and cross-theme Help interaction verification passes in Light, Dark / Orchid, Pathfinder and Warm / Orchid. Help topic-card hover border follows `border.subtle`, hover surface remains `bg.selected`, links use `text.link`, and focus-visible uses `ring-ring` / `accent.strong`. Warm / Orchid browser QA otherwise passes at 375px and 1280px, including native controls and scrollbar with the existing default scheme; no theme-specific color-scheme is added. These results supersede earlier pending verification notes. T-05.3 is done; E-05 is 3/4 complete. T-05.4 is next but remains pending and unstarted.

### T-05.4: High Contrast theme and forced-colors support

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-05.1
- **Files:**
  - `apps/frontend/src/styles/themes.css` (modified)
  - `apps/frontend/src/styles/tokens.test.ts` (modified)
- **Intent:** Add the exported High contrast color values under the approved runtime slug. The export does not specify different shadows or forced-colors behavior; retain shared elevation and assess forced-colors support as a separate accessibility implementation requirement rather than attributing it to Figma.
- **ADRs:** as T-05.1
- **Verify:** Contract test passes for only the explicit ratios recorded in T-01.1; focus remains visible using the exported accent guidance; any forced-colors behavior is reviewed separately and not represented as an exported requirement.
- **Notes:** 2026-11-16: implemented the complete High Contrast runtime block under `data-theme="high-contrast"` from `design-tokens.json`, preserving all 29 exported semantic values, exact scrim alpha, icon aliases, and the same four approved compatibility aliases. Extended the contract loop to validate exact runtime/export values, token-set parity, aliases, and no theme-specific `color-scheme`. Shared elevation and all layout/spacing/routing/component logic remain unchanged. On 2026-11-23, the user confirmed automated checks pass and browser QA passes at 375px and 1280px across representative routes, shared controls, hover/focus/selected/disabled states, native controls, and scrollbar behavior. T-05.4 is done; E-05 is complete at 4/4 themes. E-06 is next and remains pending; no E-06 work started.

---

## E-06: Accessibility verification and drift review

**Goal:** Prove the handoff accessibility requirements hold in every theme and that no layout or behavior drifted.

**Exit gate:** a11y checklist passes for all five themes; governance reports no drift.

**Depends on:** E-05

### T-06.1: Cross-theme accessibility pass

- **Status:** done
- **Owner:** uxd
- **Depends on:** T-05.2, T-05.3, T-05.4
- **Files:**
  - `docs/uxd/research/0010-styling-baseline.md` (modified — a11y results per theme)
- **Intent:** For each theme: verify the explicit color-ratio guidance in the export (highlight text 5:1, subtle status text 5:1, accent non-text 3:1), visible focus, keyboard path through nav, Settings tabs, and Dialog, and non-color status cues. Evaluate broader accessibility standards separately; the exports do not specify overall WCAG level, focus dimensions, or reduced-motion behavior.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) — Do: "Preserve or improve keyboard interaction, visible focus, semantic HTML, labels, status messaging, contrast".
- **Verify:** Results table complete for 5 themes × checklist; failures filed as new tasks in this plan.
- **Notes:** 2026-11-23: calculated all export-documented color pairs from exact token hex values for all five themes. Every `text.primary`/`text.secondary` on `bg.highlight` pair and positive/negative status-on-subtle pair meets the Figma-described 5:1 minimum; `accent.strong` meets 3:1 on page/subtle/selected backgrounds in every theme. The baseline records each theme's minimum ratios and methodology. Existing token contract asserts 4.5:1 for text/status pairs due the separate UXD clarification recorded in R-18; do not describe that test assertion as the Figma 5:1 criterion. Source review confirms tokenized focus-visible styling and ordinary workspace navigation links. T-06.3's tab roles were removed in favor of routed links; the user confirmed automated checks and Settings link keyboard behavior across all five themes at 375px and 1280px: Tab/Shift+Tab, Enter, current-destination semantics, active styling, and visible focus all pass. Dialog is Radix-based. On 2026-11-23, the user confirmed direct browser verification across all five themes: workspace navigation passes Tab/Shift+Tab and Enter, current-route styling and focus-visible are clear, and representative Dialog keyboard traversal, visible focus, Enter, and Escape behavior pass. No gain/loss figures are rendered in reviewed routes; existing connection health states have textual labels. T-06.1 is done. T-06.2 governance drift review is next and has not started. No overall WCAG conformance claim is made.

### T-06.2: Governance drift review

- **Status:** done
- **Owner:** governance
- **Depends on:** T-06.1
- **Files:** none (read-only)
- **Intent:** Confirm the diff respects the layout-preservation rule, touches no routing/data/API logic, adds no competing token system, and matches ADR [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) and [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md)
- **Verify:** Governance report with no unresolved findings; manually compare the representative routes at 375px and 1280px against the recorded pre-styling baseline for structural/layout drift. Screenshots are optional review evidence unless requested.
- **Notes:** Initial review (superseded by the final local verification below): 2026-11-24 source/plan review could not inspect the exact Git diff against baseline `dad2b60716fdadf9df342405c9f7d404a0daf44a` or run the requested frontend commands in this file-view/edit-only environment. Reviewed ADR 0005/0018, task dispositions, token contract source, theme blocks, shared tokens, `index.css`, `App.css`, Button/Dialog primitives, and representative Settings/navigation/feature components. The review identified the now-removed `.settings-tabs [role='tablist']` rule; T-06.4 removed it. Other observed legacy roles (e.g. info/success/error utilities and code surfaces) are documented exceptions without approved semantic replacements and were preserved. No application code was changed in this review.

  2026-11-24 resumed review: manually inspected the five runtime blocks, shared token definitions, Tailwind token consumers, token contract-test assertions, and documented legacy exceptions. The runtime themes share the same 29 semantic color properties and four established aliases; shared elevation definitions remain outside theme blocks. The earlier limited review could not inspect the full baseline diff and left T-06.2 blocked pending local verification.

  2026-11-24 final local verification (user-reported): compared the current working tree, including T-06.3, the Help semantic-token correction, and T-06.4, against baseline `dad2b60716fdadf9df342405c9f7d404a0daf44a`. The review found no migration-introduced routing/URL, state/data-flow, component behavior, grid/flex direction, breakpoint, or structural changes; spacing substitutions preserve prior computed geometry where applicable. Figma typography/radius changes are intentional styling-foundation changes. No component-level theme branching or new hard-coded production TS/TSX color literals were found; theme-specific runtime values remain centralized. Settings remains native routed navigation, the obsolete Settings tablist selector is removed, and Help topic-card hover uses `border.subtle` / `bg.selected` rather than legacy action-primary blue. Documented legacy exceptions without authoritative mappings remain intentionally preserved. No unresolved governance violation remains.

  Standard checks reported passing: `git diff --check`; frontend tests 46/46; typecheck; lint with 6 existing warnings and 0 errors; production build with only the existing >500 kB chunk-size warning. T-06.2 and E-06 are complete. E-07 remains deferred pending its theme-preference specification.

### T-06.3: Represent Settings sections as routed navigation

- **Status:** done
- **Owner:** frontend coding / UXD
- **Depends on:** none; addresses the T-06.1 audit finding
- **Files:**
  - `apps/frontend/src/SettingsShell.tsx` (modified as needed)
  - `apps/frontend/src/SettingsShell.test.tsx` (new — server-rendered semantics)
  - `apps/frontend/package.json` (modified — include the test in the frontend suite)
- **Intent:** Treat Settings sections as routed navigation, not an in-page tab widget. Use native links with React Router current-destination semantics; remove tab roles and preserve the existing active visual style, URLs, history behavior, layout, and focus styling.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0004](../ADRs/0004-use-react-router-for-frontend-navigation.md)
- **Verify:** Automated semantic coverage passes; browser keyboard testing confirms native Tab/Shift+Tab and Enter behavior, current destination, and visible focus at 375px and 1280px in all five themes. No arrow-key tab behavior is required. Resume T-06.1 checks after this task.
- **Notes:** Added and implemented 2026-11-23. Replaced tablist/tab roles with ordinary routed links. React Router `NavLink` supplies `aria-current="page"` and its active class, preserving `.nav-link.active` without custom state or keyboard behavior. Added SSR assertions for active/inactive links and nested Your AI selection, and registered the test in the frontend script. User-confirmed automated checks pass. Browser verification passes in all five themes at 375px and 1280px: Tab/Shift+Tab, Enter activation, current destination, active styling, and visible focus. T-06.3 is done; the Settings navigation semantics blocker in T-06.1 is resolved. No arrow-key tab behavior was added. T-06.2 has not started.

### T-06.4: Remove obsolete Settings tablist selector

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-06.3
- **Files:**
  - `apps/frontend/src/App.css` (remove only the no-longer-matching `[role='tablist']` margin rule)
- **Intent:** Remove the stale `.settings-tabs [role='tablist']` selector left behind after Settings sections became ordinary routed navigation links. Do not replace it with a new rule or alter spacing/layout.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md)
- **Verify:** Frontend tests, typecheck, lint, build and `git diff --check` pass; 375px/1280px Settings comparison shows no layout or visual change. Repeat T-06.2 baseline/source audit afterward.
- **Notes:** Implemented 2026-11-24. Removed only `.settings-tabs [role='tablist'] { margin: 0; }` from `App.css`; no replacement selector or styling was added. Source inspection confirms `SettingsShell.tsx` now uses ordinary routed links with no tablist role, and `App.css` has no remaining `[role='tablist']` selector. Layout, spacing, markup, routing, behavior, and unrelated CSS are unchanged. No automated commands were run; T-06.2 remains blocked and was not resumed.

---

## E-07: Theme selection and persistence (deferred)

**Goal:** Let users choose among the five themes and persist the choice. The specification is ready for planning and the UX flow is approved. The user authorized implementing the T-07.2 picker and T-07.3 persistence/startup together so the exposed workflow is complete.

**Exit gate:** Not applicable until replanned.

**Depends on:** E-05

### T-07.1: Write the theme-preference spec

- **Status:** done
- **Owner:** business-requirements
- **Depends on:** none
- **Files:**
  - `docs/specs/0010-theme-preference.md` (new)
  - `docs/uxd/flows/0010-theme-preference.md` (proposed UX handoff)
  - `docs/uxd/flows/ui-scaffold-contract.json` (planned preference contract)
- **Intent:** Decide scope (per browser vs per profile vs both), default theme and `prefers-color-scheme`/`prefers-contrast` behavior, pre-auth behavior, and placement in Settings preferences.
- **ADRs:** ADR 0018; [0013](../ADRs/0013-deployment-modes-and-passwordless-local-profiles.md) if per-profile.
- **Verify:** Spec status `Ready for UXD` or `Ready for planning`.
- **Notes:** User supplied initial feature requirements on 2026-11-24, including five theme options, Match system behavior, a Preferences-area picker, semantic swatch previews, persistence, startup restoration, and live system-scheme updates. On 2026-11-30 the user resolved persistence scope: browser/device-wide, shared across profiles in the same browser, preferably using frontend `localStorage`; no per-profile or cross-device persistence. Persist the Match system preference itself and resolve system light to Light and system dark to Dark / Orchid, responding to subsequent system changes. The specification remains to be authored and reach its required readiness; this decision alone does not complete T-07.1.
  2026-11-30: [theme-preference spec](../specs/0010-theme-preference.md) is Ready for UXD. It defines exact storage key/values, Light fallback, startup and system tracking, storage-failure behavior, accessible selection, token previews, and acceptance criteria. The [proposed UX flow](../uxd/flows/0010-theme-preference.md) and scaffold contract record the requested direction without claiming a supplied image was inspected or UX approval was granted. T-07.1 is done; T-07.2 remains pending UX/user review and approval. No application code was changed.

### T-07.2: Design the theme preference surface

- **Status:** done
- **Owner:** uxd
- **Depends on:** T-07.1
- **Files:**
  - `apps/frontend/src/ThemePicker.tsx`, `apps/frontend/src/App.tsx`, `apps/frontend/src/themePreference.test.tsx`
  - `docs/uxd/flows/0010-theme-preference.md`, `docs/uxd/flows/ui-scaffold-contract.json`
- **Intent:** Theme picker UX with accessible names and previews.
- **ADRs:** ADR 0018
- **Verify:** Approved flow and scaffold contract; frontend checks pass; all options, selection semantics, focus, previews, and unchanged Help refresh are verified in the browser at 375px and 1280px.
- **Notes:** Flow and planned scaffold contract were prepared under T-07.1. On 2026-11-30 the flow was reviewed against the user-provided direction and approved; the scaffold contract records approval without claiming implementation. The user requested T-07.2 remain the next task, so it remains pending for UX handoff completion. Implementation was not started.
  2026-11-30: The user requested implementing the picker and its selection interaction under T-07.2 while explicitly deferring T-07.3 persistence and startup work. The approved specification and flow require each selection to apply immediately and be saved locally, with restored preference and Match system behavior; exposing a working-looking selection without that behavior would conflict with the approved flow. The current Preferences route renders `HelpRefreshControl`, which must remain intact. No application code was changed. See R-33 for the scope decision needed before proceeding.
  2026-11-30: The user resolved R-33 by authorizing the full T-07.2/T-07.3 workflow together. This session exposes no command runner or browser for the required typecheck, tests, build, pre-paint restoration, or interaction verification; implementation has not started and is blocked on an execution-capable environment (R-34). Preserve the existing Help refresh control.
  2026-11-30: Implemented the approved radio picker alongside the existing Help refresh control. Rows expose a checked radio and Selected text, semantic selected/hover/focus styles, and five decorative swatches using nested runtime theme variables. Added server-rendered structure assertions and a source assertion that Help refresh remains mounted. Browser and automated verification are pending; see R-34.
  2026-11-30: User reports `git diff --check`, 54/54 frontend tests, typecheck, and lint (6 existing warnings, 0 errors) pass, but production build fails during Lightning CSS minification on an interpolated Tailwind arbitrary-value candidate. The candidate came from a template literal in the swatch test, which Tailwind scans as source; the component already uses static canonical-variable classes. Replaced the assertion with static classes and added a regression check for the interpolated candidate in the picker and its test. No production styling or behavior changed. Rerun all standard checks and browser verification; T-07.2 and T-07.3 remain blocked.
  2026-11-30 final verification: User reports `git diff --check`, frontend tests (55/55), typecheck, lint (6 existing warnings, 0 errors), and production build pass; build retains only the existing chunk-size warning. At 375px and 1280px all six options, swatches, selected state, Tab/arrow/Space interaction, visible focus, and existing functional Help refresh pass. T-07.2 is done.

### T-07.3: Implement theme application and selection

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-07.1; execute together with T-07.2 under user authorization
- **Files:**
  - `apps/frontend/index.html`, `apps/frontend/public/theme-preference.js`, `apps/frontend/src/themePreferenceTypes.ts`
  - `apps/frontend/src/themePreference.test.tsx`, `apps/frontend/package.json`
  - `content/help/index.json`, `content/help/pages/settings.appearance.md`
- **Intent:** `applyTheme(slug)` setting `document.documentElement.dataset.theme`; stored choice read before first paint; picker wired in Settings.
- **ADRs:** ADR 0018; [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md)
- **Verify:** Defined by the spec; at minimum no flash of the wrong theme on reload.
- **Notes:** The user authorized implementing T-07.3 together with T-07.2, rather than exposing a session-only picker. Implemented a synchronous head-loaded `public/theme-preference.js` controller, shared types, validated browser-local preference, root theme application, Match system resolution/listener management, and visible storage/system failure feedback. Added controller and startup contract tests. Reviewed Help index and added an Appearance topic. No API or per-profile storage was added. User-reported checks passed except the production build; a test-source Tailwind candidate was corrected under T-07.2. Fresh checks and browser verification remain blocked by R-34.
  2026-11-30 final verification: User reports the standard checks pass (55/55 tests, 6 existing lint warnings and the existing build chunk-size warning). At 375px and 1280px explicit themes apply immediately and persist across reload without an observed wrong-theme flash; Match system resolves light/dark correctly, responds to changes, and remains selected and stored after reload. Invalid stored values fall back to Light. T-07.3 is done.

### T-07.4: Persist theme per profile (conditional)

- **Status:** cancelled
- **Owner:** database-design
- **Depends on:** T-07.1
- **Files:**
  - `packages/database/prisma/schema.prisma` (modified, if required), migration (new), `docs/schema/current.md` (modified)
- **Intent:** Only if the spec requires server-side persistence; would be followed by backend-coding endpoint work added on replan.
- **ADRs:** [0001](../ADRs/0001-organization-aware-data-access.md), [0013](../ADRs/0013-deployment-modes-and-passwordless-local-profiles.md)
- **Verify:** Defined on replan.
- **Notes:** Cancelled 2026-11-30: the user explicitly chose browser/device-scoped persistence shared across profiles, with no per-profile or cross-device persistence.

---

## E-08: December UXD visual-role migration

**Goal:** Add the approved semantic visual roles to the existing five-theme token system, then migrate only the consumers and styling explicitly named in the permanent December handoff. Preserve all earlier Plan 0010 history and the original 29 Foundations color roles.

**Exit gate:** December fixture values and theme parity pass contract tests; UXD contrast requirements pass programmatic verification; every approved consumer is migrated with accessible status/state cues; obsolete tokens are removed only after consumer search confirms they are unused; responsive five-theme visual review and standard frontend checks pass.

**Depends on:** T-06.2, T-07.3; December handoff approval is recorded.

### T-08.1: Add December semantic-token foundation

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-06.2, T-07.3
- **Files:**
  - `docs/uxd/research/visual-design-decisions-2026-12.md` (permanent handoff copy)
  - `docs/uxd/flows/visual-design-decisions-2026-12.json` (exact values and provenance fixture)
  - `apps/frontend/src/styles/themes.css` (21 new theme-scoped roles)
  - `apps/frontend/src/styles/tokens.css` (Body/Small Italic style foundation)
  - `apps/frontend/src/main.tsx` (self-host IBM Plex Sans Italic)
  - `apps/frontend/tailwind.config.ts` (semantic role and typography/elevation mappings)
  - `apps/frontend/src/styles/tokens.test.ts` (exact values, preservation, parity, mappings, and contrast contract)
- **Intent:** Implement only the approved token/typography/elevation foundation. Preserve the existing 29 Figma color roles and values, all compatibility aliases, and legacy declarations. Do not migrate component consumers in this task.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** `git diff --check`; frontend test, typecheck, lint, and build commands. Token tests compare all 21 exact per-theme values against the in-repo handoff fixture; require original 29-token parity/value assertions to remain; verify contrast thresholds of 4.5:1 and 3:1 from UXD; verify Body/Small Italic and card-shadow token mappings. Report any contrast discrepancy without changing UXD values.
- **Notes:** User approved the implementation breakdown and instructed Step 1 only. Added the permanent UXD reference and machine-readable fixture; implemented all 21 variables in all five themes, Tailwind mappings, IBM Plex Sans Italic loading and Body/Small Italic variables, and the card shadow token without migrating consumers. Extended token tests to preserve the original inventory, legacy root declarations, and compatibility aliases; contrast verification reports every failing role/pair. User-reported local verification on 2026-12-09: `git diff --check` passes; 58/58 frontend tests pass; typecheck passes; lint has 6 existing warnings and 0 errors; production build passes with the existing chunk-size warning; exact values, five-theme parity, contrast, preservation, and italic font assets all pass. No contrast discrepancies were reported; approved token values are unchanged. No feedback/component migrations have started.

### T-08.2: Migrate feedback and validation presentation

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-08.1
- **Files:**
  - `apps/frontend/src/components/ui/alert.tsx`
  - `apps/frontend/src/components/ui/input.tsx`, `select.tsx`, `textarea.tsx`
  - `apps/frontend/src/components/EmptyProfileAlert.tsx`
  - `apps/frontend/src/components/AiConnectionForm.tsx`, `AiConnectionList.tsx`
  - `apps/frontend/src/components/JournalAnalysisPanel.tsx`, `HelpContentStatus.tsx`
  - `apps/frontend/src/HelpRefreshControl.tsx`
  - `apps/frontend/src/InvestorProfilePage.tsx`, `SecurityMasterPage.tsx`, `App.css`, `JournalPage.tsx`
  - `packages/ui/src/NotYetImplemented.tsx`
  - `apps/frontend/src/components/ui/alert.test.tsx`, `components/EmptyProfileAlert.test.tsx`, `feedbackMigration.test.ts`, `InvestorProfilePage.test.tsx`, `HelpRefreshControl.test.ts`, `SecurityMasterPage.test.tsx`, `styles/tokens.test.ts`, `apps/frontend/package.json`
- **Intent:** Apply approved generic success/error/warning/info roles and accessible alert icons; migrate required/invalid-field treatment, panel borders, and named warning/info consumers. Include `NotYetImplemented.tsx` as info. Preserve all feature behavior and explicit non-color state cues.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** Run `git diff --check`, frontend tests, typecheck, lint, and build. Inspect generated CSS for feedback variants and invalid-field borders. In browser, review success/error/warning/info treatments, field validation and unchanged focus behavior, dismissal/link behavior, and all five themes at 375px and 1280px. Confirm financial `status.positive/negative` remain unchanged.
- **Notes:** Implemented the shared success/error/warning/info Alert treatments with 20px icons and semantic feedback tokens; preserved role overrides and existing live announcements. Migrated AI connection feedback, Help refresh/status warnings, Journal disclaimer/save-first/export/error feedback, Empty Profile info, Investor Profile feedback and Body/Small Italic objective hints, Security Master validation text, ProfilePicker's required marker, Coming Soon info, and App.css feedback panel borders. Shared Input/Select/Textarea apply the error border for `aria-invalid="true"`; existing Security Master `aria-describedby`, `aria-invalid`, and first-invalid-field focus remain. No legacy token declarations were removed. After the Alert accessibility assertion and `isProfileEmpty` lint issue were corrected, the user confirmed successful local automated verification and browser review on 2026-12-11. The error Alert X remains an intentional non-clickable indicator. No exact final automated counts were supplied.

### T-08.3: Migrate destructive actions and action accents

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-08.1
- **Files:**
  - `apps/frontend/src/components/ui/button.tsx`, `components/ui/alert.tsx`
  - `apps/frontend/src/components/DeleteProfileDialog.tsx`, `ConfigurationErrorPanel.tsx`, `ProfilePicker.tsx`
  - `apps/frontend/src/AccountSettingsPage.tsx`, `InvestorProfilePage.tsx`, `components/JournalAnalysisPanel.tsx`, `components/JournalReviewTable.tsx`
  - `apps/frontend/src/HelpTooltip.tsx`, `HelpRefreshControl.tsx`, `App.css`
  - `apps/frontend/src/components/ui/alert.test.tsx`, `feedbackMigration.test.ts`, `InvestorProfilePage.test.tsx`, `components/HelpTooltip.test.tsx`, `styles/tokens.test.ts`
- **Intent:** Apply the approved destructive Button states and Alert feedback classifications; migrate the Danger Zone, ghost delete, eyebrow, Journal analysis/table, link, and Investor Profile Preview/Edit roles. Preserve confirmation behavior, links, focus/keyboard behavior, routing, and layout. Profile identity, avatar, and loading overlay are explicitly excluded from this task.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** Run `git diff --check`, `corepack pnpm --filter @portfolio-engineering/frontend test`, `corepack pnpm --filter @portfolio-engineering/frontend typecheck`, `corepack pnpm --filter @portfolio-engineering/frontend lint`, and `corepack pnpm --filter @portfolio-engineering/frontend build`. Verify Button destructive fill/hover/disabled/focus states, feedback classifications, semantic links, and consumer source tests. Browser-review all five themes at 375px and 1280px, including keyboard focus and the existing profile deletion confirmation flow.
- **Notes:** Implemented the approved destructive Button states and Alert feedback classifications; migrated Danger Zone, ghost delete, eyebrow, Journal analysis/table, link, and Investor Profile Preview/Edit roles. Objective hints use the approved muted Body/Small Italic treatment and have a focused regression assertion. The broad Alert assertion was narrowed to allow legitimate destructive Buttons while prohibiting obsolete Alert variants and styling. User-reported local automated verification and browser review completed successfully on 2026-12-11; no exact final automated counts or measurements were supplied. Source/API identifier equivalence, avatar treatment, profile-card hover, and signing-in overlay remain deferred to T-08.7. Legacy token declarations remain.

### T-08.4: Migrate code surfaces and remove gradients

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-08.1
- **Files:**
  - `apps/frontend/src/index.css`, `App.css`
  - `apps/frontend/src/components/ConfigurationErrorPanel.tsx`, `MarkdownViewer.tsx`
  - `apps/frontend/tailwind.config.ts`
  - `apps/frontend/src/styles/tokens.test.ts`, `apps/frontend/src/InvestorProfilePage.tsx`, `apps/frontend/src/components/ui/input.tsx`, `textarea.tsx`, `InvestorProfilePage.test.tsx`, and focused presentation assertions
- **Intent:** Use the approved code roles for inline, Markdown, and startup configuration examples; remove the global radial and hero gradients and use flat page/subtle backgrounds. Preserve legacy token declarations and all layout/typography/functionality. Do not migrate card elevation, avatars, loading overlays, or planned-provider cards.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** `git diff --check`, frontend tests, typecheck, lint, and build. Regression assertions cover global/hero gradient removal, flat page and hero backgrounds, global inline-code roles, Tailwind Typography inline/preformatted code mappings, ConfigurationErrorPanel startup example, and Investor Profile's shared-control contracts. Preserve all layout geometry and contrast/token contracts; inspect all five themes at 375px and 1280px, including Investor Profile controls, focus/invalid states, and textarea sizing. Search for newly unused legacy code/gradient declarations and record them for T-08.6 without removing them now.
- **Notes:** Begun 2026-12-11 after the user confirmed T-08.2/T-08.3 verification and browser review passed. Replaced root/body backgrounds with `--bg-page`, removed the global radial and hero gradients, and applied code roles to global inline code, Markdown Typography variables, and the ConfigurationErrorPanel startup example. The root `code`/`pre code` rules preserve inline formatting while preventing inline-chip padding/surfaces from being applied inside preformatted blocks. Existing Tailwind `bg-code`/`text-code` mappings and approved token values are unchanged. The selector-helper regression was corrected by normalizing selector lists and ignoring leading at-rule lines; production CSS and approved values were unchanged. During browser QA, the user found that Investor Profile's raw Preferred Name input, Experience Level select, and two Markdown textareas bypassed semantic shared form controls; those four controls were migrated to shared Input/Select/Textarea, with explicit `text-text-primary` added to shared Input and Textarea. IDs, labels, values, handlers, placeholders, textarea `rows={4}`, `w-full max-w-md` field widths, native checkbox/radio controls, and semantic focus/invalid treatments were retained. On 2026-12-11 the user reported local automated and browser verification of T-08.4, including the Investor Profile remediation, successful. No exact test counts or geometry measurements were supplied. T-08.4 is complete. Legacy declarations remain for the T-08.6 audit: `--gradient-canvas-accent`, `--color-surface-code`, `--color-text-strong`, and `--color-surface-emphasis`. The previous ProfilePicker loading-surface consumer was removed in T-08.7; remaining declaration consumers are to be verified during T-08.6. No card elevation, provider-card, avatar, or loading-overlay migrations were made in T-08.4.

### T-08.5: Complete cross-theme migration verification

- **Status:** pending
- **Owner:** frontend coding
- **Depends on:** T-08.2, T-08.3, T-08.4, T-08.7, T-08.8, T-08.9
- **Files:**
  - `apps/frontend/src/styles/tokens.test.ts`
  - `docs/uxd/research/0010-styling-baseline.md`
  - Any remaining consumer files identified by the final cross-theme audit
- **Intent:** Complete end-to-end migration verification after all consumer work. Record exact contrast/test results, visual review, geometry checks, and any approved retained exceptions. Do not remove token definitions in this task.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** Repository-wide consumer and layout-diff review; full token contract and standard frontend checks pass; visual/accessibility review covers all five themes at 375px and 1280px. Do not include optional `prefers-contrast` or forced-colors work.
- **Notes:** Final cross-theme migration/governance verification remains pending and was not started in this session. Per the user's explicit sequencing, the already implemented and verified consumer migrations may proceed through T-08.6 cleanup first; T-08.5 remains a separate later closeout.

### T-08.7: Migrate profile identity and loading presentation

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-08.1
- **Files:**
  - `apps/frontend/src/components/ProfilePicker.tsx`, `ProfileSwitcher.tsx`
  - `apps/frontend/src/App.tsx`, `apps/frontend/package.json`
  - `apps/frontend/src/profileIdentityMigration.test.ts`
- **Intent:** Apply avatar tokens, current-profile marker, selection hover, and signing-in overlay per the December UXD handoff. Preserve profile-selection behavior, routes, and existing layout.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** Run `git diff --check`, frontend tests, typecheck, lint, and build. Verify the Current marker uses only the authenticated profile ID, avatar and overlay roles are generated from existing tokens, selection and profile switching still work, and loading sets `aria-busy`. Browser-review all five themes at 375px and 1280px, including local Current marker, both avatar appearances, profile hover without elevation, and the signing-in overlay.
- **Notes:** Split out of the broader T-08.3 scope at user direction on 2026-12-10. The existing API test asserts that `/auth/profiles/select` returns `session.user.id` equal to the selected profile `id` and that restored `/auth/session` keeps that same ID. The frontend receives `session.user.id` as `userId`, which is passed as `currentProfileId`; matching uses IDs only, never display name/email. Migrated avatar fills/text, profile-card hover border/name, the Current check-and-label marker, and selection loading overlay. Added focused source-contract tests and registered them with the frontend test script. The static `shadow-lg` on ProfilePicker's parent Card is being migrated in T-08.8; the ProfileSwitcher trigger's `shadow-xs` remains separately audited because it is a button trigger, not a static card, and no mapping is inferred. No token values or API/auth behavior changed. The user reports local automated verification and profile-card browser review succeeded; no exact test counts or measurements were supplied. T-08.7 is complete.

### T-08.8: Migrate static card elevation consumers

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-08.1
- **Files:**
  - `apps/frontend/src/components/ui/card.tsx`
  - `apps/frontend/src/App.css`
  - `apps/frontend/src/components/ProfilePicker.tsx`, `ConfigurationErrorPanel.tsx`
  - `apps/frontend/src/staticCardAndProviderMigration.test.ts`, `apps/frontend/package.json`
- **Intent:** Apply the approved `effect/card-shadow` (`0 16px 40px -20px`) to the shared Card, `.status-panel`, `.hero-panel`, `.settings-section-card`, ProfilePicker, and ConfigurationErrorPanel. Remove their `shadow-lg`, `shadow-md`, and `shadow-sm` overrides. Preserve semantic borders, layout, and existing menu/popover/dialog elevation tokens. Do not change ProfileSwitcher trigger elevation or add profile-card hover elevation.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** Run standard frontend checks; assert card consumers use the canonical card-shadow token, Dark / Orchid and High Contrast values remain fully transparent, and semantic borders remain. Browser-review representative static cards in all five themes at 375px and 1280px; confirm no hover elevation or layout changes.
- **Notes:** Added as a distinct migration task to preserve existing task IDs. The user reports local automated verification and browser review succeeded; no exact counts or measurements were supplied. T-08.8 is complete.

### T-08.9: Migrate planned-provider card presentation

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-08.1
- **Files:**
  - `apps/frontend/src/components/AiProviderCatalog.tsx`
  - `apps/frontend/src/staticCardAndProviderMigration.test.ts`, `apps/frontend/package.json`
- **Intent:** Remove planned-provider opacity reduction, use muted description text, and show the approved info-token “Planned” badge. Preserve `aria-disabled="true"` and unavailable-provider behavior; do not change provider data or connection behavior.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** Run standard frontend checks; source assertions confirm full opacity, muted descriptions, info-colored badge, and preserved disabled/unavailable semantics. Browser-review planned and available providers in all five themes at 375px and 1280px.
- **Notes:** Added as a distinct migration task to preserve existing task IDs. The user reports local automated verification and browser review succeeded; no exact counts or measurements were supplied. T-08.9 is complete.

### T-08.6: Remove superseded legacy token definitions

- **Status:** done
- **Owner:** frontend coding
- **Depends on:** T-08.2, T-08.3, T-08.4, T-08.7, T-08.8, T-08.9
- **Files:**
  - `apps/frontend/src/styles/tokens.css`, `tailwind.config.ts`, `styles/tokens.test.ts`
  - Any consumer files identified by the production source scan
  - `docs/uxd/research/0010-styling-baseline.md`
- **Intent:** Remove only legacy colors/surfaces/gradient/shadow declarations explicitly superseded by this handoff after the consumer migrations are verified. Preserve the four compatibility aliases and financial status roles, all approved original and December theme roles, and the menu/popover/dialog elevations. Keep the ProfileSwitcher `shadow-xs` unchanged.
- **ADRs:** [0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md).
- **Verify:** The production-source scan across `apps/` and `packages/` is clean for retired variable references and legacy utility classes; retired Tailwind mappings and declarations are absent; preserved aliases, financial status roles, approved theme parity/value/contrast assertions, and focus-ring contracts pass. Run `git diff --check`, frontend tests, typecheck, lint, and build. Browser review is reserved for T-08.5. Do not include optional `prefers-contrast` or forced-colors work.
- **Notes:** The user reports T-08.8 and T-08.9 local automated verification and browser review succeeded. The user explicitly directed T-08.6 to begin before T-08.5. Removed the legacy color/surface/state/action, canvas-gradient, and soft-shadow declarations, their obsolete alias declarations, and related Tailwind mappings; retained four compatibility aliases, all original and December theme roles, status-positive/negative roles, and menu/popover/dialog elevations. The initial local scan found `bg-state-error` and `text-state-error` on ConfigurationErrorPanel's decorative error icon; migrated it to `bg-feedback-error-surface` and `text-feedback-error-text` with a focused assertion. The user reports corrected T-08.6 automated verification and the retired-token production-source scan succeeded; no exact final counts or measurements were supplied. T-08.6 is complete. The ProfileSwitcher trigger `shadow-xs` remains unchanged as an out-of-scope treatment.

## Risks and open items

| ID | Item | Impact | Owning agent | Blocks |
| --- | --- | --- | --- | --- |
| R-36 | T-08.2/T-08.3 had test corrections pending verification. | Resolved 2026-12-11: user reports successful local automated verification and browser review after correction. | frontend coding / user | resolved |
| R-35 | T-08.1 verification is complete. The Current profile marker required source-contract confirmation. | Resolved in T-08.7: the existing API test confirms the selected and restored session `user.id` matches the selected household profile `id`; the marker compares identifiers only. | frontend coding / user | resolved |
| R-30 | Pathfinder runtime is implemented but this environment has no command/browser execution tools. Native color-scheme remains undecided. | Run token/frontend tests, typecheck, lint, build and baseline browser checks including native controls/scrollbars before closing T-05.2; do not infer a native mode from the palette. | frontend coding / user | T-05.2 |
| R-29 | User-supplied Button 455:49 and settings 539:1232 / 539:1300 definitions resolve shared Button states and the overview surface. Generic hero treatment still lacks a matching reference. | Button and overview corrections applied; retain generic hero gradient pending its reference. Fresh automated/generated-CSS/browser verification remains required before closing T-05.1. | uxd / frontend coding | T-05.1 |
| R-31 | T-06.1 source audit found the Settings root route links used `role="tablist"`/`role="tab"` without required tab interactions. T-06.3 replaced them with routed links, and user-confirmed checks pass. | Resolved: Settings navigation semantics and keyboard behavior pass in all five themes at both target widths. | frontend coding / user | resolved 2026-11-23 |
| R-32 | T-06.2 initially lacked local baseline-diff evidence and standard check results in the review environment. | Resolved 2026-11-24: user reports complete comparison against `dad2b60716fdadf9df342405c9f7d404a0daf44a` and passing standard checks; findings and outcomes are recorded under T-06.2 and in the styling baseline. | governance / user | resolved 2026-11-24 |
| R-33 | T-07.2's originally requested UI-only scope conflicted with the approved immediate-apply and persistence flow. | Resolved 2026-11-30: user authorized the complete T-07.2/T-07.3 workflow together, preserving Help refresh. | user / uxd | resolved 2026-11-30 |
| R-34 | The implementing session had no command runner or browser for combined workflow verification. | Resolved 2026-11-30: user reports passing standard checks and browser verification at 375px and 1280px, including restoration, system changes, Help refresh, and keyboard behavior. | frontend coding / user | resolved 2026-11-30 |
| R-1 | Figma MCP was unavailable, but the user supplied direct exports and T-01.1 is complete. | No longer blocks inventory. Export limitations are captured separately in R-10. | uxd | resolved 2026-10-13 |
| R-2 | Browser/device-wide persistence is specified and the theme-preference UX flow is approved. | The user authorized T-07.2 and T-07.3 together; T-07.4 is cancelled because per-profile persistence is explicitly out of scope. | uxd / user | resolved 2026-11-30 |
| R-3 | Some Figma tokens have exact CSS syntax names; the rest use ADR 0018's deterministic flattened-path rule. | Canonical names now fixed; only exact code-syntax names may be called Figma-specified. | user / adr-architect | resolved by ADR 0018 (2026-10-13) |
| R-4 | IBM Plex hosting choice. | Self-host using `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono`, loading only exported weights; avoids third-party requests and works offline, at the cost of two dependencies. | adr-architect | resolved by ADR 0018 (2026-10-13); implement in T-03.1 |
| R-5 | Font metrics can change text wrapping; spacing changes could alter layout. | Permit natural text reflow from the Figma type styles while preserving structural layout and preventing clipping/overflow; do not change computed spacing or grid/flex structure. Verify at 375px and 1280px. | user / frontend coding | resolved by ADR 0018 (2026-10-13); verify T-03.3/T-06.2 |
| R-6 | Default theme before selector ships. | Use Light regardless of `prefers-color-scheme`; theme selection is deferred. | user | resolved by ADR 0018 (2026-10-13) |
| R-7 | ADR 0005 forbids a broad style-only rewrite merely to migrate to Tailwind; this work is an explicitly requested Figma skin swap, not a Tailwind migration. | Keep `App.css`, preserve behavior/layout, and follow the bounded visual-only scope. | user / adr-architect | resolved by user direction and ADR 0018 (2026-10-13) |
| R-8 | `tailwindcss-animate` classes in `dialog.tsx` are no-ops (plugin missing). Out of scope (motion change). | None now; recommend tech-debt entry at closeout. | closeout | none |
| R-9 | Tailwind v3 alpha modifiers (`/90`) on `var()` colors may not generate; hover states may silently not render. `bg.inverse-subtle-light` is the only exported hover-shade token, described for primary buttons and selected chips. | Prefer that exported token only for matching hover roles; do not invent other interaction-state values. | frontend coding | T-04.2 |
| R-10 | Supplied exports contain specific contrast/status/caption notes, but no complete accessibility handoff (global WCAG level, full text/background matrix, focus dimensions, keyboard, forced-colors, reduced-motion). No additional handoff was supplied with T-01.2. | Use exported criteria plus ADR 0005's general accessibility obligations; do not claim missing Figma criteria. Cross-theme audit can record this limitation. | user / uxd | T-06.1 (does not block E-02) |
| R-11 | No visual-regression tooling exists. | Use the committed pre-styling revision recorded in the baseline document and manual representative-route comparisons at 375px and 1280px; screenshots are optional review evidence unless requested. Do not add tooling for this plan. | adr-architect / user | resolved by user direction; baseline commit recorded 2026-10-14 |
| R-12 | TD-016 source-regex tests may fail on className edits in `SecurityMasterPage`. | Test churn in T-04.3. | frontend coding | none |
| R-13 | The exports contain a semantic `accent.strong` in each theme but no separate primitive palette. Its values differ between Dark / Orchid (`#C98AA8`) and Warm / Orchid (`#8F4A6C`); no shared Orchid ramp is supplied. | Do not merge theme-specific values or invent a primitive layer. | uxd | resolved by T-01.1 |
| R-14 | Foundations exports do not specify the current decorative gradients; compare against relevant page designs before deciding whether to retain or remove them. | Visual fidelity for T-04.1; does not affect token architecture or E-02. | uxd | T-04.1 |
| R-15 | Runtime identifiers were not in the Figma exports; user specified `light`, `dark-orchid`, `pathfinder`, `warm-orchid`, and `high-contrast`. | Identifier contract fixed for later selection work. | user | resolved by user direction and ADR 0018 (2026-10-13) |
| R-16 | Numeric spacing/radius values have no exported units; CSS realization and names were needed. | Use flattened token paths and append `px` to exported numeric magnitudes; preserve computed layout spacing. | adr-architect | resolved by ADR 0018 (2026-10-13) |
| R-17 | The initial T-01.3 interpretation required screenshots of every route; the user replaced this with a committed pre-styling Git baseline. | Baseline commit `dad2b60716fdadf9df342405c9f7d404a0daf44a`, source-wide audit, and user-reported manual checks of the listed routes at 375px and 1280px are recorded in `docs/uxd/research/0010-styling-baseline.md`. Screenshots are optional unless requested. | frontend coding | resolved 2026-10-14 |
| R-18 | Initial execution lacked command/browser access; the user subsequently supplied passing command results and completed the repository-wide custom-property reference search and post-E-02 representative route comparison at 375px/1280px. The UXD handoff clarification uses 4.5:1 text and 3:1 non-text thresholds while some inventory prose/metadata retains 5:1 Figma descriptions. | Contract test uses the clarified UXD acceptance thresholds without altering exported values. Preserve referenced compatibility declarations. No E-02 verification remains outstanding. | frontend coding | resolved 2026-10-15 |
| R-19 | This execution environment initially lacked package-manager, command, and browser tools; the user subsequently supplied completion evidence for dependency installation, lockfile generation, checks, build output, and local runtime font delivery. The computed-font check on body/code remains deferred to T-03.3 to avoid applying the typography early. | User-reported verification confirms package resolution, tests/typecheck/lint/build, and local self-hosting. Keep global typography application scoped to T-03.3. | frontend coding | resolved 2026-10-15 |
| R-20 | The current environment had no test runner or browser at implementation time; the user subsequently supplied passing test and representative-route verification results for T-03.2. | User reports all T-03.2 checks passed at both widths; unresolved legacy values remain unchanged. | frontend coding | resolved 2026-10-15 |
| R-21 | T-03.3 verification was pending because command and browser checks were unavailable in the implementation environment. | User-reported checks now pass: tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, `git diff --check`, and 375px/1280px route comparison with no unintended regressions. No specific natural reflow was reported. | frontend coding | resolved 2026-10-15 |
| R-22 | T-03.4 radius/elevation verification was pending because command and browser checks were unavailable in the implementation environment. | User-reported checks pass: frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, `git diff --check`, 375px/1280px route comparison, and dialog/focus behavior. Approved radius/elevation changes render as expected with no unintended regressions; unmatched static-card shadows remain. | frontend coding | resolved 2026-10-15 |
| R-23 | T-03.5 verification was pending because automated checks and browser geometry spot-checks were unavailable in the implementation environment. | User-reported checks pass: `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, and 375px/1280px representative bounding-box/geometry spot-checks. No unintended width, spacing, wrapping, clipping, overflow, or component-dimension changes were observed. | frontend coding | resolved 2026-10-15 |
| R-24 | T-04.1 verification was pending because automated checks were unavailable in the implementation environment. | User-reported `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), and production build all pass; source review confirms no hex/rgb/hsl literals remain in App.css/index.css and the diff is limited to color styling. | frontend coding | resolved 2026-10-15 |
| R-25 | T-04.2 primitive token mappings initially had a Tailwind color-key prefix mismatch that prevented requested semantic utilities from generating. | Resolved 2026-10-19: utility-neutral color keys now generate the requested classes. User reports generated CSS and Light-theme Button values, all standard checks, keyboard focus, Dialog behavior, and 375px/1280px geometry comparisons pass. | frontend coding | resolved 2026-10-19 |
| R-26 | Baseline comparison found the T-03.3 root font-size change from 16px to 14px shrank rem-based application geometry. The previous T-03.5 spacing audit and route geometry verification used that incorrect root basis. | Resolved 2026-10-19: the 16px root rem basis is preserved through `--font-size-root-legacy`, Body/Default 14px applies to `body`, and App.css exact-match spacing substitutions preserve computed lengths. The user reports fresh standard checks, computed font sizes, and 375px/1280px baseline comparison all pass. T-03.3 and T-03.5 are complete; T-04.2 remains paused independently. | frontend coding / user | resolved 2026-10-19 |
| R-27 | T-04.3's feature styling audit identifies 19 files with potential tokenization work or explicit retention dispositions, exceeding the plan's approximately ten-file task-size guidance. | Resolved 2026-10-19: the user approved splitting work into Help/Markdown (T-04.3), Dashboard/Placeholder and profile (T-04.5), Journal (T-04.6), and AI/Security Master (T-04.7). Execute only the explicitly assigned batch. | frontend coding | resolved 2026-10-19 |
| R-28 | T-04.3 Help/Markdown source changes were awaiting automated frontend checks and browser review. | Resolved 2026-10-19: user reports `git diff --check`, frontend tests, typecheck, lint (existing warnings only), production build, token-driven Markdown prose/code readability, HelpTooltip elevation/focus/link styling, HelpTopicLink hover/focus/navigation, and 375px/1280px geometry checks all pass. | frontend coding | resolved 2026-10-19 |

## Revisions

| Date | Trigger | Change |
| --- | --- | --- |
| 2026-10-12 | Initial plan | Created from user brief (no spec; override recorded). Figma not inspected — R-1. |
| 2026-10-13 | Renumbered | Moved to plan 0010 because 0009 is reserved for another feature. |
| 2026-10-13 | T-01.1 inventory | Added exported token inventory, completed T-01.1, and reconciled naming, elevation, and accessibility assumptions with the supplied files. |
| 2026-10-13 | T-01.2 architecture | Added accepted ADR 0018 and resolved token naming/units, font hosting, identifiers/default, theme boundary, and migration-alias policy. T-01.4 decisions recorded; T-01.3 baseline remains the E-01/E-02 gate. |
| 2026-10-14 | T-01.3 baseline revision | Replaced per-route screenshots as a gate with committed pre-styling revision `dad2b60716fdadf9df342405c9f7d404a0daf44a` and manual representative-route checks at 375px/1280px before and after styling. Screenshots are optional unless requested. |
| 2026-10-14 | T-01.3 source audit | Completed the source-wide static audit across `apps/frontend/src` and `packages/ui`, recording file/line findings. T-01.3/E-01 remain blocked only on manual pre-styling route verification requiring a running browser; E-02 remains pending. |
| 2026-10-14 | T-01.3 manual baseline verification | Recorded user-reported checks of the representative routes/states at 375px and 1280px against the baseline commit, including dialog behavior and keyboard focus; no notable existing layout issues were reported. Marked T-01.3 and E-01 done; E-02 remains pending and has not started. |
| 2026-10-14 | E-02 token infrastructure | Added the token/theme CSS entry files, preserved legacy visual values and aliases, mapped Tailwind theme values to CSS variables, and added the token contract test. Adjusted T-02.3 to test all exported theme inventories and the Light runtime block because adding other runtime theme blocks belongs to E-05. E-02 remains blocked pending commands, alias search, and browser verification unavailable in this environment; E-03 was not started. |
| 2026-10-14 | E-02 contrast and alias verification follow-up | Adjusted contract-test text contrast thresholds to the clarified UXD requirement of 4.5:1; kept 3:1 for documented non-text accent pairs and made no token-value changes. Inspected `App.css` but could not run the required repository-wide alias search or rerun frontend tests in this environment. Compatibility aliases remain. |
| 2026-10-15 | E-02 verification results | Recorded user-reported passing tests, typecheck, lint (6 warnings, 0 errors), production build, `git diff --check`, and browser review. Recorded completed repository-wide property-reference search; consumers remain, so compatibility declarations are retained and no aliases removed. T-02.3 and T-02.4 are done. T-02.1/T-02.2 and E-02 remain blocked only because the user's browser-review report did not explicitly confirm representative-route comparison against baseline at both 375px and 1280px. E-03 has not started. |
| 2026-10-15 | E-02 baseline comparison | Recorded user-completed representative route/state comparison against baseline commit `dad2b60716fdadf9df342405c9f7d404a0daf44a` at 375px and 1280px, including dialog and keyboard focus; no notable unintended layout changes observed. Marked T-02.1, T-02.2, and E-02 done; E-03 remains pending. |
| 2026-10-15 | T-03.1 font loading | Added Fontsource package declarations and CSS imports for the approved Sans 400/500/600 and Mono 400/500 weights, reusing existing family variables/fallbacks. T-03.1 remains blocked pending lockfile generation and required build/runtime verification, unavailable in this environment. No typography application or T-03.2 work started. |
| 2026-10-15 | T-03.1 verification | Recorded user-reported passing dependency installation, lockfile update, tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, `git diff --check`, and browser/network confirmation that all approved IBM Plex weights are locally served with no CDN. Marked T-03.1 done; T-03.2 is next. |
| 2026-10-15 | T-03.2 Light color mapping | Set the Light color scheme and mapped only the four legacy color properties marked as direct equivalents in the token inventory. Added Light export-value and compatibility-alias assertions to the token contract test. Preserved candidate/unmapped legacy values. T-03.2 remains blocked pending test and 375px/1280px browser verification unavailable in this environment; no T-03.3 work started. |
| 2026-10-15 | T-03.2 verification | Recorded user-reported passing `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), build, 375px/1280px representative-route comparisons, and dialog/focus checks. Expected changes were limited to the four mapped Light color roles, with no unintended regressions. Marked T-03.2 done; T-03.3 is next and remains pending. |
| 2026-10-15 | T-03.3 typography application | Applied existing Figma type variables to root body text, headings, code, and scoped App.css typography rules. No layout or spacing changes made. T-03.3 remains blocked pending standard frontend checks and the required 375px/1280px browser comparison, unavailable in this environment. No T-03.4 or later work started. |
| 2026-10-15 | T-03.3 verification | Recorded user-reported passing `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, 375px/1280px representative-route comparison, and dialog/focus checks. No unintended layout, overflow, navigation, control-size, or interaction regressions were observed; no specific natural reflow was reported. Marked T-03.3 done; T-03.4 is next and was not started. |
| 2026-10-15 | T-03.4 radius/elevation application | Mapped App.css card/panel, navigation, and button radii to existing shared radius tokens; applied the established dialog radius and dialog elevation utility. Retained unmatched static-card shadows and did not apply menu/popover roles without corresponding components. T-03.4 remains blocked pending frontend checks and 375px/1280px browser comparison unavailable in this environment. T-03.5 and later tasks were not started. |
| 2026-10-15 | T-03.4 verification | Recorded user-reported passing `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, 375px/1280px representative-route comparison, and dialog/focus checks. Approved radius changes and dialog elevation render as expected; no unintended layout, spacing, overflow, navigation, control-size, or interaction regressions were observed. Static cards retain `--shadow-elevation-soft` because no approved Figma role exists. Marked T-03.4 done; T-03.5 is next and was not started. |
| 2026-10-15 | T-03.5 spacing tokens | Reused the existing shared spacing custom properties and added deterministic named Tailwind spacing keys. Compared App.css rem literals against the 14px root size and exported pixel values; none computed to an exact token match, so no App.css spacing was changed. T-03.5 remained pending verification. |
| 2026-10-15 | T-03.5 verification | Recorded user-reported passing `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, and 375px/1280px representative bounding-box/geometry checks. No unintended width, spacing, wrapping, clipping, overflow, or component-dimension changes were observed. Marked T-03.5 and E-03 complete; T-04.1 is next and was not started. |
| 2026-10-15 | T-04.1 token mapping | Replaced App.css primary-button white with the canonical `--text-on-inverse` token. index.css already used its existing gradient custom property and had no raw color literals; preserved that gradient and unmatched warning/shadow values. Source review found no hex/rgb/hsl literals in either target file and no layout changes. T-04.1 remains blocked pending standard frontend checks unavailable in this environment. No T-04.2 or later task started. |
| 2026-10-15 | T-04.2 primitive token mapping | Added semantic Tailwind utilities and mapped the approved primary-button foreground/hover, Dialog scrim, and primitive focus rings to Figma tokens. Retained destructive/warning alpha styles and generic card shadow where no approved equivalent exists; Dialog elevation was already mapped in T-03.4. APIs, variants, dimensions, structure, and Radix behavior were unchanged. T-04.2 remains blocked pending automated and browser accessibility verification. No T-04.3 or later task started. |
| 2026-10-15 | T-03.3/T-03.5 regression correction | User's side-by-side comparison exposed that the 14px root font-size changed rem geometry from the 16px baseline. Preserved the 16px root basis through `--font-size-root-legacy` and applied Body/Default 14px to body text. Re-audited App.css using the correct root and mapped exact spacing matches to existing tokens; non-matching values remain. Fresh automated and browser checks remained pending; T-04.2 was paused. |
| 2026-10-15 | T-04.1 verification | Recorded user-reported passing `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), and production build. The only runtime CSS change preserves the Light-mode computed white value; unmatched gradient, warning, generic shadow, and compatibility values remain unchanged. Marked T-04.1 done; T-04.2 is next and was not started. |
| 2026-10-19 | T-03.3/T-03.5 corrective verification | Recorded user-reported passing `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings, 0 errors), production build, computed root/body sizes (16px/14px), and baseline comparison at 375px and 1280px. The application-wide shrinkage is resolved and exact-match spacing substitutions preserve their prior computed lengths. Marked T-03.3, T-03.5, and E-03 done; T-04.2 remains paused. |
| 2026-10-19 | T-04.2 resumed and role review | Resumed T-04.2 after E-03 closure. Added canonical utility mappings for the Figma primary-button background, subtle card/panel/input backgrounds, and input-border role based on export descriptions; retained scrim, button hover/foreground, and accent focus mappings. Rechecked scope against the corrected 16px root; no sizing or layout classes changed. T-04.2 remains blocked pending standard and browser accessibility verification; T-04.3 not started. |
| 2026-10-19 | T-04.2 scope confirmation | User-reported browser/source review confirmed the task updates shared UI primitives only. Feature-level raw HTML controls and legacy/custom styling are out of scope for T-04.2 and are recorded for the T-04.3 feature-component pass. T-04.2 verification remains pending; no T-04.3 implementation started. |
| 2026-10-19 | T-04.2 Tailwind utility key correction | Browser verification found Tailwind prepended the utility family to semantic color keys that already included `bg-`/`text-`, so requested Button foreground/background utilities were absent. Renamed all newly prefixed T-04.2 keys to their utility-neutral tokens while preserving CSS variable values. Required CSS-build/browser and standard checks remain pending; T-04.3 not started. |
| 2026-10-19 | T-04.2 verification | Recorded user-reported passing `git diff --check`, frontend tests (40/40), typecheck, lint (6 existing warnings and 0 errors), production build, generated semantic utility checks, Light-theme Primary Button rendering, keyboard focus, Dialog scrim/focus trap/Escape dismissal, and 375px/1280px geometry comparisons. Marked T-04.2 done; T-04.3 is next and was not started. |
| 2026-10-19 | T-04.3 audit and task split | The feature styling audit identified 19 files with potential token work or explicit retention dispositions, above the approximately ten-file threshold. Split the work into Help/Markdown, Dashboard/profile, Journal, and AI/Security Master passes. Paused before implementation for user review of the split. |
| 2026-10-19 | T-04.3 Help/Markdown tokenization | Replaced Help tooltip elevation/focus and Help link colors/hover/focus with approved semantic utilities; replaced Markdown `prose-slate` with token-driven prose colors while retaining legacy code-surface values without Figma mappings. No layout, spacing, dimensions, markup semantics, routing, or behavior changed. Verification remains pending; no later split task started. |
| 2026-10-19 | T-04.3 verification | Recorded user-reported passing `git diff --check`, frontend tests, typecheck, lint (existing warnings only), production build, Markdown prose/code readability, HelpTooltip elevation/focus/link styling, HelpTopicLink hover/focus/navigation, and 375px/1280px geometry comparisons. Marked T-04.3 done; T-04.5 is next and was not started. |
| 2026-10-29 | T-04.4 conditional editor audit | Confirmed the Journal uses a native Markdown textarea and the shared placeholder for deferred WYSIWYG; ADR 0012 and the frontend manifest confirm no editor engine or owned engine wrapper exists. No engine styles require token mapping, so cancelled T-04.4 with reason and closed E-04. T-05.1 remains pending and was not started. |
| 2026-11-23 | T-06.1 accessibility audit | Calculated the Figma-documented contrast pairs from exported values; all five themes pass the stated 5:1 text/status and 3:1 accent criteria. Source review found incomplete tab semantics on Settings root route links and found that cross-theme keyboard navigation/Dialog behavior still needs direct browser verification. Recorded results and scope limits in the styling baseline; no application code changed. T-06.1 is blocked; added T-06.3 for the Settings tab interaction model. T-06.2 was not started. |
| 2026-11-23 | T-06.3 Settings navigation semantics | Replaced the Settings root `tablist`/`tab` roles with ordinary routed navigation links, preserving all destinations and styling while explicitly retaining the active class and React Router's current-link semantics. Added server-rendered tests and registered them in the frontend test script. Automated and browser commands are unavailable here; T-06.3 remains blocked pending execution and five-theme keyboard verification. T-06.2 was not started. |
| 2026-11-23 | T-06.3 verification | Recorded user confirmation that automated checks pass and Settings navigation passes at 375px/1280px in all five themes for Tab/Shift+Tab, Enter, current-destination semantics, active styling, and visible focus. Marked T-06.3 done and resolved the Settings semantics blocker. T-06.1 remains blocked on direct workspace-navigation and Dialog keyboard checks; T-06.2 was not started. |
| 2026-11-24 | T-06.2 partial governance review | Reviewed ADR 0005/0018, recorded styling-task dispositions, token contract source, themes/tokens, global CSS, shared Button/Dialog, and selected feature/navigation components. Identified the obsolete Settings tablist selector; added focused T-06.4. The exact Git baseline diff and required frontend commands cannot be run with available tools, so T-06.2 is blocked and E-06 remains open. No application code changed; E-07 remains deferred. |
| 2026-11-23 | T-06.1 verification complete | Recorded user-confirmed cross-theme keyboard verification for workspace navigation and representative Dialog interactions in all five themes. Combined with documented contrast calculations and the resolved Settings link semantics, T-06.1 is done. T-06.2 was next and remained unstarted at that point. |
| 2026-11-24 | T-06.2 final governance closeout | Recorded user-reported full working-tree comparison against the pre-styling baseline, no unresolved governance violations, and passing `git diff --check`, 46 frontend tests, typecheck, lint (6 existing warnings, 0 errors), and production build (existing chunk-size warning only). Marked T-06.2 and E-06 complete; E-07 remains deferred pending its specification. |
| 2026-11-30 | Theme preference persistence decision | Recorded the user's browser/device-scoped persistence decision and live Match system behavior; cancelled conditional per-profile persistence T-07.4. The spec and approved UX flow remain prerequisites for T-07.3. |
| 2026-11-30 | T-07.1 theme-preference specification | Created the Ready for UXD spec and proposed UX flow; recorded the planned scaffold contract. T-07.1 is complete; T-07.2 remains pending approval and application implementation has not started. |
| 2026-11-30 | Theme-preference UX review | Approved the flow against the user-provided product direction and recorded its approved, not-implemented scaffold status. T-07.1 remains complete; T-07.2 remains the next task. No application code changed. |
| 2026-11-30 | Atomic theme-selection authorization | User authorized picker, persistence, startup restoration, and system tracking together, resolving R-33. The implementation and verification remain blocked by missing command/browser execution in this session (R-34); no application code changed. |
| 2026-11-30 | Atomic theme-selection implementation | Implemented the picker, browser-local preference controller, startup restoration, system tracking, tests, and an Appearance Help topic. Preserved Help refresh. Automated and browser verification remain outstanding under R-34; neither task is marked done. |
| 2026-12-09 | December UXD visual-role approval and T-08.1 | Preserved the supplied handoff in-repo with a separate exact-value fixture; appended E-08 without rewriting completed history. Added 21 role declarations per theme, Tailwind exposure, Body/Small Italic foundation and the card shadow token; extended token and contrast contracts. No consumer migration or legacy cleanup started. T-08.1 awaits local verification; later E-08 tasks remain pending. |
| 2026-12-09 | T-08.1 verification | Recorded user-reported passing `git diff --check`, 58/58 frontend tests, typecheck, lint (6 existing warnings, 0 errors), production build (existing chunk-size warning), exact values and theme parity, contrast, preservation assertions, and successful italic font asset inclusion. No contrast discrepancies were reported and no token values changed. Marked T-08.1 done; T-08.2 is next and remains pending/unstarted. |
| 2026-12-09 | T-08.2 feedback and validation migration | Added semantic Alert variants/icons, feedback consumer styling, aria-invalid field borders, and focused tests. Kept destructive-action styles and legacy definitions out of scope. Added HelpContentStatus and the approved Investor Profile objective-hint typography. Commands/browser checks remain pending; T-08.2 is blocked pending local verification. Assigned final migration review to T-08.5 and legacy definition cleanup to the new T-08.6; neither was started. |
| 2026-12-09 | T-08.2 verification corrections | Recorded user-reported 66/67 tests and 7 lint warnings. Updated the Alert accessibility assertion to match the valid quoted aria prop; moved `isProfileEmpty` into a dedicated helper module to avoid a component export lint warning. Production code accessibility behavior and helper behavior are unchanged. Awaiting user rerun; T-08.2 remains blocked and T-08.3 has not started. |
| 2026-12-10 | T-08.2 browser verification and T-08.3 implementation | Recorded user-reported successful five-theme feedback/validation/responsive review and confirmed the error X is an indicator, not a dismiss control. Corrected automated results remain outstanding, so T-08.2 remains blocked. Implemented the scoped T-08.3 destructive/action-accent migration and tests; profile identity/avatar/loading work is deferred to T-08.7. Awaiting local verification; no later task has started. |
| 2026-12-11 | T-08.2/T-08.3 verification and T-08.4 scope | Recorded user-reported successful corrected local verification and browser review for T-08.2/T-08.3, without adding unsupplied counts; marked both done. Began T-08.4 only, narrowed its scope to approved code-surface and gradient migrations, and documented T-08.6 cleanup candidates. No T-08.7 or later implementation started. |
| 2026-12-11 | T-08.8/T-08.9 verification and T-08.6 cleanup | Recorded user-reported successful local automated verification and browser review for T-08.8/T-08.9 without inventing counts; marked both done. Began T-08.6 before T-08.5 as explicitly directed and kept final cross-theme verification pending. Removed retired legacy declarations, obsolete alias declarations, and Tailwind mappings; retained four compatibility aliases, original and December theme roles, financial status roles, and floating-surface elevations. Added a production-source consumer scan and absence assertions. Automated execution remains pending, so T-08.6 is not complete. |
| 2026-12-11 | T-08.6 verification closeout | Recorded user-reported successful corrected local automated verification and retired-token production-source scan; no exact test counts or measurements supplied. Marked T-08.6 done. T-08.5 is the only remaining open E-08 task; no final verification or governance closeout was started. |
