# Debugging Log: 0010 Theme Preference

- Spec: [0010-theme-preference](../specs/0010-theme-preference.md)
- Plan: [0010-design-token-foundation](../plans/0010-design-token-foundation.md)

# Lessons Learned

## Build & Environment

- Tailwind scans configured test files as well as components. An interpolated arbitrary-utility string in an assertion can generate invalid CSS even when the production component uses static classes.
- Assert static utility names without placing interpolated arbitrary-utility candidates in scanned source; rerun the production build after modifying such assertions.

## Issue #001: Interpolated test assertion breaks CSS minification

**Date:** 2026-11-30 08:37
**Status:** resolved
**Environment:** build
**Severity:** major

### Error

User-reported build output:

```text
[lightningcss minify] Unexpected token Delim('$')
.bg-\[var\(\$\{variable\}\)\] {
  background-color: var(${variable});
}
```

No stack trace was supplied.

### Context

- **File(s):** `apps/frontend/src/themePreference.test.tsx`, `apps/frontend/src/ThemePicker.tsx`, `apps/frontend/tailwind.config.ts`.
- **Trigger:** Production frontend build after the T-07.2/T-07.3 picker implementation.
- **Recent changes:** Added the theme picker and its swatch assertions; this issue was introduced by that work.
- **Reproduction steps:** Run `corepack pnpm --filter @portfolio-engineering/frontend build` with the original interpolated test assertion.

### Root Cause

The test assertion constructed an arbitrary background utility with a template literal. Tailwind scans `src/**/*.tsx`, including tests, and treated the literal template text as a class candidate. Its output contained invalid CSS. The picker itself already uses static arbitrary utilities referencing canonical theme variables.

### Related ADRs

- ADR 0005 and ADR 0018 require semantic token consumption; the existing picker classes satisfy that architecture. This build tooling issue does not require changing token definitions or introducing literal theme colors.

### Resolution

Replaced the interpolated assertion with explicit static class assertions for all five swatch roles and added a source regression assertion for the interpolated candidate in the picker and its test. Production component code is unchanged. On 2026-11-30 the user reported passing production build, 55/55 frontend tests, typecheck, lint (6 existing warnings, 0 errors), and `git diff --check`; the existing build chunk-size warning remains. Browser verification also passed at 375px and 1280px.

### Lessons Learned

- Pattern to watch for: Tailwind content scanning applies to test strings, not just rendered classes.
- Best practice: Keep arbitrary utilities static in both components and scanned test assertions.

### Follow-up

- [x] Add test coverage for this scenario.
- [x] Update the plan and styling baseline.
- [x] Rerun frontend tests, typecheck, lint, production build, and `git diff --check`.
- [x] Complete the T-07.2/T-07.3 browser verification.
