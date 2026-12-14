import { Navigate, Route, Routes } from 'react-router-dom'
import { Container } from '@chakra-ui/react'
import { getMe, logOut } from './api'
import LoadingOrError from './components/LoadingOrError'
import NavBar from './components/NavBar'
import { useApi } from './hooks/useApi'
import Login from './pages/Login'
import Operations from './pages/Operations'
import Queue from './pages/Queue'
import Review from './pages/Review'
import SignUp from './pages/SignUp'
import Teams from './pages/Teams'

// The nav bar stays on every page. The part under it changes with the URL.
// Until someone logs in, the only pages are Log In and Sign Up.
export default function App() {
  // Ask the server who is logged in. `user` is null when nobody is.
  const { data: user, error, loading, setData: setUser } = useApi(() => getMe())

  async function handleLogout() {
    await logOut()
    setUser(null)
  }

  if (loading) {
    return <LoadingOrError loading />
  }

  return (
    <>
      <NavBar user={user} onLogout={handleLogout} />
      <Container maxW="1200px" py={8}>
        <LoadingOrError error={error} />
        {user ? (
          <Routes>
            <Route path="/queue" element={<Queue />} />
            <Route path="/review/:id" element={<Review />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/operations" element={<Operations />} />
            <Route path="*" element={<Navigate to="/queue" />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/login" element={<Login onLogin={setUser} />} />
            <Route path="/signup" element={<SignUp onLogin={setUser} />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        )}
      </Container>
    </>
  )
}
