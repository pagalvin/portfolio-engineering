import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router'
import { SettingsShell } from './SettingsShell'

;(globalThis as { React?: typeof React }).React = React

function renderSettingsShell(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/workspace/settings" element={<SettingsShell />}>
          <Route path=":section" element={<div />} />
          <Route path="your-ai/*" element={<div />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

test('Settings sections are routed navigation links with current destination semantics', () => {
  const markup = renderSettingsShell('/workspace/settings/profile')

  assert.match(markup, /<nav class="settings-tabs" aria-label="Settings sections">/)
  assert.doesNotMatch(markup, /role="(?:tablist|tab|tabpanel)"/)
  assert.match(
    markup,
    /<a(?=[^>]*class="nav-link active")(?=[^>]*href="\/workspace\/settings\/profile")(?=[^>]*aria-current="page")[^>]*>Investor Profile<\/a>/,
  )
  assert.match(
    markup,
    /<a(?=[^>]*class="nav-link")(?![^>]*class="nav-link active")(?=[^>]*href="\/workspace\/settings\/your-ai")[^>]*>Your AI<\/a>/,
  )
  for (const destination of [
    '/workspace/settings/your-ai',
    '/workspace/settings/profile',
    '/workspace/settings/preferences',
    '/workspace/settings/account',
  ]) {
    assert.ok(markup.includes(`href="${destination}"`), `Missing route ${destination}`)
  }
})

test('Settings keeps the Your AI section selected on its nested routes', () => {
  const markup = renderSettingsShell('/workspace/settings/your-ai/connections')

  assert.match(
    markup,
    /<a(?=[^>]*class="nav-link active")(?=[^>]*href="\/workspace\/settings\/your-ai")(?=[^>]*aria-current="page")[^>]*>Your AI<\/a>/,
  )
  assert.equal((markup.match(/aria-current="page"/g) ?? []).length, 1)
})
