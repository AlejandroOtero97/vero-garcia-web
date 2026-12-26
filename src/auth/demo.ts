// Login de prueba: guarda las cuentas en el navegador de quien prueba.
// Sirve para ver el recorrido completo. No protege contenido real.
import { ErrorAuth, type ServicioAuth, type Usuaria } from './tipos'

type Cuenta = Usuaria & { sal: string; hash: string }
const CUENTAS = 'vero-demo-cuentas'
const SESION = 'vero-demo-sesion'

const memoria = new Map<string, string>()
function leer(k: string): string | null {
  try {
    return localStorage.getItem(k) ?? memoria.get(k) ?? null
  } catch {
    return memoria.get(k) ?? null
  }
}
function guardar(k: string, v: string | null) {
  if (v === null) memoria.delete(k)
  else memoria.set(k, v)
  try {
    if (v === null) localStorage.removeItem(k)
    else localStorage.setItem(k, v)
  } catch {
    // Sin almacenamiento la sesión dura hasta recargar la página.
  }
}

const cuentas = (): Cuenta[] => {
  try {
    return JSON.parse(leer(CUENTAS) ?? '[]')
  } catch {
    return []
  }
}
const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')

async function resumir(clave: string, sal: string) {
  const e = new TextEncoder()
  const base = await crypto.subtle.importKey('raw', e.encode(clave), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: e.encode(sal), iterations: 150_000 },
    base,
    256,
  )
  return hex(new Uint8Array(bits))
}

const publica = ({ id, nombre, email }: Cuenta): Usuaria => ({ id, nombre, email })
const normalizar = (email: string) => email.trim().toLowerCase()

export const authDemo: ServicioAuth = {
  esDemo: true,
  async actual() {
    const c = cuentas().find((x) => x.id === leer(SESION))
    return c ? publica(c) : null
  },
  async registrar(nombre, email, clave) {
    const mail = normalizar(email)
    const lista = cuentas()
    if (lista.some((c) => c.email === mail)) throw new ErrorAuth('Ya hay una cuenta con ese email. Probá ingresar.')
    const sal = hex(crypto.getRandomValues(new Uint8Array(16)))
    const nueva: Cuenta = { id: sal.slice(0, 12), nombre: nombre.trim(), email: mail, sal, hash: await resumir(clave, sal) }
    guardar(CUENTAS, JSON.stringify([...lista, nueva]))
    guardar(SESION, nueva.id)
    return { usuaria: publica(nueva), faltaConfirmar: false }
  },
  async ingresar(email, clave) {
    const c = cuentas().find((x) => x.email === normalizar(email))
    if (!c || (await resumir(clave, c.sal)) !== c.hash) throw new ErrorAuth('El email o la contraseña no coinciden.')
    guardar(SESION, c.id)
    return publica(c)
  },
  async salir() {
    guardar(SESION, null)
  },
  async pedirClaveNueva() {
    throw new ErrorAuth('El login de prueba no manda emails.')
  },
  async cambiarClave() {
    throw new ErrorAuth('El login de prueba no permite cambiar la contraseña.')
  },
  alCambiar: () => () => {},
}
