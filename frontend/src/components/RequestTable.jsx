import { useNavigate } from 'react-router-dom'
import { Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr } from '@chakra-ui/react'
import { useSettings } from '../context/SettingsContext'
import { waitingTime } from '../utils/format'
import SeverityBadge from './SeverityBadge'

// A table of requests with a Review button on each row. The Queue page and
// the Operations page both use it.
export default function RequestTable({ requests, emptyText }) {
  const { t } = useSettings()
  const navigate = useNavigate()

  if (requests.length === 0) {
    return <Text textAlign="center">{emptyText}</Text>
  }

  return (
    <TableContainer>
      <Table size="sm">
        <Thead>
          <Tr>
            <Th>{t('table.severity')}</Th>
            <Th>{t('table.request')}</Th>
            <Th>{t('table.need')}</Th>
            <Th>{t('table.town')}</Th>
            <Th isNumeric>{t('table.people')}</Th>
            <Th isNumeric>{t('table.waiting')}</Th>
            <Th>{t('table.team')}</Th>
            <Th />
          </Tr>
        </Thead>
        <Tbody>
          {requests.map((request) => (
            <Tr key={request.id}>
              <Td>
                {/* Until a coordinator rates it, show the suggestion with a "?" */}
                <SeverityBadge level={request.severity || request.suggested_severity} />
                {!request.severity && request.suggested_severity && ' ?'}
              </Td>
              <Td fontWeight="bold">{request.reference}</Td>
              <Td maxW="260px">
                {t('need.' + request.need)}
                <Text fontSize="xs" noOfLines={1}>
                  {request.details}
                </Text>
              </Td>
              <Td>{request.town}</Td>
              <Td isNumeric>{request.people}</Td>
              <Td isNumeric>{waitingTime(request.submitted_at)}</Td>
              <Td>{request.team_name || t('table.noTeam')}</Td>
              <Td>
                <button
                  type="button"
                  className="btn btn-tiny"
                  onClick={() => navigate('/review/' + request.id)}
                >
                  {t('table.review')}
                </button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </TableContainer>
  )
}
