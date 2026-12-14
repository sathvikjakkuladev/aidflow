import { Flex, Input, Select } from '@chakra-ui/react'
import { NEEDS } from '../constants'
import { useSettings } from '../context/SettingsContext'

// The dropdowns and search box above the queue. The Queue page owns the
// filter values and passes them in, so this component only draws the controls.
export default function QueueFilters({
  filters,
  towns,
  searchText,
  onChange,
  onSearchText,
  onSearch,
  onClear,
}) {
  const { t } = useSettings()

  function handleSubmit(event) {
    event.preventDefault()
    onSearch()
  }

  return (
    <Flex as="form" onSubmit={handleSubmit} gap={2} mb={4} wrap="wrap">
      <Select name="view" value={filters.view} onChange={onChange} w="auto">
        <option value="">{t('filter.all')}</option>
        <option value="unrated">{t('filter.unrated')}</option>
        <option value="unassigned">{t('filter.unassigned')}</option>
        <option value="resolved">{t('filter.resolved')}</option>
      </Select>
      <Select name="need" value={filters.need} onChange={onChange} w="auto">
        <option value="">{t('filter.allNeeds')}</option>
        {NEEDS.map((need) => (
          <option key={need} value={need}>
            {t('need.' + need)}
          </option>
        ))}
      </Select>
      <Select name="town" value={filters.town} onChange={onChange} w="auto">
        <option value="">{t('filter.allTowns')}</option>
        {towns.map((town) => (
          <option key={town}>{town}</option>
        ))}
      </Select>
      <Input
        value={searchText}
        onChange={(event) => onSearchText(event.target.value)}
        aria-label={t('filter.search')}
        w="200px"
      />
      <button type="submit" className="btn">
        {t('filter.search')}
      </button>
      <button type="button" className="btn btn-outline" onClick={onClear}>
        {t('filter.clear')}
      </button>
    </Flex>
  )
}
