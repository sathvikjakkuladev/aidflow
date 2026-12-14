import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Box, Container, Flex, Heading, Spacer, Text } from '@chakra-ui/react'
import { useSettings } from '../context/SettingsContext'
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

  return (
    <Box borderBottomWidth="1px">
      <Container maxW="1200px">
        <Flex align="center" gap={3} py={3} wrap="wrap">
          <Heading size="md">AidFlow</Heading>
          <Spacer />
          {user &&
            PAGES.map((page) => (
              <button
                key={page.path}
                type="button"
                className={location.pathname === page.path ? 'btn btn-small' : 'btn btn-small btn-outline'}
                onClick={() => navigate(page.path)}
              >
                {t(page.label)}
              </button>
            ))}
          <button
            type="button"
            className="btn btn-small btn-plain"
            onClick={() => setShowSettings(!showSettings)}
          >
            {t('nav.settings')}
          </button>
          {user && (
            <>
              <Text fontSize="sm" fontWeight="bold">
                {user.username}
              </Text>
              <button type="button" className="btn btn-small btn-plain" onClick={onLogout}>
                {t('nav.logout')}
              </button>
            </>
          )}
        </Flex>
        {showSettings && <SettingsPanel />}
      </Container>
    </Box>
  )
}
