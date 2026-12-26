import { useRef, useState } from 'react'
import * as manchas from '../manchas'
import { Salpicado } from '../Salpicado'
import { useAyudante } from './Ayudante'
import { BOTONES, FRECUENTES } from './frecuentes'
import './preguntar.css'

/** Lo primero después de la portada: preguntar, o mandar el mensaje ya armado. */
export function Preguntar() {
  const { abrir } = useAyudante()
  const [texto, setTexto] = useState('')
  const campo = useRef<HTMLInputElement>(null)
  return (
    <section className="preguntar" id="preguntas">
      <Salpicado manchas={manchas.PREGUNTAS} />
      <div>
        <h2>¿Qué querés saber?</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const t = texto.trim()
            if (!t) return campo.current?.focus()
            campo.current?.blur()
            abrir({ vista: 'chat', texto: t })
            setTexto('')
          }}
        >
          <label htmlFor="pregunta">Escribilo como te salga y te contesto enseguida.</label>
          <div className="renglon">
            <input
              id="pregunta"
              ref={campo}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={400}
              autoComplete="off"
              enterKeyHint="send"
              placeholder="¿Cuánto sale el de velas?"
            />
            <button className="trazo">Preguntar</button>
          </div>
        </form>
        <div className="opciones" role="group" aria-label="Preguntas frecuentes">
          {FRECUENTES.map((id) => (
            <button key={id} type="button" onClick={() => abrir({ vista: 'chat', texto: BOTONES[id] })}>
              {BOTONES[id]}
            </button>
          ))}
        </div>
      </div>
      <div className="directo">
        <h3>¿Ya sabés qué querés?</h3>
        <p>Tocá unas opciones y te queda el mensaje de WhatsApp escrito, listo para mandárselo a Vero.</p>
        <button className="trazo claro" type="button" onClick={() => abrir({ vista: 'mensaje' })}>
          Armar mi mensaje
        </button>
      </div>
    </section>
  )
}
