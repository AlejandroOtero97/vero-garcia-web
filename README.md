# Web de Vero García

React + Vite + TypeScript.

Se publica sola en https://alejandrootero97.github.io/vero-garcia-web/ con cada cambio en `main`.

    npm install
    npm run dev      # para trabajar
    npm run build    # deja la web lista en dist/

- Textos, cursos y teléfono: `src/contenido.ts`
- Página principal: `src/Inicio.tsx`. Login y aula: `src/Aula.tsx`
- Colores y diseño: `src/estilos.css`
- Mini talleres, uno por curso: `src/taller/`. Los pasos y textos están en `proyectos.ts` y las imágenes de cada etapa en `etapas/`. Se bajan aparte, cuando la persona se acerca a esa parte
- Fotos: van en `src/img/` y se nombran en `src/contenido.ts`. `src/img/800/` tiene la versión para celular y `medidas.json` el tamaño de cada una

## Ayudante: preguntas y mensaje de WhatsApp

Contesta sin inteligencia artificial, sin servidor y sin costo: todo corre en el navegador. Está en `src/asistente/`:

- `datos.ts`: **precio, materiales, formas de pago y otros datos que faltan.** Mientras estén en `null`, el ayudante los pasa como pregunta al mensaje para Vero. Al completarlos, los contesta solo.
- `respuestas.ts`: qué contesta en cada tema.
- `claves.ts`: las maneras de preguntar cada cosa.
- `audios/`: si se agrega, por ejemplo, `audios/precio.mp3` o `.m4a` (el nombre es el del tema), el botón "Escuchar" pasa ese audio en vez de la voz del aparato.

`npm run prueba` revisa unas 450 frases escritas como las escribe la gente (`pruebas/frases.txt`). Si aparece una pregunta que no entiende, se agrega ahí y se suma la clave.

## Login

Sin configurar nada usa un login de prueba que guarda las cuentas en el navegador (`src/auth/demo.ts`).
No es seguro para vender: sirve solo para probar el recorrido.

Para el login real, crear un proyecto en Supabase, copiar `.env.example` como `.env.local` y completar los dos valores.
En Supabase, Authentication > URL Configuration, agregar la dirección de la web.
La clave `anon` es pública; la `service_role` nunca va en este proyecto.
Cuando se vendan cursos, el permiso para ver cada video se tiene que controlar en el servidor, no en estas pantallas.

## Qué tiene la web

- **Estilo galería** en verde musgo, con la foto de Vero en un arco y una pincelada que se va pintando a medida que se baja (`src/Trazo.tsx`; cada sección marca por dónde pasa con `data-trazo`).
- **Sobre mí y cursos**, con las fotos de cada curso y contacto por WhatsApp.
- **Ayudante** que contesta preguntas, recomienda un curso y arma el mensaje exacto para Vero.
- **Probá una clase:** nueve mini talleres (velas, pinceladas, country, resina, textil, abstracta, decorativa, mix media y arte sustentable). Cada paso se hace con un clic o con una pasada de mouse o de dedo, y al final se puede guardar la imagen.
- **Ingreso y aula**, pensados para vender videos de clases más adelante.
- Se adapta a celular y computadora.

`herramientas/` tiene los scripts con los que se prepararon las imágenes. Quedan como referencia: usan rutas de la máquina donde se hicieron y no hacen falta para compilar la web.

## Pendiente de confirmar

- Que Vero confirme que los pasos y los trabajos corresponden a sus cursos.
- Permiso de las alumnas cuyas caras aparecen en las fotos.
- Confirmar la autoría del cuadro de hibiscos.
