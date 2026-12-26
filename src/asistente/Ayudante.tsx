import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { externo, whatsapp } from '../contenido'
import { Resguardo } from '../Resguardo'
import type { Pedido } from './pedido'

export type Orden = { vista: 'chat' | 'mensaje'; /** Pregunta que se manda al abrir el chat. */ texto?: string; /** Lo que ya se sabe del mensaje. */ pedido?: Partial<Pedido> }

const Contexto = createContext<{ abrir: (o: Orden) => void }>({ abrir: () => {} })
export const useAyudante = () => useContext(Contexto)

// El chat se baja aparte, apenas la página queda tranquila: al tocar un botón ya está.
const bajar = () => import('./Ventana')
const Ventana = lazy(bajar)

export function ProveedorAyudante({ children }: { children: ReactNode }) {
  const [orden, setOrden] = useState<(Orden & { vez: number }) | null>(null)
  const [abierto, setAbierto] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => void bajar().catch(() => {}), 2500)
    return () => clearTimeout(t)
  }, [])

  const abrir = useCallback((o: Orden) => {
    setOrden((antes) => ({ ...o, vez: (antes?.vez ?? 0) + 1 }))
    setAbierto(true)
  }, [])
  const valor = useMemo(() => ({ abrir }), [abrir])

  return (
    <Contexto value={valor}>
      {children}
      {!abierto && <Flotante abrir={() => abrir({ vista: 'chat' })} />}
      {orden && (
        <Resguardo
          aviso={
            <a className="flotante" href={whatsapp('Hola Vero, tengo una consulta sobre los cursos.')} {...externo}>
              El chat no abrió. Escribile a Vero
            </a>
          }
        >
          <Suspense>
            <Ventana orden={orden} abierto={abierto} alCerrar={() => setAbierto(false)} />
          </Suspense>
        </Resguardo>
      )}
    </Contexto>
  )
}

/** Siempre a mano, salvo donde ya está la sección de preguntas y lo taparía. */
function Flotante({ abrir }: { abrir: () => void }) {
  const [tapa, setTapa] = useState(false)
  useEffect(() => {
    const mirar = () => {
      const seccion = document.getElementById('preguntas')
      const portada = document.querySelector('.portada .oficio')
      const vistos = new Set<Element>()
      const ojo = new IntersectionObserver(
        (es) => {
          es.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)))
          // En el celular, sobre la portada taparía el texto.
          setTapa(Boolean((seccion && vistos.has(seccion)) || (portada && vistos.has(portada) && innerWidth <= 860)))
        },
        { rootMargin: '-40% 0px -90px 0px' },
      )
      if (seccion) ojo.observe(seccion)
      if (portada) ojo.observe(portada)
      if (!seccion) setTapa(false)
      return ojo
    }
    let ojo = mirar()
    // Entre el aula y la portada cambian las secciones.
    const otraVista = () => {
      ojo.disconnect()
      requestAnimationFrame(() => requestAnimationFrame(() => (ojo = mirar())))
    }
    addEventListener('hashchange', otraVista)
    return () => {
      ojo.disconnect()
      removeEventListener('hashchange', otraVista)
    }
  }, [])
  if (tapa) return null
  return (
    <button className="flotante" type="button" onClick={abrir}>
      <Globo />
      ¿Tenés una duda?
    </button>
  )
}

const Globo = () => (
  <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
    <path d="M16 4C8.6 4 3 8.7 3 14.8c0 3.6 2 6.7 5 8.7-.2 1.7-1 3.3-2.3 4.7 2.6-.2 5-1.1 6.9-2.6 1.1.2 2.2.3 3.4.3 7.4 0 13-4.7 13-10.9S23.4 4 16 4Z" fill="currentColor" />
  </svg>
)
