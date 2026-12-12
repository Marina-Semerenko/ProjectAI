import { useEffect, useState } from 'react'
import CharacterCard from './components/CharacterCard.jsx'
import './App.css'

const API_URL = 'https://rickandmortyapi.com/api/character'

function App() {
  const [status, setStatus] = useState('loading')
  const [characters, setCharacters] = useState([])

  useEffect(() => {
    const controller = new AbortController()

    async function loadCharacters() {
      try {
        const response = await fetch(API_URL, { signal: controller.signal })
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const data = await response.json()
        if (!Array.isArray(data?.results)) {
          throw new Error('Unexpected API response: "results" is not an array')
        }
        setCharacters(data.results)
        setStatus('success')
      } catch (error) {
        if (error.name === 'AbortError') return
        console.warn('Failed to load characters:', error)
        setStatus('error')
      }
    }

    loadCharacters()
    return () => controller.abort()
  }, [])

  return (
    <main className="page">
      <h1>Каталог персонажів</h1>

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

      {status === 'success' && (
        <ul className="grid">
          {characters.map((character) => (
            <CharacterCard
              key={character.id}
              name={character.name}
              image={character.image}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
