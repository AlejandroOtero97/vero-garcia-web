import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { externo, INSTAGRAM, NOTA, PREGUNTAS, whatsapp } from './contenido'
import { Cursos } from './Cursos'
import { Foto } from './Foto'
import * as manchas from './manchas'
import { Salpicado } from './Salpicado'

const Taller = lazy(() => import('./taller/Taller'))

/** La mesa de trabajo pesa: se baja recién cuando la persona se acerca. */
function AlAcercarse({ children }: { children: React.ReactNode }) {
  const lugar = useRef<HTMLDivElement>(null)
  const [cerca, setCerca] = useState(false)
  useEffect(() => {
    const ojo = new IntersectionObserver(([e]) => e.isIntersecting && (setCerca(true), ojo.disconnect()), { rootMargin: '900px 0px' })
    ojo.observe(lugar.current!)
    return () => ojo.disconnect()
  }, [])
  return (
    <div className="espera" id="pintar" ref={lugar}>
      {cerca && <Suspense>{children}</Suspense>}
    </div>
  )
}

/** Foto dentro de un marco dorado antiguo. Las medidas de cada abertura están en los estilos. */
function Cuadro({ id, alt, titulo, ancho }: { id: string; alt: string; titulo: string; ancho: number }) {
  return (
    <figure className={id}>
      <div className="marco">
        <Foto className="foto-cuadro" nombre={id} alt={alt} ancho={ancho} />
        <Foto nombre={`marco-${id}`} alt="" ancho={ancho} />
      </div>
      <figcaption>{titulo}</figcaption>
    </figure>
  )
}

export function Inicio() {
  /** Curso abierto en la mesa de trabajo. */
  const [taller, setTaller] = useState('velas')
  const probar = (id: string) => {
    setTaller(id)
    document.getElementById('pintar')?.scrollIntoView()
  }
  return (
    <>
      <main>
        <section className="portada" id="inicio">
          <Salpicado manchas={manchas.PORTADA} />
          <Foto className="pintura" nombre="pintura" alt="" ancho={1100} loading="eager" />
          <h1>
            <span>Vero</span> <span>García</span>
          </h1>
          <Foto
            className="vero"
            nombre="vero-portada"
            alt="Vero García sonríe con los brazos apoyados en el respaldo de una silla de madera"
            ancho={800}
            loading="eager"
            fetchPriority="high"
          />
          <p className="oficio">
            Profesora de arte
            <span>Aldo Bonzi, Boedo y online</span>
          </p>
          <div className="saludo">
            <p>Te enseño a pintar desde cero, en el taller o desde tu casa.</p>
            <a className="trazo" href={whatsapp('Hola Vero, quiero información sobre tus clases.')} {...externo}>
              Escribime por WhatsApp
            </a>
            <a className="enlace" href="#cursos">
              Ver los cursos
            </a>
          </div>
        </section>

        <div className="lienzo">
          <section className="sobre" id="sobre-mi">
            <Salpicado manchas={manchas.SOBRE} />
            <div className="cuadro">
              <Foto nombre="vero-muestra" alt="Vero, con micrófono y delantal, explica una técnica junto a frascos y botellas pintados con flores" ancho={680} />
            </div>
            <div className="historia">
              <h2>Empecé a pintar como un hobby y no paré más</h2>
              <p>
                Una amiga me enseñó a pintar cuando yo buscaba algo que fuera mío. Cada rato libre se me iba en eso, hasta que
                un día empecé a enseñarlo.
              </p>
              <p>
                Así nació La Comarca, mi taller en Aldo Bonzi. El nombre viene de los libros de Tolkien. Hoy enseño nueve
                disciplinas, y hace más de 13 años que doy formaciones con el Conservatorio Grassi.
              </p>
              <blockquote>“Si naciera de nuevo, volvería a ser profesora de arte.”</blockquote>
            </div>
            <dl>
              <div>
                <dt>años enseñando</dt>
                <dd>+25</dd>
              </div>
              <div>
                <dt>alumnas</dt>
                <dd>+40 mil</dd>
              </div>
              <div>
                <dt>países</dt>
                <dd>7</dd>
              </div>
            </dl>
          </section>

          <section className="pintar">
            <Salpicado manchas={manchas.PINTAR} />
            <AlAcercarse>
              <Taller cual={taller} elegir={setTaller} />
            </AlAcercarse>
          </section>

          <section className="cursos" id="cursos">
            <Salpicado manchas={manchas.CURSOS} />
            <Cursos probar={probar} />
          </section>
        </div>

        <section className="cursada" id="como-se-cursa">
          <Salpicado manchas={manchas.CURSADA} />
          <div className="titulo">
            <h2>Venís al taller o cursás desde tu casa</h2>
            <p>Doy clases todo el año. Empezás cuando quieras, no hace falta esperar a marzo ni tener experiencia.</p>
          </div>
          <article className="taller">
            <Foto nombre="taller" alt="Vero le muestra una técnica a un grupo de alumnas alrededor de la mesa de trabajo" ancho={680} />
            <div>
              <h3>En el taller</h3>
              <ul>
                <li>Aldo Bonzi, zona oeste</li>
                <li>Boedo, Ciudad de Buenos Aires</li>
                <li>En grupo, conmigo al lado</li>
              </ul>
              <a className="enlace" href={whatsapp('Hola Vero, quiero cursar en el taller. ¿Qué días hay?')} {...externo}>
                Consultar días y horarios
              </a>
            </div>
          </article>
          <article className="casa">
            <Foto nombre="online" alt="Vero da una clase frente a cámara, con un pincel en la mano" ancho={680} />
            <div>
              <h3>En tu casa</h3>
              <ul>
                <li>Desde cualquier provincia o país</li>
                <li>Las clases quedan grabadas</li>
                <li>Grupo de WhatsApp para consultas</li>
              </ul>
              <a className="enlace" href={whatsapp('Hola Vero, quiero cursar online. ¿Cómo empiezo?')} {...externo}>
                Consultar por las clases online
              </a>
            </div>
          </article>
        </section>

        <section className="egresadas">
          <Salpicado manchas={manchas.EGRESADAS} />
          <div className="texto">
            <h2>Verlas recibir el diploma me llena de orgullo</h2>
            <p>
              Los títulos tienen el aval del Conservatorio Grassi. La idea es que después puedas vender lo que hacés, emprender
              o abrir tu propio taller.
            </p>
          </div>
          <Cuadro
            id="grupo"
            ancho={860}
            alt="Vero, con delantal rojo, abrazada a más de veinte egresadas que muestran sus diplomas"
            titulo="Entrega de diplomas, Conservatorio Grassi"
          />
          <Cuadro
            id="mesa"
            ancho={420}
            alt="Cinco alumnas pintan sobre tela en una mesa, con Vero de pie detrás de ellas"
            titulo="Pintura sobre tela"
          />
          <Cuadro
            id="diploma"
            ancho={310}
            alt="Vero junto a una alumna que muestra su diploma"
            titulo="Con su diploma"
          />
          <Cuadro
            id="salon"
            ancho={520}
            alt="Un salón lleno de alumnas pintando en varias mesas, con Vero de pie entre ellas"
            titulo="Clase a salón lleno"
          />
        </section>

        <section className="medios">
          <div className="viaje">
            <h2>
              De Aldo Bonzi
              <svg viewBox="0 0 420 120" aria-hidden="true">
                <path d="M14 18C22 92 120 118 216 78S350 40 402 84" />
                <path d="M372 92c12 0 22-2 32-7-1-11-5-21-11-31" />
              </svg>
              <span>a San Pablo</span>
            </h2>
            <dl>
              <div>
                <dt>2026</dt>
                <dd>Arte Argentino en San Pablo, con jornadas de pintura en vivo.</dd>
              </div>
              <div>
                <dt>Julio 2027</dt>
                <dd>Vuelvo a Brasil para la Mega Artesanal.</dd>
              </div>
            </dl>
            <a className="trazo" href={NOTA} {...externo}>
              Leer la nota en Buenas Noticias
            </a>
          </div>
          <Foto nombre="brasil" alt="Vero con su credencial de expositora en una feria de arte en Brasil" ancho={760} />
        </section>

        <section className="preguntas">
          <Salpicado manchas={manchas.PREGUNTAS} />
          <h2>Lo que más me preguntan</h2>
          <div>
            {PREGUNTAS.map(({ p, r }, i) => (
              <details key={p} open={i === 0}>
                <summary>{p}</summary>
                <p>{r}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="contacto" id="contacto">
          <Salpicado manchas={manchas.CONTACTO} />
          <h2>¿Pintamos?</h2>
          <p>Contame qué te gustaría aprender y te paso toda la información.</p>
          <div className="acciones">
            <a className="trazo claro" href={whatsapp('Hola Vero, quiero información sobre tus clases.')} {...externo}>
              Escribime por WhatsApp
            </a>
            <a className="enlace" href={INSTAGRAM} {...externo}>
              Instagram @lacomarcagarcia
            </a>
          </div>
        </section>
      </main>
      <footer>
        <p>Vero García, La Comarca. Taller adherido al Conservatorio Grassi.</p>
        <p>Aldo Bonzi y Boedo, Buenos Aires.</p>
      </footer>
    </>
  )
}
