# Plan 0010: Frontend styling baseline and audit

**T-07.2/T-07.3 final verification (2026-11-30):** The user reports `git diff --check`, frontend tests (55/55), typecheck, lint (6 existing warnings, 0 errors), and production build pass; the existing chunk-size warning remains. Browser checks pass at 375px and 1280px: all six options render with swatches and selected state; Help refresh remains present and functional; explicit selections apply immediately and persist across reload without an observed wrong-theme startup flash; Match system follows light/dark changes and stays stored and selected after reload; invalid stored values fall back to Light; Tab, arrow keys, Space, and visible focus work. These results supersede the pending verification notes below. T-07.2 and T-07.3 are complete.

**T-07.2/T-07.3 build correction (2026-11-30):** The user reports `git diff --check`, frontend tests (54/54), typecheck, and lint (6 existing warnings, 0 errors) pass, but production build fails in Lightning CSS on an interpolated Tailwind arbitrary-value candidate. The swatch component uses static CSS-variable classes; the candidate originated in an interpolated test assertion scanned by Tailwind. That assertion now lists static canonical classes, with a source regression assertion to reject the invalid candidate. No production component styling or behavior was changed. The correction has not been run or browser-verified here; rerun standard checks and the planned cross-theme browser checks before completing T-07.2/T-07.3.

**T-07.2/T-07.3 implementation (2026-11-30):** The user authorized implementing the picker and its persistence/startup behavior together. Preferences now contains an Appearance radio group alongside the existing Help refresh control. Theme swatches use nested canonical theme variables, not copied color literals. A synchronous head-loaded browser controller applies a validated browser-local preference before application startup, retains `system` as the stored preference, and listens for system changes while needed. Storage failures are presented in the picker. The theme preference Help topic was added. Automated tests and browser checks have not been run in this environment; both tasks remain blocked on final verification. In particular, verify pre-paint restoration, native radio keyboard/focus behavior, previews and system changes at 375px and 1280px, and the unchanged Help refresh workflow.

**T-07.2 scope review (2026-11-30):** The approved picker flow requires immediate application and browser-local saving, while the requested T-07.2-only implementation defers persistence and startup to T-07.3. The conflict is recorded as R-33 in [Plan 0010](../../plans/0010-design-token-foundation.md); no partial picker was exposed. The existing Preferences route renders Help refresh controls and those must be preserved. No styling or application code was changed.

**Status:** pre-styling baseline, source audit, and E-02 comparison complete  
**Plan task:** [T-01.3](../../plans/0010-design-token-foundation.md)  
**Architecture:** [ADR 0018](../../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md)  
**Date reviewed:** 2026-10-19
**Application source:** [`apps/frontend/src`](../../../apps/frontend/src)

## Reproducible pre-styling baseline

**Baseline commit:** `dad2b60716fdadf9df342405c9f7d404a0daf44a`

This is the committed pre-styling revision to compare against during the skin swap. At the time it was recorded, the application source had no worktree changes; only untracked token-inventory research files were present. The revision is reproducible through Git history or a detached worktree. Screenshots are optional review evidence, not a completion gate, unless a reviewer requests them.

### Manual representative-route comparison

The representative routes/states below were manually reviewed against baseline commit `dad2b60716fdadf9df342405c9f7d404a0daf44a` at 375px and 1280px on 2026-10-14 before styling and again after E-02 on 2026-10-15. The reviewer reported no notable existing layout issues and no notable unintended changes to layout structure, breakpoints, widths, spacing geometry, navigation, control dimensions, focus behavior, or overflow. Dialog behavior and keyboard focus were verified where specified. On 2026-10-19, the user reported the corrective side-by-side baseline comparison passed at both widths after restoring the 16px root basis; the prior application-wide shrinkage is no longer present. Future styling phases should check the same route/state at both widths, using the same app mode, representative data, and interaction state, and compare against the committed baseline. Focus on unintended changes to layout, wrapping, overflow, component order, responsive behavior, and interaction states; do not mistake intended color/type/radius/elevation changes for layout regressions.

| Representative route / state | Route-specific checks | 375px baseline | 1280px baseline | 375px after styling | 1280px after styling |
| --- | --- | --- | --- | --- | --- |
| Authenticated workspace shell + Dashboard `/workspace/dashboard` | Logo, welcome text, profile switcher, primary navigation, and placeholder panel remain in order; mobile does not clip header controls; desktop navigation/content columns remain unchanged. | Verified; no notable issue observed | Verified; no notable issue observed | Verified; no notable unintended change | Verified; no notable unintended change |
| Journal populated day editor `/workspace/journal?mode=day&date=<date-with-entry>` and review table `/workspace/journal?mode=month&month=<month-with-entries>` | Scope/mode controls, date input, editor, preview, save/actions retain dimensions and order; editor remains resizable; month table keeps its existing horizontal-scroll behavior and row actions stay reachable. | Verified; no notable issue observed | Verified; no notable issue observed | Verified; no notable unintended change | Verified; no notable unintended change |
| Help landing `/help` and a real Help topic `/help/<active-help-key>` | Group cards preserve order and breakpoint behavior; topic title, status message, Markdown headings/links/tables/code, and return link remain readable and do not overflow. | Verified; no notable issue observed | Verified; no notable issue observed | Verified; no notable unintended change | Verified; no notable unintended change |
| Settings Investor Profile form `/workspace/settings/profile` | Summary/edit form, labels, radio/checkbox groups, textareas, preview controls, feedback, and save/cancel actions preserve structure; keyboard focus stays visible and fields remain usable at narrow width. | Verified; no notable issue observed | Verified; no notable issue observed | Verified; no notable unintended change | Verified; no notable unintended change |
| Security Master populated list `/workspace/security-master?status=active` | Filters keep existing responsive arrangement; results retain horizontal scrolling rather than compressing/overlapping columns; links and status remain visible. | Verified; no notable issue observed | Verified; no notable issue observed | Verified; no notable unintended change | Verified; no notable unintended change |
| Open Security Master delete Dialog from a populated detail `/workspace/security-master/<existing-id>` | Dialog overlay and content remain on-screen; title/actions readable; focus is contained and visible, Escape dismisses, and the destructive action remains distinguishable. | Verified; dialog behavior and keyboard focus checked; no notable issue observed | Verified; dialog behavior and keyboard focus checked; no notable issue observed | Verified; dialog and keyboard focus behavior; no notable unintended change | Verified; dialog and keyboard focus behavior; no notable unintended change |
| Placeholder `/workspace/portfolio` and NotFound (use an unmatched path such as `/not-a-route`) | Status/placeholder content and action remain in order; no text, links, or buttons are clipped or obscured. | Verified; no notable issue observed | Verified; no notable issue observed | Verified; no notable unintended change | Verified; no notable unintended change |
At both widths and on the same routes after styling, verify: no change to page or component order, grid/flex structure, breakpoints, column widths, margins/padding/gaps, or control dimensions; no unexpected wrapping that clips content, horizontal overflow, or inaccessible controls; route navigation and focus order remain intact; visible keyboard focus; dialogs retain overlay, focus containment, Escape dismissal, and usable actions. Intended colors, typefaces, radii, and shadows may differ. Record the result per row and note any natural font-metric text reflow without treating it as layout approval. `HelpTooltip` is included in the source audit, but no mounted route usage was identified in the reviewed route/component tree; do not fabricate a route state for it.

The E-02 comparison against the pre-styling commit is complete for the representative routes/states at both viewport widths, including dialog and keyboard-focus behavior. No notable unintended layout or interaction changes were observed.

### T-05.4 High Contrast runtime implementation

The High Contrast runtime block was added under `data-theme="high-contrast"` using the exported Figma inventory in [design-tokens.json](../flows/design-tokens.json) without inventing non-exported values. The block preserves the same semantic token names and direct compatibility aliases used by the other theme blocks and keeps shared elevation tokens unchanged. On 2026-11-23, the user confirmed automated checks pass and browser QA passes at 375px and 1280px across representative routes, shared controls, hover/focus/selected/disabled states, native controls, and scrollbar behavior. No theme-specific `color-scheme` was added. T-05.4 is verified complete; E-05 is complete at 4/4 themes. T-06.1 started on 2026-11-23; see its audit findings below.

### T-06.1 Cross-theme accessibility audit (2026-11-23)

This audit distinguishes the explicit requirements recorded in the supplied export metadata from broader accessibility criteria. It does not assert full WCAG conformance. Contrast ratios below were calculated from the exact exported sRGB hex values using relative luminance, with the Figma-described pairings and thresholds. Only those documented pairings are claimed as verified; this is not a full text/background matrix.

| Theme | `text.primary` / `text.secondary` on `bg.highlight` (minimum; Figma ≥5:1) | Positive / negative status text on matching subtle chip (minimum; Figma ≥5:1) | `accent.strong` on page / subtle / selected (minimum; Figma ≥3:1) |
| --- | ---: | ---: | ---: |
| Light | 7.81:1 | 5.78:1 | 18.24:1 |
| Dark / Orchid | 7.60:1 | 5.77:1 | 5.25:1 |
| Pathfinder | 7.73:1 | 5.50:1 | 5.22:1 |
| Warm / Orchid | 5.80:1 | 5.15:1 | 5.72:1 |
| High Contrast | 12.47:1 | 8.22:1 | 9.85:1 |

All explicit Figma pairings pass their stated 5:1 / 3:1 criteria in all five themes. The existing token contract test asserts 4.5:1 for the text/status pairs, reflecting the separate UXD clarification recorded in Plan 0010 R-18; that test threshold is weaker than the export descriptions. The exact exported values nevertheless pass the stricter 5:1 criteria in this audit. The contract test should not be described as asserting the export's 5:1 threshold.

Source review confirms workspace primary navigation uses named `<nav>` landmarks and ordinary `NavLink` anchors, which are reachable with native Tab/Shift+Tab and activate with Enter; `.nav-link:focus-visible` specifies a 2px `accent.strong` outline. Shared Button uses a 2px `ring-ring` focus-visible ring, and Tailwind maps `ring` to `var(--accent-strong)`; Settings focus styling uses the same accent. The established focus treatment therefore consumes the theme token whose contrast passes the explicit 3:1 backgrounds above. Previous user-reported browser QA covered theme-specific visual focus/hover/selected/disabled states, including the 2026-11-23 High Contrast check. Keyboard traversal was not independently exercised in a browser during this audit.

**T-06.3 correction and verification:** The root Settings controls are routed destinations, not an in-page tab widget. [SettingsShell.tsx](../../../apps/frontend/src/SettingsShell.tsx) now exposes them as ordinary links within the existing labelled navigation landmark, removes `tablist`/`tab` roles, and uses React Router `NavLink` current-destination semantics. Active links retain the existing `.nav-link.active` visual treatment; URLs, destinations, layout, focus CSS, and router history behavior are unchanged. Server-rendered assertions cover navigation semantics, current-link state, destinations, and nested Your AI current-section behavior. On 2026-11-23, the user confirmed automated checks pass and browser verification in all five themes at 375px and 1280px: Tab/Shift+Tab works, Enter activates destinations, current destination semantics are present, active styling is preserved, and focus-visible treatment is clear. The Settings semantics blocker is resolved; no arrow-key tab behavior was added.

The shared Dialog is built on Radix Dialog primitives, with a tokenized scrim/surface and semantic title/description. On 2026-11-23, the user confirmed direct keyboard verification across all five themes: representative Dialog traversal and control focus are clear, and Enter/Escape behavior passes for the existing implementation.

Connection states in the reviewed AI settings UI include text labels/group headings and status/error messages in addition to color. The current reviewed routes do not render investment gain/loss figures; the export's separate rule to pair gains with ▲/`+` and losses with ▼/`−` therefore has no current live data presentation to validate and remains a requirement for any future gain/loss UI.

| Audit area | Finding |
| --- | --- |
| Export-documented contrast pairs | Pass for all five themes at the exact thresholds shown above. |
| Theme focus token and visible focus styling | Source-confirmed; user-reported browser QA confirms clear visible focus in all five themes. |
| Workspace navigation | Pass: user-reported Tab/Shift+Tab traversal, Enter activation, current-route styling, and visible focus in all five themes. |
| Settings root sections | Pass: ordinary routed-link semantics and current destination state; automated checks and user-reported keyboard/focus/active-state browser verification pass across all themes at both viewport widths. |
| Your AI Settings subnavigation | Uses native navigation links rather than tab roles; source structure is appropriate. |
| Dialog | Pass: user-reported keyboard traversal and visible control focus in all five themes; Enter/Escape behavior works as expected. |
| Non-color status/gain/loss cues | Connection state is text-labeled; no current gain/loss figures were found in reviewed routes. Figma sign/triangle pairing remains a future-surface requirement. |
| Broader WCAG considerations | Not comprehensively evaluated; no overall conformance claim is made. |

T-06.1 is complete based on the export-pair calculations and user-reported direct browser verification across all five themes. The Settings ARIA mismatch was resolved as routed navigation. No broader tab-widget or arrow-key behavior was added. This audit does not claim full WCAG conformance; T-06.2 is a separate governance review, completed on 2026-11-24 as documented below.

### T-06.2 Governance and styling-drift review (2026-11-24, partial)

Reviewed [ADR 0005](../../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md), [ADR 0018](../../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md), Plan 0010 migration notes/exceptions, `tokens.test.ts`, all five runtime blocks (as represented in `themes.css`), shared token definitions, `index.css`, `App.css`, and selected shared Button/Dialog, Settings, navigation, Investor Profile, Journal, and AI connection sources.

**Concrete drift identified:** `App.css` still contains `.settings-tabs [role='tablist'] { margin: 0; }`. T-06.3 correctly removed the `tablist` role because these are routed links, so this selector no longer matches the current markup. It is an obsolete no-op styling rule; remove only this selector under focused task T-06.4, without adding replacement layout styling.

**T-06.4 cleanup:** Removed the obsolete `.settings-tabs [role='tablist'] { margin: 0; }` rule from `App.css`, with no replacement rule. Source inspection confirms the Settings navigation in `SettingsShell.tsx` contains ordinary routed links and no `tablist` role, and `App.css` contains no remaining `[role='tablist']` selector. No other selector or styling changed. T-06.2 remains blocked pending the baseline diff and requested automated commands; T-06.2 was not resumed by this cleanup.

Within the files reviewed, the five runtime themes use the same semantic token vocabulary and the contract-test source explicitly compares theme token sets and exact exported values. The test source also guards against `focus-visible:ring-accent-strong` / `focus:ring-accent-strong`, verifies the shared `ring` mapping, and enumerates current legacy surface/text utility exceptions. Current production CSS uses focus outlines/rings backed by `accent.strong`; the different CSS outline and Tailwind ring mechanisms are intentional implementations of that same token, not separate colors. No theme-specific component branch or routing/data/API logic change was identified in the limited source samples reviewed. This is not a substitute for the unrun tests or a repository-wide diff audit.

Legacy raw/compatibility colors noted during this partial review—including informational/educational blue, generic success/error/warning states, the code surface, and the canvas decorative gradient—are previously documented unmapped exceptions. Their semantic roles are not established by Figma exports, so they are intentionally preserved rather than guessed. No duplicate runtime theme block or new competing styling system was apparent in the inspected sources. The contract test's parity assertion is source-inspected only; it was not executed in this environment.

**Verification limitation at the initial partial review:** This execution environment has file-view/edit tools but no command runner. The exact source diff against baseline commit `dad2b60716fdadf9df342405c9f7d404a0daf44a` and the commands below were not run in that review:

```sh
git diff --check
corepack pnpm --filter @portfolio-engineering/frontend test
corepack pnpm --filter @portfolio-engineering/frontend typecheck
corepack pnpm --filter @portfolio-engineering/frontend lint
corepack pnpm --filter @portfolio-engineering/frontend build
```

In the resumed review below, the user reported running these commands but did not provide pass/fail outcomes. T-06.2 remains blocked until the full baseline comparison and exact check outcomes are available, and any resulting findings are resolved or explicitly accepted. This task did not inspect or begin E-07.

### T-06.2 resumed governance review (2026-11-24)

The review resumed after T-06.4. Source inspection confirms the obsolete `.settings-tabs [role='tablist']` rule is removed, with no remaining `[role='tablist']` selector in `App.css`; Settings remains ordinary routed navigation. No application code was changed during this review.

The five `themes.css` blocks were inspected alongside `tokens.css`, `index.css`, `tailwind.config.ts`, and `tokens.test.ts`. The runtime blocks visibly share the same 29 semantic color properties and four established compatibility aliases; shared elevation definitions remain in `tokens.css`, not duplicated per theme. The contract test asserts theme-token parity and exact exported values, checks the shared ring mapping to `accent.strong`, and restricts identified residual surface/text utilities to documented legacy exceptions. These test assertions were source-inspected but not executed here. Existing informational/status/code/gradient literals remain as previously documented exceptions without an authoritative semantic mapping; they are not classified as migration drift.

No new concrete governance violation was identified in the bounded source review. The complete styling-related diff against baseline commit `dad2b60716fdadf9df342405c9f7d404a0daf44a` could not be inspected with the available file-view/edit tools. Consequently, this review cannot conclusively rule out migration-introduced raw colors, theme-specific hard-coded component colors/branches, layout or structure changes, routing/data-flow/behavior changes, or other obsolete styling outside the inspected sources. The user reports that the standard frontend checks were run; pass/fail results were not included and could not be independently retrieved:

```sh
git diff --check
corepack pnpm --filter @portfolio-engineering/frontend test
corepack pnpm --filter @portfolio-engineering/frontend typecheck
corepack pnpm --filter @portfolio-engineering/frontend lint
corepack pnpm --filter @portfolio-engineering/frontend build
```

At the time of this resumed-review entry, T-06.2 remained blocked pending the baseline comparison and check outcomes. That blocker was resolved by the final local verification recorded below; T-06.4 was complete and E-07 had not started.

### T-06.2 final governance closeout (2026-11-24)

The user reports a complete comparison of the current working tree against pre-styling baseline commit `dad2b60716fdadf9df342405c9f7d404a0daf44a`. This review includes the later T-06.3 Settings navigation semantics, Help semantic-token correction, and T-06.4 obsolete-selector cleanup.

**Governance findings:**

- No migration-introduced routing or URL changes, state/data-flow changes, or component behavior changes.
- No grid/flex-direction, breakpoint, or structural changes. Spacing substitutions preserve their previous computed geometry where applicable; Figma typography and radius changes are intentional styling-foundation changes, not layout drift.
- No component-level theme branching and no new hard-coded production TS/TSX color literals. Theme-specific runtime definitions remain centralized in the shared theme layer.
- Settings remains native routed navigation. Its obsolete `[role='tablist']` CSS rule was removed under T-06.4.
- Help topic-card hover uses `border.subtle` and `bg.selected`, not legacy action-primary blue.
- Previously documented legacy styling exceptions without authoritative semantic mappings remain intentionally preserved.

No unresolved styling-governance violations remain. The user reports these standard checks pass: `git diff --check`; frontend tests 46/46; typecheck; lint with 6 existing warnings and 0 errors; production build with only the existing >500 kB chunk-size warning. T-06.2 is done and E-06 is complete at 4/4. T-06.4 remains complete. E-07 theme selection/persistence was not started and remains deferred pending its specification.

### T-03.2 Light-color comparison

T-03.2 applies the Figma Light colors through four direct legacy-variable mappings in the Light theme block: primary text `#334155` → `#121212`, muted text `#475569` → `#6B6B6B`, page background `#f8fafc` → `#FFFFFF`, and subtle border `#dbe4f0` → `#D9D9D9`. Candidate and unmapped legacy roles remain unchanged.

### T-03.3 typography application

The global typography application uses the existing Figma-derived CSS variables in `index.css` for body text, `h1`, `h2`, and `code`, and in `App.css` for `.eyebrow`, `.user-details dt`, `.nav-group h3`, `.nav-link.active`, `.settings-metric-value`, and `.settings-metric-label`. The active navigation link retains its existing weight through the Body/Strong weight token. IBM Plex Sans is used for body/headings/labels; IBM Plex Mono is used for code/data styles. Both retain the configured fallback stacks.

**Regression discovered:** Comparing the exact pre-styling baseline commit side-by-side revealed that T-03.3 had set `:root` font-size to Body/Default's 14px. Baseline uses a 16px root font shorthand, and changing the root size altered the `rem` basis across the application, shrinking rem-based geometry. Earlier T-03.3 verification therefore does not establish layout preservation.

**Correction:** `:root` now uses `--font-size-root-legacy: 16px`, preserving the baseline rem basis without a literal font-size in `index.css`; `body` receives Body/Default's 14px size and existing IBM Plex family/weight/line-height/letter-spacing tokens. Figma typography tokens continue on headings, code, and the listed shell styles. This retains 14px body typography without redefining the root rem unit. The 16px compatibility value records the existing pre-styling basis; it is not a Figma typography token.

**Verification status:** Complete based on the user's 2026-10-19 report: `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings and 0 errors), production build, and side-by-side baseline comparisons at 375px and 1280px all passed. Computed root and body font sizes are 16px and 14px, respectively, and the user confirmed the application-wide shrinkage is gone and rem geometry is restored. No specific natural text reflow observation was supplied; the comparison passed without a reported clipping, overflow, or structural regression. Earlier checks made against the regressed root basis are superseded.

### T-03.4 radius and elevation application

App.css uses the existing shared radius properties by documented role: cards use `--radius-lg` (10px), hero/status/settings panels use `--radius-xl` (12px), and navigation links/buttons use `--radius-md` (6px). The established Dialog primitive uses `--radius-xl` and `shadow-elevation-dialog`, which resolves to the shared `--elevation-3-dialog` value. No menu or popover primitive/role was identified for applying the other elevation tokens. The existing `--shadow-elevation-soft` remains on static hero, status, and settings section cards because those roles do not match an exported floating-surface elevation; no legacy shadow was guessed or removed. Compatibility aliases remain in place.

The intended visible differences are updated corner curvature on the mapped App.css surfaces and the Figma dialog shadow/radius. No spacing, dimensions, layout structure, routing, content, or behavior were changed.

**Verification status:** Complete based on the user's report: `git diff --check` passed; frontend tests passed (40/40); typecheck passed; lint passed with 6 warnings and 0 errors; production build passed; representative-route comparison passed at 375px and 1280px; dialog behavior and keyboard focus passed. Approved radius changes and dialog elevation render as expected. No unintended layout, spacing, overflow, navigation, control-size, or interaction regressions were observed. Static cards retain `--shadow-elevation-soft` because no approved Figma elevation role exists.

### T-03.5 spacing-token publication

The shared spacing tokens were already present in `tokens.css` at the exported values: `--space-2`, `--space-4`, `--space-8`, `--space-12`, `--space-16`, `--space-20`, `--space-24`, `--space-32`, `--space-40`, `--space-48`, and `--space-64`. Tailwind exposes matching named spacing keys mapped to those properties; legacy Tailwind keys remain unchanged.

**Audit correction:** The prior spacing audit incorrectly used a 14px root size because of the T-03.3 regression. With `--font-size-root-legacy: 16px`, exact matches were identified and replaced in `App.css`: `0.25rem` (4px)→`--space-4`, `0.5rem` (8px)→`--space-8`, `0.75rem` (12px)→`--space-12`, `1rem` (16px)→`--space-16`, `1.25rem` (20px)→`--space-20`, `1.5rem` (24px)→`--space-24`, `2rem` (32px)→`--space-32`, `3rem` (48px)→`--space-48`, and `4rem` (64px)→`--space-64`. Computed lengths are unchanged under the 16px root. Non-matching values such as `0.35rem`, `0.4rem`, `0.45rem`, `0.6rem`, `0.65rem`, `0.8rem`, `0.9rem`, and `1.1rem` remain literal. Existing layout dimensions expressed in rem (for example, workspace column widths) were not treated as spacing-token candidates.

**Verification status:** Complete based on the user's 2026-10-19 report: `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings and 0 errors), production build, and side-by-side baseline comparisons at 375px and 1280px passed. The user confirmed the exact-match substitutions preserve their prior computed pixel lengths under the 16px root. Earlier geometry checks made against the regressed root basis are superseded.

### Root-size regression correction and verification gate

The application source now preserves the committed baseline's 16px root rem basis using `--font-size-root-legacy` in `tokens.css`; the Figma Body/Default 14px size applies to `body`, not `:root`. The exact-match `App.css` spacing substitutions above reference existing exported spacing tokens, so their computed lengths match the original rem values with the corrected root. No page layout, dimensions, breakpoints, component structure, or behavior was intentionally changed in this correction.

The user supplied fresh verification on 2026-10-19: `git diff --check`, frontend tests (40/40), typecheck, lint (6 warnings and 0 errors), production build, computed root/body sizes of 16px/14px, and passing side-by-side comparisons against the baseline at 375px and 1280px. T-03.3 and T-03.5 are complete. T-04.2 remains paused and was not resumed.

### T-04.1 App.css/index.css color literal mapping

In `App.css`, the primary button's literal white text color now uses the approved canonical `--text-on-inverse` variable. Its Light theme value is `#FFFFFF`, so the current computed appearance is preserved while the value follows the Figma semantic token. `index.css` already routes the page gradient through `--gradient-canvas-accent`; no raw color literal remained there, and no edit was needed.

The radial gradient remains unchanged because Foundations do not supply a gradient equivalent (R-14). Unmatched warning roles, generic shadows, and other existing values are also retained rather than guessed. Source review found no hex/rgb/hsl color literals in either target stylesheet; the only code change is the primary button text color declaration, with no layout properties changed.

**Verification status:** Complete based on the user's report: `git diff --check` passed; frontend tests passed (40/40); typecheck passed; lint passed with 6 warnings and 0 errors; production build passed. The runtime CSS change replaces a literal white with `--text-on-inverse`, which resolves to the same `#FFFFFF` in Light mode. Source review confirms no hex/rgb/hsl literals remain in App.css or index.css. The gradient, warning, generic shadow, and compatibility values lacking an approved Figma mapping remain unchanged.

### T-04.2 reusable UI primitive token mappings

Tailwind exposes canonical utilities for `bg-inverse`, `bg-subtle`, `bg-scrim`, `bg-inverse-subtle-light`, `text-on-inverse`, `border-muted`, and `accent-strong`; the existing `ring` utility also resolves directly to `--accent-strong`. Button's default variant uses the exported primary-button background/foreground and hover roles. Card and Dialog surfaces, plus Input, Select, and Textarea backgrounds, use `bg.subtle` as described for cards, panels, and inputs; the three controls use the documented input-border `border.muted` role. Button, Input, Select, and Textarea focus rings use `accent.strong`. DialogOverlay uses `bg-scrim`; DialogContent uses the approved dialog elevation and radius from T-03.4. CopyButton inherits Button's styles.

The Light theme therefore changes primary-button fill to `bg.inverse`, applicable card/panel/control surfaces to `bg.subtle`, and control borders to `border.muted`; the dialog scrim, hover, and focus colors use their exported roles. These are color-only changes. The corrected root remains 16px; no rem-based size, spacing, geometry, component variant, prop, markup, layout class, or behavior was changed.

The destructive button's white foreground and `/90` hover remain because no approved on-error or destructive-hover token is exported. Button outline/secondary/ghost surfaces remain on existing compatibility tokens without an exact exported role. Alert's positive/negative/warning alpha-border treatments and existing `dark:` variant declarations remain unchanged: warning has no Figma token or approved role mapping. Card's generic `shadow-elevation` remains because its legacy shadow has no matching exported elevation role. Dialog's Radix structure/behavior and animation classes are unchanged.

**Tailwind utility naming correction:** Browser review found the Tailwind color keys included the utility prefixes (for example, `bg-inverse`, `text-on-inverse`), causing Tailwind to generate `bg-bg-inverse`/`text-text-on-inverse` rather than the requested classes. Changed the keys to `inverse`, `on-inverse`, `subtle`, `scrim`, and `inverse-subtle-light`, preserving each canonical CSS variable value. The `border-muted` and `accent-strong` keys are correct for `border-border-muted` and `ring-accent-strong`; `ring` continues to map focus utilities to `--accent-strong`.

**Verification status:** Complete based on the user's 2026-10-19 report: `git diff --check`, frontend tests (40/40), typecheck, lint (6 existing warnings and 0 errors), and production build passed. Generated CSS contains the expected semantic Button, surface, scrim, and border utilities; the shared Primary Button renders correctly with Light-theme tokens; keyboard focus passes; Dialog scrim, focus trapping, and Escape dismissal pass; and representative geometry comparisons pass at 375px and 1280px. T-04.2 is complete. The feature-level/raw-control audit remains deferred to T-04.3.

The user confirmed by browser/source review that T-04.2 updates shared UI primitives only. Feature-level controls implemented with raw HTML elements and legacy/custom styling remain outside this task and are reserved for the T-04.3 feature-component pass. T-04.3's planned scope is to re-run the feature styling audit and replace approved literal color/shadow classes with semantic token classes, including tokenizing Markdown prose; preserve grid behavior and layout; and watch the TD-016 source-regex tests in `SecurityMasterPage.test.tsx`.

### T-04.3 Help/Markdown tokenization

`MarkdownViewer` replaces `prose-slate` with `prose`; Tailwind typography colors for body, headings, lead text, links, emphasis, counters, bullets, rules, quotes, captions, and table borders resolve through canonical text/border tokens. Code and preformatted code foreground/background retain the existing `--color-text-strong` and `--color-surface-code` compatibility roles because no Figma code-surface token exists. The non-empty Markdown panel background uses `bg.subtle`; the empty state retains `bg-surface-muted` because no direct Figma equivalent is established.

`HelpTooltip` uses `accent.strong` for keyboard focus, `text.link` for Learn more, and the shared `elevation.2-popover` shadow for its anchored tooltip. Its existing surface remains because no exact Figma popup background role is established. `HelpTopicLink` uses `bg.subtle` for its card surface, `bg.selected` for the exported hover/selected-row background role, `text.link` for link text, and `accent.strong` for focus. Its action-colored hover border remains unmatched. Raw button/link semantics, markup, dimensions, spacing, navigation, and behavior are unchanged.

**Verification status:** Complete based on the user's 2026-10-19 report. `git diff --check`, frontend tests, typecheck, lint (existing warnings only), and production build passed. Markdown token-driven prose styling and code/preformatted readability passed; HelpTooltip elevation, focus, and link styling passed; HelpTopicLink hover, focus, and navigation passed; 375px and 1280px geometry comparisons passed. Existing compatibility styling remains where no approved Figma token exists. T-04.5–T-04.7 have not started.

The user reports that the representative route comparison against baseline commit `dad2b60716fdadf9df342405c9f7d404a0daf44a` passed at 375px and 1280px, including dialog and keyboard-focus behavior. Expected changes were limited to the four Light color roles; no unintended layout, overflow, navigation, control-size, or interaction regressions were observed.

The user also reports these T-03.2 checks passed: `git diff --check`; frontend tests (40/40); typecheck; lint (6 warnings, 0 errors); and production build.

### E-02 verification results

The user reports the following E-02 checks passed:

- Frontend tests.
- Frontend typecheck.
- Frontend lint (6 warnings, 0 errors).
- Frontend production build.
- `git diff --check`.
- Browser review: application renders as expected with no obvious unintended visual changes.

The user also completed a repository-wide CSS custom-property reference search. It confirmed that legacy compatibility properties are still consumed, including legacy `--color-*`, spacing/radius, and `--shadow-elevation-soft` properties in `tailwind.config.ts`, `index.css`, and `App.css`. Therefore, the zero-reference condition for alias removal is not satisfied; retain the compatibility declarations and do not remove them.

Route inventory was checked against [`scaffoldRoutes.ts`](../../../apps/frontend/src/scaffoldRoutes.ts), [`App.tsx`](../../../apps/frontend/src/App.tsx), and [`SettingsShell.tsx`](../../../apps/frontend/src/SettingsShell.tsx). The actual Journal page takes precedence over the scaffold placeholder at the same path. The Settings root redirects to Your AI; include its tab routes and subroutes rather than capturing the redirect as a separate page.

## Static styling audit

This is a source-wide static styling review of `apps/frontend/src` and the shared `packages/ui` package, including global styles, Tailwind configuration, route/page components, feature components, and reusable UI primitives. Findings below give source file and line references and identify either a Figma-token candidate or a non-mapping. This static audit is distinct from the completed pre-styling browser checks recorded above.

| Source / line(s) | Existing styling | Migration target / disposition |
| --- | --- | --- |
| [`index.css`](../../../apps/frontend/src/index.css) 7–34 | Legacy color palette (`#334155`, `#0f172a`, `#475569`, `#f8fafc`, `#dbe4f0`, `#fff`, `#eef2ff`, `#e2e8f0`, indigo, green, amber, red, rgba action tint) plus legacy aliases `--text`, `--bg`, `--accent`, etc. | Use the crosswalk in [`design-tokens.json`](../flows/design-tokens.json). Direct candidates include `text.primary`, `text.muted`, `bg.page`, `border.subtle`; several surface/action/state roles remain unmatched or candidates only. Preserve unmatched declarations as documented migration exceptions under ADR 0018. |
| `index.css` 34–42, 83–90 | `16px/1.5` system-ui root typography; code uses platform monospace; `h1`/`h2` use `clamp()` sizes; code padding/radius/colors are literals or legacy vars. | E-03 type tokens/IBM Plex. Preserve dimensions and compare wrapping; use mono family token for code. |
| `index.css` 49–55 | Body radial indigo gradient with literal rgba color. | No Foundations gradient token; compare Figma page designs in R-14/T-04.1 before retaining/removing. |
| [`App.css`](../../../apps/frontend/src/App.css) 1–303 | Shell, panels, navigation, settings, cards, and button rules use legacy color/shadow vars; numerous literal radius/spacing/font values. Hero and overview cards have gradients (about 19–26 and 195–202); button text includes literal white (about 290). | Migrate only mapped color roles; retain exceptions where no exact token exists. Radius/type may use exported values in their planned phases; spacing may change only if computed geometry remains identical. Gradients remain T-04.1 decision. |
| [`tailwind.config.ts`](../../../apps/frontend/tailwind.config.ts) 1–42 | Tailwind 3.4 active. Color/shadow map to legacy vars; font stacks are system/mono; named spacing and radii are hard-coded; `darkMode: ['class']`. | Tailwind consumes canonical CSS vars (ADR 0018); avoid competing palette/scales. `darkMode` is not the theme mechanism and class-based dark branches should be removed only within authorized visual migration, not replaced with theme-slug branches. |
| [`App.tsx`](../../../apps/frontend/src/App.tsx) ~437–550 | Workspace shell combines `App.css` classes with layout utilities (`flex`, `gap-5`, `min-w-0`, `flex-shrink-0`, `ml-4`, `flex-1`). Session states use status panel classes. | Color styling resides in `App.css`; preserve every layout utility and component order. Shell is covered in manual baseline checks. |
| [`components/ui/button.tsx`](../../../apps/frontend/src/components/ui/button.tsx) 7–25 | Semantic color classes plus `text-white`, `bg-action-primary/90`, `bg-state-error/90`; focus uses `ring-ring` and `ring-offset-background`. | `text.on-inverse` is a candidate for foreground; `/90` hover value has no export match except narrowly applicable `bg.inverse-subtle-light`. `ring-ring` and `ring-offset-background` are unresolved Tailwind color utilities (no corresponding config keys); map focus to `accent.strong` and an approved offset surface. |
| [`components/ui/input.tsx`](../../../apps/frontend/src/components/ui/input.tsx) 11–20; [`select.tsx`](../../../apps/frontend/src/components/ui/select.tsx) 9–19; [`textarea.tsx`](../../../apps/frontend/src/components/ui/textarea.tsx) 9–18 | Semantic border/surface/text classes, fixed Tailwind size/padding, focus rings keyed to `action-primary`, `ring-offset-background`. | Keep primitives and dimensions. Review focus color against `accent.strong`; `ring-offset-background` is undefined. Do not migrate sizing/spacing absent geometry equivalence. |
| [`components/ui/card.tsx`](../../../apps/frontend/src/components/ui/card.tsx) 8–66 | Semantic border/surface/text and `shadow-elevation`; radii, spacing, typography are Tailwind defaults/literals (`rounded-lg`, `p-6`, `space-y-*`, `text-sm`). | Retain reusable UI API. Migrate shadow/radius and type only under relevant plan tasks; preserve spacing geometry. |
| [`components/ui/alert.tsx`](../../../apps/frontend/src/components/ui/alert.tsx) 6–30 | Default uses semantic vars; destructive/success/warning use state colors and alpha border; each has a `dark:` class branch. | Figma has positive/negative status, no warning token. Do not invent warning mapping. Component must remain theme-agnostic; preserve explicit non-color status communication. |
| [`components/ui/dialog.tsx`](../../../apps/frontend/src/components/ui/dialog.tsx) 13–48 | Overlay `bg-black/50`; content `shadow-lg`, fixed radius; `animate-in`/`animate-out` family. | Overlay candidate `bg.scrim`, content elevation `elevation.3-dialog`; animation utilities are unrelated existing no-ops per R-8. Preserve geometry and Radix behavior. |
| [`components/ui/copy-button.tsx`](../../../apps/frontend/src/components/ui/copy-button.tsx) 1–93 | No direct color values; delegates visual variant/focus to Button; live status uses `sr-only`. | Covered by Button token migration; preserve status announcement and focus behavior. |
| [`components/HelpTooltip.tsx`](../../../apps/frontend/src/components/HelpTooltip.tsx) 38–58 | Semantic colors, `shadow-lg`, fixed `w-64` and offsets; focus `ring-ring`. | Elevation candidate `elevation.1-menu` or `.2-popover` based on Figma use; preserve width/position. Unresolved focus class needs token mapping. |
| [`components/HelpTopicLink.tsx`](../../../apps/frontend/src/components/HelpTopicLink.tsx) 9–20 | Semantic colors, fixed rounded/padding/type; focus `ring-ring`; hover uses `action-primary`. | Canonical semantic colors/radius/type; resolve focus color. Preserve link hit-area size and layout. |
| [`components/MarkdownViewer.tsx`](../../../apps/frontend/src/components/MarkdownViewer.tsx) 18–42 | Empty and filled states use semantic surface/text, but filled content adds `prose prose-slate` (hard-coded palette/type); `min-h-48`, break/overflow/padding classes. | Replace prose palette with token-driven typography/color under T-04.3; keep Markdown structure, overflow, min-height, and padding unchanged. |
| [`components/HelpGroup.tsx`](../../../apps/frontend/src/components/HelpGroup.tsx) 9–20; [`HelpContentStatus.tsx`](../../../apps/frontend/src/components/HelpContentStatus.tsx) 18–20 | Semantic border/surface/text; hard-coded Tailwind radius/spacing/type scale. | No literal color mapping issue. Retain layout; typography/radius use tokens in planned migrations. |
| [`components/ConfigurationErrorPanel.tsx`](../../../apps/frontend/src/components/ConfigurationErrorPanel.tsx) 19–67 | Semantic colors mixed with alpha modifiers (`border-state-error/30`, `bg-state-error/10`, `bg-surface-emphasis/50`), `shadow-lg`, fixed text sizes. | Verify alpha utilities against variable colors; surface-emphasis remains unmapped; select only approved error/status and dialog/card elevation. Preserve spacing. |
| [`components/EmptyProfileAlert.tsx`](../../../apps/frontend/src/components/EmptyProfileAlert.tsx) 50–72 | Hard-coded amber palette, icon emoji, `shadow-sm`; close action has no explicit focus-visible ring. | No Figma warning token. Requires semantic warning treatment without color-only meaning; verify keyboard focus visibility. Do not invent palette values. |
| [`components/ProfilePicker.tsx`](../../../apps/frontend/src/components/ProfilePicker.tsx) 143–225 | `shadow-lg`, alpha action classes (`bg-action-primary/10`, `bg-state-error/10`, `bg-surface-default/80`), `text-white`; selection button uses `focus:outline-none` without explicit focus-visible ring; hover `shadow-md`. | Map colors only when semantically matched; alpha/highlight shades lack general export equivalents. Restore a visible focus treatment using `accent.strong`; choose shared elevation by use. Preserve grid/sizing. |
| [`components/ProfileSwitcher.tsx`](../../../apps/frontend/src/components/ProfileSwitcher.tsx) 61–111 | `text-white`, `bg-action-primary/10`, `shadow-xs`, plus semantic classes. `shadow-xs` is not in Tailwind 3.4's default shadow scale and no custom `xs` entry exists. | Use `text.on-inverse` if verified; alpha remains unresolved unless exact exported role matches. Replace `shadow-xs` only with a mapped elevation or retain as an explicit exception; preserve profile dialog geometry. |
| [`components/DeleteProfileDialog.tsx`](../../../apps/frontend/src/components/DeleteProfileDialog.tsx) 93–172 | Uses shared Dialog, Alert, Input, Button; local card borders/surface/text use semantic utilities and fixed spacing. | Inherits Dialog/Alert/primitive findings; no additional literal palette. Retain confirmation/error hierarchy and focus behavior. |
| [`components/AiConnectionForm.tsx`](../../../apps/frontend/src/components/AiConnectionForm.tsx) 126–185 | Uses shared Input/Select/Button; errors `text-state-error`, help text `text-text-muted`; layout uses grid/flex gap utilities. | Reuse semantic status aliases only where mapping approved; preserve form structure and gaps. |
| [`components/AiConnectionList.tsx`](../../../apps/frontend/src/components/AiConnectionList.tsx) 43–79, 144–236 | Semantic surface/border/text; success/error statuses use legacy state utilities; shared Dialog/Button used for destructive action. | Success/error are candidate matches to Figma positive/negative; verify meanings before aliasing. Preserve text status cues and state labels. |
| [`components/AiProviderCatalog.tsx`](../../../apps/frontend/src/components/AiProviderCatalog.tsx) 22–72 | Semantic muted text and shared Card/Button; planned cards use `opacity-70`. | No direct palette literal. Preserve disabled/planned text as well as opacity so state is not conveyed by opacity alone. |
| [`components/JournalReviewTable.tsx`](../../../apps/frontend/src/components/JournalReviewTable.tsx) 62–139 | Semantic table colors; hover `surface-emphasis` (legacy/unmapped role); checkbox uses `accent-action-primary` and focus `ring-offset-background`. Width/truncation/overflow utilities are layout behavior. | Preserve table dimensions and horizontal scrolling. Resolve surface-emphasis separately; make checkbox focus use approved accent and offset tokens. |
| [`components/JournalAnalysisPanel.tsx`](../../../apps/frontend/src/components/JournalAnalysisPanel.tsx) 275–500 | Semantic color classes; warning border uses `state-warning/50`, statuses use success/error vars; shared Markdown viewer and primitives. | No Figma warning mapping; success/error candidate mappings only. Keep warning meaning non-color-only and Markdown token migration consistent. |
| [`JournalPage.tsx`](../../../apps/frontend/src/JournalPage.tsx) 770–890, 1010–1145, 1285–1408 | Repeated `text-white` on primary/selected controls; action/surface alpha or opacity states (`hover:opacity-90`, `bg-opacity-10`); literal Tailwind type/radius; editor uses hard-coded focus action ring and inline user-adjustable `height`. | Replace fixed white and opacity colors only with semantically approved tokens; error/success feedback can map to negative/positive after checking Figma intent. Preserve editor resize/storage behavior, all sizing, responsive preview grid, and state cues. |
| [`InvestorProfilePage.tsx`](../../../apps/frontend/src/InvestorProfilePage.tsx) 151–230, 260–452 | Literal palette classes `text-red-500`, `text-green-600`, `text-gray-700/600/500`, `bg-gray-50`, `text-blue-600`; old `btn`, `input`, `text-input`, `select-input`, `textarea-input` classes; native controls have no explicit visible focus classes here. | Replace literal palette with semantic tokens only after meaning-mapping; positive/negative are candidates, neutral fields map by Figma text/surface roles; no Figma info/warning token. Check legacy class definitions (not present in the reviewed global/Tailwind setup) and keyboard focus. Preserve form controls and spacing. |
| [`AccountSettingsPage.tsx`](../../../apps/frontend/src/AccountSettingsPage.tsx) 133–199; [`SettingsShell.tsx`](../../../apps/frontend/src/SettingsShell.tsx) 1–48 | Shared primitives and `.status-panel`/`.actions-row` shell; mostly semantic colors plus Tailwind spacing/type. | No separate raw palette finding; inherits card/alert/button migration. Preserve tab route order and layout. |
| [`YourAiPage.tsx`](../../../apps/frontend/src/YourAiPage.tsx) 38–106, 160–402; [`components/HelpRefreshControl.tsx`](../../../apps/frontend/src/HelpRefreshControl.tsx) 47–86 | Semantic text/status utilities, shared primitives, `settings-*` rules in App.css; refresh failure uses warning Alert. | Map state colors only to approved semantics; warning remains unresolved. Keep status announcements and component behavior. |
| [`SecurityMasterPage.tsx`](../../../apps/frontend/src/SecurityMasterPage.tsx) 40–60, 200–367 | Mostly semantic classes; `text-text-danger` is not defined in Tailwind's configured color keys (there is `state-error`, not `text-danger`); status/error styling uses `.error-panel`; fixed table min-width and horizontal scrolling. | Replace undefined utility with an approved semantic negative token. Preserve responsive overflow and form geometry. Shared Dialog/inputs carry their own findings. |
| [`PlaceholderPage.tsx`](../../../apps/frontend/src/PlaceholderPage.tsx) 1–130; [`NotFoundPage.tsx`](../../../apps/frontend/src/NotFoundPage.tsx) 1–28; [`SettingsPage.tsx`](../../../apps/frontend/src/SettingsPage.tsx) 1–10 | Use App.css status/placeholder/action classes, no additional literal palette. | Covered by `App.css` mappings; keep placeholder content and layout unchanged. |
| [`packages/ui/src/NotYetImplemented.tsx`](../../../packages/ui/src/NotYetImplemented.tsx) 27–55 | Shared package hard-codes amber backgrounds/borders and gray text; `focus:ring-action-primary` uses a configured color, but it has no `focus-visible` gate. | No exact warning/info token; define disposition without inventing a theme value. Preserve visible focus (consider keyboard-visible focus state) and shared API/layout. |

### Existing semantic CSS variable inventory

The legacy variables are defined in [`index.css`](../../../apps/frontend/src/index.css) 7–33 and cross-referenced in `existingTokenMapping` in [`design-tokens.json`](../flows/design-tokens.json):

| Existing variable(s) | Audit disposition |
| --- | --- |
| `--color-text-primary`, `--color-text-strong`, `--color-text-muted` | `--color-text-primary` and `--color-text-muted` have direct Figma candidates `--text-primary` and `--text-muted`. `--color-text-strong` maps only as a candidate to `text.primary`; validate use in hierarchy before aliasing. |
| `--color-bg-canvas`, `--color-border-subtle` | Direct candidates for `bg.page` and `border.subtle`. |
| `--color-surface-default` | Candidate for `bg.subtle`; validate semantic use across cards, inputs, and panels before aliasing. |
| `--color-surface-emphasis`, `--color-surface-muted`, `--color-surface-code` | No direct equivalent established in the exports. Retain as documented temporary exceptions until a design decision exists. |
| `--color-action-primary` | Candidate for `bg.inverse` (Figma describes primary buttons); validate all link/focus/action usages before aliasing. |
| `--color-action-primary-soft` | No direct equivalent established. |
| `--color-state-success`, `--color-state-error` | Semantic candidates for `status.positive` and `status.negative`; deterministic CSS names per ADR 0018, because Figma did not supply CSS syntax names. Confirm meaning/context before migration. |
| `--color-state-warning` | No warning token in Figma Foundations; do not alias to positive or negative. |
| `--shadow-elevation-soft` | No equivalent single generic shadow. Figma supplies menu, popover, and dialog levels separately; migrate by component role only. |
| `--text`, `--text-h`, `--text-muted`, `--bg`, `--border`, `--panel-bg`, `--hero-bg`, `--detail-bg`, `--code-bg`, `--accent`, `--success-border`, `--warning-border`, `--error-border`, `--shadow` | Compatibility aliases currently refer to the preceding legacy variables. Keep only while consumers remain; remove after a zero-reference check. Their presence is not a separate semantic token system. |

The audit also reviewed all visual-bearing source under `apps/frontend/src` and `packages/ui/src`. Remaining route/component styling not called out as a separate palette finding uses the existing semantic Tailwind keys and/or the `App.css` shell classes; its Tailwind size, spacing, radius, typography, and overflow utilities are still migration-sensitive. Preserve their computed geometry under the no-layout-change rule. UI source files reviewed include `AccountSettingsPage.tsx`, `App.tsx`, `HelpLandingPage.tsx`, `HelpRefreshControl.tsx`, `HelpTopicPage.tsx`, `InvestorProfilePage.tsx`, `JournalPage.tsx`, `NotFoundPage.tsx`, `PlaceholderPage.tsx`, `SecurityMasterPage.tsx`, `SettingsPage.tsx`, `SettingsShell.tsx`, `YourAiPage.tsx`, and all `.tsx` files under `components/` and `packages/ui/src/`.

### Existing visual values without an established Figma mapping

These are explicit non-mappings in the inventory and must not be guessed during E-02:

- `--color-surface-emphasis`, `--color-surface-muted`, and `--color-surface-code`.
- `--color-action-primary-soft`.
- `--color-state-warning`.
- `--shadow-elevation-soft` as a single generic shadow. Figma supplies separate menu, popover, and dialog elevations.
- Existing indigo radial/card gradients; no gradient foundation token is present.
- Tailwind `slate`, `gray`, `amber`, `red`, `green`, `white`, and `black` palette classes outside the token map.

The exact legacy-variable mapping and candidate status are recorded in `existingTokenMapping` in [`design-tokens.json`](../flows/design-tokens.json); this audit does not promote candidates to approved equivalences.

## E-02-relevant follow-up

1. The representative-route comparison against the committed baseline at 375px and 1280px is complete for E-02. Repeat the comparison after later visual phases; screenshots remain optional unless requested by a reviewer.
2. Resolve only mappings required for each later phase. Unmatched legacy roles may remain documented compatibility declarations under ADR 0018; do not assign approximate Figma tokens merely to make the crosswalk look complete.
3. Keep gradient fidelity (R-14/T-04.1), alert/warning semantics, and full accessibility criteria scoped to their later decisions.

## Verification and task disposition

### T-05.3 Warm / Orchid verification complete (2026-11-16)

User confirms automated checks pass. Cross-theme Help interaction verification passes in Light, Dark / Orchid, Pathfinder and Warm / Orchid: topic-card hover border follows `border.subtle`, hover surface remains `bg.selected`, Help links use `text.link`, and focus-visible uses `ring-ring` / `accent.strong`. Warm / Orchid browser QA otherwise passes at 375px and 1280px, including native controls and scrollbar using the existing default browser scheme. Warm / Orchid retains no theme-specific `color-scheme`. These results supersede the pending verification entries below. T-05.3 is done; E-05 is 3/4 complete. T-05.4 High Contrast is next but remains pending and has not started. This completion update changes documentation only.

### Warm / Orchid Help interaction correction (2026-11-16)

Audited Help landing topic cards (`HelpTopicLink`) and interactive Help topic-page links. The blue hover border came from `hover:border-action-primary`, backed by the legacy root `--color-action-primary: #4f46e5`; no `ring-action-primary` class was present. The exported handoff defines `border.subtle` as the token for dividers/card edges but does not define a separate Help hover-border token or a Help-specific hover border value. Mapped the card hover border to `hover:border-border-subtle`; the existing `hover:bg-selected` continues to provide the hover surface. This avoids inventing an interaction color or globally remapping the action token.

Changed `HelpTopicLink` from `hover:border-action-primary` to `hover:border-border-subtle`, retaining its `focus-visible:ring-ring` (accent.strong). In `HelpTopicPage`, replaced `text-action-primary` with semantic `text-text-link` for the Back, Return, and GitHub issue links, and ensured all three expose focus via `focus-visible:ring-ring`. Added a source contract test asserting these mappings and rejecting legacy action-primary classes in those components. No layout, markup structure, dimensions, routing, or behavior changed.

Automated/browser verification remains pending; command/browser tools are unavailable here. Run frontend tests, typecheck, lint, build, and `git diff --check`. Browser-verify Help topic hover/focus in Light, Dark / Orchid, Pathfinder, and Warm / Orchid; confirm border/subtle, selected surface, link text, and ring follow each active theme and no blue action color appears. Check keyboard navigation and geometry remain unchanged. T-05.3 is not complete; T-05.4 has not started.

### Warm / Orchid Settings navigation hover/focus correction (2026-11-16)

Audited `SettingsShell` tabs and their `.settings-tabs .nav-link` styles. The legacy `--color-action-primary: #4f46e5` is defined at `:root`, but no Settings navigation selector references it; no action-primary Tailwind utility is used by these tabs. The existing active and focus rules already use canonical `--accent-strong`. The hover rule used compatibility alias `--color-border-subtle` for its outline, while its surface already used canonical `--bg-selected`.

Added Settings-tab-specific hover/active/focus declarations so the hover border and focus/selected indicator use `--accent-strong`, the hover/selected background uses `--bg-selected`, and selected/focused text uses `--text-primary`. The focus outline remains 2px with 2px offset. No solid accent fill, structure, layout, dimensions, routing or component behavior changed. Extended source contract assertions for the exact selectors.

Verification is pending; command/browser tools are unavailable here. Run frontend tests, typecheck, lint, build and `git diff --check`. Browser-check Settings tabs in Warm / Orchid, then Light, Dark / Orchid, and Pathfinder: hover/focus/selected indicators and text should resolve to each theme's own tokens, with no legacy blue. Confirm keyboard focus and layout are unchanged. T-05.3 remains incomplete; do not begin T-05.4.

### T-05.3 Warm / Orchid implementation (2026-11-16)

Added `[data-theme="warm-orchid"]` to `themes.css` with all 29 semantic colors from the Warm / Orchid export in [the token inventory](../flows/design-tokens.json), including the exact exported scrim alpha and icon references as aliases. Included the four previously approved compatibility aliases, and extended the token contract to validate exact values, aliases and token-set parity alongside Dark / Orchid and Pathfinder.

No theme-specific `color-scheme` was set. Shared elevation, layout, spacing, routing, component logic/markup, and unmatched roles remain unchanged. Automated and browser verification are pending: run `git diff --check`, frontend tests, typecheck, lint and production build; review representative routes, shared controls, focus/hover/selected/disabled states and 375px/1280px geometry under `data-theme="warm-orchid"`. Inspect native controls and scrollbar separately before deciding the native scheme. T-05.3 remains incomplete; T-05.4 has not started.

### T-05.2 Pathfinder verification complete (2026-11-16)

User confirms frontend `git diff --check`, tests, typecheck, lint and production build pass. Browser QA passes with `data-theme="pathfinder"` across representative routes and shared controls, including focus, hover, selected and disabled states at 375px and 1280px. Native controls and scrollbar render appropriately using the existing Light/default browser color scheme; Pathfinder retains no theme-specific `color-scheme`. T-05.2 is done; E-05 is 2/4 complete. T-05.3 Warm / Orchid is next but remains pending and has not started.

### T-05.2 Pathfinder implementation (2026-11-10)

Added `[data-theme="pathfinder"]` to `themes.css` with all 29 canonical colors from the Pathfinder entry in [the exported inventory](../flows/design-tokens.json). Icon references remain aliases to the corresponding text properties; the scrim uses the exact exported alpha. Included only the four established compatibility aliases (`--color-text-primary` to `--text-primary`, `--color-text-muted` to `--text-muted`, `--color-bg-canvas` to `--bg-page`, `--color-border-subtle` to `--border-subtle`), matching the existing themes. No component, layout, spacing, routing, shared elevation or unmatched legacy-role changes.

The runtime contract test now checks Dark / Orchid and Pathfinder through the same export/variable-set/alias assertions. It preserves the approved Dark native mode and requires Pathfinder's color-scheme declaration to remain absent. Default Light native mode is currently effective for Pathfinder; that is not a confirmed Pathfinder native-mode decision. Browser-owned native controls and scrollbars must be checked separately before setting a mode.

Automated/browser tools are unavailable here. Verification pending: `git diff --check`, frontend tests (including the token contract), typecheck, lint and production build. Set the root `data-theme` to `pathfinder` manually; inspect representative baseline routes (Dashboard, Help/Markdown, Journal, profile/settings, Your AI and Security Master), Button default/hover/focus/disabled states, Input/Select/Textarea/Card/Dialog, HelpTooltip, selected navigation and keyboard focus. Verify text/caret/selection readability, dialog scrim and focus behavior, native controls and scrollbars separately, preserved interactions and geometry at 375px/1280px, and Light/Dark regression spot-checks. T-05.2 remains incomplete pending verification; E-05 remains 1/4 complete. Warm / Orchid, High Contrast and theme switching have not started.

### T-05.1 final verification complete (2026-11-10)

The user confirms frontend tests, typecheck, lint and production build pass on the current implementation. Final Dark / Orchid browser QA passes after the `color-scheme: dark` correction, including the browser-native scrollbar and native controls, as well as app-authored surfaces, text, navigation, Button states and focus/hover states. This supersedes the pending verification recorded below. T-05.1 is complete; E-05 is 1/4 complete. T-05.2 Pathfinder is the next recommended task but remains pending and has not started. No application changes were made for this completion update.

### T-05.1 final native color-scheme decision (2026-11-10)

User-reported final Dark / Orchid browser QA passes app-authored surfaces, text, navigation, Button states, focus/hover and native controls; the remaining Light scrollbar is browser-owned. Applied approved `color-scheme: dark` in `[data-theme="dark-orchid"]`. Default/Light retains `color-scheme: light` in `themes.css`. Removed only the duplicate `color-scheme: light` from the later `index.css` `:root` rule, which otherwise wins at equal specificity and prevents the Dark declaration from taking effect.

Updated the token contract to require Dark `color-scheme: dark`, include it in the runtime declaration allowlist, retain the Light assertion and reject global native-mode overrides in `index.css`. Canonical token values, layout and feature behavior are unchanged. This supersedes earlier notes requiring Dark native mode to remain unset. Unmatched decorative/code/status roles remain retained; the final QA report does not authorize inventing their mappings.

No command runner or browser tool is available: frontend tests/build have not been run, and post-change native scrollbar/control rendering remains to be confirmed. Run `corepack pnpm --filter @portfolio-engineering/frontend test` and `corepack pnpm --filter @portfolio-engineering/frontend build`; inspect computed root color-scheme and scrollbar/native controls in Dark and Light. T-05.1 remains incomplete pending successful verification; T-05.2 has not started.

### T-05.1 legacy Dashboard Secondary correction (2026-11-01)

Applied the user-confirmed Figma Button 455:49 Secondary mapping to `.secondary-button`: default `--bg-subtle`, `--text-primary`, `--border-muted`; enabled hover `--bg-selected`; disabled `--bg-disabled`, `--text-disabled`, `--border-muted`. The existing shared 2px `--accent-strong` focus outline and offset remain unchanged. This supersedes earlier notes retaining the legacy secondary background. Padding, radius, border width, dimensions, markup, disabled/click behavior, `.primary-button`, routing and `color-scheme` are unchanged. Added contract assertions for all Secondary states and existing focus styling. Tests and browser checks cannot be executed with the available tools: run frontend tests and `git diff --check`, then verify Dashboard Open Training Hub default/enabled-hover/disabled/keyboard-focus states in Light and Dark / Orchid and unchanged geometry/interactions. T-05.1 remains incomplete; T-05.2 has not started.

### T-05.1 selected navigation correction (2026-11-01)

The user supplied [Figma Settings nav item 632:5474](https://www.figma.com/design/4ffzXpXtH6B9JEAzZtSzmW/Portfolio-operating-system-Wireframes?node-id=632-5474): selected background is `bg.selected`, text is `text.primary`, and selection indicator / focus ring use `accent.strong`.

`SettingsShell` horizontal tabs, `WorkspaceShell` sidebar links, and `YourAiPage` section links all use React Router `NavLink` with `nav-link`; Router applies `active` for the genuinely selected route. Updated only `.nav-link.active`: `--color-action-primary-soft` background becomes `--bg-selected`, `--color-action-primary` border becomes `--accent-strong`, and existing `--text-primary` foreground remains. The existing 1px border is the selection indicator, not a solid accent fill. Added `.nav-link:focus-visible` with a 2px `--accent-strong` outline and 2px offset; outline does not affect geometry. The active rule follows hover so selected borders remain accent-colored on hover.

No markup, route matching, dimensions, spacing, font weight, layout or component behavior changed. Non-navigation action colors remain unchanged. Added source contract assertions for selected background/border and focus outline/offset; existing primary-text assertion remains. Commands/browser verification are unavailable here: run standard frontend checks and inspect selected/hover/keyboard-focus states in Light and Dark / Orchid on Settings tabs, sidebar and AI subnav, plus navigation and 375px/1280px geometry. T-05.1 remains incomplete; generic hero reference and fresh verification remain pending. No `color-scheme` changes or T-05.2 work.

### T-05.1 supplied Button and settings references (2026-11-01)

The user supplied the authoritative state mappings from [Figma Button 455:49](https://www.figma.com/design/4ffzXpXtH6B9JEAzZtSzmW/Portfolio-operating-system-Wireframes?node-id=455-49) and the flat settings-surface role from [Account Settings 539:1232](https://www.figma.com/design/4ffzXpXtH6B9JEAzZtSzmW/Portfolio-operating-system-Wireframes?node-id=539-1232) / [AI settings 539:1300](https://www.figma.com/design/4ffzXpXtH6B9JEAzZtSzmW/Portfolio-operating-system-Wireframes?node-id=539-1300). These supplied definitions supersede the corresponding Button/overview blockers in the preceding audit; no independent Figma fetch was performed in this environment.

| Shared Button variant | Default / focus | Hover | Disabled |
| --- | --- | --- | --- |
| `default` (Primary) | `bg.inverse`, `text.on-inverse` | `bg.inverse-subtle-light`, `text.on-inverse` | `bg.disabled`, `text.disabled` |
| `secondary`, `outline` (existing bordered secondary presentation) | `bg.subtle`, `border.muted`, `text.primary` | `bg.selected`, `border.muted`, `text.primary` | `bg.disabled`, `border.muted`, `text.disabled` |
| `ghost` | transparent, `text.primary` | `bg.selected`, `text.primary` | transparent, `text.disabled` |

Focus retains `focus-visible:ring-2 focus-visible:ring-ring` (2px `accent.strong`) and the existing offset. Approved variants override inherited disabled opacity with `disabled:opacity-100` so disabled tokens render without the legacy 50% blend; destructive/link variants retain existing styling. Secondary had no box-model border: its `border.muted` stroke is an inset 1px box shadow to preserve intrinsic width, padding and dimensions while composing with Tailwind focus rings. Outline keeps its existing 1px border width. No size variants, props, slot/ref handling or interaction logic changed.

`tailwind.config.ts` adds only consumers for existing `--bg-disabled` / `--text-disabled` properties (`bg-disabled` / `text-text-disabled`); no token values changed. `tokens.test.ts` removes Button from the residual utility allowlist and adds exact state/size/focus mapping assertions.

`YourAiOverviewPage` explicitly renders `settings-section-card settings-overview-card` for Connection overview, establishing the supplied AI settings-section role. Only `.settings-overview-card` replaces the Light-only linear gradient with flat `--bg-subtle` and `--border-subtle`; its inherited border width, radius, shadow, padding and layout stay unchanged. Generic `.hero-panel` has no matching reference and retains its gradient. Legacy `.secondary-button` is outside this bounded shared-primitive/settings correction and remains unchanged, as do the other documented code/alpha/status/action exceptions. No `color-scheme` changes or T-05.2 work.

Verification remains pending because command/browser tools are unavailable. Run `git diff --check`, frontend tests, typecheck, lint and build. Inspect emitted disabled background/text, secondary inset stroke, hover and `focus-visible:ring-ring` CSS. In Light and Dark / Orchid, check default/hover/keyboard-focus/disabled Primary, Secondary, Outline and Ghost (including disabled opacity, secondary border persistence and caller overrides), unchanged destructive/link behavior, and AI overview's flat surface/border. Compare button dimensions and overview geometry at 375px/1280px; verify clicks, form submission, disabled behavior and `asChild` navigation. T-05.1 remains incomplete pending this verification and unresolved hero treatment.

### T-05.1 remaining active utility audit (2026-11-01)

Reviewed the baseline route render tree in `App.tsx`, its Help/Journal/Settings/Security Master pages, feature components, shared primitives, global styles, and shared planned-feature component. The following are component-specific substitutions backed by `colorTokenMetadata` in [the exported handoff](../flows/design-tokens.json), not global legacy aliases.

| Files / roles | Legacy utility replaced | Semantic mapping / basis |
| --- | --- | --- |
| `HelpGroup`, `HelpContentStatus`, empty `MarkdownViewer`, Delete Profile details, Journal analysis disclaimer/helper panels, Journal table header | `bg-surface-muted` | `bg-subtle` / `bg.subtle`: cards/panels/inputs |
| `AiConnectionList`, `HelpTooltip`, hosted profile badge, Journal loading/error/day panels and textarea | `bg-surface-default` | `bg-subtle` / `bg.subtle`: cards/panels/inputs; error text/borders unchanged |
| Local `ProfileSwitcher` trigger | `bg-surface-default`, `hover:bg-surface-muted` | `bg-subtle`, `hover:bg-selected`: profile surface and hover |
| Full-page `ProfilePicker`, `ConfigurationErrorPanel` wrappers | `bg-surface-muted` | `bg-bg-canvas`: existing approved page-background alias resolves to `bg.page` |
| Journal scope/mode/download controls and their existing inactive/disabled surface branches | `bg-surface-muted`, scope/download `hover:bg-surface-emphasis` | `bg-subtle`, `hover:bg-selected`: control surfaces and hover; primary/pressed mappings, opacity and state logic unchanged |
| Journal table rows and Security Master list/detail rows | `hover:bg-surface-emphasis` / `hover:bg-surface-muted` | `hover:bg-selected`: hover/selected-row role |
| Default shared Alert | `bg-surface-default` | `bg-subtle`: panel; destructive/success/warning variants unchanged |
| Help group/topic headings, profile picker title/form labels, Delete Profile primary details/label, Journal page/date/week headings and labels, Journal table headings, analysis label/result heading, Account Settings primary details, shared Dialog title | `text-text-strong` | `text-text-primary`: established primary-content/heading role through the approved `--color-text-primary` alias |

Focus class spellings were corrected from `focus-visible:ring-accent-strong` to `focus-visible:ring-ring` in Button, Input, Select, Textarea, HelpTooltip, HelpTopicLink, ProfilePicker, JournalPage, JournalReviewTable, InvestorProfilePage, EmptyProfileAlert, remaining Security Master list/edit-state links, and shared `NotYetImplemented`. The Journal textarea's existing `focus:` gate was preserved while changing `focus:ring-accent-strong` to `focus:ring-ring`. Ring width, offsets, and all other state/behavior classes are unchanged. `tailwind.config.ts` already maps `ring` to `var(--accent-strong)` and scans both frontend and shared UI sources.

**Remaining active exceptions and blockers:**

- Shared Button Outline retains `bg-surface-default hover:bg-surface-muted`; Secondary retains `bg-surface-muted text-text-strong hover:bg-surface-emphasis`; Ghost retains `hover:bg-surface-muted hover:text-text-strong`. Primary is already mapped. No Figma Button state/variant definition was available in the Foundations handoff; Figma tools are unavailable here. Obtain the actual Button component handoff before mapping these variants. The generic token descriptions alone are not used to guess those state mappings.
- `.secondary-button` retains `--color-surface-default` for the same missing secondary-button reference; its existing primary-text mapping remains.
- `.hero-panel` and `.settings-overview-card` retain their linear gradients using `--color-surface-default` / `--color-surface-emphasis`. R-14 already requires a page-design reference, and no Figma Dark / Orchid screenshot/component reference is accessible here. A flat replacement or themed gradient cannot be asserted from Foundations. The body radial gradient using `--gradient-canvas-accent` remains the documented unmatched decorative role.
- `ProfilePicker` retains `bg-surface-default/80` on its signing-in overlay: no approved alpha-surface role; opacity/compositing is not invented.
- `ConfigurationErrorPanel` retains `bg-surface-emphasis/50 text-text-strong` in its code/configuration example. Code foreground/background, including global CSS and Markdown typography pre/code roles, are intentionally unchanged.
- Generic action colors, active-nav alpha fill, avatar action/alpha styling, status/error/warning palettes, shared planned-feature amber panels, and unmatched shadows remain unchanged. No global legacy aliases or canonical values changed. `color-scheme` remains unchanged.

Two TD-016 source assertions in `SecurityMasterPage.test.tsx` now expect `hover:bg-selected`; they retain the exact surrounding row/layout classes and all behavioral assertions. `tokens.test.ts` now recursively audits production TSX in frontend/shared UI for obsolete focus class spellings and restricts residual target utilities to the three documented files (Button, configuration code example, and profile signing-in overlay). This is a source contract, not evidence that CSS was generated.

**Verification pending:** No command runner, Figma tool, or browser tool is available here. Run the token/source audit test, frontend tests, typecheck, lint, production build and `git diff --check`. Inspect emitted `focus-visible:ring-ring` and `focus:ring-ring` selectors for `--tw-ring-color: var(--accent-strong)`; do not report regenerated CSS as passing until built and inspected. Compare Light and Dark / Orchid at 375px/1280px on Dashboard/placeholder, Help groups/topics/empty Markdown, profile picker/switcher/delete and Investor Profile, Journal loading/error/focus/live-preview/reading/review/analysis states, Your AI, Account Settings, configuration failures, and Security Master. Verify keyboard focus, Dialog trapping/Escape, profile form/delete semantics, Journal resize/persisted height/URL state/table overflow/row actions, and unchanged geometry. Native controls and scrollbars remain separate final checks without changing `color-scheme`. T-05.1 remains blocked on the missing Figma references and all fresh verification; T-05.2 has not started.

### T-05.1 compatibility correction (2026-11-01)

Browser verification reported that the canonical Dark / Orchid block is correct but retained legacy surfaces/text cause partially Light routes and contrast loss. Added explicit Dark / Orchid aliases for the four established direct mappings: `--color-text-primary` to `--text-primary`, `--color-text-muted` to `--text-muted`, `--color-bg-canvas` to `--bg-page`, and `--color-border-subtle` to `--border-subtle`. The contract test now asserts these aliases as well as export parity.

The inventory still classifies `--color-text-strong` and `--color-surface-default` as candidates, not approved global equivalents. Component-specific mappings in earlier tasks do not approve global substitution. `--color-surface-muted`, `--color-surface-emphasis`, and `--color-surface-code` have no approved equivalents. These remain unchanged, as do action-primary/soft, generic success/error/warning, generic shadows, gradients, and dependent compatibility aliases. Remaining Light surfaces and contrast problems require approved mapping decisions; this correction alone does not establish full Dark / Orchid legibility.

T-05.1 remains blocked. No `color-scheme` change was made. Commands and browser checks could not be run here: rerun `git diff --check`, frontend tests (including the token contract), typecheck, lint, build, computed compatibility values, representative route/primitive readability and focus/hover/selected states, and 375px/1280px geometry checks. Inspect native controls and scrollbars separately. T-05.2 has not started.

### T-05.1 selector-level correction (2026-11-01)

The follow-up migration changes only role-established declarations, not global legacy values. Approval comes from `colorTokenMetadata` in [the handoff](../flows/design-tokens.json): `bg.subtle` means cards/panels/inputs, `bg.selected` means hover/selected row, and `text.primary` means headings/body.

| Selector | Previous value | Canonical value and established role |
| --- | --- | --- |
| Shared `.hero-panel, .status-panel` rule (including workspace sidebar/header) | `--color-surface-default` | `--bg-subtle`, panel surface |
| `.user-details div`, `.settings-tabs`, `.settings-metrics`, `.placeholder-grid li`, `.route-note` | `--color-surface-muted` | `--bg-subtle`, detail/navigation/metric/placeholder panels |
| `.settings-section-card` | `--color-surface-default` | `--bg-subtle`, card |
| `.nav-link:hover` | `--color-surface-muted` | `--bg-selected`, navigation-row hover |
| `.status-panel h3`, `.user-details dd`, `.nav-link.active`, `.settings-metric-value`, global `h1, h2` | `--color-text-strong` | `--text-primary`, headings and primary content/values |

The `.hero-panel` and `.settings-overview-card` gradient overrides remain unchanged and still override the shared panel/card background; their Light gradient stops can therefore remain visible. Active navigation action/alpha styling, the secondary-button legacy surface, feature-level `text-text-strong`/surface utilities outside these selectors, code foreground/background, generic shadows and warning/error roles remain unchanged. No global legacy aliases, dimensions, spacing, markup, behavior, content, or `color-scheme` changed.

A focused source contract test covers the changed selectors and preserves code styling assertions. It has not been executed: command/browser tools are unavailable. Rerun standard checks and inspect Light and Dark / Orchid computed backgrounds/headings/hover, sidebar, settings tabs/cards/metrics, placeholder cards/route notes, focus/navigation behavior, and geometry at 375px/1280px. Native controls/scrollbars remain separate checks. T-05.1 is still blocked; no T-05.2 work started.

- [x] Recorded committed pre-styling source revision `dad2b60716fdadf9df342405c9f7d404a0daf44a`.
- [x] Completed source-wide static styling audit across `apps/frontend/src` and `packages/ui`; findings include file/line locations and semantic migration dispositions.
- [x] Manual pre-styling verification of representative route/state matrix at 375px and 1280px, including specified dialog behavior and keyboard focus.
- [x] E-02 frontend tests, typecheck, lint, production build, and `git diff --check` reported passing by the user; lint reports 6 warnings and 0 errors.
- [x] Repository-wide CSS custom-property search completed; compatibility properties remain referenced and were retained.
- [x] Record E-02 post-change comparison of the representative route/state matrix against the baseline commit at both 375px and 1280px.
- [x] T-03.3/T-03.5 corrective verification: user-reported passing automated checks, computed root/body sizes (16px/14px), and side-by-side baseline comparison at 375px and 1280px on 2026-10-19.
- [x] T-04.3 Help/Markdown verification: user-reported passing `git diff --check`, frontend tests, typecheck, lint (existing warnings only), production build, Markdown and code readability, HelpTooltip focus/elevation/link styling, HelpTopicLink hover/focus/navigation, and 375px/1280px geometry comparisons on 2026-10-21. Retained unmatched/legacy styling is accepted where no approved Figma token exists.
- [x] T-04.5 Dashboard/profile verification: user-reported passing `git diff --check`, frontend tests (40/40), targeted profile tests (3/3), typecheck, lint (6 existing warnings and 0 errors), production build, generated semantic utility checks (`text.link`, `text.secondary`, `hover:bg.selected`, `focus-visible:ring-accent.strong`), Dashboard/Profile browser review, native keyboard focus, preserved interactions, and 375px/1280px geometry comparisons on 2026-10-22. The targeted profile tests passed after setting `TSX_TSCONFIG_PATH` so `tsx` loads `tsconfig.app.json`.
- T-04.5 tokenization retained warning/info palettes, generic success/error colors, alpha roles, unmatched code/surface roles, and generic shadows. Figma positive/negative status colors are described for investment gains/losses and are not used as generic UI-state mappings. `PlaceholderPage.tsx` was audited but not modified; Dashboard controls are styled in `App.css`.
- [x] T-04.6 Journal verification: user-reported passing `git diff --check`, frontend tests (40/40), typecheck, lint (6 existing warnings and 0 errors), production build, generated `bg.inverse`, `text.on-inverse`, `hover:bg.inverse-subtle-light`, and `focus-visible:ring-accent.strong` utilities, and browser checks for Journal active controls, Save default/hover/focus states, native keyboard focus, editor resizing and persisted sizing, URL-driven navigation/state, table selection and row actions, horizontal overflow, responsive preview grid, and 375px/1280px geometry on 2026-10-29. No Journal-specific UI test is listed in the frontend test script or inspected source tree; the frontend test suite passed. Intentionally retained unmatched warning/status/alpha/surface/shadow roles were accepted.
- [x] T-04.7 AI/Security Master verification: user-reported passing `git diff --check`, frontend tests (40/40), typecheck, lint (6 existing warnings and 0 errors), production build, generated `text.link`, and focus utility checks confirming `focus-visible:ring-ring` emits `ring-ring` mapped to `var(--accent-strong)`. Browser checks passed for Security Master links/focus, filters and URL behavior, return paths, table overflow and row actions, forms/validation/delete dialog, Help Refresh interactions/announcements, AI connection/provider flows, and representative 375px/1280px geometry on 2026-10-29. `text-text-danger` remains unresolved because Figma does not define a generic form-error token and `status.negative` is specifically for investment losses; no mapping was invented. Generic AI success/error states, warning styling, planned-provider opacity, and other unmatched roles remain unchanged. TD-016 test assertions were not edited; tested table/layout and behavior structures were preserved. T-04.7 is complete.
- [x] T-04.4 conditional Markdown editor audit: `JournalPage.tsx` contains a native `<textarea>` with app-authored semantic text/background/border/focus classes and app-managed resizing/persistence. WYSIWYG is deferred through shared `NotYetImplemented`; ADR 0012 and the frontend dependency manifest confirm there is no editor engine, generated editor DOM, or owned engine wrapper. No engine-specific colors, caret/selection hooks, gutter, or custom placeholder styling were found; browser-native control behavior is not an engine hook. No application changes or mappings were appropriate, and T-04.3 Markdown preview styling was untouched. T-04.4 was cancelled with reason. WYSIWYG-specific Light checks are not applicable; no browser appearance check of the existing textarea is claimed.
- T-05.1 Dark / Orchid implementation: added all 29 exported semantic colors to `[data-theme="dark-orchid"]` in `themes.css` and expanded the token contract test to assert exact export parity and that no `color-scheme` is set. Shared elevations and unmatched legacy roles remain unchanged. Automated checks and browser verification are pending; specifically inspect native controls and scrollbars separately before deciding on `color-scheme`. Do not begin T-05.2 until verification is recorded.
- [x] No-application-code-change condition for T-01.3/E-01 — satisfied; E-02 token infrastructure changes are limited to the planned CSS/Tailwind foundation.

The source-wide styling audit, pre-styling baseline checks, E-02 comparison, and T-03.2 Light-color comparison are **complete**. T-01.3, E-01, E-02, E-03, E-04, T-04.2, T-04.3, T-04.5, T-04.6, and T-04.7 are complete; conditional T-04.4 was cancelled after confirming no editor engine exists to theme. T-03.3 and T-03.5 corrective verification passed on 2026-10-19 after restoring the 16px root rem basis. The feature-level styling audit identified 19 files with potential migration or explicit retention work and was split into T-04.3 (Help/Markdown), T-04.5 (Dashboard/Placeholder and profile), T-04.6 (Journal), and T-04.7 (AI/Security Master); all four passes are verified. T-05.1 Dark / Orchid implementation is in place but automated/browser verification is pending; T-05.2 and later themes have not started.
