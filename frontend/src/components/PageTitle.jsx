import { Heading } from '@chakra-ui/react'

// The big centered title at the top of every page and form.
export default function PageTitle({ children }) {
  return (
    <Heading size="lg" textAlign="center" mb={6}>
      {children}
    </Heading>
  )
}
