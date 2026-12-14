import { Navigate, Route, Routes } from 'react-router-dom'
import { Container } from '@chakra-ui/react'
import NavBar from './components/NavBar'
import Queue from './pages/Queue'
import Review from './pages/Review'
import Teams from './pages/Teams'
import Operations from './pages/Operations'

// The nav bar stays on every page. The part under it changes with the URL.
export default function App() {
  return (
    <>
      <NavBar />
      <Container maxW="1200px" py={8}>
        <Routes>
          <Route path="/" element={<Navigate to="/queue" />} />
          <Route path="/queue" element={<Queue />} />
          <Route path="/review/:id" element={<Review />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/operations" element={<Operations />} />
        </Routes>
      </Container>
    </>
  )
}
