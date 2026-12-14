import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ChakraProvider } from '@chakra-ui/react'
import App from './App'
import { SettingsProvider } from './context/SettingsContext'
import theme from './theme'
import './buttons.css'

// ChakraProvider gives every component the theme, SettingsProvider gives them
// the user's settings, and BrowserRouter lets us have more than one page.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ChakraProvider theme={theme}>
      <SettingsProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <App />
        </BrowserRouter>
      </SettingsProvider>
    </ChakraProvider>
  </React.StrictMode>,
)
