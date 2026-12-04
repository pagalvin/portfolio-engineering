import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemePickerView } from './ThemePicker'
import type { ThemePreference, ThemePreferenceController } from './themePreferenceTypes'

;(globalThis as { React?: typeof React }).React = React

const source = readFileSync(new URL('../public/theme-preference.js', import.meta.url), 'utf8')
const key = 'portfolio-os.theme-preference'

function start({
  stored = null,
  dark = false,
  readFails = false,
  writeFails = false,
  mediaAvailable = true,
}: {
  stored?: string | null
  dark?: boolean
  readFails?: boolean
  writeFails?: boolean
  mediaAvailable?: boolean
} = {}) {
  let saved = stored
  let blockedWrites = writeFails
  const warnings: unknown[][] = []
  const root = { dataset: { theme: '' } }
  let change: (() => void) | undefined
  const media = {
    matches: dark,
    addEventListener(_type: string, listener: () => void) {
      change = listener
    },
    removeEventListener() {
      change = undefined
    },
  }
  const window = {
    localStorage: {
      getItem(name: string) {
        assert.equal(name, key)
        if (readFails) throw new Error('read blocked')
        return saved
      },
      setItem(name: string, value: string) {
        assert.equal(name, key)
        if (blockedWrites) throw new Error('write blocked')
        saved = value
      },
    },
    matchMedia: mediaAvailable ? () => media : undefined,
    themePreference: undefined as ThemePreferenceController | undefined,
  }
  runInNewContext(source, {
    window,
    document: { documentElement: root },
    console: { warn: (...args: unknown[]) => warnings.push(args) },
  })
  assert.ok(window.themePreference)
  return {
    controller: window.themePreference,
    root,
    warnings,
    saved: () => saved,
    allowWrites() {
      blockedWrites = false
    },
    setDark(value: boolean) {
      media.matches = value
      change?.()
    },
  }
}

test('startup restores valid values and rejects stale values without rewriting them', () => {
  const initial = start()
  assert.equal(initial.root.dataset.theme, 'light')
  assert.equal(initial.saved(), null)
  for (const id of ['light', 'dark-orchid', 'pathfinder', 'warm-orchid', 'high-contrast'] as const) {
    const restored = start({ stored: id })
    assert.equal(restored.root.dataset.theme, id)
    assert.equal(restored.controller.getSnapshot().preference, id)
  }
  const invalid = start({ stored: 'old-theme' })
  assert.equal(invalid.root.dataset.theme, 'light')
  assert.equal(invalid.saved(), 'old-theme')
  assert.equal(invalid.warnings.length, 1)
  assert.throws(() => invalid.controller.select('invalid' as ThemePreference), /Invalid theme preference/)
  assert.equal(invalid.root.dataset.theme, 'light')
})

test('selection applies immediately and persists; an explicit theme ignores system changes', () => {
  const app = start()
  let notifications = 0
  const unsubscribe = app.controller.subscribe(() => { notifications += 1 })
  for (const id of ['light', 'dark-orchid', 'warm-orchid', 'high-contrast', 'pathfinder'] as const) {
    app.controller.select(id)
    assert.equal(app.root.dataset.theme, id)
    assert.equal(app.saved(), id)
  }
  assert.equal(app.controller.getSnapshot().preference, 'pathfinder')
  app.setDark(true)
  assert.equal(app.root.dataset.theme, 'pathfinder')
  assert.equal(app.controller.getSnapshot().systemTheme, 'dark-orchid')
  assert.ok(notifications > 0)
  unsubscribe()
  const before = notifications
  app.controller.select('light')
  assert.equal(notifications, before)
})

test('Match system persists its preference and reacts to system changes', () => {
  const app = start({ stored: 'system' })
  assert.equal(app.root.dataset.theme, 'light')
  app.setDark(true)
  assert.equal(app.root.dataset.theme, 'dark-orchid')
  assert.equal(app.controller.getSnapshot().preference, 'system')
  assert.equal(app.saved(), 'system')
  app.setDark(false)
  assert.equal(app.root.dataset.theme, 'light')
  app.controller.select('system')
  assert.equal(app.saved(), 'system')
  const restored = start({ stored: app.saved(), dark: true })
  assert.equal(restored.root.dataset.theme, 'dark-orchid')
  assert.equal(restored.controller.getSnapshot().preference, 'system')
})

test('storage and unavailable system errors are visible in state', () => {
  const readError = start({ readFails: true })
  assert.equal(readError.root.dataset.theme, 'light')
  assert.equal(readError.controller.getSnapshot().storageError, 'read')
  readError.controller.select('warm-orchid')
  assert.equal(readError.controller.getSnapshot().storageError, null)
  const writeError = start({ stored: 'light', writeFails: true })
  writeError.controller.select('high-contrast')
  assert.equal(writeError.root.dataset.theme, 'high-contrast')
  assert.equal(writeError.saved(), 'light')
  assert.equal(writeError.controller.getSnapshot().storageError, 'write')
  writeError.allowWrites()
  writeError.controller.select('pathfinder')
  assert.equal(writeError.saved(), 'pathfinder')
  assert.equal(writeError.controller.getSnapshot().storageError, null)
  const noMedia = start({ stored: 'system', mediaAvailable: false })
  assert.equal(noMedia.root.dataset.theme, 'light')
  assert.equal(noMedia.controller.getSnapshot().systemAvailable, false)
  assert.ok(noMedia.warnings.length > 0)
})

test('picker renders six labelled radios, one checked choice, semantic previews and focus', () => {
  const app = start({ stored: 'system', dark: true })
  assert.deepEqual(
    Array.from(app.controller.options, (option) => option.id),
    ['system', 'light', 'dark-orchid', 'pathfinder', 'warm-orchid', 'high-contrast'],
  )
  const markup = renderToStaticMarkup(
    <ThemePickerView
      options={app.controller.options}
      snapshot={app.controller.getSnapshot()}
      onSelect={app.controller.select}
    />,
  )
  for (const label of ['Match system', 'Light', 'Dark / Orchid', 'Pathfinder', 'Warm / Orchid', 'High Contrast']) {
    assert.ok(markup.includes(label), label)
  }
  assert.match(markup, /<fieldset>/)
  assert.match(markup, /<legend[^>]*>Theme<\/legend>/)
  assert.equal((markup.match(/type="radio"/g) ?? []).length, 6)
  assert.equal((markup.match(/checked=""/g) ?? []).length, 1)
  assert.match(markup, /Match system \(Selected\)/)
  assert.equal((markup.match(/aria-hidden="true"/g) ?? []).length, 6)
  for (const swatchClass of [
    'bg-[var(--bg-page)]',
    'bg-[var(--bg-subtle)]',
    'bg-[var(--border-subtle)]',
    'bg-[var(--text-primary)]',
    'bg-[var(--accent-strong)]',
  ]) {
    assert.equal(markup.split(swatchClass).length - 1, 6, swatchClass)
  }
  assert.match(markup, /focus-visible:ring-ring/)
  assert.match(markup, /data-theme="dark-orchid"/)
})

test('picker and its test do not contain interpolated Tailwind variable utilities', () => {
  const interpolatedUtility = new RegExp('bg-\\[var\\(\\$\\{')
  for (const file of ['./ThemePicker.tsx', './themePreference.test.tsx']) {
    assert.doesNotMatch(readFileSync(new URL(file, import.meta.url), 'utf8'), interpolatedUtility, file)
  }
})

test('picker presents actionable storage and system warnings', () => {
  for (const [app, message] of [
    [start({ readFails: true }), 'Could not read your saved theme'],
    [start({ stored: 'system', mediaAvailable: false }), 'System appearance is unavailable'],
  ] as const) {
    const markup = renderToStaticMarkup(
      <ThemePickerView options={app.controller.options} snapshot={app.controller.getSnapshot()} onSelect={app.controller.select} />,
    )
    assert.ok(markup.includes(message))
    assert.match(markup, /aria-live="polite"/)
  }
  const app = start({ writeFails: true })
  app.controller.select('pathfinder')
  const markup = renderToStaticMarkup(
    <ThemePickerView options={app.controller.options} snapshot={app.controller.getSnapshot()} onSelect={app.controller.select} />,
  )
  assert.match(markup, /Could not save your theme/)
  assert.match(markup, /Pathfinder \(Selected\)/)
})

test('bootstrap is loaded synchronously in the head before the application entry', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.match(html, /<script src="\/theme-preference\.js"><\/script>[\s\S]*<\/head>/)
  assert.ok(html.indexOf('/theme-preference.js') < html.indexOf('/src/main.tsx'))
})

test('Preferences keeps the existing Help refresh control', () => {
  const app = readFileSync(new URL('./App.tsx', import.meta.url), 'utf8')
  assert.match(app, /path="preferences"\s+element=\{<div className="space-y-6"><ThemePicker \/><HelpRefreshControl \/><\/div>\}/)
})
