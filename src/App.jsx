import { useEffect, useRef, useState } from 'react'
import CharacterCard from './components/CharacterCard.jsx'
import CharacterModal from './components/CharacterModal.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { fetchCharacters } from './api/characters.js'
import './App.css'

const SEARCH_DELAY_MS = 300

function App() {
  const [status, setStatus] = useState('loading')
  const [characters, setCharacters] = useState([])
  const [query, setQuery] = useState('')
  const [searchedName, setSearchedName] = useState('')
  const [selected, setSelected] = useState(null)
  const isFirstLoad = useRef(true)

  useEffect(() => {
    const controller = new AbortController()
    const delay = isFirstLoad.current ? 0 : SEARCH_DELAY_MS
    isFirstLoad.current = false

    async function loadCharacters() {
      setStatus('loading')
      try {
        const results = await fetchCharacters(query, controller.signal)
        setCharacters(results)
        setSearchedName(query.trim())
        setStatus('success')
      } catch (error) {
        if (error.name === 'AbortError') return
        console.warn('Failed to load characters:', error)
        setStatus('error')
      }
    }

    const timer = setTimeout(loadCharacters, delay)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  return (
    <main className="page">
      <header className="page__header">
        <h1>Каталог персонажів</h1>
        <ThemeToggle />
      </header>

      <form className="search" role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="search">Пошук за ім'ям</label>
        <input
          id="search"
          type="search"
          placeholder="Наприклад, Rick"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
      </form>

      {status === 'loading' && (
        <div className="loader" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>Завантаження…</span>
        </div>
      )}

      {status === 'error' && (
        <p className="error" role="alert">
          Не вдалося завантажити дані. Спробуйте пізніше.
        </p>
      )}

      {status === 'success' && characters.length === 0 && (
        <p className="empty" role="status">
          Нічого не знайдено за запитом «{searchedName}».
        </p>
      )}

      {status === 'success' && characters.length > 0 && (
        <ul className="grid">
          {characters.map((character) => (
            <CharacterCard
              key={character.id}
              name={character.name}
              image={character.image}
              onSelect={() => setSelected(character)}
            />
          ))}
        </ul>
      )}

      {selected && (
        <CharacterModal character={selected} onClose={() => setSelected(null)} />
      )}
    </main>
  )
}

export default App
