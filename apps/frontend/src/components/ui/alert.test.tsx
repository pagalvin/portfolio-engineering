import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const alertSource = await readFile(new URL('./alert.tsx', import.meta.url), 'utf8')

test('Alert feedback variants use the approved semantic text, border, and surface roles', () => {
  for (const [variant, role] of [
    ['success', 'success'],
    ['error', 'error'],
    ['warning', 'warning'],
    ['info', 'info'],
  ] as const) {
    assert.match(
      alertSource,
      new RegExp(`${variant}:\\s*'border-feedback-${role}-border bg-feedback-${role}-surface text-feedback-${role}-text'`),
    )
  }
  assert.doesNotMatch(alertSource, /destructive|state-error/)
  assert.doesNotMatch(alertSource, /\bdark:/)
  assert.match(alertSource, /role="alert"/)
  assert.match(alertSource, /'aria-hidden': true as const/)
})

test('Alert icons are 20px and distinguish success, error, warning, and info', () => {
  assert.match(alertSource, /className: 'h-5 w-5'/)
  assert.match(alertSource, /case 'success':[\s\S]*?m5 12 4 4L19 6/)
  assert.match(alertSource, /case 'warning':[\s\S]*?M10\.3 3\.9/)
  assert.match(alertSource, /case 'error':[\s\S]*?m18 6-12 12/)
  assert.match(alertSource, /case 'info':[\s\S]*?circle cx="12" cy="12" r="10"/)
})
