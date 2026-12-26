import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useAuth } from './auth'
import { ErrorAuth } from './auth/tipos'
import { whatsapp } from './contenido'
import oso from './img/country-oso.webp'
import trazo from './img/trazo.webp'
import type { Vista } from './App'

const ir = (vista: string) => {
  location.hash = vista
}

/** Guarda lo escrito mientras dura la pestaña, para no perderlo si la página se recarga. */
function useBorrador(clave: string) {
  const [valor, setValor] = useState(() => {
    try {
      return sessionStorage.getItem(clave) ?? ''
    } catch {
      return ''
    }
  })
  const cambiar = (v: string) => {
    setValor(v)
    try {
      sessionStorage.setItem(clave, v)
    } catch {
      // Sin almacenamiento, el campo igual funciona.
    }
  }
  return [valor, cambiar] as const
}

function Marco({ titulo, children }: { titulo: string; children: ReactNode }) {
  const { auth } = useAuth()
  return (
    <main className="acceso">
      <img src={oso} alt="" />
      <div>
        <h1>{titulo}</h1>
        {children}
        {auth?.esDemo && (
          <p className="aviso">
            Login de prueba: la cuenta queda guardada solo en este navegador. No uses una contraseña que uses en otro lado.
          </p>
        )}
      </div>
    </main>
  )
}

type PropsCampo = {
  id: string
  etiqueta: string
  tipo?: string
  valor: string
  alCambiar: (v: string) => void
  autoComplete: string
  minLength?: number
  ayuda?: string
}
function Campo({ id, etiqueta, tipo = 'text', valor, alCambiar, autoComplete, minLength, ayuda }: PropsCampo) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input
        id={id}
        name={id}
        type={tipo}
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        autoComplete={autoComplete}
        minLength={minLength}
        aria-describedby={ayuda ? `${id}-ayuda` : undefined}
        required
      />
      {ayuda && <small id={`${id}-ayuda`}>{ayuda}</small>}
    </div>
  )
}

/** Maneja el envío: bloquea el botón mientras trabaja y muestra el error si falla. */
function useEnvio(accion: () => Promise<void>) {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      await accion()
    } catch (err) {
      setError(err instanceof ErrorAuth ? err.message : 'Algo falló. Probá de nuevo.')
    } finally {
      setEnviando(false)
    }
  }
  return { enviando, error, enviar }
}

const MensajeError = ({ texto }: { texto: string }) => (
  <p className="error" role="alert">
    {texto}
  </p>
)

function useSoloSinSesion() {
  const { usuaria } = useAuth()
  useEffect(() => {
    if (usuaria) ir('mi-aula')
  }, [usuaria])
}

function Ingresar() {
  const { auth, setUsuaria } = useAuth()
  const [email, setEmail] = useBorrador('vero-email')
  const [clave, setClave] = useState('')
  useSoloSinSesion()
  const { enviando, error, enviar } = useEnvio(async () => {
    setUsuaria(await auth!.ingresar(email, clave))
  })
  return (
    <Marco titulo="Entrá a tu aula">
      <form onSubmit={enviar}>
        <Campo id="email" etiqueta="Email" tipo="email" valor={email} alCambiar={setEmail} autoComplete="email" />
        <Campo id="clave" etiqueta="Contraseña" tipo="password" valor={clave} alCambiar={setClave} autoComplete="current-password" />
        <MensajeError texto={error} />
        <button className="boton fuerte" disabled={enviando || !auth}>
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
      {auth && !auth.esDemo && (
        <p>
          <a href="#olvide-clave">Olvidé mi contraseña</a>
        </p>
      )}
      <p>
        ¿Todavía no tenés cuenta? <a href="#crear-cuenta">Creala acá</a>
      </p>
    </Marco>
  )
}

function CrearCuenta() {
  const { auth, setUsuaria } = useAuth()
  const [nombre, setNombre] = useBorrador('vero-nombre')
  const [email, setEmail] = useBorrador('vero-email')
  const [clave, setClave] = useState('')
  const [confirmar, setConfirmar] = useState(false)
  useSoloSinSesion()
  const { enviando, error, enviar } = useEnvio(async () => {
    if (!nombre.trim()) throw new ErrorAuth('Escribí tu nombre.')
    const r = await auth!.registrar(nombre, email, clave)
    if (r.usuaria) setUsuaria(r.usuaria)
    else setConfirmar(r.faltaConfirmar)
  })
  if (confirmar)
    return (
      <Marco titulo="Revisá tu email">
        <p>Te mandamos un mensaje a {email}. Abrí el enlace para activar tu cuenta.</p>
      </Marco>
    )
  return (
    <Marco titulo="Creá tu cuenta">
      <form onSubmit={enviar}>
        <Campo id="nombre" etiqueta="Nombre" valor={nombre} alCambiar={setNombre} autoComplete="given-name" />
        <Campo id="email" etiqueta="Email" tipo="email" valor={email} alCambiar={setEmail} autoComplete="email" />
        <Campo
          id="clave"
          etiqueta="Contraseña"
          tipo="password"
          valor={clave}
          alCambiar={setClave}
          autoComplete="new-password"
          minLength={8}
          ayuda="Ocho caracteres o más."
        />
        <MensajeError texto={error} />
        <button className="boton fuerte" disabled={enviando || !auth}>
          {enviando ? 'Creando…' : 'Crear cuenta'}
        </button>
      </form>
      <p>
        ¿Ya tenés cuenta? <a href="#ingresar">Ingresá</a>
      </p>
    </Marco>
  )
}

function OlvideClave() {
  const { auth } = useAuth()
  const [email, setEmail] = useBorrador('vero-email')
  const [enviado, setEnviado] = useState(false)
  const { enviando, error, enviar } = useEnvio(async () => {
    await auth!.pedirClaveNueva(email)
    setEnviado(true)
  })
  return (
    <Marco titulo="Recuperá tu contraseña">
      {enviado ? (
        <p>Si hay una cuenta con ese email, te llega un enlace para elegir una contraseña nueva.</p>
      ) : (
        <form onSubmit={enviar}>
          <Campo id="email" etiqueta="Email" tipo="email" valor={email} alCambiar={setEmail} autoComplete="email" />
          <MensajeError texto={error} />
          <button className="boton fuerte" disabled={enviando || !auth}>
            Mandame el enlace
          </button>
        </form>
      )}
      <p>
        <a href="#ingresar">Volver a ingresar</a>
      </p>
    </Marco>
  )
}

function NuevaClave() {
  const { auth } = useAuth()
  const [clave, setClave] = useState('')
  const { enviando, error, enviar } = useEnvio(async () => {
    await auth!.cambiarClave(clave)
    ir('mi-aula')
  })
  return (
    <Marco titulo="Elegí una contraseña nueva">
      <form onSubmit={enviar}>
        <Campo
          id="clave"
          etiqueta="Contraseña nueva"
          tipo="password"
          valor={clave}
          alCambiar={setClave}
          autoComplete="new-password"
          minLength={8}
          ayuda="Ocho caracteres o más."
        />
        <MensajeError texto={error} />
        <button className="boton fuerte" disabled={enviando || !auth}>
          Guardar
        </button>
      </form>
    </Marco>
  )
}

function MiAula() {
  const { auth, usuaria, cargando, setUsuaria } = useAuth()
  useEffect(() => {
    if (!cargando && !usuaria) ir('ingresar')
  }, [cargando, usuaria])
  const { enviando, error, enviar } = useEnvio(async () => {
    await auth!.salir()
    setUsuaria(null)
  })
  if (!usuaria) return <main className="aula" aria-busy="true" />
  return (
    <main className="aula">
      <div className="bienvenida">
        <h1>Hola, {usuaria.nombre}</h1>
        <form onSubmit={enviar}>
          <span>{usuaria.email}</span>
          <button className="boton chico" disabled={enviando}>
            Cerrar sesión
          </button>
        </form>
        <MensajeError texto={error} />
      </div>
      <section className="vacia">
        <img src={trazo} alt="" />
        <h2>Tus clases van a aparecer acá</h2>
        <p>Todavía no tenés ningún curso en tu cuenta. Elegí el que más te guste y escribile a Vero para sumarte.</p>
        <div className="acciones">
          <a className="boton fuerte" href="#cursos">
            Ver los cursos
          </a>
          <a className="boton" href={whatsapp('Hola Vero, ya tengo mi cuenta en la web y quiero sumarme a un curso.')} target="_blank" rel="noopener noreferrer">
            Escribirle a Vero
          </a>
        </div>
      </section>
    </main>
  )
}

const PANTALLAS = {
  ingresar: Ingresar,
  'crear-cuenta': CrearCuenta,
  'olvide-clave': OlvideClave,
  'nueva-clave': NuevaClave,
  'mi-aula': MiAula,
}

export default function Aula({ vista }: { vista: NonNullable<Vista> }) {
  const Pantalla = PANTALLAS[vista]
  return <Pantalla />
}
