import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { isProfileEmpty } from './emptyProfileAlertUtils'

const componentSource = await readFile(new URL('./EmptyProfileAlert.tsx', import.meta.url), 'utf8')

test('empty-profile classification recognizes an empty or personalized profile', () => {
  const emptyProfile = {
    id: 'profile-1',
    organizationId: 'organization-1',
    userId: 'user-1',
    preferredName: null,
    experienceLevel: null,
    portfolioContext: null,
    primaryObjective: null,
    strategyPresets: null,
    customStrategyDescription: null,
    freeformAiContext: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  } as const

  assert.equal(isProfileEmpty(null), true)
  assert.equal(isProfileEmpty(emptyProfile), true)
  assert.equal(isProfileEmpty({ ...emptyProfile, primaryObjective: 'long-term-growth' }), false)
  assert.equal(isProfileEmpty({ ...emptyProfile, preferredName: '   ' }), true)
})

test('empty-profile prompt is an informational status and preserves its link and dismissal', () => {
  assert.match(componentSource, /<Alert variant="info" role="status"/)
  assert.match(componentSource, /Personalize your AI Journal Analysis/)
  assert.match(componentSource, /You haven't set up your Personal Investor Profile yet\./)
  assert.match(componentSource, /to="\/workspace\/settings\/profile"/)
  assert.match(componentSource, /aria-label="Dismiss alert"/)
  assert.match(componentSource, /localStorage\.setItem\(DISMISSAL_KEY, 'true'\)/)
  assert.doesNotMatch(componentSource, /amber-/)
})
