import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'

type ExportedColor = string | { hex: string; alpha: number }

interface TokenTheme {
  colors: Record<string, ExportedColor>
}

interface TokenInventory {
  colorTokenMetadata: Record<
    string,
    { cssVariableName: string | null; figmaReference?: string }
  >
  themes: Record<string, TokenTheme>
}

interface VisualDecisionFixture {
  provenance: {
    handoff: string
    owner: string
    figmaUrl: string
    variableCollection: string
  }
  themeOrder: string[]
  themes: Record<string, Record<string, string>>
  typography: {
    'body-small-italic': {
      styleName: string
      family: string
      fontStyle: string
      weight: number
      sizePx: number
      lineHeight: number
      letterSpacingPx: number
      metrics: string
    }
  }
  contrast: {
    feedbackTextAgainstPageSubtleAndOwnSurface: number
    onDestructiveAgainstFillAndHover: number
    stateOnlyBorderAgainstPage: number
    checkboxAccentAndFocusRingAgainstSurface: number
  }
}

const visualDecisionRoleNames = [
  '--feedback-success-text',
  '--feedback-success-border',
  '--feedback-success-surface',
  '--feedback-error-text',
  '--feedback-error-border',
  '--feedback-error-surface',
  '--feedback-warning-text',
  '--feedback-warning-border',
  '--feedback-warning-surface',
  '--feedback-info-text',
  '--feedback-info-border',
  '--feedback-info-surface',
  '--action-destructive',
  '--action-destructive-hover',
  '--text-on-destructive',
  '--bg-code',
  '--text-code',
  '--identity-avatar-surface',
  '--identity-avatar-text',
  '--bg-overlay-loading',
  '--effect-card-shadow',
]

function cssVariableName(path: string, inventory: TokenInventory): string {
  return (
    inventory.colorTokenMetadata[path]?.cssVariableName ??
    `--${path.replace(/[./]/g, '-')}`
  )
}

function exportedColorToCss(
  path: string,
  value: ExportedColor,
  inventory: TokenInventory,
): string {
  if (typeof value === 'string' && value.startsWith('{')) {
    const reference = inventory.colorTokenMetadata[path]?.figmaReference
    if (!reference) {
      throw new Error(`Missing Figma reference metadata for ${path}`)
    }

    const referencePath = reference.slice(1, -1).replaceAll('/', '.')
    return `var(${cssVariableName(referencePath, inventory)})`
  }

  if (typeof value === 'string') {
    return value.toLowerCase()
  }

  const channels = value.hex
    .replace('#', '')
    .match(/.{2}/g)
    ?.map((channel) => Number.parseInt(channel, 16))

  if (!channels || channels.length !== 3) {
    throw new Error(`Expected an RGB hex color, received ${value.hex}`)
  }

  return `rgba(${channels.join(', ')}, ${value.alpha})`
}

function resolveHex(value: ExportedColor): string {
  if (typeof value === 'string' && value.startsWith('{')) {
    throw new Error(`Unresolved Figma color reference: ${value}`)
  }

  return typeof value === 'string' ? value : value.hex
}

function relativeLuminance(hex: string): number {
  const channels = hex
    .replace('#', '')
    .match(/.{2}/g)
    ?.map((channel) => Number.parseInt(channel, 16) / 255)

  if (!channels || channels.length !== 3) {
    throw new Error(`Expected an RGB hex color, received ${hex}`)
  }

  const linearChannels = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  )

  return (
    linearChannels[0] * 0.2126 +
    linearChannels[1] * 0.7152 +
    linearChannels[2] * 0.0722
  )
}

function contrastRatio(first: string, second: string): number {
  const luminances = [relativeLuminance(first), relativeLuminance(second)].sort(
    (left, right) => right - left,
  )

  return (luminances[0] + 0.05) / (luminances[1] + 0.05)
}

async function readComponentSources(
  directory: URL,
  prefix = '',
): Promise<Array<{ path: string; source: string }>> {
  const entries = await readdir(directory, { withFileTypes: true })
  const sources = await Promise.all(entries.map(async (entry) => {
    const path = `${prefix}${entry.name}`
    if (entry.isDirectory()) {
      return readComponentSources(new URL(`${entry.name}/`, directory), `${path}/`)
    }
    if (!entry.name.endsWith('.tsx') || entry.name.endsWith('.test.tsx')) {
      return []
    }
    return [{ path, source: await readFile(new URL(entry.name, directory), 'utf8') }]
  }))
  return sources.flat()
}

async function readProductionSources(
  directory: URL,
  prefix = '',
): Promise<Array<{ path: string; source: string }>> {
  const entries = await readdir(directory, { withFileTypes: true })
  const sources = await Promise.all(entries.map(async (entry) => {
    const path = `${prefix}${entry.name}`
    if (entry.isDirectory()) {
      if (['.git', 'coverage', 'dist', 'node_modules', 'test', 'tests', '__tests__'].includes(entry.name)) {
        return []
      }
      return readProductionSources(new URL(`${entry.name}/`, directory), `${path}/`)
    }
    if (
      !/\.(?:css|[cm]?[jt]sx?)$/.test(entry.name) ||
      /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(entry.name) ||
      /\.d\.[cm]?ts$/.test(entry.name) ||
      path.endsWith('apps/frontend/src/styles/tokens.css') ||
      path.endsWith('apps/frontend/tailwind.config.ts')
    ) {
      return []
    }
    return [{ path, source: await readFile(new URL(entry.name, directory), 'utf8') }]
  }))
  return sources.flat()
}

test('remaining legacy surface utilities are explicit exceptions and focus uses the ring mapping', async () => {
  const [frontendSources, sharedSources, tailwindSource] = await Promise.all([
    readComponentSources(new URL('../', import.meta.url)),
    readComponentSources(new URL('../../../../packages/ui/src/', import.meta.url), 'packages/ui/'),
    readFile(new URL('../../tailwind.config.ts', import.meta.url), 'utf8'),
  ])
  const expectedExceptions: Record<string, string[]> = {}
  const actualExceptions: Record<string, string[]> = {}
  for (const { path, source } of [...frontendSources, ...sharedSources]) {
    assert.doesNotMatch(source, /(?:focus-visible|focus):ring-accent-strong\b/, path)
    const matches = source.match(
      /\b(?:[\w-]+:)*(?:bg-surface-(?:default|muted|emphasis)|text-text-strong)(?:\/[\d.]+)?\b/g,
    )
    if (matches) actualExceptions[path] = matches.sort()
  }
  for (const values of Object.values(expectedExceptions)) values.sort()
  assert.deepEqual(actualExceptions, expectedExceptions)
  assert.match(tailwindSource, /ring:\s*'var\(--accent-strong\)'/)
})

test('December feedback consumers use semantic roles instead of generic financial-state colors', async () => {
  const consumerSources = await Promise.all([
    readFile(new URL('../components/ui/alert.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../components/AiConnectionList.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../components/AiConnectionForm.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../components/JournalAnalysisPanel.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../JournalPage.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../components/EmptyProfileAlert.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../InvestorProfilePage.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../SecurityMasterPage.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../components/ProfilePicker.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../HelpRefreshControl.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../components/HelpContentStatus.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../App.css', import.meta.url), 'utf8'),
    readFile(new URL('../../../../packages/ui/src/NotYetImplemented.tsx', import.meta.url), 'utf8'),
  ])
  for (const source of consumerSources.filter((_source, index) => index !== 0 && index !== 8)) {
    assert.doesNotMatch(source, /\b(?:text|border|bg)-state-(?:success|error|warning)\b/)
  }
  assert.match(consumerSources[0], /border-feedback-info-border bg-feedback-info-surface text-feedback-info-text/)
  assert.match(consumerSources[0], /border-feedback-success-border bg-feedback-success-surface text-feedback-success-text/)
  assert.match(consumerSources[0], /border-feedback-error-border bg-feedback-error-surface text-feedback-error-text/)
  assert.match(consumerSources[0], /border-feedback-warning-border bg-feedback-warning-surface text-feedback-warning-text/)
  assert.doesNotMatch(consumerSources[0], /\bdark:/)
  assert.doesNotMatch(consumerSources[7], /text-text-danger/)
  assert.match(consumerSources[8], /text-feedback-error-text">\*</)
  assert.match(consumerSources[10], /<Alert variant="warning" role="status"/)
})

test('Button states follow the approved Figma handoff without changing size variants', async () => {
  const [buttonSource, tailwindSource] = await Promise.all([
    readFile(new URL('../components/ui/button.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../../tailwind.config.ts', import.meta.url), 'utf8'),
  ])
  const variants = buttonSource.split('variant: {')[1]?.split('size: {')[0]
  assert.ok(variants)
  const classesFor = (variant: string) => {
    const classes = variants.match(new RegExp(`\\b${variant}:\\s*'([^']+)'`))?.[1]
    assert.ok(classes, variant)
    return classes.split(' ')
  }
  assert.deepEqual(classesFor('default'), [
    'bg-inverse', 'text-on-inverse', 'hover:bg-inverse-subtle-light',
    'disabled:bg-disabled', 'disabled:text-text-disabled', 'disabled:opacity-100',
  ])
  assert.deepEqual(classesFor('outline'), [
    'border', 'border-border-muted', 'bg-subtle', 'text-text-primary',
    'hover:bg-selected', 'disabled:bg-disabled', 'disabled:text-text-disabled',
    'disabled:opacity-100',
  ])
  assert.deepEqual(classesFor('secondary'), [
    'bg-subtle', 'text-text-primary', 'shadow-[inset_0_0_0_1px_var(--border-muted)]',
    'hover:bg-selected', 'disabled:bg-disabled', 'disabled:text-text-disabled',
    'disabled:opacity-100',
  ])
  assert.deepEqual(classesFor('ghost'), [
    'bg-transparent', 'text-text-primary', 'hover:bg-selected',
    'disabled:bg-transparent', 'disabled:text-text-disabled', 'disabled:opacity-100',
  ])
  assert.deepEqual(classesFor('destructive'), [
    'bg-destructive', 'text-on-destructive', 'hover:bg-destructive-hover',
    'disabled:bg-disabled', 'disabled:text-text-disabled', 'disabled:opacity-100',
    'focus-visible:ring-2', 'focus-visible:ring-ring',
    'focus-visible:ring-offset-[3px]', 'focus-visible:rounded-[9px]',
  ])
  assert.deepEqual(classesFor('link'), [
    'text-text-link', 'underline-offset-4', 'hover:underline',
  ])
  assert.match(buttonSource, /focus-visible:ring-2 focus-visible:ring-ring/)
  assert.match(buttonSource, /default: 'h-10 px-4 py-2'/)
  assert.match(buttonSource, /sm: 'h-9 rounded-md px-3'/)
  assert.match(buttonSource, /lg: 'h-11 rounded-md px-8'/)
  assert.match(buttonSource, /icon: 'h-10 w-10'/)
  assert.match(tailwindSource, /disabled:\s*'var\(--bg-disabled\)'/)
  assert.match(tailwindSource, /'text-disabled':\s*'var\(--text-disabled\)'/)
})

test('shell panels, navigation hover, and headings consume role-specific tokens', async () => {
  const [appCss, indexCss] = await Promise.all([
    readFile(new URL('../App.css', import.meta.url), 'utf8'),
    readFile(new URL('../index.css', import.meta.url), 'utf8'),
  ])
  const declarations = (source: string, selector: string) => {
    const rules = source.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)
    const normalizeSelector = (value: string) =>
      value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('@'))
        .join('')
    const targetSelector = normalizeSelector(selector)
    const block = [...rules].find(
      (rule) => normalizeSelector(rule[1]) === targetSelector,
    )?.[2]
    assert.ok(block, `Expected CSS selector ${selector}`)
    return new Map(
      [...block.matchAll(/^\s*([\w-]+)\s*:\s*([^;]+);/gm)].map(
        (match) => [match[1], match[2].trim()],
      ),
    )
  }

  const selectorFixture = `
    .primary-button,
    .secondary-button { color: red; }
    .secondary-button { color: blue; }
  `
  assert.equal(declarations(selectorFixture, '.secondary-button').get('color'), 'blue')
  assert.throws(
    () => declarations('.primary-button, .secondary-button { color: red; }', '.secondary-button'),
    /Expected CSS selector/,
  )

  for (const selector of [
    '.hero-panel,\n.status-panel',
    '.user-details div',
    '.settings-tabs',
    '.settings-section-card',
    '.settings-overview-card',
    '.settings-metrics',
    '.placeholder-grid li',
    '.route-note',
  ]) {
    assert.equal(declarations(appCss, selector).get('background'), 'var(--bg-subtle)', selector)
  }
  assert.equal(declarations(appCss, '.nav-link:hover').get('background'), 'var(--bg-selected)')
  assert.equal(declarations(appCss, '.nav-link.active').get('background'), 'var(--bg-selected)')
  assert.equal(declarations(appCss, '.nav-link.active').get('border-color'), 'var(--accent-strong)')
  assert.equal(declarations(appCss, '.nav-link:focus-visible').get('outline'), '2px solid var(--accent-strong)')
  assert.equal(declarations(appCss, '.nav-link:focus-visible').get('outline-offset'), '2px')
  assert.deepEqual(declarations(appCss, '.settings-tabs .nav-link:hover'), new Map([
    ['border-color', 'var(--accent-strong)'],
    ['background', 'var(--bg-selected)'],
  ]))
  assert.deepEqual(declarations(appCss, '.settings-tabs .nav-link.active'), new Map([
    ['border-color', 'var(--accent-strong)'],
    ['background', 'var(--bg-selected)'],
    ['color', 'var(--text-primary)'],
  ]))
  assert.deepEqual(declarations(appCss, '.settings-tabs .nav-link:focus-visible'), new Map([
    ['border-color', 'var(--accent-strong)'],
    ['color', 'var(--text-primary)'],
    ['outline', '2px solid var(--accent-strong)'],
    ['outline-offset', '2px'],
  ]))
  assert.deepEqual(declarations(appCss, '.secondary-button'), new Map([
    ['background', 'var(--bg-subtle)'],
    ['color', 'var(--text-primary)'],
    ['border-color', 'var(--border-muted)'],
  ]))
  assert.deepEqual(declarations(appCss, '.secondary-button:hover:enabled'), new Map([
    ['background', 'var(--bg-selected)'],
  ]))
  assert.deepEqual(declarations(appCss, '.secondary-button:disabled'), new Map([
    ['background', 'var(--bg-disabled)'],
    ['color', 'var(--text-disabled)'],
    ['border-color', 'var(--border-muted)'],
  ]))
  const legacyButtonFocus = declarations(appCss, '.primary-button:focus-visible,\n.secondary-button:focus-visible')
  assert.equal(legacyButtonFocus.get('outline'), '2px solid var(--accent-strong)')
  assert.equal(legacyButtonFocus.get('outline-offset'), '2px')
  assert.equal(declarations(appCss, '.settings-overview-card').get('border-color'), 'var(--border-subtle)')
  assert.equal(
    declarations(appCss, '.hero-panel,\n.status-panel').get('background'),
    'var(--bg-subtle)',
  )
  for (const selector of [
    '.status-panel h3',
    '.user-details dd',
    '.nav-link.active',
    '.settings-metric-value',
  ]) {
    assert.equal(declarations(appCss, selector).get('color'), 'var(--text-primary)', selector)
  }
  assert.equal(declarations(indexCss, 'h1,\nh2').get('color'), 'var(--text-primary)')
  assert.equal(declarations(indexCss, 'code').get('color'), 'var(--text-code)')
  assert.equal(declarations(indexCss, 'code').get('background'), 'var(--bg-code)')
  assert.equal(declarations(indexCss, 'pre code').get('background'), 'transparent')
  assert.doesNotMatch(indexCss, /color-scheme\s*:/, 'Native color-scheme must be owned by the theme blocks')
})

test('code surfaces use semantic code roles and global/hero gradients are removed', async () => {
  const [indexCss, appCss, tailwindConfig, configurationPanel, markdownViewer] = await Promise.all([
    readFile(new URL('../index.css', import.meta.url), 'utf8'),
    readFile(new URL('../App.css', import.meta.url), 'utf8'),
    readFile(new URL('../../tailwind.config.ts', import.meta.url), 'utf8'),
    readFile(new URL('../components/ConfigurationErrorPanel.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../components/MarkdownViewer.tsx', import.meta.url), 'utf8'),
  ])
  const declarations = (source: string, selector: string) => {
    const rules = source.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)
    const normalizeSelector = (value: string) =>
      value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('@'))
        .join('')
    const targetSelector = normalizeSelector(selector)
    const block = [...rules].find(
      (rule) => normalizeSelector(rule[1]) === targetSelector,
    )?.[2]
    assert.ok(block, `Expected CSS selector ${selector}`)
    return new Map(
      [...block.matchAll(/^\s*([\w-]+)\s*:\s*([^;]+);/gm)].map(
        (match) => [match[1], match[2].trim()],
      ),
    )
  }

  assert.equal(declarations(indexCss, ':root').get('background'), 'var(--bg-page)')
  assert.equal(declarations(indexCss, 'body').get('background'), 'var(--bg-page)')
  assert.doesNotMatch(indexCss, /radial-gradient|gradient-canvas-accent/)
  assert.doesNotMatch(appCss, /linear-gradient/)
  assert.match(indexCss, /code\s*\{[^}]*color:\s*var\(--text-code\);[^}]*background:\s*var\(--bg-code\);/)
  assert.match(tailwindConfig, /'--tw-prose-code': 'var\(--text-code\)'/)
  assert.match(tailwindConfig, /'--tw-prose-pre-code': 'var\(--text-code\)'/)
  assert.match(tailwindConfig, /'--tw-prose-pre-bg': 'var\(--bg-code\)'/)
  assert.match(markdownViewer, /className="[^"]*\bprose\b/)
  assert.match(
    configurationPanel,
    /border border-border-subtle bg-code p-4 font-mono text-xs text-code/,
  )
  assert.match(
    configurationPanel,
    /rounded-full bg-feedback-error-surface text-feedback-error-text/,
  )
  assert.match(configurationPanel, /<p className="mt-1 text-code">APP_MODE=local<\/p>/)
  assert.doesNotMatch(configurationPanel, /text-action-primary">APP_MODE=local/)
  assert.doesNotMatch(tailwindConfig, /--tw-prose-(?:code|pre-code): 'var\(--color-text-strong\)'/)
})

test('Help interactive links use semantic border, link text, and focus tokens', async () => {
  const [topicLink, topicPage] = await Promise.all([
    readFile(new URL('../components/HelpTopicLink.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../HelpTopicPage.tsx', import.meta.url), 'utf8'),
  ])
  assert.match(topicLink, /hover:border-border-subtle hover:bg-selected/)
  assert.match(topicLink, /focus-visible:ring-2 focus-visible:ring-ring/)
  assert.doesNotMatch(topicLink, /(?:text|border|ring)-action-primary/)
  assert.match(topicPage, /text-text-link underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/)
  assert.doesNotMatch(topicPage, /(?:text|border|ring)-action-primary/)
  assert.equal((topicPage.match(/focus-visible:ring-2 focus-visible:ring-ring/g) ?? []).length, 3)
})

test('theme token inventory parity, CSS names, and explicit contrast guidance', async () => {
  const [inventorySource, themesSource] = await Promise.all([
    readFile(new URL('../../../../docs/uxd/flows/design-tokens.json', import.meta.url), 'utf8'),
    readFile(new URL('./themes.css', import.meta.url), 'utf8'),
  ])
  const inventory = JSON.parse(inventorySource) as TokenInventory
  const themeNames = Object.keys(inventory.themes)
  const lightTheme = inventory.themes.Light
  const expectedPaths = Object.keys(lightTheme.colors).sort()

  assert.ok(themeNames.length > 0, 'Expected exported theme modes')
  assert.equal(themeNames.length, 5, 'The original Foundation inventory has five theme modes')
  assert.equal(expectedPaths.length, 29, 'The original Foundation color-token set remains intact')

  for (const themeName of themeNames) {
    const actualPaths = Object.keys(inventory.themes[themeName].colors).sort()
    assert.deepEqual(actualPaths, expectedPaths, `${themeName} semantic color token set`)
  }

  const lightBlock = themesSource.match(
    /:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\}/,
  )?.[1]
  assert.ok(lightBlock, 'Expected the default Light theme block')
  const lightDeclarations = new Map(
    [...lightBlock.matchAll(/^\s*(--[\w-]+|color-scheme)\s*:\s*([^;]+);/gm)].map(
      (match) => [match[1], match[2].trim().toLowerCase()],
    ),
  )
  assert.equal(lightDeclarations.get('color-scheme'), 'light')
  const declaredVariables = new Set(
    lightDeclarations.keys(),
  )

  for (const path of expectedPaths) {
    const cssName = cssVariableName(path, inventory)
    assert.ok(
      declaredVariables.has(cssName),
      `Light theme is missing ${cssName} for Figma token ${path}`,
    )
    const expectedValue = exportedColorToCss(
      path,
      lightTheme.colors[path],
      inventory,
    )
    assert.equal(
      lightDeclarations.get(cssName),
      expectedValue.toLowerCase(),
      `Light theme value for ${path} must match the Figma export`,
    )
  }

  const approvedAliases = [
    ['--color-text-primary', '--text-primary'],
    ['--color-text-muted', '--text-muted'],
    ['--color-bg-canvas', '--bg-page'],
    ['--color-border-subtle', '--border-subtle'],
  ]
  for (const [legacyName, canonicalName] of approvedAliases) {
    assert.equal(
      lightDeclarations.get(legacyName),
      `var(${canonicalName})`,
      `${legacyName} must alias the approved canonical Figma token`,
    )
  }

  for (const [themeName, slug, colorScheme] of [
    ['Dark / Orchid', 'dark-orchid', 'dark'],
    ['Pathfinder', 'pathfinder', undefined],
    ['Warm / Orchid', 'warm-orchid', undefined],
    ['High contrast', 'high-contrast', undefined],
  ] as const) {
    const theme = inventory.themes[themeName]
    assert.ok(theme, `Expected the exported ${themeName} theme`)
    const block = themesSource.match(
      new RegExp(`\\[data-theme="${slug}"\\]\\s*\\{([\\s\\S]*?)\\}`),
    )?.[1]
    assert.ok(block, `Expected the ${themeName} runtime theme block`)
    const declarations = new Map(
      [...block.matchAll(/^\s*(--[\w-]+|color-scheme)\s*:\s*([^;]+);/gm)].map(
        (match) => [match[1], match[2].trim().toLowerCase()],
      ),
    )

    assert.equal(
      declarations.get('color-scheme'),
      colorScheme,
      `${themeName} native mode must match its approved decision`,
    )
    assert.deepEqual(
      [...declarations.keys()].sort(),
      [
        ...expectedPaths.map((path) => cssVariableName(path, inventory)),
        ...approvedAliases.map(([legacyName]) => legacyName),
        ...visualDecisionRoleNames,
        ...(colorScheme ? ['color-scheme'] : []),
      ].sort(),
      `${themeName} runtime block must expose original exported tokens, approved compatibility aliases, December roles and approved native mode`,
    )

    for (const [legacyName, canonicalName] of approvedAliases) {
      assert.equal(
        declarations.get(legacyName),
        `var(${canonicalName})`,
        `${themeName} ${legacyName} must alias the approved canonical Figma token`,
      )
    }

    for (const path of expectedPaths) {
      const cssName = cssVariableName(path, inventory)
      assert.ok(
        declarations.has(cssName),
        `${themeName} theme is missing ${cssName} for Figma token ${path}`,
      )
      const expectedValue = exportedColorToCss(path, theme.colors[path], inventory)
      assert.equal(
        declarations.get(cssName),
        expectedValue.toLowerCase(),
        `${themeName} theme value for ${path} must match the Figma export`,
      )
    }
  }

  for (const [themeName, theme] of Object.entries(inventory.themes)) {
    const color = (path: string) => resolveHex(theme.colors[path])
    const requiredPairs: Array<[string, string, number]> = [
      ['text.primary', 'bg.highlight', 4.5],
      ['text.secondary', 'bg.highlight', 4.5],
      ['status.positive', 'status.positive-subtle', 4.5],
      ['status.negative', 'status.negative-subtle', 4.5],
      ['accent.strong', 'bg.page', 3],
      ['accent.strong', 'bg.subtle', 3],
      ['accent.strong', 'bg.selected', 3],
    ]

    for (const [foreground, background, minimum] of requiredPairs) {
      const ratio = contrastRatio(color(foreground), color(background))
      assert.ok(
        ratio >= minimum,
        `${themeName}: ${foreground} on ${background} is ${ratio.toFixed(2)}:1; expected at least ${minimum}:1`,
      )
    }
  }
})

test('superseded legacy tokens and Tailwind mappings are retired without production consumers', async () => {
  const [tokensSource, tailwindSource, frontendSources, packageSources] = await Promise.all([
    readFile(new URL('./tokens.css', import.meta.url), 'utf8'),
    readFile(new URL('../../tailwind.config.ts', import.meta.url), 'utf8'),
    readProductionSources(new URL('../../../../apps/', import.meta.url), 'apps/'),
    readProductionSources(new URL('../../../../packages/', import.meta.url), 'packages/'),
  ])
  const retiredVariables = [
    '--color-action-primary',
    '--color-action-primary-soft',
    '--color-state-success',
    '--color-state-warning',
    '--color-state-error',
    '--color-surface-default',
    '--color-surface-emphasis',
    '--color-surface-muted',
    '--color-surface-code',
    '--color-text-strong',
    '--gradient-canvas-accent',
    '--shadow-elevation-soft',
    '--text-h',
    '--panel-bg',
    '--hero-bg',
    '--detail-bg',
    '--code-bg',
    '--accent',
    '--success-border',
    '--warning-border',
    '--error-border',
    '--shadow',
  ]
  const variableAlternation = retiredVariables
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')
  const retiredVariablePattern = new RegExp(`(?:var\\(\\s*)?(?:${variableAlternation})(?![\\w-])`)
  const retiredUtilityPattern =
    /(?:^|[^A-Za-z0-9_-])(?:[\w-]+:)*(?:bg|text|border)-(?:surface-(?:default|emphasis|muted|code)|action-primary|state-(?:success|warning|error))(?![\w-])|(?:^|[^A-Za-z0-9_-])(?:[\w-]+:)*text-text-strong(?![\w-])|(?:^|[^A-Za-z0-9_-])(?:[\w-]+:)*shadow-elevation(?![\w-])/
  const productionSources = [...frontendSources, ...packageSources]
  const consumerMatches = productionSources.flatMap(({ path, source }) => {
    const matches = [
      ...source.matchAll(new RegExp(retiredVariablePattern.source, 'g')),
      ...source.matchAll(new RegExp(retiredUtilityPattern.source, 'g')),
    ].map((match) => match[0].trim())
    return matches.length ? [`${path}: ${matches.join(', ')}`] : []
  })
  assert.deepEqual(
    consumerMatches,
    [],
    `Retired legacy roles must have no production references:\n${consumerMatches.join('\n')}`,
  )

  const rootBlock = tokensSource.match(/:root\s*\{([\s\S]*?)\}/)?.[1]
  assert.ok(rootBlock, 'Expected the shared root token block')
  for (const role of retiredVariables) {
    assert.doesNotMatch(rootBlock, new RegExp(`^\\s*${role}\\s*:`, 'm'), `${role} declaration must be absent`)
  }
  const retiredTailwindVariables = [
    '--color-text-strong',
    '--color-surface-default',
    '--color-surface-emphasis',
    '--color-surface-muted',
    '--color-surface-code',
    '--color-action-primary',
    '--color-state-success',
    '--color-state-warning',
    '--color-state-error',
    '--shadow-elevation-soft',
  ]
  for (const role of retiredTailwindVariables) {
    assert.doesNotMatch(tailwindSource, new RegExp(`var\\(${role}\\)`), `${role} Tailwind variable mapping must be absent`)
  }
  for (const key of [
    'text-strong',
    'surface-default',
    'surface-emphasis',
    'surface-muted',
    'surface-code',
    'action-primary',
    'state-success',
    'state-warning',
    'state-error',
  ]) {
    assert.doesNotMatch(tailwindSource, new RegExp(`['"]${key}['"]\\s*:`), `${key} Tailwind utility mapping must be absent`)
  }
  assert.doesNotMatch(tailwindSource, /(?:^|\s)elevation:\s*['"]var\(--shadow-elevation-soft\)/)

  const preservedAliases = new Map([
    ['--text', 'var(--color-text-primary)'],
    ['--text-muted', 'var(--color-text-muted)'],
    ['--bg', 'var(--color-bg-canvas)'],
    ['--border', 'var(--color-border-subtle)'],
  ])
  for (const [alias, value] of preservedAliases) {
    assert.match(rootBlock, new RegExp(`^\\s*${alias}:\\s*${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')};`, 'm'))
  }
  assert.match(rootBlock, /^\s*--background:\s*var\(--bg-page\);/m)
  assert.match(rootBlock, /^\s*--ring:\s*var\(--accent-strong\);/m)
  const themesSource = await readFile(new URL('./themes.css', import.meta.url), 'utf8')
  assert.match(themesSource, /--status-positive:/)
  assert.match(themesSource, /--status-negative:/)
  assert.match(rootBlock, /--elevation-1-menu:/)
  assert.match(rootBlock, /--elevation-2-popover:/)
  assert.match(rootBlock, /--elevation-3-dialog:/)
})

test('December UXD roles match the exact handoff values in every theme', async () => {
  const [fixtureSource, themesSource, tailwindSource, tokensSource, mainSource] = await Promise.all([
    readFile(new URL('../../../../docs/uxd/flows/visual-design-decisions-2026-12.json', import.meta.url), 'utf8'),
    readFile(new URL('./themes.css', import.meta.url), 'utf8'),
    readFile(new URL('../../tailwind.config.ts', import.meta.url), 'utf8'),
    readFile(new URL('./tokens.css', import.meta.url), 'utf8'),
    readFile(new URL('../main.tsx', import.meta.url), 'utf8'),
  ])
  const fixture = JSON.parse(fixtureSource) as VisualDecisionFixture
  const themeSlugs = ['light', 'dark-orchid', 'pathfinder', 'warm-orchid', 'high-contrast']

  assert.equal(fixture.provenance.owner, 'UXD (Vy)')
  assert.equal(fixture.provenance.variableCollection, 'Theme')
  assert.match(fixture.provenance.handoff, /visual-design-decisions-2026-12\.md$/)
  assert.match(fixture.provenance.figmaUrl, /node-id=782-2/)
  assert.deepEqual(fixture.themeOrder, themeSlugs)
  assert.deepEqual(Object.keys(fixture.themes), themeSlugs)

  for (const slug of themeSlugs) {
    const expected = fixture.themes[slug]
    assert.deepEqual(Object.keys(expected).sort(), [...visualDecisionRoleNames].sort(), `${slug} fixture role set`)
    const block = slug === 'light'
      ? themesSource.match(/:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\}/)?.[1]
      : themesSource.match(new RegExp(`\\[data-theme="${slug}"\\]\\s*\\{([\\s\\S]*?)\\}`))?.[1]
    assert.ok(block, `Expected ${slug} theme block`)
    const declarations = new Map(
      [...block.matchAll(/^\s*(--[\w-]+|color-scheme)\s*:\s*([^;]+);/gm)].map(
        (match) => [match[1], match[2].trim().toLowerCase()],
      ),
    )
    for (const role of visualDecisionRoleNames) {
      assert.equal(declarations.get(role), expected[role]?.toLowerCase(), `${slug} ${role}`)
    }
  }

  const bodySmallItalic = fixture.typography['body-small-italic']
  assert.equal(bodySmallItalic.styleName, 'Body/Small Italic')
  assert.equal(bodySmallItalic.family, 'IBM Plex Sans')
  assert.equal(bodySmallItalic.fontStyle, 'italic')
  assert.equal(bodySmallItalic.weight, 400)
  assert.equal(bodySmallItalic.sizePx, 13)
  assert.equal(bodySmallItalic.lineHeight, 1.3846)
  assert.equal(bodySmallItalic.letterSpacingPx, 0)
  assert.equal(bodySmallItalic.metrics, 'Same as the existing Body/Small style')
  assert.match(tokensSource, /--typography-body-small-italic-font-family:\s*var\(--font-family-sans\)/)
  assert.match(tokensSource, /--typography-body-small-italic-font-weight:\s*400/)
  assert.match(tokensSource, /--typography-body-small-italic-font-size:\s*13px/)
  assert.match(tokensSource, /--typography-body-small-italic-line-height:\s*1\.3846/)
  assert.match(tokensSource, /--typography-body-small-italic-letter-spacing:\s*0px/)
  assert.match(tokensSource, /--typography-body-small-italic-font-style:\s*italic/)
  assert.match(mainSource, /@fontsource\/ibm-plex-sans\/400-italic\.css/)
  assert.match(tailwindSource, /'body-small-italic':\s*'var\(--typography-body-small-italic-font-family\)'/)
  assert.match(tailwindSource, /'body-small-italic':\s*\['var\(--typography-body-small-italic-font-size\)'/)
  assert.match(tailwindSource, /card:\s*'var\(--effect-card-shadow\)'/)
  assert.match(tailwindSource, /code:\s*'var\(--bg-code\)'/)
  assert.match(tailwindSource, /code:\s*'var\(--text-code\)'/)
  assert.match(tailwindSource, /'overlay-loading':\s*'var\(--bg-overlay-loading\)'/)
  const tailwindColorMappings: Array<[string, string]> = [
    ...visualDecisionRoleNames
      .filter((name) => name.startsWith('--feedback-'))
      .map((name): [string, string] => [name.slice(2), `var(${name})`]),
    ['destructive', 'var(--action-destructive)'],
    ['destructive-hover', 'var(--action-destructive-hover)'],
    ['on-destructive', 'var(--text-on-destructive)'],
    ['identity-avatar-surface', 'var(--identity-avatar-surface)'],
    ['identity-avatar-text', 'var(--identity-avatar-text)'],
  ]
  for (const [key, value] of tailwindColorMappings) {
    assert.ok(
      tailwindSource.includes(`'${key}': '${value}'`) ||
        tailwindSource.includes(`${key}: '${value}'`),
      `Missing Tailwind semantic mapping for ${key}`,
    )
  }
})

test('December UXD contrast requirements pass for all approved theme values', async () => {
  const [fixtureSource, inventorySource] = await Promise.all([
    readFile(new URL('../../../../docs/uxd/flows/visual-design-decisions-2026-12.json', import.meta.url), 'utf8'),
    readFile(new URL('../../../../docs/uxd/flows/design-tokens.json', import.meta.url), 'utf8'),
  ])
  const fixture = JSON.parse(fixtureSource) as VisualDecisionFixture
  const inventory = JSON.parse(inventorySource) as TokenInventory
  const minimumText = fixture.contrast.feedbackTextAgainstPageSubtleAndOwnSurface
  const minimumBorder = fixture.contrast.stateOnlyBorderAgainstPage
  const minimumDestructive = fixture.contrast.onDestructiveAgainstFillAndHover
  const minimumAccent = fixture.contrast.checkboxAccentAndFocusRingAgainstSurface
  assert.equal(minimumText, 4.5, 'UXD feedback text minimum must not be weakened')
  assert.equal(minimumBorder, 3, 'UXD state-border minimum must not be weakened')
  assert.equal(minimumDestructive, 4.5, 'UXD destructive-text minimum must not be weakened')
  assert.equal(minimumAccent, 3, 'UXD checkbox/focus minimum must not be weakened')
  const violations: string[] = []
  const verifyContrast = (
    themeName: string,
    role: string,
    foreground: string,
    backgroundName: string,
    background: string,
    minimum: number,
  ) => {
    const ratio = contrastRatio(foreground, background)
    if (ratio < minimum) {
      violations.push(
        `${themeName}: ${role} on ${backgroundName} is ${ratio.toFixed(2)}:1; expected at least ${minimum}:1`,
      )
    }
  }

  for (const [themeName, originalTheme] of Object.entries(inventory.themes)) {
    const slug = themeName === 'Light'
      ? 'light'
      : themeName === 'Dark / Orchid'
        ? 'dark-orchid'
        : themeName === 'High contrast'
          ? 'high-contrast'
          : themeName.toLowerCase().replaceAll(' / ', '-').replaceAll(' ', '-')
    const roles = fixture.themes[slug]
    assert.ok(roles, `Missing December theme roles for ${themeName}`)
    const page = resolveHex(originalTheme.colors['bg.page'])
    const subtle = resolveHex(originalTheme.colors['bg.subtle'])

    for (const kind of ['success', 'error', 'warning', 'info']) {
      const foreground = roles[`--feedback-${kind}-text`]
      const surface = roles[`--feedback-${kind}-surface`]
      for (const [backgroundName, background] of [
        ['page', page],
        ['subtle', subtle],
        [`feedback-${kind}-surface`, surface],
      ] as const) {
        verifyContrast(themeName, `feedback/${kind}-text`, foreground, backgroundName, background, minimumText)
      }

      verifyContrast(
        themeName,
        `feedback/${kind}-border`,
        roles[`--feedback-${kind}-border`],
        'page',
        page,
        minimumBorder,
      )
    }

    const destructiveText = roles['--text-on-destructive']
    for (const [backgroundName, background] of [
      ['action/destructive', roles['--action-destructive']],
      ['action/destructive-hover', roles['--action-destructive-hover']],
    ] as const) {
      verifyContrast(themeName, 'text/on-destructive', destructiveText, backgroundName, background, minimumDestructive)
    }

    const accent = resolveHex(originalTheme.colors['accent.strong'])
    verifyContrast(themeName, 'accent.strong (checkbox/focus)', accent, 'bg.subtle', subtle, minimumAccent)
  }
  assert.deepEqual(violations, [], `UXD-approved contrast discrepancies:\n${violations.join('\n')}`)
})
