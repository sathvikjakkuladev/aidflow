// Small functions that turn data into text for the screen.

// How long ago a date was, like "12 min" or "3 h 5 min".
export function waitingTime(isoDate) {
  const minutes = Math.floor((Date.now() - new Date(isoDate)) / 60000)
  if (minutes < 60) {
    return minutes + ' min'
  }
  const hours = Math.floor(minutes / 60)
  return hours + ' h ' + (minutes % 60) + ' min'
}

// A date like "Dec 13, 8:18 PM", written the way the chosen language does it.
export function formatDate(isoDate, language) {
  return new Date(isoDate).toLocaleString(language, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

// One line of history as a sentence, like "Assigned to Franklin Cleanup".
export function describeLog(entry, t) {
  let detail = entry.detail
  if (entry.action === 'stage') {
    detail = t('stage.' + detail)
  }
  if (entry.action === 'photo' && detail) {
    return t('log.photoScored', { detail: t('damage.' + detail) })
  }
  return t('log.' + entry.action, { detail })
}
