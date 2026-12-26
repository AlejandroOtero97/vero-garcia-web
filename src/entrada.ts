const MINIMO = 1300 // lo que tarda el logo en pintarse
const MAXIMO = 5000 // con mala conexión, se entra igual
const SALIDA = 900

const espera = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms))

async function lista() {
  const fotos = [...document.querySelectorAll<HTMLImageElement>('.vero, .pintura')]
  await Promise.all([document.fonts.ready, ...fotos.map((f) => f.decode().catch(() => {}))])
}

let despedida = false

/** Levanta la pantalla de carga (está en index.html) cuando ya se ven la foto de portada y las letras. */
export function despedirEntrada() {
  const telon = document.getElementById('entrada')
  if (!telon || despedida) return
  despedida = true
  const salir = () => {
    if (telon.classList.contains('sale')) return
    telon.classList.add('sale')
    document.documentElement.classList.remove('entrando')
    setTimeout(() => telon.remove(), SALIDA)
  }
  telon.addEventListener('click', salir)
  const quieta = matchMedia('(prefers-reduced-motion: reduce)').matches
  // Se cuenta desde que apareció, no desde que terminó de bajar la página.
  const desde = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? performance.now()
  const falta = quieta ? 0 : Math.max(0, MINIMO - (performance.now() - desde))
  void Promise.race([Promise.all([lista(), espera(falta)]), espera(MAXIMO)]).then(salir)
}
