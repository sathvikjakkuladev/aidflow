import { Box, Heading, Table, Tbody, Td, Tr } from '@chakra-ui/react'

// A small titled table with a label and a value on each row. `rows` looks
// like [['Medical', 2], ['Shelter', 5]].
export default function InfoTable({ title, rows }) {
  return (
    <Box>
      <Heading size="sm" mb={2}>
        {title}
      </Heading>
      <Table size="sm">
        <Tbody>
          {rows.map(([label, value]) => (
            <Tr key={label}>
              <Td>{label}</Td>
              <Td textAlign="right" fontWeight="bold">
                {value}
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </Box>
  )
}
