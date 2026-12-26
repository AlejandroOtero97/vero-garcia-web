import { useEffect, useState } from 'react'
import { Logo } from './Logo'

const MINIMO = 1300 // lo que tarda el logo en pintarse
const MAXIMO = 5000 // con mala conexión, se entra igual
const SALIDA = 900

const espera = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms))

async function lista() {
  const fotos = [...document.querySelectorAll<HTMLImageElement>('.vero, .pintura')]
  await Promise.all([document.fonts.ready, ...fotos.map((f) => f.decode().catch(() => {}))])
}

/** Pantalla de carga: cubre la página hasta que están la foto de portada y las letras. */
export function Entrada({ alTerminar }: { alTerminar: () => void }) {
  const [sale, setSale] = useState(false)

  useEffect(() => {
    let viva = true
    const quieta = matchMedia('(prefers-reduced-motion: reduce)').matches
    Promise.race([Promise.all([lista(), espera(quieta ? 0 : MINIMO)]), espera(MAXIMO)]).then(() => viva && setSale(true))
    return () => {
      viva = false
    }
  }, [])

  useEffect(() => {
    if (!sale) return
    const t = setTimeout(alTerminar, SALIDA)
    return () => clearTimeout(t)
  }, [sale, alTerminar])

  return (
    <div className={sale ? 'entrada sale' : 'entrada'} onClick={() => setSale(true)}>
      <div className="telon" />
      <div className="centro" role="status">
        <Logo />
        <p>Preparando los colores</p>
        <span className="carga" aria-hidden="true" />
      </div>
    </div>
  )
}
