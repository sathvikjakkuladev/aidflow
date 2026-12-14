import { Checkbox, Input, Select, SimpleGrid } from '@chakra-ui/react'
import { useSettings } from '../context/SettingsContext'
import FormField from './FormField'

// The settings that open under the nav bar. Each change is saved right away
// by SettingsContext, so there is no save button.
export default function SettingsPanel() {
  const { settings, changeSetting, t } = useSettings()
  return (
    <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} pb={4} maxW="800px" ml="auto">
      <FormField label={t('settings.name')} hint={t('settings.nameHint')}>
        <Input value={settings.name} onChange={(event) => changeSetting('name', event.target.value)} />
      </FormField>
      <FormField label={t('settings.language')} hint={t('settings.saved')}>
        <Select value={settings.language} onChange={(event) => changeSetting('language', event.target.value)}>
          <option value="en">English</option>
          <option value="es">Español</option>
        </Select>
      </FormField>
      <Checkbox
        isChecked={settings.darkMode}
        onChange={(event) => changeSetting('darkMode', event.target.checked)}
      >
        {t('settings.darkMode')}
      </Checkbox>
    </SimpleGrid>
  )
}
