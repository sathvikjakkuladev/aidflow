import { useState } from 'react'
import { Box, Button, Flex, Heading, Image, Input, Text } from '@chakra-ui/react'
import { photoUrl, uploadPhoto } from '../api'
import { useSettings } from '../context/SettingsContext'
import { useSave } from '../hooks/useSave'
import LoadingOrError from './LoadingOrError'

// Shows the request's photo with what the CNN said about it, and lets the
// coordinator upload a new one.
export default function PhotoUpload({ request, onSaved }) {
  const { settings, t } = useSettings()
  const { saving, error, save } = useSave()
  const [file, setFile] = useState(null)

  function handleUpload() {
    save(async () => {
      const updated = await uploadPhoto(request.id, file, settings.name)
      onSaved(updated)
    })
  }

  // The line under the photo, like "Damage: Severe (87% sure)".
  function damageText() {
    if (!request.damage_label) {
      return t('photo.notScored')
    }
    return t('photo.damage', {
      label: t('damage.' + request.damage_label),
      percent: Math.round(request.damage_confidence * 100),
    })
  }

  return (
    <Box mt={6}>
      <Heading size="sm" mb={2}>
        {t('photo.title')}
      </Heading>
      {request.photo && (
        <>
          <Image src={photoUrl(request.photo)} alt={t('photo.title')} maxH="220px" borderRadius="md" />
          <Text fontSize="sm" my={2}>
            {damageText()}
          </Text>
        </>
      )}
      <Flex gap={2}>
        <Input
          type="file"
          accept="image/jpeg,image/png"
          p={1}
          onChange={(event) => setFile(event.target.files[0])}
        />
        <Button onClick={handleUpload} isDisabled={!file || saving} flexShrink={0}>
          {saving ? t('common.saving') : t('photo.upload')}
        </Button>
      </Flex>
      <LoadingOrError error={error} />
    </Box>
  )
}
