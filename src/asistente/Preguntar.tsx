import { useRef, useState } from 'react'
import { useAyudante } from './Ayudante'
import { BOTONES, FRECUENTES } from './frecuentes'
import './preguntar.css'

/** Lo primero después de la portada: preguntar, o mandar el mensaje ya armado. */
export function Preguntar() {
  const { abrir } = useAyudante()
  const [texto, setTexto] = useState('')
  const campo = useRef<HTMLInputElement>(null)
  return (
    <section className="preguntar" id="preguntas" data-trazo=".2 .03, .04 .3, .09 .78, .4 .99, .82 1.02" data-trazo-cel=".5 0, .97 .06, .98 .9">
      <div>
        <p className="rotulo">01 · Preguntas</p>
        <h2>¿Qué querés <i>saber</i>?</h2>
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
            <button className="pastilla">Preguntar</button>
          </div>
        </form>
        <div className="opciones" role="group" aria-label="Preguntas frecuentes">
          {FRECUENTES.map((id) => (
            <button key={id} type="button" onClick={() => abrir({ vista: 'chat', texto: BOTONES[id] })}>
              {BOTONES[id]}
            </button>
          ))}
        </div>
        <p className="directo">
          ¿Ya sabés qué querés?{' '}
          <button className="enlace" type="button" onClick={() => abrir({ vista: 'mensaje' })}>
            Armar mi mensaje
          </button>
        </p>
      </div>
    </section>
  )
}
