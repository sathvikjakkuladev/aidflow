import { Badge } from '@chakra-ui/react'
import { useSettings } from '../context/SettingsContext'

const COLORS = { 1: 'red', 2: 'orange', 3: 'yellow', 4: 'green' }

// A colored label like "S1 Critical", or a gray "Not rated" when level is empty.
export default function SeverityBadge({ level }) {
  const { t } = useSettings()
  if (!level) {
    return <Badge>{t('severity.none')}</Badge>
  }
  return (
    <Badge colorScheme={COLORS[level]}>
      S{level} {t('severity.' + level)}
    </Badge>
  )
}
