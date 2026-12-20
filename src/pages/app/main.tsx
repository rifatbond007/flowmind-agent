import { createRoot } from 'react-dom/client'
import '../../ui/base.css'
import '../../features/chat/chat.css'
import '../../features/diagram/diagram.css'
import './app.css'
import { AppPage } from './AppPage.tsx'

createRoot(document.getElementById('root')!).render(<AppPage />)
