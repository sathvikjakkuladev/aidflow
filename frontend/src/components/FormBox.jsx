import { Box, Flex, Stack, Text } from '@chakra-ui/react'
import { useSettings } from '../context/SettingsContext'
import LoadingOrError from './LoadingOrError'
import PageTitle from './PageTitle'

// The layout all our forms share: a centered column with a title, the fields
// (passed in as children), an error message and the SUBMIT button.
// The Cancel button only shows if onCancel is given, and "Saved." only shows
// if `saved` is given (for forms that stay open after saving).
export default function FormBox({ title, error, saving, saved, onSubmit, onCancel, children }) {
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
          <button type="submit" className="btn" disabled={saving}>
            {saving ? t('common.saving') : t('common.submit')}
          </button>
          {onCancel && (
            <button type="button" className="btn btn-outline" onClick={onCancel}>
              {t('common.cancel')}
            </button>
          )}
        </Flex>
        {saved && (
          <Text textAlign="center" fontWeight="bold">
            {t('common.saved')}
          </Text>
        )}
      </Stack>
    </Box>
  )
}
