import { Input } from '@chakra-ui/react'
import { logIn } from '../api'
import FormBox from '../components/FormBox'
import FormField from '../components/FormField'
import PasswordInput from '../components/PasswordInput'
import SwitchFormButton from '../components/SwitchFormButton'
import { useSettings } from '../context/SettingsContext'
import { useForm } from '../hooks/useForm'
import { useSave } from '../hooks/useSave'

// The first screen you see. `onLogin` is given the user after the server
// says the username and password are right.
export default function Login({ onLogin }) {
  const { t } = useSettings()
  const { values, handleChange } = useForm({ username: '', password: '' })
  const { saving, error, save } = useSave()

  function handleSubmit() {
    save(async () => {
      const user = await logIn(values)
      onLogin(user)
    })
  }

  return (
    <>
      <FormBox title={t('login.title')} error={error} saving={saving} onSubmit={handleSubmit}>
        <FormField label={t('account.username')} isRequired>
          <Input name="username" value={values.username} onChange={handleChange} autoComplete="username" />
        </FormField>
        <FormField label={t('account.password')} isRequired>
          <PasswordInput value={values.password} onChange={handleChange} autoComplete="current-password" />
        </FormField>
      </FormBox>
      <SwitchFormButton question={t('login.noAccount')} label={t('signup.title')} to="/signup" />
    </>
  )
}
