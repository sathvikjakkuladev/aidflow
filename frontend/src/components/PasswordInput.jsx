import { useState } from 'react'
import { Input, InputGroup, InputRightElement } from '@chakra-ui/react'
import { useSettings } from '../context/SettingsContext'

// A password box with a Show / Hide button inside it. The Log In and Sign Up
// forms both use it.
export default function PasswordInput({ value, onChange, autoComplete }) {
  const { t } = useSettings()
  const [visible, setVisible] = useState(false)

  return (
    <InputGroup>
      <Input
        name="password"
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        pr="90px"
      />
      <InputRightElement w="84px">
        <button type="button" className="btn btn-tiny btn-outline" onClick={() => setVisible(!visible)}>
          {visible ? t('account.hide') : t('account.show')}
        </button>
      </InputRightElement>
    </InputGroup>
  )
}
