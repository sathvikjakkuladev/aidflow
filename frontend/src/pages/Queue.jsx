import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flex, Text } from '@chakra-ui/react'
import { getRequests } from '../api'
import LoadingOrError from '../components/LoadingOrError'
import PageTitle from '../components/PageTitle'
import QueueFilters from '../components/QueueFilters'
import RequestForm from '../components/RequestForm'
import RequestTable from '../components/RequestTable'
import { useSettings } from '../context/SettingsContext'
import { useApi } from '../hooks/useApi'
import { useForm } from '../hooks/useForm'

const NO_FILTERS = { view: '', need: '', town: '', q: '' }

// Screen 1: every open request, most urgent first. This is where a
// coordinator picks what to work on next, or logs a request from a phone call.
export default function Queue() {
  const { t } = useSettings()
  const navigate = useNavigate()
  const { values: filters, handleChange, setValues: setFilters } = useForm(NO_FILTERS)
  const [searchText, setSearchText] = useState('')
  const [showForm, setShowForm] = useState(false)

  // Loads again every time a filter changes, and every 15 seconds.
  const { data, error, loading, reload } = useApi(() => getRequests(filters), [filters], 15)

  function clearFilters() {
    setFilters(NO_FILTERS)
    setSearchText('')
  }

  if (showForm) {
    return (
      <RequestForm
        onSaved={(created) => navigate('/review/' + created.id)}
        onCancel={() => setShowForm(false)}
      />
    )
  }

  return (
    <>
      <PageTitle>{t('queue.title')}</PageTitle>
      <Flex justify="center" gap={3} mb={6}>
        <button type="button" className="btn" onClick={() => setShowForm(true)}>
          {t('queue.logRequest')}
        </button>
        <button type="button" className="btn btn-outline" onClick={reload}>
          {t('common.refresh')}
        </button>
      </Flex>
      <QueueFilters
        filters={filters}
        towns={data ? data.towns : []}
        searchText={searchText}
        onChange={handleChange}
        onSearchText={setSearchText}
        onSearch={() => setFilters({ ...filters, q: searchText })}
        onClear={clearFilters}
      />
      <LoadingOrError loading={loading} error={error} />
      {data && (
        <>
          <Text fontSize="sm" mb={2}>
            {filters.view === 'resolved'
              ? t('queue.showingResolved', { shown: data.items.length })
              : t('queue.showing', { shown: data.items.length, total: data.total_open })}
          </Text>
          <RequestTable requests={data.items} emptyText={t('queue.empty')} />
        </>
      )}
    </>
  )
}
