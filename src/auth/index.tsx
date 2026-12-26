import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authDemo } from './demo'
import type { ServicioAuth, Usuaria } from './tipos'

const URL_SB = import.meta.env.VITE_SUPABASE_URL as string | undefined
const CLAVE_SB = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const servicio: Promise<ServicioAuth> =
  URL_SB && CLAVE_SB
    ? import('./supabase').then((m) => m.crearAuthSupabase(URL_SB, CLAVE_SB))
    : Promise.resolve(authDemo)

type Estado = {
  auth: ServicioAuth | null
  usuaria: Usuaria | null
  cargando: boolean
  setUsuaria: (u: Usuaria | null) => void
}
const Contexto = createContext<Estado>({ auth: null, usuaria: null, cargando: true, setUsuaria: () => {} })
export const useAuth = () => useContext(Contexto)

export function ProveedorAuth({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<ServicioAuth | null>(null)
  const [usuaria, setUsuaria] = useState<Usuaria | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let vigente = true
    let cortar = () => {}
    servicio
      .then(async (s) => {
        if (!vigente) return
        setAuth(s)
        cortar = s.alCambiar((u, recuperando) => {
          setUsuaria(u)
          if (recuperando) location.hash = 'nueva-clave'
        })
        const u = await s.actual()
        if (vigente) setUsuaria(u)
      })
      .catch(() => {})
      .finally(() => vigente && setCargando(false))
    return () => {
      vigente = false
      cortar()
    }
  }, [])

  return <Contexto.Provider value={{ auth, usuaria, cargando, setUsuaria }}>{children}</Contexto.Provider>
}
