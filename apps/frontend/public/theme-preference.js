// @ts-check
;(function () {
  const storageKey = 'portfolio-os.theme-preference'
  /** @type {readonly import('../src/themePreferenceTypes').ThemeOption[]} */
  const options = [
    { id: 'system', label: 'Match system' },
    { id: 'light', label: 'Light' },
    { id: 'dark-orchid', label: 'Dark / Orchid' },
    { id: 'pathfinder', label: 'Pathfinder' },
    { id: 'warm-orchid', label: 'Warm / Orchid' },
    { id: 'high-contrast', label: 'High Contrast' },
  ]

  /** @param {string | null} value @returns {value is import('../src/themePreferenceTypes').ThemePreference} */
  function isPreference(value) {
    return options.some((option) => option.id === value)
  }

  /** @type {import('../src/themePreferenceTypes').ThemePreference} */
  let preference = 'light'
  /** @type {'read' | 'write' | null} */
  let storageError = null
  try {
    const stored = window.localStorage.getItem(storageKey)
    if (stored !== null) {
      if (isPreference(stored)) {
        preference = stored
      } else {
        console.warn('Invalid saved theme preference; using Light.', stored)
      }
    }
  } catch (error) {
    storageError = 'read'
    console.warn('Unable to read the saved theme preference.', error)
  }

  const media = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null
  const systemAvailable = media !== null &&
    typeof media.addEventListener === 'function' &&
    typeof media.removeEventListener === 'function'
  /** @returns {'light' | 'dark-orchid'} */
  const systemTheme = () => systemAvailable && media.matches ? 'dark-orchid' : 'light'
  /** @type {Set<() => void>} */
  const listeners = new Set()
  /** @type {import('../src/themePreferenceTypes').ThemeSnapshot} */
  let snapshot

  function update() {
    const currentSystemTheme = systemTheme()
    document.documentElement.dataset.theme = preference === 'system' ? currentSystemTheme : preference
    snapshot = { preference, systemTheme: currentSystemTheme, systemAvailable, storageError }
    listeners.forEach((listener) => listener())
  }

  let listening = false
  function syncListener() {
    if (!media || !systemAvailable) return
    const needed = preference === 'system' || listeners.size > 0
    if (needed && !listening) {
      media.addEventListener('change', update)
      listening = true
    } else if (!needed && listening) {
      media.removeEventListener('change', update)
      listening = false
    }
  }
  syncListener()
  if (preference === 'system' && !systemAvailable) {
    console.warn('System appearance tracking is unavailable; using Light.')
  }
  update()

  /** @type {import('../src/themePreferenceTypes').ThemePreferenceController} */
  window.themePreference = {
    options,
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      syncListener()
      if (snapshot.systemTheme !== systemTheme()) update()
      return () => {
        listeners.delete(listener)
        syncListener()
      }
    },
    select(value) {
      if (!isPreference(value)) {
        throw new TypeError(`Invalid theme preference: ${value}`)
      }
      preference = value
      syncListener()
      if (value === 'system' && !systemAvailable) {
        console.warn('System appearance tracking is unavailable; using Light.')
      }
      update()
      try {
        window.localStorage.setItem(storageKey, value)
        storageError = null
      } catch (error) {
        storageError = 'write'
        console.warn('Unable to save the theme preference.', error)
      }
      update()
    },
  }
})()
