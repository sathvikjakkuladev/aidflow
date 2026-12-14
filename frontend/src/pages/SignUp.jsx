import { Input } from '@chakra-ui/react'
import { signUp } from '../api'
import FormBox from '../components/FormBox'
import FormField from '../components/FormField'
import PasswordInput from '../components/PasswordInput'
import SwitchFormButton from '../components/SwitchFormButton'
import { useSettings } from '../context/SettingsContext'
import { useForm } from '../hooks/useForm'
import { useSave } from '../hooks/useSave'

const EMPTY_FORM = { email: '', first_name: '', last_name: '', username: '', password: '' }

// Makes a new coordinator account. Signing up also logs you in, so `onLogin`
// is given the new user.
export default function SignUp({ onLogin }) {
  const { t } = useSettings()
  const { values, handleChange } = useForm(EMPTY_FORM)
  const { saving, error, save } = useSave()

  function handleSubmit() {
    save(async () => {
      const user = await signUp(values)
      onLogin(user)
    })
  }

  return (
    <>
      <FormBox title={t('signup.title')} error={error} saving={saving} onSubmit={handleSubmit}>
        <FormField label={t('account.email')} isRequired>
          <Input
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            autoComplete="email"
          />
        </FormField>
        <FormField label={t('account.firstName')} isRequired>
          <Input name="first_name" value={values.first_name} onChange={handleChange} />
        </FormField>
        <FormField label={t('account.lastName')} isRequired>
          <Input name="last_name" value={values.last_name} onChange={handleChange} />
        </FormField>
        <FormField label={t('account.username')} hint={t('account.usernameHint')} isRequired>
          <Input name="username" value={values.username} onChange={handleChange} autoComplete="username" />
        </FormField>
        <FormField label={t('account.password')} hint={t('account.passwordHint')} isRequired>
          <PasswordInput value={values.password} onChange={handleChange} autoComplete="new-password" />
        </FormField>
      </FormBox>
      <SwitchFormButton question={t('signup.haveAccount')} label={t('login.title')} to="/login" />
    </>
  )
}
