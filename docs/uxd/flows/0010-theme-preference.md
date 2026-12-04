# Theme preference UX flow

- Date: 2026-11-30
- Status: Approved 2026-11-30 against the user-provided product direction
- Spec: [Theme preference](../../specs/0010-theme-preference.md)
- Plan: [T-07.1 and T-07.2](../../plans/0010-design-token-foundation.md)
- Basis: user-supplied direction; no reference image was available for inspection.
- Implementation status: implemented with T-07.3; automated and browser verification remain pending.

## Location and ownership

The existing `/workspace/settings/preferences` destination contains an **Appearance** section. Preserve the existing routed Settings navigation, browser history, and layout outside Preferences content. The preference is browser/device-wide and shared by profiles, not URL or server state. Explain this concisely beside the choices: “Saved in this browser and shared across profiles.”

## Layout and options

Use one labelled radio group, “Theme”, with stacked selectable rows. Each row has its text label on the left, a native checked indicator and/or “Selected” text, and five small circular, decorative swatches on the right. Keep all labels visible and allow wrapping without clipping at narrow widths.

| Order | Label | Preview |
| --- | --- | --- |
| 1 | Match system | Current resolved Light or Dark / Orchid theme |
| 2 | Light | Light |
| 3 | Dark / Orchid | Dark / Orchid |
| 4 | Pathfinder | Pathfinder |
| 5 | Warm / Orchid | Warm / Orchid |
| 6 | High Contrast | High Contrast |

For each preview, use the canonical theme's `bg.page`, `bg.subtle`, `border.subtle`, `text.primary`, and `accent.strong` properties in that order. Give circles a subtle border; do not duplicate or invent theme colors. Mark swatches as decorative for assistive technology. Match system preview updates as the effective system theme changes; it is still a single radio choice.

## Interaction and visual states

| State | Presentation and behavior |
| --- | --- |
| Default | Subtle semantic surface and border; label and unchecked radio remain visible. |
| Hover | `bg.selected` hover surface; no selection change until activation. |
| Selected | Checked radio and/or explicit “Selected” text, plus `accent.strong` indicator and selected semantic surface. Selection is not conveyed by color alone. |
| Focus-visible | Established `ring-ring` / `accent.strong` treatment around the focused control or row; remains visible independently of selection. |
| Keyboard | Tab/Shift+Tab enters/leaves the native radio group; arrow keys navigate radio choices and Space selects. Do not add a cycle button. |
| Save failure | Apply the selected theme for this session and announce “Could not save your theme in this browser. Your choice may be lost on reload.” Keep the selection usable; clear the warning after a successful write. |
| Read failure | Start in Light and show “Could not read your saved theme in this browser. Choose a theme to try saving again.” Log the underlying failure. |
| Unsupported system matching | With Match system selected, use Light and explain “System appearance is unavailable in this browser. Light is shown.” Do not claim live tracking. |

Use concise visible text and an appropriate live announcement for persistence failures; do not rely on console output or color alone.

## Primary flow

1. User opens Preferences and finds Appearance. One radio is checked according to the restored preference; the default is Light.
2. The user selects a row by pointer or keyboard. The selection becomes checked, the effective theme applies immediately to the app, and the preference is saved locally without a Save button.
3. On startup, restore the preference before the first themed paint. Store Match system as `system`, not as its resolved theme. Resolve system light to Light and system dark to Dark / Orchid; respond to changes while keeping Match system checked and the stored preference unchanged.
4. Returning to Preferences or switching profiles retains the browser's selected preference. A storage failure remains visible and does not masquerade as a durable save.

## Validation and review

Review against the user-provided direction confirms the existing Preferences route, six choices, browser-only persistence, stored Match system preference, selectable rows with canonical swatches, non-color selection cues, hover and visible focus, and keyboard support. No change to routing or layout outside Preferences is intended. At implementation, verify radio keyboard behavior, focus, selected cues, and responsive rendering at 375px and 1280px across all five themes. Test saved `system` versus effective theme, change listeners, invalid data, storage failures, startup restoration, and native controls. Do not claim complete WCAG conformance from these checks alone.
