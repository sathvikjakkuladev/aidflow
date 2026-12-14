import { Box, Button, Flex, Stack } from '@chakra-ui/react'
import { useSettings } from '../context/SettingsContext'
import LoadingOrError from './LoadingOrError'
import PageTitle from './PageTitle'

// The layout all our forms share: a centered column with a title, the fields
// (passed in as children), an error message and the SUBMIT button.
// The Cancel button only shows if onCancel is given.
export default function FormBox({ title, error, saving, onSubmit, onCancel, children }) {
  const { t } = useSettings()

  function handleSubmit(event) {
    event.preventDefault() // stops the browser from reloading the page
    onSubmit()
  }

  return (
    <Box as="form" onSubmit={handleSubmit} maxW="340px" mx="auto" mb={10}>
      <PageTitle>{title}</PageTitle>
      <Stack spacing={4}>
        {children}
        <LoadingOrError error={error} />
        <Flex justify="center" gap={3}>
          <Button type="submit" isDisabled={saving}>
            {saving ? t('common.saving') : t('common.submit')}
          </Button>
          {onCancel && (
            <Button variant="outline" onClick={onCancel}>
              {t('common.cancel')}
            </Button>
          )}
        </Flex>
      </Stack>
    </Box>
  )
}
