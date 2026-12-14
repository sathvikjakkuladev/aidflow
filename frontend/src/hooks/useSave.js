import { useState } from 'react'

// For anything that sends a change to the server (forms, delete buttons).
// It keeps track of whether we are waiting and what went wrong.
//
//   const { saving, saved, error, save } = useSave()
//   save(async () => { await deleteTeam(id) })
//
// `saved` turns true after a save that worked, for showing a "Saved." message.
export function useSave() {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  async function save(action) {
    setSaving(true)
    setSaved(false)
    setError('')
    try {
      await action()
      setSaved(true)
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  return { saving, saved, error, save }
}
