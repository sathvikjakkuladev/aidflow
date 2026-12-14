import { Badge, Button, Flex, Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr } from '@chakra-ui/react'
import { useSettings } from '../context/SettingsContext'

// The list of teams with an Edit and a Remove button on each row.
export default function TeamTable({ teams, onEdit, onDelete }) {
  const { t } = useSettings()
  return (
    <TableContainer>
      <Table size="sm">
        <Thead>
          <Tr>
            <Th>{t('teams.name')}</Th>
            <Th>{t('teams.lead')}</Th>
            <Th>{t('teams.town')}</Th>
            <Th isNumeric>{t('teams.members')}</Th>
            <Th isNumeric>{t('teams.openCalls')}</Th>
            <Th>{t('teams.status')}</Th>
            <Th />
          </Tr>
        </Thead>
        <Tbody>
          {teams.map((team) => (
            <Tr key={team.id}>
              <Td fontWeight="bold">{team.name}</Td>
              <Td>
                {team.lead_name}
                <Text fontSize="xs" color="gray.500">
                  {team.lead_phone}
                </Text>
              </Td>
              <Td>{team.town}</Td>
              <Td isNumeric>{team.members}</Td>
              <Td isNumeric>{team.open_calls}</Td>
              <Td>
                <Badge colorScheme={team.is_active ? 'green' : 'gray'}>
                  {team.is_active ? t('teams.onDuty') : t('teams.offDuty')}
                </Badge>
              </Td>
              <Td>
                <Flex gap={2}>
                  <Button size="xs" onClick={() => onEdit(team)}>
                    {t('teams.edit')}
                  </Button>
                  <Button size="xs" variant="outline" colorScheme="red" onClick={() => onDelete(team)}>
                    {t('teams.remove')}
                  </Button>
                </Flex>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </TableContainer>
  )
}
