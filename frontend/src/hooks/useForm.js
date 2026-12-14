import { useState } from 'react'

// Keeps the values of a form in one object. Give each input a `name` that
// matches a key in `startValues` and pass it `onChange={handleChange}`.
export function useForm(startValues) {
  const [values, setValues] = useState(startValues)

  function handleChange(event) {
    const { name, type, value, checked } = event.target
    setValues({ ...values, [name]: type === 'checkbox' ? checked : value })
  }

  return { values, handleChange, setValues }
}
