import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'

const pageSource = fs.readFileSync(new URL('./InvestorProfilePage.tsx', import.meta.url), 'utf8')
const inputSource = fs.readFileSync(new URL('./components/ui/input.tsx', import.meta.url), 'utf8')
const selectSource = fs.readFileSync(new URL('./components/ui/select.tsx', import.meta.url), 'utf8')
const textareaSource = fs.readFileSync(new URL('./components/ui/textarea.tsx', import.meta.url), 'utf8')

test('Investor Profile feedback uses generic success and error semantic roles', () => {
  assert.match(pageSource, /className="status-panel error-panel mb-4" role="alert"[\s\S]*?text-feedback-error-text/)
  assert.match(pageSource, /className="status-panel success-panel mb-4" role="status"[\s\S]*?text-feedback-success-text/)
  assert.doesNotMatch(pageSource, /text-red-\d+|text-green-\d+|text-state-(?:success|error)/)
})

test('Investor Profile preview controls use the shared semantic link Button variant', () => {
  assert.equal((pageSource.match(/variant="link"/g) ?? []).length, 2)
  assert.match(pageSource, /variant="link"[\s\S]*?showStrategyPreview/)
  assert.match(pageSource, /variant="link"[\s\S]*?showAiContextPreview/)
  assert.doesNotMatch(pageSource, /text-blue-600/)
})

test('Investor Profile objective hints use the approved muted Body/Small Italic treatment', () => {
  assert.match(
    pageSource,
    /obj\.educationalHint && \(\s*<span className="mt-0\.5 block font-body-small-italic text-body-small-italic italic text-text-muted">/,
  )
})

test('Investor Profile text controls use shared components and preserve their form contracts', () => {
  assert.match(pageSource, /import \{ Input \} from '\.\/components\/ui\/input'/)
  assert.match(pageSource, /import \{ Select \} from '\.\/components\/ui\/select'/)
  assert.match(pageSource, /import \{ Textarea \} from '\.\/components\/ui\/textarea'/)

  assert.match(pageSource, /<label htmlFor="preferredName"[\s\S]*?Preferred Name \/ Handle/)
  assert.match(pageSource, /<Input\s+id="preferredName"\s+type="text"/)
  assert.match(pageSource, /id="preferredName"[\s\S]*?placeholder="e\.g\. Alex"/)
  assert.match(pageSource, /value=\{preferredName\}\s+onChange=\{\(e\) => setPreferredName\(e\.target\.value\)\}/)
  assert.match(pageSource, /id="preferredName"[\s\S]*?className="w-full max-w-md/)
  assert.match(pageSource, /<label htmlFor="experienceLevel"[\s\S]*?Options Experience Level/)
  assert.match(pageSource, /<Select\s+id="experienceLevel"/)
  assert.match(pageSource, /value=\{experienceLevel\}\s+onChange=\{\(e\) => setExperienceLevel\(e\.target\.value as ExperienceLevel \| ''\)\}/)
  assert.match(pageSource, /<Textarea\s+id="customStrategyDescription"\s+rows=\{4\}/)
  assert.match(pageSource, /id="customStrategyDescription"[\s\S]*?placeholder="e\.g\. I sell deep ITM/)
  assert.match(pageSource, /value=\{customStrategyDescription\}\s+onChange=\{\(e\) => setCustomStrategyDescription\(e\.target\.value\)\}/)
  assert.match(pageSource, /<Textarea\s+id="freeformAiContext"\s+rows=\{4\}/)
  assert.match(pageSource, /id="freeformAiContext"[\s\S]*?placeholder="e\.g\. This is a tax-advantaged/)
  assert.match(pageSource, /value=\{freeformAiContext\}\s+onChange=\{\(e\) => setFreeformAiContext\(e\.target\.value\)\}/)

  for (const id of ['preferredName', 'experienceLevel', 'customStrategyDescription', 'freeformAiContext']) {
    assert.doesNotMatch(pageSource, new RegExp(`<(?:input|select|textarea)\\s+id="${id}"`))
  }

  assert.match(pageSource, /type="checkbox"[\s\S]*?accent-accent-strong/)
  assert.match(pageSource, /type="radio"[\s\S]*?accent-accent-strong/)
})

test('shared Input and Textarea provide semantic foreground with existing control states', () => {
  for (const source of [inputSource, textareaSource]) {
    assert.match(source, /text-text-primary/)
    assert.match(source, /bg-subtle/)
    assert.match(source, /border-border-muted/)
    assert.match(source, /placeholder:text-text-muted/)
    assert.match(source, /focus-visible:ring-ring/)
    assert.match(source, /aria-\[invalid=true\]:border-feedback-error-border/)
  }

  assert.match(selectSource, /text-text-primary/)
})
