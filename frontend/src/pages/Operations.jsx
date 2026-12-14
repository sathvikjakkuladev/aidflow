import { Flex, Heading, SimpleGrid } from '@chakra-ui/react'
import { getStats } from '../api'
import InfoTable from '../components/InfoTable'
import LoadingOrError from '../components/LoadingOrError'
import LogTable from '../components/LogTable'
import PageTitle from '../components/PageTitle'
import RequestTable from '../components/RequestTable'
import { NEEDS, SEVERITIES, STAGES } from '../constants'
import { useSettings } from '../context/SettingsContext'
import { useApi } from '../hooks/useApi'

// Screen 4: the big picture. Counts of requests, who has waited longest and
// every decision the coordinators have made.
export default function Operations() {
  const { t } = useSettings()
  const { data: stats, error, loading, reload } = useApi(() => getStats(), [], 15)

  if (!stats) {
    return <LoadingOrError loading={loading} error={error} />
  }

  // Turn the counts from the API into [label, number] rows for InfoTable.
  const stageRows = STAGES.map((stage) => [t('stage.' + stage), stats.by_stage[stage]])
  const needRows = NEEDS.map((need) => [t('need.' + need), stats.by_need[need]])
  const severityRows = SEVERITIES.map((level) => [
    'S' + level + ' ' + t('severity.' + level),
    stats.by_severity[level],
  ])
  severityRows.push([t('severity.none'), stats.by_severity.unrated])

  return (
    <>
      <PageTitle>{t('operations.title')}</PageTitle>
      <Flex justify="center" mb={6}>
        <button type="button" className="btn btn-outline" onClick={reload}>
          {t('common.refresh')}
        </button>
      </Flex>
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8} mb={10}>
        <InfoTable title={t('operations.byStage')} rows={stageRows} />
        <InfoTable title={t('operations.bySeverity')} rows={severityRows} />
        <InfoTable title={t('operations.byNeed')} rows={needRows} />
      </SimpleGrid>
      <Heading size="sm" mb={2}>
        {t('operations.longestWaiting')}
      </Heading>
      <RequestTable requests={stats.longest_waiting} emptyText={t('queue.empty')} />
      <Heading size="sm" mt={10} mb={2}>
        {t('operations.log')}
      </Heading>
      <LogTable entries={stats.log} showRequest />
    </>
  )
}
