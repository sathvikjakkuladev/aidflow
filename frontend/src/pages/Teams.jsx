import { useState } from 'react'
import { Flex } from '@chakra-ui/react'
import { deleteTeam, getTeams } from '../api'
import LoadingOrError from '../components/LoadingOrError'
import PageTitle from '../components/PageTitle'
import TeamForm from '../components/TeamForm'
import TeamTable from '../components/TeamTable'
import { useSettings } from '../context/SettingsContext'
import { useApi } from '../hooks/useApi'
import { useSave } from '../hooks/useSave'

// Screen 3: the volunteer teams. Add a team, edit one, take it off duty or
// remove it.
export default function Teams() {
  const { t } = useSettings()
  const { data: teams, error, loading, reload } = useApi(() => getTeams())
  const { error: deleteError, save } = useSave()

  // What the form is showing: null (hidden), 'new', or the team being edited.
  const [editing, setEditing] = useState(null)

  function handleSaved() {
    setEditing(null)
    reload()
  }

  function handleDelete(team) {
    if (!window.confirm(t('teams.confirmRemove', { name: team.name }))) {
      return
    }
    save(async () => {
      await deleteTeam(team.id)
      reload()
    })
  }

  if (editing) {
    return (
      <TeamForm
        team={editing === 'new' ? null : editing}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
      />
    )
  }

  return (
    <>
      <PageTitle>{t('teams.title')}</PageTitle>
      <Flex justify="center" mb={6}>
        <button type="button" className="btn" onClick={() => setEditing('new')}>
          {t('teams.add')}
        </button>
      </Flex>
      <LoadingOrError loading={loading} error={error || deleteError} />
      {teams && <TeamTable teams={teams} onEdit={setEditing} onDelete={handleDelete} />}
    </>
  )
}
