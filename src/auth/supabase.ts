// Login real, con Supabase. Se activa solo cuando están las variables VITE_SUPABASE_*.
import { createClient, type AuthError, type User } from '@supabase/supabase-js'
import { ErrorAuth, type ServicioAuth, type Usuaria } from './tipos'

const MENSAJES: Record<string, string> = {
  invalid_credentials: 'El email o la contraseña no coinciden.',
  email_not_confirmed: 'Falta confirmar tu email. Buscá el mensaje que te mandamos.',
  user_already_exists: 'Ya hay una cuenta con ese email. Probá ingresar.',
  weak_password: 'Esa contraseña es muy fácil de adivinar. Probá con una más larga.',
  same_password: 'La contraseña nueva tiene que ser distinta de la anterior.',
  over_email_send_rate_limit: 'Ya te mandamos un email hace poco. Esperá unos minutos.',
  over_request_rate_limit: 'Hubo muchos intentos seguidos. Esperá unos minutos.',
}
const traducir = (e: AuthError) =>
  new ErrorAuth(MENSAJES[e.code ?? ''] ?? 'No pudimos conectarnos. Probá de nuevo en un rato.')

const aUsuaria = (u: User): Usuaria => ({
  id: u.id,
  email: u.email ?? '',
  nombre: String(u.user_metadata?.nombre ?? u.email?.split('@')[0] ?? ''),
})

export function crearAuthSupabase(url: string, clavePublica: string): ServicioAuth {
  const sb = createClient(url, clavePublica, { auth: { flowType: 'pkce' } })
  const volverA = () => location.origin + location.pathname
  return {
    esDemo: false,
    async actual() {
      const { data } = await sb.auth.getSession()
      return data.session ? aUsuaria(data.session.user) : null
    },
    async registrar(nombre, email, clave) {
      const { data, error } = await sb.auth.signUp({
        email: email.trim(),
        password: clave,
        options: { data: { nombre: nombre.trim() }, emailRedirectTo: volverA() },
      })
      if (error) throw traducir(error)
      return { usuaria: data.session && data.user ? aUsuaria(data.user) : null, faltaConfirmar: !data.session }
    },
    async ingresar(email, clave) {
      const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password: clave })
      if (error) throw traducir(error)
      return aUsuaria(data.user)
    },
    async salir() {
      const { error } = await sb.auth.signOut()
      if (error) throw traducir(error)
    },
    async pedirClaveNueva(email) {
      const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: volverA() })
      if (error) throw traducir(error)
    },
    async cambiarClave(clave) {
      const { error } = await sb.auth.updateUser({ password: clave })
      if (error) throw traducir(error)
    },
    alCambiar(aviso) {
      const { data } = sb.auth.onAuthStateChange((evento, sesion) =>
        aviso(sesion ? aUsuaria(sesion.user) : null, evento === 'PASSWORD_RECOVERY'),
      )
      return () => data.subscription.unsubscribe()
    },
  }
}
