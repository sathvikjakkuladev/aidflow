import { useNavigate } from 'react-router-dom'
import { Button, Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr } from '@chakra-ui/react'
import { useSettings } from '../context/SettingsContext'
import { describeLog, formatDate } from '../utils/format'

// A table of history lines. The Review page uses it for one request, and the
// Operations page uses it with showRequest to list decisions on all of them.
export default function LogTable({ entries, showRequest }) {
  const { settings, t } = useSettings()
  const navigate = useNavigate()

  return (
    <TableContainer>
      <Table size="sm">
        <Thead>
          <Tr>
            <Th>{t('log.when')}</Th>
            {showRequest && <Th>{t('table.request')}</Th>}
            <Th>{t('log.what')}</Th>
            <Th>{t('log.by')}</Th>
          </Tr>
        </Thead>
        <Tbody>
          {entries.map((entry, index) => (
            <Tr key={index}>
              <Td>{formatDate(entry.at, settings.language)}</Td>
              {showRequest && (
                <Td>
                  <Button size="xs" variant="outline" onClick={() => navigate('/review/' + entry.request_id)}>
                    {entry.reference}
                  </Button>
                </Td>
              )}
              <Td whiteSpace="normal">
                {describeLog(entry, t)}
                {entry.note && (
                  <Text fontSize="xs" color="gray.500">
                    {entry.note}
                  </Text>
                )}
              </Td>
              <Td>{entry.by}</Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </TableContainer>
  )
}
