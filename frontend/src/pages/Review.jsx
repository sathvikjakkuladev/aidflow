import { useNavigate, useParams } from 'react-router-dom'
import { Box, Flex, Heading, SimpleGrid, Text } from '@chakra-ui/react'
import { getRequest, getTeams, updateRequest } from '../api'
import InfoTable from '../components/InfoTable'
import LoadingOrError from '../components/LoadingOrError'
import LogTable from '../components/LogTable'
import PageTitle from '../components/PageTitle'
import PhotoUpload from '../components/PhotoUpload'
import SeverityBadge from '../components/SeverityBadge'
import TriageForm from '../components/TriageForm'
import { useSettings } from '../context/SettingsContext'
import { useApi } from '../hooks/useApi'
import { useSave } from '../hooks/useSave'
import { waitingTime } from '../utils/format'

// Screen 2: everything about one request. The coordinator rates it, assigns
// a team, adds a photo and marks it as on the way or resolved.
export default function Review() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useSettings()
  const { data: request, error, loading, setData: setRequest } = useApi(() => getRequest(id), [id])
  const { data: teams } = useApi(() => getTeams())
  const { saving, error: stageError, save } = useSave()

  function changeStage(stage) {
    // Resolving can't be undone, so ask first.
    if (stage === 'done' && !window.confirm(t('review.confirmResolve', { reference: request.reference }))) {
      return
    }
    save(async () => {
      const updated = await updateRequest(id, { stage })
      setRequest(updated)
    })
  }

  if (!request || !teams) {
    return <LoadingOrError loading={loading} error={error} />
  }

  const isDone = request.stage === 'done'
  const details = [
    [t('table.severity'), <SeverityBadge key="severity" level={request.severity} />],
    [t('details.stage'), t('stage.' + request.stage)],
    [t('table.team'), request.team_name || t('table.noTeam')],
    [t('table.need'), t('need.' + request.need)],
    [t('details.address'), request.street + ', ' + request.town],
    [t('table.people'), request.people],
    [t('details.requester'), request.requester_name],
    [t('details.phone'), request.contact_phone],
    [t('table.waiting'), waitingTime(request.submitted_at)],
  ]

  return (
    <>
      <PageTitle>{t('review.title', { reference: request.reference })}</PageTitle>
      <Flex justify="center" mb={6}>
        <button type="button" className="btn btn-outline" onClick={() => navigate('/queue')}>
          {t('review.back')}
        </button>
      </Flex>
      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={10} mb={8}>
        <Box>
          <InfoTable title={t('review.details')} rows={details} />
          <Text mt={4}>{request.details}</Text>
          <PhotoUpload request={request} canUpload={!isDone} onSaved={setRequest} />
        </Box>
        <Box>
          {isDone ? (
            <Text textAlign="center">{t('review.resolved')}</Text>
          ) : (
            <>
              <TriageForm request={request} teams={teams} onSaved={setRequest} />
              <Flex justify="center" gap={3}>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={saving || !request.team_id || request.stage === 'help_on_the_way'}
                  onClick={() => changeStage('help_on_the_way')}
                >
                  {t('stage.help_on_the_way')}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={saving}
                  onClick={() => changeStage('done')}
                >
                  {t('review.markResolved')}
                </button>
              </Flex>
              <LoadingOrError error={stageError} />
            </>
          )}
        </Box>
      </SimpleGrid>
      <Heading size="sm" mb={2}>
        {t('review.history')}
      </Heading>
      <LogTable entries={request.history} />
    </>
  )
}
