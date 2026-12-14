import { useNavigate } from 'react-router-dom'
import { Flex, Text } from '@chakra-ui/react'

// The line under the Log In and Sign Up forms that takes you to the other one,
// like "Don't have an account?  [SIGN UP]".
export default function SwitchFormButton({ question, label, to }) {
  const navigate = useNavigate()
  return (
    <Flex justify="center" align="center" gap={3}>
      <Text fontSize="sm">{question}</Text>
      <button type="button" className="btn btn-small btn-outline" onClick={() => navigate(to)}>
        {label}
      </button>
    </Flex>
  )
}
