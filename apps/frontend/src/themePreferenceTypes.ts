export type ThemeId =
  | 'light'
  | 'dark-orchid'
  | 'pathfinder'
  | 'warm-orchid'
  | 'high-contrast'

export type ThemePreference = 'system' | ThemeId

export interface ThemeOption {
  id: ThemePreference
  label: string
}

export interface ThemeSnapshot {
  preference: ThemePreference
  systemTheme: 'light' | 'dark-orchid'
  systemAvailable: boolean
  storageError: 'read' | 'write' | null
}

export interface ThemePreferenceController {
  options: readonly ThemeOption[]
  getSnapshot: () => ThemeSnapshot
  subscribe: (listener: () => void) => () => void
  select: (preference: ThemePreference) => void
}

declare global {
  interface Window {
    themePreference: ThemePreferenceController
  }
}
