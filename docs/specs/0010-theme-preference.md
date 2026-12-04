# Theme preference

## Status

- Readiness: Ready for planning
- Owner: business-requirements
- Date: 2026-11-30

## Summary

Let users select an appearance in the existing Settings Preferences route. Store the preference on the browser/device, shared by profiles in that browser, and apply it throughout the app, including before authentication.

## Business objective

Provide a recognizable, accessible way to choose the existing Portfolio OS themes or follow the system light/dark setting.

## Problem / opportunity

Five semantic themes exist, but users cannot choose or retain one through the application.

## Desired outcomes

- A selectable Appearance section at `/workspace/settings/preferences` immediately applies the chosen preference.
- The chosen preference survives startup in the same browser and remains independent of the selected profile.
- Match system remains selected while the effective theme changes with the system.

## Scope

Frontend-only selection, local persistence, startup restoration, system-scheme listening, and accessible presentation of the existing five theme definitions. Selection is a browser-wide presentation preference, not URL state.

## Non-goals

- Profile-specific or cross-device persistence, API or database changes.
- Changing Settings URLs or its routed navigation model.
- New themes, inferred theme colors, a second token system, or changes to unrelated page layouts and behavior.
- Mapping `prefers-contrast` or operating-system high-contrast settings to High Contrast.

## Functional requirements

### Preference and storage contract

Use the `localStorage` key `portfolio-os.theme-preference`. Its value is exactly one of these case-sensitive plain strings, without JSON encoding:

| Label | Stored preference | Effective root `data-theme` |
| --- | --- | --- |
| Match system | `system` | `light` or `dark-orchid`, determined by system scheme |
| Light | `light` | `light` |
| Dark / Orchid | `dark-orchid` | `dark-orchid` |
| Pathfinder | `pathfinder` | `pathfinder` |
| Warm / Orchid | `warm-orchid` | `warm-orchid` |
| High Contrast | `high-contrast` | `high-contrast` |

This key and its values are the contract for this feature, not existing application behavior. Centralize validation and identifiers; never place `system` or an invalid string in root `data-theme`. Store `system`, not its resolved theme. Explicit themes ignore system-scheme changes.

- If no value exists, use Light to preserve the established default. Do not write a preference merely by starting the application.
- If a stored value is malformed, stale, or not in the table, reject it and use Light without applying the invalid value. Log a diagnostic; do not silently rewrite the stored value. The next explicit selection replaces it.
- If storage cannot be read, use Light for the current session, log the failure, and show an actionable persistence warning in the Appearance section when accessible.
- If storage cannot be written, apply the user's valid selection for the current session, retain it as the displayed selection, and immediately announce an actionable warning that it could not be saved and may not survive reload. A later successful selection clears the warning. Do not report the failed write as saved.

### Startup and system changes

On every application startup, including signed-out and profile-selection screens, validate the stored preference and apply its effective theme to `document.documentElement.dataset.theme` before the first themed paint. Preserve the existing Light default when there is no valid preference. Startup and the picker must use the same validated contract; do not maintain independently drifting lists or colors.

For `system`, resolve `(prefers-color-scheme: dark)` to Dark / Orchid when it matches and Light otherwise. While `system` is active, listen for changes and update the effective root theme immediately without replacing the stored `system` value or changing the selected radio. Stop reacting to system changes after an explicit theme is selected, and clean up listeners when no longer needed. If the media-query API is unavailable, use Light for the current session and report the limitation; do not claim system tracking is active.

Persistence is scoped to the browser's origin and storage lifecycle: clearing browser storage resets the preference. No synchronization between already-open tabs is required by this phase.

### Appearance selection

In the existing `/workspace/settings/preferences` route, show an Appearance section with six mutually exclusive, properly labelled radio choices in the table's order. Selecting a choice applies it immediately; no separate Save control is required. The selected radio represents the preference, not the effective theme: when Match system is selected, the corresponding radio remains selected even when the effective theme changes.

Each row displays the theme name on the left and five small circular supplementary swatches on the right, using the represented theme's `bg.page`, `bg.subtle`, `border.subtle`, `text.primary`, and `accent.strong` values. Match system previews its currently resolved theme. Swatches must use the canonical runtime variables, not a copied palette; hide decorative swatches from assistive technology. Keep the existing Settings navigation, route, and unrelated content and behavior.

### Accessibility and visual behavior

Use a labelled native radio group or an equivalent fully conforming radio control with one checked option. Native keyboard behavior must support Tab/Shift+Tab into and out of the group, arrow-key choice navigation, and Space selection; visible focus follows the focused control. The selected state must be conveyed programmatically and visibly by a checked indicator and/or explicit text, not color alone. Error feedback must be announced and available as text. Ensure labels remain readable, controls are usable at narrow widths and 200% zoom, and focus is visible in all five themes.

Rows use semantic subtle surface/border by default, `bg.selected` for hover, an `accent.strong` selection indicator, and the established `ring-ring`/`accent.strong` focus-visible treatment. Swatches use a subtle border. Do not add a cycle button or theme-specific branches in unrelated components.

## Constraints / applicable ADRs

- [ADR 0002](../ADRs/0002-url-addressable-routing-and-history-safe-navigation.md) and [ADR 0004](../ADRs/0004-use-react-router-for-frontend-navigation.md): retain routed navigation and history behavior.
- [ADR 0003](../ADRs/0003-use-a-shared-placeholder-for-planned-features.md): retain shared placeholders for other capabilities that remain unimplemented.
- [ADR 0005](../ADRs/0005-adopt-tailwind-css-and-shadcn-ui-for-frontend-ui.md) and [ADR 0018](../ADRs/0018-use-figma-semantic-tokens-for-frontend-themes.md): existing semantic properties are canonical; components consume them, not duplicated hard-coded theme colors.
- [ADR 0015](../ADRs/0015-keep-help-content-synchronized-with-feature-changes.md): assess Help documentation when the feature ships.

## UX handoff context

The user supplied the six choices, existing Preferences location, radio-like row/card direction, five representative swatches, and non-color selected/focus requirements. The [UX flow](../uxd/flows/0010-theme-preference.md) was approved on 2026-11-30 against that direction. No reference image was available in this session; the described direction is the basis for the flow rather than a claim of pixel fidelity.

## Assumptions

- Light is the default when no valid stored preference exists, preserving ADR 0018's established pre-selection behavior.
- Browser storage is independent per origin/browser profile and may be cleared or blocked by the browser.

## Open questions

- None identified for the specified scope. T-07.2 remains the next plan task for completing the UX handoff before implementation.

## Definition of done

Approved UX flow and scaffold contract; implemented selection, restoration, and error handling; automated and browser verification; relevant Help documentation reviewed; Plan 0010 updated.

## Acceptance criteria

1. All six labelled choices appear at the existing Preferences URL, with exactly one checked preference and keyboard-operable radio behavior.
2. Each explicit selection immediately applies the matching root `data-theme` and stores its exact ID under the specified key; refresh restores it before the first themed paint.
3. Selecting Match system stores `system`, resolves light/dark as specified, and updates on system changes while retaining the checked Match system choice; explicit selections stop following system changes.
4. Missing or invalid storage produces Light; invalid data never becomes the root theme. Read/write failures are surfaced as specified and do not claim durable success.
5. Five supplementary canonical-token swatches reflect each theme; Match system's preview updates with its resolved theme. Selected state and focus are visible and do not depend on color alone.
6. User/profile switching does not change the browser preference. No backend requests, APIs, profile data, routes, or unrelated behavior are changed.
7. Tests cover option IDs, selected state, valid and invalid restoration, storage failures, persistence, system resolution and change handling. Run the existing frontend test, typecheck, lint, build and `git diff --check`; browser-check startup, keyboard/focus, native controls, and responsive layouts across themes at 375px and 1280px.
