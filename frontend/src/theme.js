import { extendTheme } from '@chakra-ui/react'

// Our changes to the default Chakra theme: Arial text and dark teal buttons.
// Everything else (inputs, tables, dark mode colors) is Chakra's own.
const theme = extendTheme({
  config: { initialColorMode: 'light', useSystemColorMode: false },
  fonts: {
    heading: 'Arial, Helvetica, sans-serif',
    body: 'Arial, Helvetica, sans-serif',
  },
  colors: {
    // Chakra uses 500 for a button, 600 when hovered, and 200 in dark mode.
    brand: {
      50: '#e6f2f2',
      100: '#b8dada',
      200: '#8cc3c3',
      300: '#5fa9a9',
      400: '#3a8686',
      500: '#1f4e4f',
      600: '#1a4344',
      700: '#153637',
      800: '#102a2b',
      900: '#0a1c1d',
    },
  },
  semanticTokens: {
    // Chakra's borders are very light, so make input outlines easier to see.
    colors: { 'chakra-border-color': { _light: 'gray.400', _dark: 'whiteAlpha.500' } },
  },
  components: {
    Button: {
      baseStyle: { textTransform: 'uppercase', letterSpacing: '0.5px' },
      defaultProps: { colorScheme: 'brand' },
    },
    Checkbox: { defaultProps: { colorScheme: 'brand' } },
    FormLabel: { baseStyle: { fontSize: 'sm', fontWeight: 'normal', mb: 1 } },
  },
})

export default theme
