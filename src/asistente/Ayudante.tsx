import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Chat } from './Chat'
import { CHARLA_NUEVA, contestar, type Charla } from './charla'
import { Formulario } from './Formulario'
import type { Pedido } from './pedido'
import { callar } from './voz'
import './ayudante.css'

type Vista = 'chat' | 'mensaje'
type Abrir = { vista: Vista; /** Pregunta que se manda al abrir el chat. */ texto?: string; /** Lo que ya se sabe del mensaje. */ pedido?: Partial<Pedido> }

const Contexto = createContext<{ abrir: (a: Abrir) => void }>({ abrir: () => {} })
export const useAyudante = () => useContext(Contexto)

const LUGAR = 'vero-ayudante-2'
/** La charla sobrevive a ir a WhatsApp y volver, aunque el celular recargue la página. */
function recordar(): Charla {
  try {
    const g = JSON.parse(sessionStorage.getItem(LUGAR) ?? 'null')
    if (Array.isArray(g?.mensajes) && g.mensajes.length && Array.isArray(g.pedido?.consultas)) return g
  } catch {
    /* sin memoria se empieza de nuevo */
  }
  return CHARLA_NUEVA
}

export function ProveedorAyudante({ children }: { children: ReactNode }) {
  const [charla, setCharla] = useState(recordar)
  const [vista, setVista] = useState<Vista>('chat')
  const [abierto, setAbierto] = useState(false)
  const [vez, setVez] = useState(0)
  const dialogo = useRef<HTMLDialogElement>(null)
  const despues = useRef<(() => void) | undefined>(undefined)

  useEffect(() => {
    try {
      sessionStorage.setItem(LUGAR, JSON.stringify(charla))
    } catch {
      /* navegación privada */
    }
  }, [charla])

  const preguntar = useCallback((texto: string) => setCharla((c) => contestar(c, texto)), [])
  const cambiar = useCallback((p: Partial<Pedido>) => setCharla((c) => ({ ...c, pedido: { ...c.pedido, ...p } })), [])

  const abrir = useCallback(
    ({ vista, texto, pedido }: Abrir) => {
      if (pedido) cambiar(pedido)
      if (texto) preguntar(texto)
      setVista(vista)
      setVez((v) => v + 1)
      setAbierto(true)
    },
    [cambiar, preguntar],
  )

  // El botón "atrás" del celular cierra la ventana en vez de salir de la página.
  useEffect(() => {
    if (!abierto) return
    const d = dialogo.current!
    if (!d.open) d.showModal()
    history.pushState({ ayudante: true }, '')
    const atras = () => setAbierto(false)
    addEventListener('popstate', atras)
    // Con el teclado abierto, la ventana ocupa solo lo que queda a la vista.
    const vv = window.visualViewport
    const medir = () => {
      d.style.setProperty('--visto', `${vv!.height}px`)
      d.style.setProperty('--corrido', `${vv!.offsetTop}px`)
    }
    if (vv) {
      medir()
      vv.addEventListener('resize', medir)
      vv.addEventListener('scroll', medir)
    }
    return () => {
      removeEventListener('popstate', atras)
      vv?.removeEventListener('resize', medir)
      vv?.removeEventListener('scroll', medir)
      callar()
      if (d.open) d.close()
      const seguir = despues.current
      despues.current = undefined
      if (seguir) setTimeout(seguir, 60)
    }
  }, [abierto])

  const cerrar = useCallback((luego?: () => void) => {
    despues.current = luego
    if (history.state?.ayudante) history.back()
    else setAbierto(false)
  }, [])

  const valor = useMemo(() => ({ abrir }), [abrir])
  return (
    <Contexto value={valor}>
      {children}
      {!abierto && <Flotante abrir={() => abrir({ vista: 'chat' })} />}
      <dialog
        className="ayudante"
        ref={dialogo}
        aria-label="Ayuda y mensaje para Vero"
        onCancel={(e) => {
          e.preventDefault()
          cerrar()
        }}
        onClick={(e) => e.target === dialogo.current && cerrar()}
      >
        {abierto && (
          <div className="ventana">
            <header>
              <div role="tablist" aria-label="Qué querés hacer">
                {(['chat', 'mensaje'] as const).map((v) => (
                  <button key={v} type="button" role="tab" aria-selected={vista === v} onClick={() => vista !== v && (setVista(v), setVez((n) => n + 1))}>
                    {v === 'chat' ? 'Preguntar' : 'Escribirle a Vero'}
                  </button>
                ))}
              </div>
              <button className="cerrar" type="button" onClick={() => cerrar()}>
                Cerrar
              </button>
            </header>
            {vista === 'chat' ? (
              <Chat
                charla={charla}
                preguntar={preguntar}
                empezar={() => setCharla(CHARLA_NUEVA)}
                cerrar={cerrar}
                alMensaje={(duda) => {
                  if (duda) cambiar({ duda })
                  setVista('mensaje')
                  setVez((n) => n + 1)
                }}
              />
            ) : (
              <Formulario key={vez} pedido={charla.pedido} cambiar={cambiar} elegir={() => abrirGuia()} />
            )}
          </div>
        )}
      </dialog>
    </Contexto>
  )

  function abrirGuia() {
    preguntar('Ayudame a elegir')
    setVista('chat')
  }
}

/** Siempre a mano, salvo donde ya está la sección de preguntas y lo taparía. */
function Flotante({ abrir }: { abrir: () => void }) {
  const [tapa, setTapa] = useState(false)
  useEffect(() => {
    const ver = () => {
      const r = document.getElementById('preguntas')?.getBoundingClientRect()
      // En el celular, arriba de todo taparía el texto de la portada.
      const portada = innerWidth <= 860 && scrollY < 120 && Boolean(r)
      setTapa(portada || Boolean(r && r.top < innerHeight - 160 && r.bottom > innerHeight * 0.5))
    }
    ver()
    addEventListener('scroll', ver, { passive: true })
    addEventListener('resize', ver)
    return () => {
      removeEventListener('scroll', ver)
      removeEventListener('resize', ver)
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
