import { useSyncExternalStore } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card'
import type { ThemeOption, ThemePreference, ThemeSnapshot } from './themePreferenceTypes'

interface ThemePickerViewProps {
  options: readonly ThemeOption[]
  snapshot: ThemeSnapshot
  onSelect: (preference: ThemePreference) => void
}

export function ThemePickerView({ options, snapshot, onSelect }: ThemePickerViewProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>Saved in this browser and shared across profiles.</CardDescription>
      </CardHeader>
      <CardContent>
        <fieldset>
          <legend className="mb-3 font-semibold">Theme</legend>
          <div className="space-y-2">
            {options.map((option) => {
              const selected = option.id === snapshot.preference
              const preview = option.id === 'system' ? snapshot.systemTheme : option.id
              return (
                <label
                  key={option.id}
                  className={`flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-md border p-3 hover:bg-selected ${selected ? 'border-accent-strong bg-selected' : 'border-border-subtle bg-subtle'}`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <input
                      type="radio"
                      name="theme-preference"
                      value={option.id}
                      checked={selected}
                      onChange={() => onSelect(option.id)}
                      className="h-4 w-4 accent-[var(--accent-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    <span>{option.label}{selected ? ' (Selected)' : ''}</span>
                  </span>
                  <span data-theme={preview} aria-hidden="true" className="flex gap-1">
                    <span className="h-4 w-4 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-page)]" />
                    <span className="h-4 w-4 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)]" />
                    <span className="h-4 w-4 rounded-full border border-[var(--border-subtle)] bg-[var(--border-subtle)]" />
                    <span className="h-4 w-4 rounded-full border border-[var(--border-subtle)] bg-[var(--text-primary)]" />
                    <span className="h-4 w-4 rounded-full border border-[var(--border-subtle)] bg-[var(--accent-strong)]" />
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
        <div aria-live="polite" aria-atomic="true" className="mt-3 text-sm text-text-primary">
          {snapshot.storageError === 'read' && (
            <p>Could not read your saved theme in this browser. Choose a theme to try saving again.</p>
          )}
          {snapshot.storageError === 'write' && (
            <p>Could not save your theme in this browser. Your choice may be lost on reload.</p>
          )}
          {snapshot.preference === 'system' && !snapshot.systemAvailable && (
            <p>System appearance is unavailable in this browser. Light is shown.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function ThemePicker() {
  const controller = window.themePreference
  const snapshot = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  return <ThemePickerView options={controller.options} snapshot={snapshot} onSelect={controller.select} />
}
