# Portfolio OS: visual design decisions (Dec 2026)

**Owner:** UXD (Vy)  
**Status:** Decided, ready to build  
**Figma:** [Portfolio Engineering Prototypes, Visual decisions · Dec 2026](https://www.figma.com/design/4ffzXpXtH6B9JEAzZtSzmW/Portfolio-Engineering-Prototypes?node-id=782-2)

This is the permanent in-repository copy of the UXD handoff supplied on 2026-12-09. Its values and mappings are authoritative. The corresponding machine-readable token fixture is [visual-design-decisions-2026-12.json](../flows/visual-design-decisions-2026-12.json).

## Principles and scope

- Reuse an existing role only when its meaning matches. Add a role when it does not; never map by color resemblance.
- Every new role has values for all five themes. The supplied values pass the handoff's contrast criteria.
- Color is never the only status signal: success, error, warning, and info also carry an icon or text label.
- Keep financial `status.positive`/`status.negative` separate from generic feedback roles.
- Keep the four existing compatibility aliases while consumed.
- Do not add informational text, link-action, gradient, or card-hover-elevation roles.
- Optional `prefers-contrast` and forced-colors work is explicitly outside this handoff.

## Supplied branch-audit context

The handoff's source audit identifies branch `styling-theme-foundation` at `9749c00` and reports that its five existing theme blocks match the prior Figma Theme collection; the four compatibility aliases are theme-scoped; Settings overview is already flat; and `.hero-panel` still has a gradient. The audit also notes that the remaining legacy action/state/surface/code/strong-text/gradient/shadow declarations are defined once in `tokens.css`, not overridden by each theme, leaving light indigo/slate appearances in dark and high-contrast modes. This is the reason for the specific replacements below, not authorization for broad/global substitutions.

The handoff calls out these additional consumers as part of the same decisions: `AiConnectionForm` error text; Account Settings Danger Zone title; ProfilePicker required asterisk; `App.css` sign-in error; Journal export feedback; `.authenticated-panel`, `.unauthenticated-panel`, and `.error-panel` borders; HelpTooltip and HelpRefreshControl links; and the `APP_MODE=local` line in ConfigurationErrorPanel. Security Master currently uses undefined `text-text-danger`; the validation decision below replaces it with the feedback error role.

The supplied Light-theme baseline contrast examples are: success `#22c55e` on white, 2.28:1; warning `#f59e0b` on white, 2.15:1; error `#ef4444` on white, 3.76:1; white text on destructive `#ef4444`, 3.76:1; planned-provider muted text at 70% opacity, approximately 3:1. The UXD handoff requires the new values to meet the contrast thresholds below.

## Decisions

### Informational text and actions

- Investor Profile objective hints use `--text-muted` and Body/Small Italic (IBM Plex Sans Italic, 13px, same metrics as Body/Small). No new informational text color role.
- Preview/Edit controls use `<Button variant="link">`; the link variant uses `--text-link`. No separate link-action role.
- Remove all `text-blue-600`.

### Success and error feedback

Add `feedback/success-{text,border,surface}` and `feedback/error-{text,border,surface}`. Do not reuse financial `--status-positive`/`--status-negative`.

- Alerts have a 20px icon in the corresponding feedback text color: success check, error close/X, warning alert-triangle, info circled-i. Use Lucide-style icons. The icon is required so type is not communicated by color alone.
- Invalid fields use the error border and text roles, `aria-describedby`, and `aria-invalid="true"`, including Security Master. Required asterisks use error text.
- `.authenticated-panel` uses success border; `.error-panel` uses error border.

### Warning and info

- Warning: something went wrong or will unless the user acts; not blocking.
- Info: neutral notice; nothing is wrong.
- Help refresh failure, Journal “Save this entry first,” and `.unauthenticated-panel` are warnings.
- Empty-profile prompt, Journal AI analysis disclaimer, and Coming Soon / `NotYetImplemented` are info.
- Add an `info` Alert variant. Coming Soon body uses `--text-primary`/`--text-muted`, not gray palette colors.

### Destructive actions

Add `action/destructive`, `action/destructive-hover`, and `text/on-destructive`.

- Hover is a real color step, not opacity.
- Disabled uses `--bg-disabled` and `--text-disabled`, with no faded red.
- Focus uses the shared separate 2px `--accent-strong` ring, 3px outside the button with a small gap (radius 9px), not a border on the button.
- Profile delete remains ghost: error text, with error surface on hover.
- Account Settings Danger Zone uses error border and primary text for its title; the delete button carries its own destructive color.
- High Contrast uses a light red fill with black text.

### Code and configuration examples

Add `bg/code` and `text/code`.

- Apply them to inline code, Markdown code blocks, and the startup configuration example.
- The configuration example uses code background plus `--border-subtle`; `APP_MODE=local` uses code text, not action color.
- `--color-text-strong` is not a global replacement.

### Canvas and hero decoration

- Remove the global radial gradient and `--gradient-canvas-accent`; use flat `--bg-page`.
- Remove `.hero-panel` gradient; use flat `--bg-subtle`, as for `.status-panel`.
- Do not add gradient roles.

### Profile identity, selection, and loading

Add `identity/avatar-surface`, `identity/avatar-text`, and `bg/overlay-loading`.

- Use one avatar style in ProfilePicker and ProfileSwitcher; drop the solid action-colored avatar.
- Current profile marker: 14px check icon plus “Current,” both `--accent-strong`, in Label/Small Strong, with 4px gap. Do not distinguish current by avatar fill.
- Profile-card hover changes its border to `--accent-strong`. Name remains `--text-primary`; remove action-colored hover text. Do not change elevation on hover.
- Signing-in overlay uses `bg/overlay-loading` (90%, so underlying card text does not clash with its label), a spinner, “Signing in…” in `--text-primary`, and `aria-busy="true"`.

### Other action accents

- `.eyebrow`, Journal analysis label, and Journal table checkbox accent use `--accent-strong`.
- Button link variant, HelpTooltip, and HelpRefreshControl links use `--text-link`.
- After these migrations, remove `--color-action-primary` only when it has no consumers.

### Static card elevation

Add `elevation/card`, using Figma effect style `Elevation/0 Card` and `effect/card-shadow`; the shadow shape remains `0 16px 40px -20px`.

- Dark / Orchid and High Contrast shadow color is fully transparent; card borders remain `--border-subtle`.
- Apply to `card.tsx`, `.status-panel`, `.hero-panel`, `.settings-section-card`, ProfilePicker, and ConfigurationErrorPanel. Remove their `shadow-lg`, `shadow-md`, and `shadow-sm` overrides.
- Do not add profile-card hover elevation.
- Menus, popovers, and dialogs retain `--elevation-1/2/3`.

## Compatibility and planned cards

- Keep `--color-text-primary`, `--color-text-muted`, `--color-bg-canvas`, and `--color-border-subtle` while consumed.
- Do not globally replace the remaining surface/strong-text candidates. Their remaining uses are covered by the decisions above; after migration, `--color-surface-default/emphasis/muted/code` and `--color-text-strong` should have no consumers.
- Planned provider cards become full opacity, use `--text-muted` for description and an info-colored “Planned” badge, and keep `aria-disabled="true"`.

## New theme-scoped role values

| Role | Light | Dark / Orchid | Pathfinder | Warm / Orchid | High Contrast |
|---|---|---|---|---|---|
| feedback/success-text | #15803d | #4ade80 | #166534 | #166534 | #6ef59a |
| feedback/success-border | #16a34a | #22c55e | #15803d | #15803d | #6ef59a |
| feedback/success-surface | #f0fdf4 | #12261a | #dcefe2 | #dfe9d2 | #0f2a17 |
| feedback/error-text | #b91c1c | #f87171 | #b91c1c | #b91c1c | #ff9b9b |
| feedback/error-border | #dc2626 | #ef4444 | #dc2626 | #dc2626 | #ff9b9b |
| feedback/error-surface | #fef2f2 | #2a1515 | #f9dcd8 | #f5d6d0 | #3a1414 |
| feedback/warning-text | #92400e | #fbbf24 | #854d0e | #854d0e | #ffd166 |
| feedback/warning-border | #d97706 | #f59e0b | #b45309 | #b45309 | #ffd166 |
| feedback/warning-surface | #fffbeb | #2a2010 | #f6ead2 | #f3e3c6 | #2e2200 |
| feedback/info-text | #075985 | #7dd3fc | #075985 | #075985 | #8fd8ff |
| feedback/info-border | #0284c7 | #38bdf8 | #0369a1 | #0369a1 | #8fd8ff |
| feedback/info-surface | #f0f9ff | #0f2230 | #d6e8f2 | #dbe6ec | #0a2433 |
| action/destructive | #dc2626 | #dc2626 | #b91c1c | #b91c1c | #ff9b9b |
| action/destructive-hover | #b91c1c | #b91c1c | #991b1b | #991b1b | #ffc2c2 |
| text/on-destructive | #ffffff | #ffffff | #ffffff | #ffffff | #000000 |
| bg/code | #efefef | #2a2a2a | #dbe4e0 | #e4dbd0 | #1a1a1a |
| text/code | #121212 | #f5f5f5 | #12302d | #2b231d | #ffffff |
| identity/avatar-surface | #e4b2c7 | #6b3f56 | #a9d6ce | #d4a6ba | #5c2a44 |
| identity/avatar-text | #121212 | #f5f5f5 | #12302d | #2b231d | #ffffff |
| bg/overlay-loading | #ffffff 90% | #121212 90% | #e8edeb 90% | #efe9e2 90% | #000000 92% |
| effect/card-shadow | #121212 8% | transparent | #12302d 8% | #2b231d 8% | transparent |

## Contrast requirements

- Feedback text roles: at least 4.5:1 against page background, subtle background, and their own feedback surface.
- On-destructive text: at least 4.5:1 against destructive fill and hover.
- Borders that are the only sign of state: at least 3:1 against the page.
- Checkbox accent and focus ring: at least 3:1 against the surface.
- UXD reports all supplied values pass. The implementation token contract must verify these constraints programmatically; it must report failures without silently changing handoff values.

## Figma assets and provenance

- 21 new Theme collection variables: the table above.
- Local effect style `Elevation/0 Card`, shadow color bound to `effect/card-shadow`.
- Local text style Body/Small Italic: IBM Plex Sans Italic 13px, same metrics as Body/Small.
- Design System · Iconography: `icon/alert-triangle`, Lucide `triangle-alert`.
- Design System · Components: Input `State=Error` uses `feedback/error-*`.
- Visual decisions · Dec 2026: Feedback alert (four types), Destructive Button (four states), Avatar, and Badge · Planned.
- UXD audit dated Dec 7 reports all text at 4.5:1 and state borders, icons, and focus rings at 3:1 in all five themes.

Optional follow-up only: `prefers-contrast` selection and `@media (forced-colors: active)` support are not part of these decisions.
