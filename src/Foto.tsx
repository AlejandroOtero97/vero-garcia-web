import type { ImgHTMLAttributes } from 'react'

const grandes = import.meta.glob<string>('./img/*.webp', { eager: true, import: 'default', query: '?url' })
const chicas = import.meta.glob<string>('./img/800/*.webp', { eager: true, import: 'default', query: '?url' })
const medidas = import.meta.glob<number>('./img/medidas.json', { eager: true, import: 'default' })['./img/medidas.json'] as unknown as Record<
  string,
  [number, number]
>

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & { nombre: string; alt: string; /** Ancho en compu, en px. */ ancho?: number }

/** Foto del sitio: en pantallas chicas baja la versión de 800 px. */
export function Foto({ nombre, ancho = 760, loading = 'lazy', ...resto }: Props) {
  const chica = chicas[`./img/800/${nombre}.webp`]
  const [w, h] = medidas[nombre] ?? []
  const src = grandes[`./img/${nombre}.webp`]
  return (
    <img
      src={src}
      srcSet={chica && `${chica} 800w, ${src} ${w}w`}
      // 62vw y no 100vw: en un celular alcanza con unos 2 puntos por píxel, no hace falta bajar 3.
      sizes={chica && `(max-width: 860px) 62vw, ${ancho}px`}
      width={w}
      height={h}
      loading={loading}
      decoding="async"
      {...resto}
    />
  )
}
