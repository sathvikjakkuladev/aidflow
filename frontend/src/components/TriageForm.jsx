import { Input, Select } from '@chakra-ui/react'
import { updateRequest } from '../api'
import { SEVERITIES } from '../constants'
import { useSettings } from '../context/SettingsContext'
import { useForm } from '../hooks/useForm'
import { useSave } from '../hooks/useSave'
import FormBox from './FormBox'
import FormField from './FormField'

// The form on the Review page where a coordinator picks the severity and the
// team. The severity starts on the suggested one so agreeing is one click.
export default function TriageForm({ request, teams, onSaved }) {
  const { t } = useSettings()
  const { saving, saved, error, save } = useSave()
  const { values, handleChange, setValues } = useForm({
    severity: request.severity || request.suggested_severity || '',
    reason: '',
    team_id: request.team_id,
  })

  // Explains where the suggestion came from, under the severity dropdown.
  function suggestionHint() {
    if (!request.suggested_severity) {
      return t('triage.noSuggestion')
    }
    const hint = t('triage.suggested', { level: request.suggested_severity })
    if (request.suggestion_source === 'photo') {
      return hint + ' ' + t('triage.fromPhoto')
    }
    if (request.suggestion_words.length > 0) {
      return hint + ' ' + t('triage.fromWords', { words: request.suggestion_words.join(', ') })
    }
    return hint
  }

  function handleSubmit() {
    save(async () => {
      const updated = await updateRequest(request.id, {
        severity: Number(values.severity),
        reason: values.reason,
        team_id: values.team_id,
      })
      setValues({ ...values, reason: '' })
      onSaved(updated)
    })
  }

  return (
    <FormBox title={t('triage.title')} error={error} saving={saving} saved={saved} onSubmit={handleSubmit}>
      <FormField label={t('table.severity')} hint={suggestionHint()} isRequired>
        <Select
          name="severity"
          value={values.severity}
          onChange={handleChange}
          placeholder={t('triage.choose')}
        >
          {SEVERITIES.map((level) => (
            <option key={level} value={level}>
              S{level} {t('severity.' + level)}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label={t('triage.reason')} hint={t('triage.reasonHint')}>
        <Input name="reason" value={values.reason} onChange={handleChange} />
      </FormField>
      <FormField label={t('table.team')}>
        <Select name="team_id" value={values.team_id} onChange={handleChange}>
          <option value="">{t('table.noTeam')}</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id} disabled={!team.is_active}>
              {team.name} {!team.is_active && '(' + t('teams.offDuty') + ')'}
            </option>
          ))}
        </Select>
      </FormField>
    </FormBox>
  )
}
