import { extendTheme } from '@chakra-ui/react'

// Our changes to the default Chakra theme: Arial text, orange buttons, and
// no gray text. Everything else (sizes, spacing, dark mode) is Chakra's own.
const fieldDefaults = { defaultProps: { focusBorderColor: 'orange.400' } }

const theme = extendTheme({
  config: { initialColorMode: 'light', useSystemColorMode: false },
  fonts: {
    heading: 'Arial, Helvetica, sans-serif',
    body: 'Arial, Helvetica, sans-serif',
  },
  semanticTokens: {
    // Chakra's borders are very light, so make input outlines easier to see.
    colors: { 'chakra-border-color': { _light: 'gray.400', _dark: 'whiteAlpha.500' } },
  },
  components: {
    Button: {
      baseStyle: { textTransform: 'uppercase', letterSpacing: '0.5px' },
      defaultProps: { colorScheme: 'orange' },
    },
    Checkbox: { defaultProps: { colorScheme: 'orange' } },
    Input: fieldDefaults,
    Select: fieldDefaults,
    Textarea: fieldDefaults,
    FormLabel: { baseStyle: { fontSize: 'sm', fontWeight: 'normal', mb: 1 } },
    // Chakra makes hints and table headers gray. We keep all text one color.
    Form: { baseStyle: { helperText: { color: 'inherit' } } },
    Table: { variants: { simple: { th: { color: 'inherit' } } } },
  },
})

export default theme
