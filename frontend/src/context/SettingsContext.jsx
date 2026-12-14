import { createContext, useContext, useEffect, useState } from 'react'
import { useColorMode } from '@chakra-ui/react'
import en from '../translations/en'
import es from '../translations/es'

// The settings that apply to the whole website: dark mode, language and the
// coordinator's name. They are kept in a React context so any component can
// read them, and in localStorage so they are still there next time.

const SettingsContext = createContext()
const STORAGE_KEY = 'aidflow-settings'
const DEFAULT_SETTINGS = { darkMode: false, language: 'en', name: '' }
const TRANSLATIONS = { en, es }

function loadSettings() {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings)
  const { setColorMode } = useColorMode()

  // Runs every time a setting changes: save it and tell Chakra the color mode.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    setColorMode(settings.darkMode ? 'dark' : 'light')
  }, [settings, setColorMode])

  function changeSetting(name, value) {
    setSettings({ ...settings, [name]: value })
  }

  // Looks up a piece of text in the current language, for example
  // t('queue.title', { count: 12 }). Falls back to English if it's missing.
  function t(key, values = {}) {
    let text = TRANSLATIONS[settings.language][key] || en[key] || key
    for (const name in values) {
      text = text.replace('{' + name + '}', values[name])
    }
    return text
  }

  return (
    <SettingsContext.Provider value={{ settings, changeSetting, t }}>{children}</SettingsContext.Provider>
  )
}

// Use this in any component:  const { settings, changeSetting, t } = useSettings()
export function useSettings() {
  return useContext(SettingsContext)
}
