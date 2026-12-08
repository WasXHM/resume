import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import { trackVisit } from './analytics.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Keep this outside React effects so StrictMode does not report twice.
void trackVisit(import.meta.env.VITE_ANALYTICS_URL)
