import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/dm-sans/wght.css'
import './estilos.css'
import { App } from './App'
import { ProveedorAuth } from './auth'

// Si la web se actualizó mientras estaba abierta, los archivos viejos ya no están: se recarga con los nuevos.
addEventListener('vite:preloadError', () => {
  const propio = new URL(import.meta.url).pathname.split('/').pop()!
  fetch(location.pathname, { cache: 'no-store' })
    .then((r) => (r.ok ? r.text() : propio))
    .then((html) => !html.includes(propio) && location.reload())
    .catch(() => {})
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProveedorAuth>
      <App />
    </ProveedorAuth>
  </StrictMode>,
)
