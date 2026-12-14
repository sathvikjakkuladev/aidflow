import { Alert, AlertIcon, Center, Spinner } from '@chakra-ui/react'

// Shows a spinner while data is loading or a red box if something failed.
// Shows nothing when there is no problem.
export default function LoadingOrError({ loading, error }) {
  if (error) {
    return (
      <Alert status="error" borderRadius="md" my={4}>
        <AlertIcon />
        {error}
      </Alert>
    )
  }
  if (loading) {
    return (
      <Center my={8}>
        <Spinner />
      </Center>
    )
  }
  return null
}
