import { useState } from 'react'
import { Box, Flex, Heading, Image, Input, Text } from '@chakra-ui/react'
import { photoUrl, uploadPhoto } from '../api'
import { useSettings } from '../context/SettingsContext'
import { useSave } from '../hooks/useSave'
import LoadingOrError from './LoadingOrError'

// Shows the request's photo with what the CNN said about it. If `canUpload`
// is true the coordinator can also upload a new one.
export default function PhotoUpload({ request, canUpload, onSaved }) {
  const { t } = useSettings()
  const { saving, error, save } = useSave()
  const [file, setFile] = useState(null)

  // Counts the uploads. Using it as the input's `key` gives us a fresh, empty
  // file box after each one, because a file input can't be cleared any other way.
  const [uploads, setUploads] = useState(0)

  function handleUpload() {
    save(async () => {
      const updated = await uploadPhoto(request.id, file)
      setFile(null)
      setUploads(uploads + 1)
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
      {request.photo ? (
        <>
          <Image src={photoUrl(request.photo)} alt={t('photo.title')} maxH="220px" borderRadius="md" />
          <Text fontSize="sm" my={2}>
            {damageText()}
          </Text>
        </>
      ) : (
        <Text fontSize="sm" mb={2}>
          {t('photo.none')}
        </Text>
      )}
      {canUpload && (
        <Flex gap={2}>
          <Input
            key={uploads}
            type="file"
            accept="image/jpeg,image/png"
            p={1}
            onChange={(event) => setFile(event.target.files[0])}
          />
          <button type="button" className="btn" onClick={handleUpload} disabled={!file || saving}>
            {saving ? t('common.saving') : t('photo.upload')}
          </button>
        </Flex>
      )}
      <LoadingOrError error={error} />
    </Box>
  )
}
