import { Checkbox, Flex, Select } from '@chakra-ui/react'
import { useSettings } from '../context/SettingsContext'
import FormField from './FormField'

// The settings that open under the nav bar. Each change is saved right away
// by SettingsContext, so there is no save button.
export default function SettingsPanel() {
  const { settings, changeSetting, t } = useSettings()
  return (
    <Flex justify="flex-end" align="center" gap={8} pb={4}>
      <Checkbox
        isChecked={settings.darkMode}
        onChange={(event) => changeSetting('darkMode', event.target.checked)}
      >
        {t('settings.darkMode')}
      </Checkbox>
      <FormField label={t('settings.language')} hint={t('settings.saved')} w="260px">
        <Select value={settings.language} onChange={(event) => changeSetting('language', event.target.value)}>
          <option value="en">English</option>
          <option value="es">Español</option>
        </Select>
      </FormField>
    </Flex>
  )
}
