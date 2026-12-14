import { Input, Select, Textarea } from '@chakra-ui/react'
import { createRequest } from '../api'
import { NEEDS } from '../constants'
import { useSettings } from '../context/SettingsContext'
import { useForm } from '../hooks/useForm'
import { useSave } from '../hooks/useSave'
import FormBox from './FormBox'
import FormField from './FormField'

const EMPTY_FORM = {
  need: 'medical',
  people: 1,
  street: '',
  town: '',
  details: '',
  requester_name: '',
  contact_phone: '',
}

// The form for logging a request that came in by phone. Calls onSaved with
// the new request after the server has saved it.
export default function RequestForm({ onSaved, onCancel }) {
  const { settings, t } = useSettings()
  const { values, handleChange } = useForm(EMPTY_FORM)
  const { saving, error, save } = useSave()

  function handleSubmit() {
    save(async () => {
      const created = await createRequest({ ...values, people: Number(values.people), by: settings.name })
      onSaved(created)
    })
  }

  return (
    <FormBox
      title={t('requestForm.title')}
      error={error}
      saving={saving}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <FormField label={t('table.need')} isRequired>
        <Select name="need" value={values.need} onChange={handleChange}>
          {NEEDS.map((need) => (
            <option key={need} value={need}>
              {t('need.' + need)}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label={t('table.people')} isRequired>
        <Input name="people" type="number" min={1} max={500} value={values.people} onChange={handleChange} />
      </FormField>
      <FormField label={t('requestForm.street')} isRequired>
        <Input name="street" value={values.street} onChange={handleChange} />
      </FormField>
      <FormField label={t('table.town')} isRequired>
        <Input name="town" value={values.town} onChange={handleChange} />
      </FormField>
      <FormField label={t('requestForm.details')} hint={t('requestForm.detailsHint')}>
        <Textarea name="details" value={values.details} onChange={handleChange} />
      </FormField>
      <FormField label={t('details.requester')}>
        <Input name="requester_name" value={values.requester_name} onChange={handleChange} />
      </FormField>
      <FormField label={t('details.phone')}>
        <Input name="contact_phone" type="tel" value={values.contact_phone} onChange={handleChange} />
      </FormField>
    </FormBox>
  )
}
