import { useEffect, useState } from 'react'

const habla = typeof speechSynthesis === 'undefined' ? null : speechSynthesis
const espanola = () => {
  const voces = habla?.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es')) ?? []
  return voces.find((v) => /es[-_]ar/i.test(v.lang)) ?? voces.find((v) => /es[-_](us|mx|419)/i.test(v.lang)) ?? voces[0]
}

/** Audios grabados por Vero: `audios/precio.mp3` se escucha con la respuesta sobre el precio. */
const AUDIOS = import.meta.glob<string>('./audios/*.{mp3,m4a}', { eager: true, import: 'default', query: '?url' })
const grabado = (tema?: string) => tema && (AUDIOS[`./audios/${tema}.mp3`] ?? AUDIOS[`./audios/${tema}.m4a`])

let sonando: HTMLAudioElement | null = null
export function callar() {
  habla?.cancel()
  sonando?.pause()
  sonando = null
}

/** Lee en voz alta, o pasa el audio de Vero si hay uno. */
export function decir(texto: string, tema: string | undefined, alTerminar: () => void) {
  callar()
  const audio = grabado(tema)
  if (audio) {
    sonando = new Audio(audio)
    sonando.onended = alTerminar
    void sonando.play().catch(alTerminar)
    return
  }
  const frase = new SpeechSynthesisUtterance(texto)
  const voz = espanola()
  if (voz) frase.voice = voz
  frase.lang = voz?.lang ?? 'es-AR'
  frase.rate = 0.95
  frase.onend = frase.onerror = alTerminar
  habla?.speak(frase)
}

/** Si el aparato puede leer en castellano. Las voces cargan un rato después que la página. */
export function useVoz() {
  const [hay, setHay] = useState(() => Boolean(espanola()))
  useEffect(() => {
    const mirar = () => setHay(Boolean(espanola()))
    mirar()
    habla?.addEventListener?.('voiceschanged', mirar)
    return () => habla?.removeEventListener?.('voiceschanged', mirar)
  }, [])
  return (tema?: string) => hay || Boolean(grabado(tema))
}

type Dictado = {
  lang: string
  start(): void
  abort(): void
  onresult: ((e: { results: { [i: number]: { [i: number]: { transcript: string } } } }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}
const ventana = window as unknown as Record<'SpeechRecognition' | 'webkitSpeechRecognition', (new () => Dictado) | undefined>
const Reconocedor = ventana.SpeechRecognition ?? ventana.webkitSpeechRecognition
export const hayMicrofono = Boolean(Reconocedor)

/** Escucha una frase. Devuelve cómo cortar. */
export function escuchar(alEntender: (texto: string) => void, alFallar: (permiso: boolean) => void, alCortar: () => void) {
  const d = new Reconocedor!()
  let listo = false
  d.lang = 'es-AR'
  d.onresult = (e) => {
    listo = true
    alEntender(e.results[0][0].transcript)
  }
  d.onerror = (e) => {
    if (e.error === 'aborted') return
    listo = true
    alFallar(e.error === 'not-allowed' || e.error === 'service-not-allowed')
  }
  d.onend = () => {
    if (!listo) alFallar(false)
    alCortar()
  }
  try {
    d.start()
  } catch {
    alFallar(false)
    alCortar()
  }
  return () => {
    listo = true
    d.abort()
  }
}
