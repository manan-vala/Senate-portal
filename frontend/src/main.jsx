import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './api/setupAxios'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom';
import { LoadingProvider } from './context/LoadingProvider';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.VITE_BASE}>
      <LoadingProvider>
        <App />
      </LoadingProvider>
    </BrowserRouter>
  </StrictMode>,
)
