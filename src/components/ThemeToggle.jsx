import { useState } from 'react'

const STORAGE_KEY = 'theme'

function ThemeToggle() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  )

  function handleClick() {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage can be blocked; the theme still changes for this visit.
    }
    setTheme(next)
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-pressed={theme === 'dark'}
      onClick={handleClick}
    >
      {theme === 'dark' ? (
        <>
          <span aria-hidden="true">☀️</span> Світла тема
        </>
      ) : (
        <>
          <span aria-hidden="true">🌙</span> Темна тема
        </>
      )}
    </button>
  )
}

export default ThemeToggle
