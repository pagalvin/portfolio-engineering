import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const readSource = (path: string) => readFile(new URL(path, import.meta.url), 'utf8')

test('ProfilePicker and ProfileSwitcher use the approved shared avatar roles', async () => {
  const [picker, switcher, tailwindConfig] = await Promise.all([
    readSource('./components/ProfilePicker.tsx'),
    readSource('./components/ProfileSwitcher.tsx'),
    readSource('../tailwind.config.ts'),
  ])

  assert.match(picker, /bg-identity-avatar-surface text-identity-avatar-text/)
  assert.match(switcher, /bg-identity-avatar-surface text-identity-avatar-text/)
  assert.doesNotMatch(picker, /bg-action-primary\/10|group-hover:bg-action-primary|group-hover:text-white/)
  assert.doesNotMatch(switcher, /bg-action-primary(?:\/10)?\s+text-(?:action-primary|white)/)
  assert.match(tailwindConfig, /'identity-avatar-surface': 'var\(--identity-avatar-surface\)'/)
  assert.match(tailwindConfig, /'identity-avatar-text': 'var\(--identity-avatar-text\)'/)
  assert.match(tailwindConfig, /'overlay-loading': 'var\(--bg-overlay-loading\)'/)
})

test('Current profile is matched by the authenticated ID contract only', async () => {
  const [picker, switcher, app, apiContractTest] = await Promise.all([
    readSource('./components/ProfilePicker.tsx'),
    readSource('./components/ProfileSwitcher.tsx'),
    readSource('./App.tsx'),
    readSource('../../api/src/plugins/public.test.ts'),
  ])

  assert.match(picker, /profile\.id === currentProfileId/)
  assert.match(picker, /aria-current=\{isCurrentProfile \? 'true' : undefined\}/)
  assert.match(picker, /gap-1 font-label-small-strong text-label-small-strong text-accent-strong/)
  assert.match(picker, /className="h-3\.5 w-3\.5"/)
  assert.match(picker, />\s*Current\s*</)
  assert.doesNotMatch(picker, /profile\.(?:displayName|email)\s*===\s*currentProfileId/)

  assert.match(switcher, /currentProfileId\?: string/)
  assert.match(switcher, /currentProfileId=\{currentProfileId\}/)
  assert.match(app, /<ProfileSwitcher\s+currentProfileId=\{userId\}/)
  assert.match(app, /userId=\{session\.user\.id\}/)
  assert.match(apiContractTest, /assert\.equal\(selectBody\.user\.id, aliceProfile\.id\)/)
  assert.match(apiContractTest, /assert\.equal\(reloadedBody\.user\.id, aliceProfile\.id\)/)
  assert.match(picker, /onClick=\{\(\) => handleSelect\(profile\.id\)\}/)
  assert.match(switcher, /body: JSON\.stringify\(\{ profileId \}\)/)
})

test('profile-card hover changes only the border and keeps the name primary', async () => {
  const picker = await readSource('./components/ProfilePicker.tsx')

  assert.match(picker, /border-border-subtle bg-subtle p-4 text-left transition-colors hover:border-accent-strong/)
  assert.match(picker, /<p className="font-semibold text-text-primary">\s*\{profile\.displayName\}/)
  assert.doesNotMatch(picker, /hover:shadow|group-hover:text-action-primary|transition-all/)
})

test('profile selection loading overlay uses approved surface, message, spinner, and busy semantics', async () => {
  const picker = await readSource('./components/ProfilePicker.tsx')

  assert.match(picker, /aria-busy=\{selectingId === profile\.id\}/)
  assert.match(picker, /role="status"\s+aria-live="polite"/)
  assert.match(picker, /bg-overlay-loading font-medium text-text-primary/)
  assert.match(picker, /h-4 w-4 animate-spin/)
  assert.match(picker, /Signing in…/)
  assert.match(picker, /aria-hidden="true"/)
})
