import { Checkbox, Input } from '@chakra-ui/react'
import { createTeam, updateTeam } from '../api'
import { useSettings } from '../context/SettingsContext'
import { useForm } from '../hooks/useForm'
import { useSave } from '../hooks/useSave'
import FormBox from './FormBox'
import FormField from './FormField'

const EMPTY_FORM = { name: '', lead_name: '', lead_phone: '', town: '', members: 2, is_active: true }

// The form for a team. Pass `team` to edit one, or leave it out to add a new
// one. Calls onSaved after the server has saved it.
export default function TeamForm({ team, onSaved, onCancel }) {
  const { t } = useSettings()
  const { values, handleChange } = useForm(team || EMPTY_FORM)
  const { saving, error, save } = useSave()

  function handleSubmit() {
    save(async () => {
      const fields = { ...values, members: Number(values.members) }
      if (team) {
        await updateTeam(team.id, fields)
      } else {
        await createTeam(fields)
      }
      onSaved()
    })
  }

  return (
    <FormBox
      title={team ? t('teamForm.editTitle') : t('teamForm.addTitle')}
      error={error}
      saving={saving}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <FormField label={t('teams.name')} isRequired>
        <Input name="name" value={values.name} onChange={handleChange} />
      </FormField>
      <FormField label={t('teams.lead')}>
        <Input name="lead_name" value={values.lead_name} onChange={handleChange} />
      </FormField>
      <FormField label={t('details.phone')}>
        <Input name="lead_phone" type="tel" value={values.lead_phone} onChange={handleChange} />
      </FormField>
      <FormField label={t('teams.town')} isRequired>
        <Input name="town" value={values.town} onChange={handleChange} />
      </FormField>
      <FormField label={t('teams.members')} isRequired>
        <Input
          name="members"
          type="number"
          min={1}
          max={500}
          value={values.members}
          onChange={handleChange}
        />
      </FormField>
      <Checkbox name="is_active" isChecked={values.is_active} onChange={handleChange}>
        {t('teams.onDuty')}
      </Checkbox>
    </FormBox>
  )
}
