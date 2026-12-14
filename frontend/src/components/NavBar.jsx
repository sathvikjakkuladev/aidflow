import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Box, Button, Container, Flex, Heading, Spacer, Text } from '@chakra-ui/react'
import { getInfo } from '../api'
import { useSettings } from '../context/SettingsContext'
import { useApi } from '../hooks/useApi'
import SettingsPanel from './SettingsPanel'

const PAGES = [
  { path: '/queue', label: 'nav.queue' },
  { path: '/teams', label: 'nav.teams' },
  { path: '/operations', label: 'nav.operations' },
]

// The bar at the top of every page: the app name, a button for each page,
// who is logged in, and a button that opens the settings. The page buttons
// and Log Out only show when `user` is logged in.
export default function NavBar({ user, onLogout }) {
  const { t } = useSettings()
  const navigate = useNavigate()
  const location = useLocation()
  const [showSettings, setShowSettings] = useState(false)
  const { data: info } = useApi(() => getInfo())

  return (
    <Box borderBottomWidth="1px">
      <Container maxW="1200px">
        <Flex align="center" gap={3} py={3} wrap="wrap">
          <Heading size="md">AidFlow</Heading>
          {info && (
            <Text fontSize="sm">
              {info.event}
              {info.sample_data && ' (' + t('nav.sampleData') + ')'}
            </Text>
          )}
          <Spacer />
          {user &&
            PAGES.map((page) => (
              <Button
                key={page.path}
                size="sm"
                variant={location.pathname === page.path ? 'solid' : 'outline'}
                onClick={() => navigate(page.path)}
              >
                {t(page.label)}
              </Button>
            ))}
          <Button size="sm" variant="ghost" onClick={() => setShowSettings(!showSettings)}>
            {t('nav.settings')}
          </Button>
          {user && (
            <>
              <Text fontSize="sm" fontWeight="bold">
                {user.username}
              </Text>
              <Button size="sm" variant="ghost" onClick={onLogout}>
                {t('nav.logout')}
              </Button>
            </>
          )}
        </Flex>
        {showSettings && <SettingsPanel />}
      </Container>
    </Box>
  )
}
