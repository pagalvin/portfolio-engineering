import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const readSource = (path: string) => readFile(new URL(path, import.meta.url), 'utf8')

test('feedback consumers use their approved classifications without financial state colors', async () => {
  const [
    connectionList,
    connectionForm,
    helpRefresh,
    journalAnalysis,
    journalPage,
    emptyProfile,
    investorProfile,
    securityMaster,
    profilePicker,
    placeholder,
    appCss,
    alert,
    accountSettings,
    deleteProfileDialog,
    configurationError,
    journalReview,
    helpTooltip,
    investorPage,
    button,
  ] = await Promise.all([
    readSource('./components/AiConnectionList.tsx'),
    readSource('./components/AiConnectionForm.tsx'),
    readSource('./HelpRefreshControl.tsx'),
    readSource('./components/JournalAnalysisPanel.tsx'),
    readSource('./JournalPage.tsx'),
    readSource('./components/EmptyProfileAlert.tsx'),
    readSource('./InvestorProfilePage.tsx'),
    readSource('./SecurityMasterPage.tsx'),
    readSource('./components/ProfilePicker.tsx'),
    readFile(new URL('../../../packages/ui/src/NotYetImplemented.tsx', import.meta.url), 'utf8'),
    readSource('./App.css'),
    readSource('./components/ui/alert.tsx'),
    readSource('./AccountSettingsPage.tsx'),
    readSource('./components/DeleteProfileDialog.tsx'),
    readSource('./components/ConfigurationErrorPanel.tsx'),
    readSource('./components/JournalReviewTable.tsx'),
    readSource('./components/HelpTooltip.tsx'),
    readSource('./InvestorProfilePage.tsx'),
    readSource('./components/ui/button.tsx'),
  ])
  const helpContentStatus = await readSource('./components/HelpContentStatus.tsx')

  assert.match(connectionList, /variant="success" role="status"/)
  assert.match(connectionList, /variant="error"/)
  assert.match(connectionForm, /<Alert variant="error">/)
  assert.match(helpRefresh, /<Alert variant="warning"/)
  assert.match(helpContentStatus, /<Alert variant="warning" role="status"/)
  assert.match(journalAnalysis, /id="journal-analysis-disclaimer"[\s\S]*?variant="info"[\s\S]*?role="note"/)
  assert.match(journalAnalysis, /<Alert variant="warning">[\s\S]*?Save this entry first/)
  assert.match(journalPage, /variant=\{isError \? 'error' : 'success'\}/)
  assert.match(journalPage, /aria-live=\{isError \? 'assertive' : 'polite'\}/)
  assert.match(emptyProfile, /<Alert variant="info" role="status"/)
  assert.match(investorProfile, /text-feedback-error-text/)
  assert.match(investorProfile, /text-feedback-success-text/)
  assert.match(investorProfile, /font-body-small-italic text-body-small-italic italic text-text-muted/)
  assert.match(securityMaster, /text-feedback-error-text/)
  assert.doesNotMatch(securityMaster, /text-text-danger/)
  assert.match(profilePicker, /text-feedback-error-text">\*</)
  assert.match(placeholder, /border-feedback-info-border bg-feedback-info-surface/)
  assert.match(placeholder, /text-text-muted">\{description\}/)
  assert.match(appCss, /\.authenticated-panel\s*\{[^}]*border-color: var\(--feedback-success-border\)/)
  assert.match(appCss, /\.unauthenticated-panel\s*\{[^}]*border-color: var\(--feedback-warning-border\)/)
  assert.match(appCss, /\.error-panel\s*\{[^}]*border-color: var\(--feedback-error-border\)/)
  assert.match(accountSettings, /className="border-feedback-error-border"[\s\S]*?className="text-text-primary">Danger Zone/)
  assert.match(accountSettings, /<Alert variant="warning">[\s\S]*?Deleting your profile/)
  assert.match(accountSettings, /<Alert variant="error">[\s\S]*?\{error\}/)
  assert.match(deleteProfileDialog, /<Alert variant="warning">[\s\S]*?<strong>Warning:<\/strong>/)
  assert.match(deleteProfileDialog, /<Alert variant="error" aria-live="polite">/)
  assert.match(configurationError, /<Alert variant="error">/)
  for (const [component, source] of [
    ['AccountSettingsPage', accountSettings],
    ['DeleteProfileDialog', deleteProfileDialog],
    ['ConfigurationErrorPanel', configurationError],
  ] as const) {
    assert.doesNotMatch(source, /<Alert\b[^>]*\bvariant="destructive"/, component)
  }
  assert.doesNotMatch(alert, /destructive:\s*['"]border-state-error/)

  assert.match(button, /destructive:\s*'bg-destructive text-on-destructive hover:bg-destructive-hover disabled:bg-disabled disabled:text-text-disabled disabled:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-\[3px\] focus-visible:rounded-\[9px\]'/)
  assert.match(button, /link:\s*'text-text-link underline-offset-4 hover:underline'/)
  assert.match(journalReview, /accent-accent-strong/)
  assert.match(await readSource('./components/JournalAnalysisPanel.tsx'), /uppercase tracking-wide text-accent-strong/)
  assert.match(appCss, /\.eyebrow\s*\{[^}]*color: var\(--accent-strong\)/)
  assert.match(profilePicker, /text-feedback-error-text hover:bg-feedback-error-surface hover:text-feedback-error-text/)
  assert.match(helpTooltip, /text-text-link underline focus-visible:outline-none focus-visible:ring-2/)
  assert.match(helpRefresh, /text-text-link underline focus-visible:outline-none/)
  assert.match(investorPage, /variant="link"[\s\S]*?showStrategyPreview/)
  assert.match(investorPage, /variant="link"[\s\S]*?showAiContextPreview/)
  assert.doesNotMatch(investorPage, /text-blue-600/)

  for (const source of [connectionList, connectionForm, journalAnalysis, journalPage, investorProfile]) {
    assert.doesNotMatch(source, /\b(?:text|border|bg)-state-(?:success|error|warning)\b/)
  }
})

test('shared field controls apply the feedback error border only when aria-invalid is true', async () => {
  const [input, select, textarea, securityMaster] = await Promise.all([
    readSource('./components/ui/input.tsx'),
    readSource('./components/ui/select.tsx'),
    readSource('./components/ui/textarea.tsx'),
    readSource('./SecurityMasterPage.tsx'),
  ])

  for (const [name, source] of Object.entries({ input, select, textarea })) {
    assert.match(source, /aria-\[invalid=true\]:border-feedback-error-border/, name)
  }
  assert.match(securityMaster, /aria-invalid=\{Boolean\(fieldErrors\.symbol\)\} aria-describedby=\{fieldErrors\.symbol \? 'security-symbol-error' : undefined\}/)
  assert.match(securityMaster, /id=\{id\} className="text-sm text-feedback-error-text"/)
})
