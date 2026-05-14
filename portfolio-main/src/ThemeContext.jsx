import { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext()

export const THEME_MODES = ['bold', 'dark', 'soft']

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('portfolio-theme') || 'bold'
  })

  // Apply data-theme attribute on mount and whenever theme changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const cycleTheme = () => {
    const next = THEME_MODES[(THEME_MODES.indexOf(theme) + 1) % THEME_MODES.length]
    setTheme(next)
    localStorage.setItem('portfolio-theme', next)
    document.documentElement.setAttribute('data-theme', next)
  }

  return (
    <ThemeContext.Provider value={{ theme, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
