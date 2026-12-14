import { useState } from 'react'

// For anything that sends a change to the server (forms, delete buttons).
// It keeps track of whether we are waiting and what went wrong.
//
//   const { saving, error, save } = useSave()
//   save(async () => { await deleteTeam(id) })
export function useSave() {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save(action) {
    setSaving(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  return { saving, error, save }
}
