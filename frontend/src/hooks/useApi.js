import { useEffect, useState } from 'react'

// Loads data from the API when a page opens, so every page doesn't have to
// repeat the same useState + useEffect code.
//
//   const { data, error, loading, reload, setData } = useApi(() => getTeams())
//
// Put values in `deps` to load again when they change (like the filters).
export function useApi(loadData, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    try {
      const result = await loadData()
      setData(result)
      setError('')
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, error, loading, reload: load, setData }
}
