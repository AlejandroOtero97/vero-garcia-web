import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useAyudante } from './asistente/Ayudante'
import { Preguntar } from './asistente/Preguntar'
import { externo, INSTAGRAM, NOTA } from './contenido'
import { Cursos } from './Cursos'
import { Foto } from './Foto'
import { Resguardo } from './Resguardo'
import { Trazo } from './Trazo'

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
      {cerca && (
        <Resguardo>
          <Suspense>{children}</Suspense>
        </Resguardo>
      )}
    </div>
  )
}

function Colgada({ id, alt, titulo, ancho }: { id: string; alt: string; titulo: string; ancho: number }) {
  return (
    <figure className={id}>
      <Foto nombre={id} alt={alt} ancho={ancho} />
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
  const { abrir } = useAyudante()
  return (
    <>
      <main>
        <Trazo />
        <section className="portada" id="inicio" data-trazo="1.06 .16, .85 .3, .66 .68, .52 .93, .14 .98" data-trazo-cel="1.05 .03, .9 .2, .96 .5, .5 .66, .04 .7, .02 .98">
          <h1>
            <span>Vero</span> <span>García</span>
          </h1>
          <div className="arco">
            <Foto
              className="vero"
              nombre="vero-portada"
              alt="Vero García sonríe con los brazos apoyados en el respaldo de una silla de madera"
              ancho={720}
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <div className="saludo">
            <p>Te enseño a pintar desde cero, online y a tu ritmo.</p>
            <button className="pastilla" type="button" onClick={() => abrir({ vista: 'mensaje' })}>
              Escribime por WhatsApp
            </button>
            <a className="enlace" href="#cursos">
              Ver los cursos
            </a>
          </div>
        </section>

        <Preguntar />

        <div className="lienzo">
          <section className="sobre" id="sobre-mi" data-trazo=".985 .1, .99 .55, .93 .97" data-trazo-cel=".5 0, .98 .05, .99 .92">
            <div className="cuadro">
              <Foto nombre="vero-muestra" alt="Vero, con micrófono y delantal, explica una técnica junto a frascos y botellas pintados con flores" ancho={680} />
            </div>
            <div className="historia">
              <p className="rotulo">02 · Sobre mí</p>
              <h2>Empecé a pintar como un hobby y <i>no paré más</i></h2>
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

          <section className="pintar" data-trazo=".55 .015, .06 .07, .012 .5, .018 .92" data-trazo-cel=".5 0, .02 .05, .012 .95">
            <p className="rotulo">03 · Probá ahora</p>
            <AlAcercarse>
              <Taller cual={taller} elegir={setTaller} />
            </AlAcercarse>
          </section>

          <section className="cursos" id="cursos" data-trazo=".016 .08, .01 .35, .014 .65, .012 .9, .06 .985" data-trazo-cel=".5 0, .97 .03, .985 .5, .98 .97">
            <p className="rotulo">04 · Cursos</p>
            <Cursos probar={probar} />
          </section>
        </div>

        <section className="cursada" id="como-se-cursa" data-trazo=".3 .01, .75 .03, .985 .16, .99 .62, .75 .985" data-trazo-cel=".5 0, .02 .04, .012 .96">
          <div className="titulo">
            <p className="rotulo">05 · Cómo se cursa</p>
            <h2>Clases online, cuando <i>vos quieras</i></h2>
            <p>Empezás el día que te quede bien, desde tu casa y a tu ritmo. No hay que esperar a marzo ni tener experiencia.</p>
          </div>
          <article className="casa">
            <Foto nombre="online" alt="Vero da una clase frente a cámara, con un pincel en la mano" ancho={680} />
            <div>
              <h3>En tu casa</h3>
              <ul>
                <li>Desde cualquier provincia o país</li>
                <li>Las clases quedan grabadas</li>
                <li>Grupo de WhatsApp para consultas</li>
              </ul>
              <button className="enlace" type="button" onClick={() => abrir({ vista: 'mensaje' })}>
                Quiero empezar
              </button>
            </div>
          </article>
          <article className="grupos">
            <Foto nombre="taller" alt="Vero le muestra una técnica a un grupo de alumnas alrededor de la mesa de trabajo" ancho={680} />
            <div>
              <h3>En persona</h3>
              <ul>
                <li>Solo en ocasiones puntuales</li>
                <li>Cuando se junta un grupo que quiere venir</li>
              </ul>
              <button className="enlace" type="button" onClick={() => abrir({ vista: 'mensaje', pedido: { consultas: ['si se arma algún grupo presencial'] } })}>
                Preguntar por un grupo
              </button>
            </div>
          </article>
        </section>

        <section className="egresadas" data-trazo=".4 .02, .02 .34, .016 .7, .3 .985" data-trazo-cel=".5 0, .97 .03, .98 .96">
          <div className="texto">
            <h2>Verlas recibir el diploma me llena de <i>orgullo</i></h2>
            <p>
              Los títulos tienen el aval del Conservatorio Grassi. La idea es que después puedas vender lo que hacés, emprender
              o abrir tu propio taller.
            </p>
          </div>
          <Colgada
            id="grupo"
            ancho={860}
            alt="Vero, con delantal rojo, abrazada a más de veinte egresadas que muestran sus diplomas"
            titulo="Entrega de diplomas, Conservatorio Grassi"
          />
          <Colgada
            id="mesa"
            ancho={420}
            alt="Cinco alumnas pintan sobre tela en una mesa, con Vero de pie detrás de ellas"
            titulo="Pintura sobre tela"
          />
          <Colgada
            id="diploma"
            ancho={310}
            alt="Vero junto a una alumna que muestra su diploma"
            titulo="Con su diploma"
          />
          <Colgada
            id="salon"
            ancho={520}
            alt="Un salón lleno de alumnas pintando en varias mesas, con Vero de pie entre ellas"
            titulo="Clase a salón lleno"
          />
        </section>

        <section className="medios" data-trazo=".52 .05, .47 .4, .52 .75, .4 .96" data-trazo-cel=".5 0, .03 .03, .015 .5, .015 .93, .3 .998">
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
            <a className="pastilla" href={NOTA} {...externo}>
              Leer la nota en Buenas Noticias
            </a>
          </div>
          <Foto nombre="brasil" alt="Vero con su credencial de expositora en una feria de arte en Brasil" ancho={760} />
        </section>

        <section className="contacto" id="contacto">
          <h2>¿Pintamos?</h2>
          <p>Contestá unas preguntas cortas y el mensaje se arma solo, listo para mandar.</p>
          <div className="acciones">
            <button className="pastilla claro" type="button" onClick={() => abrir({ vista: 'mensaje' })}>
              Escribime por WhatsApp
            </button>
            <a className="enlace" href={INSTAGRAM} {...externo}>
              Instagram @lacomarcagarcia
            </a>
          </div>
        </section>
      </main>
      <footer>
        <p>Vero García, La Comarca. Taller adherido al Conservatorio Grassi.</p>
        <p>Aldo Bonzi, Buenos Aires. Clases online.</p>
      </footer>
    </>
  )
}
