const API_URL = 'https://rickandmortyapi.com/api/character'

// Returns the first page of characters, filtered by name when given.
// With a name filter, the API answers 404 when nothing matches: that is an empty
// result. Without a filter, 404 means the API itself failed, so it is an error.
export async function fetchCharacters(name, signal) {
  const params = new URLSearchParams()
  const trimmed = name.trim()
  if (trimmed) params.set('name', trimmed)
  const query = params.toString()
  const url = query ? `${API_URL}?${query}` : API_URL

  const response = await fetch(url, { signal })
  if (response.status === 404 && trimmed) {
    return []
  }
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  const data = await response.json()
  if (!Array.isArray(data?.results)) {
    throw new Error('Unexpected API response: "results" is not an array')
  }
  return data.results
}
