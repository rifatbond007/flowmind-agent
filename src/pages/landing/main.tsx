import { createRoot } from 'react-dom/client'
import '../../ui/base.css'
import '../../features/diagram/diagram.css'
import './landing.css'
import { LandingPage } from './LandingPage.tsx'

createRoot(document.getElementById('root')!).render(<LandingPage />)
