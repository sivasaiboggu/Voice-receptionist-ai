import { createContext, useCallback, useContext, useLayoutEffect, useState, type ReactNode } from 'react'

type Theme = 'light' | 'dark'
const key = 'vr-theme'
const ThemeContext = createContext<{ theme: Theme; setTheme: (theme: Theme) => void }>({ theme: 'light', setTheme: () => {} })

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem(key)
      if (saved === 'dark' || saved === 'light') return saved
    } catch {
      // Appearance still works when storage is blocked.
    }
    return 'light'
  })

  // Switch the theme with transitions held off for one frame, so the whole
  // page snaps to the new theme instead of smearing through every hover color.
  const setTheme = useCallback((next: Theme) => {
    const guard = document.createElement('style')
    guard.textContent = '*,*::before,*::after{transition:none !important}'
    document.head.appendChild(guard)
    void document.documentElement.offsetHeight
    setThemeState(next)
    requestAnimationFrame(() => guard.remove())
  }, [])

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try { localStorage.setItem(key, theme) } catch { /* Storage is optional. */ }
  }, [theme])

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
