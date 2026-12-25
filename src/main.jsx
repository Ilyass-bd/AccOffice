import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/unbounded'
import '@fontsource-variable/onest'
import '@fontsource-variable/alexandria'
import { applyTheme, startsDark } from './theme.js'
import './styles.css'
import App from './App.jsx'

// Colours come from the settings file; set them before the first paint.
applyTheme(startsDark())

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
