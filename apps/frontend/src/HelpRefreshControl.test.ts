import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { formatAttemptDate, refreshAnnouncement } from './helpRefreshFormatting'

const controlSource = fs.readFileSync(new URL('./HelpRefreshControl.tsx', import.meta.url), 'utf8')

test('shows the no-previous-attempt state', () => {
  assert.equal(formatAttemptDate(null), 'Help content has not been refreshed yet.')
})

test('formats a refresh attempt using the user locale', () => {
  const value = formatAttemptDate('2026-09-07T13:57:29.246Z')
  assert.match(value, /^Last help refresh attempted: /)
  assert.notEqual(value, 'Last help refresh attempted: 2026-09-07T13:57:29.246Z')
})

test('refresh announcements cover progress, success, and failed refresh recovery', () => {
  assert.equal(refreshAnnouncement('refreshing'), 'Refreshing help content.')
  assert.equal(refreshAnnouncement('success'), 'Help content refreshed.')
  assert.equal(
    refreshAnnouncement('failure'),
    'Help content could not be refreshed. Existing help remains available.',
  )
})

test('help refresh failures use warning feedback and preserve recovery links', () => {
  assert.match(controlSource, /refreshState === 'failure'[\s\S]*?<Alert variant="warning">/)
  assert.match(controlSource, /loadError \? \([\s\S]*?<Alert variant="warning" role="status">/)
  assert.match(controlSource, /create a GitHub issue/)
  assert.match(controlSource, /report it on the P\/OS subreddit/)
})
