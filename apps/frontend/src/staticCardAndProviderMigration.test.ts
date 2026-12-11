import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const readSource = (path: string) => readFile(new URL(path, import.meta.url), 'utf8')

function themeBlock(source: string, theme: string): string {
  const selector = theme === 'light'
    ? /:root,\s*\[data-theme="light"\]\s*\{([^}]*)\}/
    : new RegExp(String.raw`\[data-theme="${theme}"\]\s*\{([^}]*)\}`)
  const block = source.match(selector)?.[1]
  assert.ok(block, `missing theme block for ${theme}`)
  return block
}

function declaration(block: string, name: string): string {
  const value = block.match(new RegExp(`^\\s*${name}:\\s*([^;]+);`, 'm'))?.[1]
  assert.ok(value, `missing ${name}`)
  return value
}

test('approved static card consumers use the canonical card elevation', async () => {
  const [card, appCss, picker, configurationError, tailwindConfig] = await Promise.all([
    readSource('./components/ui/card.tsx'),
    readSource('./App.css'),
    readSource('./components/ProfilePicker.tsx'),
    readSource('./components/ConfigurationErrorPanel.tsx'),
    readSource('../tailwind.config.ts'),
  ])

  assert.match(card, /border-border-subtle bg-subtle text-text-primary shadow-card/)
  assert.doesNotMatch(card, /shadow-elevation\b/)
  assert.match(tailwindConfig, /card:\s*'var\(--effect-card-shadow\)'/)
  assert.match(appCss, /\.hero-panel,\s*\.status-panel\s*\{[^}]*border:\s*1px solid var\(--color-border-subtle\)[^}]*box-shadow:\s*var\(--effect-card-shadow\)/s)
  assert.match(appCss, /\.settings-section-card\s*\{[^}]*border:\s*1px solid var\(--color-border-subtle\)[^}]*box-shadow:\s*var\(--effect-card-shadow\)/s)
  assert.match(picker, /<Card className="w-full max-w-xl">/)
  assert.match(configurationError, /<Card className="w-full max-w-2xl border-border-subtle">/)
  assert.doesNotMatch(picker, /shadow-(?:lg|md|sm)/)
  assert.doesNotMatch(configurationError, /shadow-(?:lg|md|sm)|border-state-error/)
  assert.doesNotMatch(appCss, /\.hero-panel,\s*\.status-panel\s*\{[^}]*shadow-elevation-soft/s)
  assert.doesNotMatch(appCss, /\.settings-section-card\s*\{[^}]*shadow-elevation-soft/s)
})

test('card elevation preserves approved theme geometry and transparent dark/high-contrast shadows', async () => {
  const [themesCss, fixtureSource] = await Promise.all([
    readSource('./styles/themes.css'),
    readSource('../../../docs/uxd/flows/visual-design-decisions-2026-12.json'),
  ])
  const fixture = JSON.parse(fixtureSource) as {
    themes: Record<string, Record<string, string>>
  }
  const themeIds = ['light', 'dark-orchid', 'pathfinder', 'warm-orchid', 'high-contrast']

  for (const theme of themeIds) {
    const actual = declaration(themeBlock(themesCss, theme), '--effect-card-shadow')
    assert.equal(actual, fixture.themes[theme]?.['--effect-card-shadow'], theme)
    assert.match(actual, /^0 16px 40px -20px /, theme)
  }

  assert.match(
    declaration(themeBlock(themesCss, 'dark-orchid'), '--effect-card-shadow'),
    /transparent$/,
  )
  assert.match(
    declaration(themeBlock(themesCss, 'high-contrast'), '--effect-card-shadow'),
    /transparent$/,
  )

  for (const theme of themeIds) {
    assert.match(themeBlock(themesCss, theme), /--border-subtle:/, theme)
  }
})

test('planned providers use an info badge and muted description without changing unavailable behavior', async () => {
  const catalog = await readSource('./components/AiProviderCatalog.tsx')

  assert.match(catalog, /<Card aria-disabled="true">/)
  assert.match(catalog, /<span className="inline-flex shrink-0 items-center rounded-full border border-feedback-info-border bg-feedback-info-surface px-2 py-1 text-label-small-strong font-semibold text-feedback-info-text">\s*Planned\s*<\/span>/)
  assert.match(catalog, /<CardDescription className="text-text-muted">Planned provider\. Connection setup is not available yet\.<\/CardDescription>/)
  assert.match(catalog, /Not available in this build/)
  assert.doesNotMatch(catalog, /opacity-70/)
})
