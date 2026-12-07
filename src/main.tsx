import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'   
import { VetLog } from './VetLog';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <VetLog />
  </StrictMode>,
)
