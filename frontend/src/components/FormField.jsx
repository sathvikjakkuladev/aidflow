import { FormControl, FormHelperText, FormLabel } from '@chakra-ui/react'

// A label on top of an input, with an optional small hint under it.
//   <FormField label="Town" isRequired><Input name="town" ... /></FormField>
// `w` sets the width. Without it the field is as wide as its container.
export default function FormField({ label, hint, isRequired, w, children }) {
  return (
    <FormControl isRequired={isRequired} w={w}>
      <FormLabel>{label}</FormLabel>
      {children}
      {hint && <FormHelperText fontSize="xs">{hint}</FormHelperText>}
    </FormControl>
  )
}
