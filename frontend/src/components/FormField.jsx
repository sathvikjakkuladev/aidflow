import { FormControl, FormHelperText, FormLabel } from '@chakra-ui/react'

// A label on top of an input, with an optional small hint under it.
//   <FormField label="Town" isRequired><Input name="town" ... /></FormField>
export default function FormField({ label, hint, isRequired, children }) {
  return (
    <FormControl isRequired={isRequired}>
      <FormLabel>{label}</FormLabel>
      {children}
      {hint && <FormHelperText fontSize="xs">{hint}</FormHelperText>}
    </FormControl>
  )
}
