import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { useAuth } from './auth'
import { ProveedorAyudante } from './asistente/Ayudante'
import { Entrada } from './Entrada'
import { Inicio } from './Inicio'
import { Logo } from './Logo'

// El aula se baja aparte: quien solo mira la portada no la necesita.
const Aula = lazy(() => import('./Aula'))

const VISTAS = ['ingresar', 'crear-cuenta', 'olvide-clave', 'nueva-clave', 'mi-aula'] as const
export type Vista = (typeof VISTAS)[number] | null

const leerVista = (): Vista => VISTAS.find((v) => v === location.hash.slice(1)) ?? null

function useVista() {
  const [vista, setVista] = useState(leerVista)
  useEffect(() => {
    const cambio = () => setVista(leerVista())
    addEventListener('hashchange', cambio)
    return () => removeEventListener('hashchange', cambio)
  }, [])
  return vista
}

const ENLACES = [
  ['preguntas', 'Preguntas'],
  ['sobre-mi', 'Sobre mí'],
  ['cursos', 'Cursos'],
  ['como-se-cursa', 'Cómo se cursa'],
  ['contacto', 'Contacto'],
] as const

/** Sección que se está leyendo, para marcarla en el menú. */
function useSeccion(activa: boolean) {
  const [seccion, setSeccion] = useState('')
  useEffect(() => {
    if (!activa) return setSeccion('')
    const ojo = new IntersectionObserver(
      (es) => es.forEach((e) => setSeccion((s) => (e.isIntersecting ? e.target.id : s === e.target.id ? '' : s))),
      { rootMargin: '-45% 0px -54% 0px' },
    )
    ENLACES.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) ojo.observe(el)
    })
    return () => ojo.disconnect()
  }, [activa])
  return seccion
}

function Cabecera({ enAula }: { enAula: boolean }) {
  const { usuaria } = useAuth()
  const [abierto, setAbierto] = useState(false)
  const seccion = useSeccion(!enAula)
  return (
    <header className="cabecera" onKeyDown={(e) => e.key === 'Escape' && setAbierto(false)}>
      <a className="marca" href="#inicio">
        <Logo />
      </a>
      <nav id="menu" className={abierto ? 'abierto' : undefined} aria-label="Principal" onClick={() => setAbierto(false)}>
        {ENLACES.map(([id, texto]) => (
          <a key={id} href={`#${id}`} aria-current={seccion === id ? 'true' : undefined}>
            {texto}
          </a>
        ))}
      </nav>
      <a className="entrar" href={usuaria ? '#mi-aula' : '#ingresar'}>
        {usuaria ? 'Mi aula' : 'Ingresar'}
      </a>
      <button className="abrir" type="button" aria-expanded={abierto} aria-controls="menu" onClick={() => setAbierto(!abierto)}>
        <span className="oculto">Menú</span>
      </button>
    </header>
  )
}

export function App() {
  const vista = useVista()
  // La pantalla de carga es para la portada; al aula se entra directo.
  const [entrada, setEntrada] = useState(vista === null)
  const terminar = useCallback(() => setEntrada(false), [])


  // Al pasar del aula a la portada, el ancla recién existe después de dibujar.
  useEffect(() => {
    const id = location.hash.slice(1)
    if (vista) scrollTo(0, 0)
    else if (id) document.getElementById(id)?.scrollIntoView()
  }, [vista])

  return (
    <ProveedorAyudante>
      {entrada && <Entrada alTerminar={terminar} />}
      <Cabecera enAula={vista !== null} />
      {vista === null ? (
        <Inicio />
      ) : (
        <Suspense fallback={<main className="aula" />}>
          <Aula vista={vista} />
        </Suspense>
      )}
    </ProveedorAyudante>
  )
}
