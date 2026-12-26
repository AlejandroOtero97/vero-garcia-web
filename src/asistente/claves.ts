/*
 * Cómo pregunta la gente. Cada tema tiene sus frases separadas por comas; todas las palabras de una
 * frase tienen que aparecer, en cualquier orden. Un asterisco acepta cualquier final: "inscri*"
 * vale por inscribo, inscripción, inscribirme. No hace falta poner acentos, plurales ni errores.
 */
export const TEMAS_CLAVES: Record<string, string> = {
  precio:
    'precio, importe, abonar, cuanto sale, cuanto salen, cuanto cuest*, cuanto vale, cuanto esta, cuanto es, cuanto cobr*, cuanto seria, cuanto saldria, cuanto hay que pagar, cuanto se paga, cuanto pag*, cuanto por mes, que sale, que vale, que precio, valor, valores, costo, cuesta, arancel*, tarifa, cuota, mensualidad, presupuest*, cobran, plata sale, caro, es cara, sale mucho, es barato, cuanta plata, cuanto dinero, es gratis, son gratis, gratuit*, sale plata, cuanto me sale, economic*',
  pagos:
    'mercadopago, mercado pago, transferencia, transfer*, efectivo, tarjeta, en cuotas, forma de pago, forma pago, medio de pago, medio pago, como pag*, como se paga, como abono, como se abona, puedo pagar, se puede pagar, pagar con, pago con, debito, credito, paypal, dolar*, pagar por mes, pago mensual, pagar todo junto, todo junto, junto o por mes, cbu, alias, western union, donde pago, pagar desde afuera, sena',
  descuentos: 'descuento, promo*, oferta, beca, rebaja, dos por uno, jubilada descuento, si vamos dos, precio jubilad*',
  horarios:
    'horario, que dia*, que hora, a que hora, dia y hora, que dias hay, dias de clase, dias son, dia cursa*, dia se cursa, cuando son, cuando cursa*, cuando se cursa, cuando se dicta, cuando dan, cuando hay clase, a la manana, a la tarde, a la noche, por la manana, por la tarde, por la noche, de noche, de manana, turno, lunes, martes, miercoles, jueves, viernes, sabado, domingo, fin de semana, cuantas veces por semana, vez por semana, veces semana, frecuencia, cuantas horas, hora dura, trabajo hasta, salgo de trabajar, salgo a las, hasta las, despues de las, dura cada clase, dura la clase, feriado',
  inicio:
    'cuando empieza*, cuando empiezo, cuando arranca*, cuando comienza*, cuando inicia*, fecha de inicio, inicio de clase, fecha inicio, que fecha, cuando puedo empezar, puedo empezar, puedo empezar ahora, ya empezo, ya arranco, ya empezaron, empezar en, empezar cualquier, empezar a mitad, llego tarde, a tiempo, puedo sumarme, me puedo sumar, sumarme ahora, abren, cuando abre*, proximo curso, clase en enero, clase en febrero, clase en junio, clase en julio, clase en agosto, clase en diciembre, clase en verano, julio, agosto, septiembre, octubre, noviembre, diciembre, proxima fecha, vacaciones, en enero, en febrero, en marzo, en verano, en invierno, este ano empieza, marzo, abril, enero, febrero, todo el ano, se puede arrancar, arrancar en, comienzo de clase',
  duracion:
    'cuanto dura*, duracion, cuanto tiempo, cuantos meses, cuantos anos, cuantos modulos, cuantas clases, cuanto tarda*, cuanto demora, dura mucho, dura un, dura, es largo, es muy largo, cuantas clases son, cuanto lleva, modulos',
  online:
    'online, a distancia, por internet, desde casa, desde mi casa, por zoom, por computadora, por celular, por el celu, por video, en linea, desde el celular, no puedo ir, no puedo viajar, vivo lejos, estoy lejos, me queda lejos, soy del interior, vivo en el interior, soy de afuera, otra provincia, otro pais, soy de otro, exterior, interior',
  plataforma:
    'zoom, plataforma, meet, facebook, aplicacion, que programa, como me conecto, como se ve, como se ven, como veo, como las veo, como son las clases online, no entiendo de tecnologia, no se usar la compu*, no me llevo con la tecnologia, tecnologia, necesito computadora, tener computadora, necesito compu, en vivo, son en vivo, vivo o grabad*, internet anda mal, buen internet, no tengo compu*, solo celular, solo tengo celular',
  grabadas: 'grabad*, graban, queda grabada, volver a ver, ver de nuevo, verlas despues, verla despues, ver cuando quiera, repetir la clase, a mi ritmo, a mi tiempo, videos, ver la clase despues, ver las clases cuando',
  donde:
    'donde queda*, donde es, donde esta*, donde son, donde dan, donde das, donde se dan, donde se cursa, donde se dicta, donde es el taller, donde cursa*, donde tienen, donde te encuentro, ubicacion, ubicad*, direccion, en que lugar, que zona, en que parte, en que barrio, localidad, sede, sucursal, como llego, como llegar, colectivo, tren, subte, estacionar, estacionamiento, mapa, que calle, cerca de, queda cerca, donde funciona, donde puedo, donde se ve*, donde',
  presencial: 'presencial*, ir al taller, en el taller, en persona, cara a cara, boedo, bonzi, aldo bonzi, clase en vivo y en directo, grupo presencial, voy al taller, ir a cursar, tengo que ir a, tengo que viajar',
  experiencia:
    'nunca pinte, no se pintar, no se nada, no se dibujar, saber pintar, saber dibujar, tengo que saber, hay que saber, hace falta saber, hace falta experiencia, necesito experiencia, sin experiencia, desde cero, de cero, principiante, soy principiante, no tengo idea, nunca hice, nunca agarre, no soy buena, no tengo talento, soy un desastre, soy de madera, no me sale, me va a salir, experiencia previa, conocimiento previo, conocimientos, requisito, que necesito para, es dificil, muy dificil, es facil, dificil, cualquiera puede, nunca dibuje, no se ni, tengo mal pulso, me tiembla, tembloros*, torpe, un cero, miedo, verguenza, soy mala, para principiantes, nivel inicial, no pinto hace',
  edad:
    'edad, soy grande, soy mayor, muy grande para, muy vieja, soy vieja, tercera edad, jubilad*, adulto mayor, adultos mayores, gente grande, tengo 60, tengo 65, tengo 70, tengo 75, tengo 80, anos puedo, hasta que edad, soy abuela, persona mayor, gente mayor',
  chicos: 'nena, nene, chicos, nino, nina, infantil, hija de, hijo de, mi hija, mi hijo, mi nieta, mi nieto, menor, menores, adolescente, desde que edad, edad minima, para chicos, kids, mi hija quiere',
  hombres: 'hombre, hombres, varon, varones, solo mujeres, para mujeres, soy hombre, mi marido',
  materiales:
    'material*, las pinturas, pinturas pongo, comprar todo, tengo que comprar, que hay que comprar, que tengo que comprar, que hay que llevar, que tengo que llevar, que llevo, llevar algo, que pinturas, que pincel*, pinceles, pincel, acrilico*, incluye los, incluye, esta incluido, viene con, dan los material*, ponen los material*, lista de material*, herramienta, kit, delantal, donde compro, que compro, comprar pintura, marca de pintura, insumo, bastidor, que uso, que se usa',
  titulo:
    'titulo, diploma, certifica*, certificado, dan certificado, aval*, avalado, conservatorio, grassi, matricula, es oficial, reconocid*, tiene validez, validez, me recibo, recibida de, que me dan al final, papel al terminar, papel al final, examen, rendir, me dan algo, ministerio, puntaje docente, puntaje, titulo oficial',
  ensenar:
    'dar clases, dar clase, poder ensenar, para ensenar, ensenar en, trabajar de esto, vivir de esto, salida laboral, emprend*, vender lo que hago, vender mis, poner mi taller, abrir mi taller, mi propio taller, ganar plata, ser profesora, en escuelas, en colegios, ser docente, negocio, trabajar con esto, para vender',
  inscripcion:
    'inscri*, anotar*, anoto, me anoto, me quiero anotar, quiero anotarme, como me anoto, como hago para anotar*, reserv*, matricularme, vacante, quedan lugares, hay lugar, quedan cupos, que tengo que hacer para empezar, como empiezo, como arranco, como hago para empezar, pasos para, me quiero sumar, quiero sumarme, sumarme al, quiero empezar, quiero hacer el curso, quiero el curso, quiero este curso, quiero comprar el curso, comprar el curso, formulario',
  cupos: 'cuantas somos, cuantas somos en la clase, cuantas alumnas, cuantas personas, cuantas personas por clase, personas clase, cuantos por clase, cuantos alumnos, cuantos son, grupo grande, grupos reducidos, grupo reducido, es grupal, clase individual, individual*, particular*, clase particular, personalizad*, sola con, cupo, mucha gente, en grupo',
  claseSuelta: 'clase suelta, una sola clase, una clase nada mas, una clase sola, un solo dia, curso corto, taller corto, seminario, workshop, jornada, intensivo, algo cortito, por unica vez, masterclass, un dia solo, no un ano, menos tiempo, curso mas corto, algo corto, encuentro',
  claseDePrueba: 'clase de prueba, probar una clase, clase gratis, probar primero, probar antes, ir a ver, prueba gratis, mirar una clase, ver una clase, clase muestra, conocer el taller, visitar el taller, pasar a ver, puedo ir a ver, ver el taller',
  recuperar: 'falto, si falto, faltar, perdi una clase, pierdo una clase, recuper*, no puedo ir un dia, me enfermo, si me pierdo, ausente, si un dia no puedo, ausente',
  baja: 'abandonar, dejar el curso, dejo el curso, darme de baja, baja, cancelar, reembolso, devolucion, devuelven, si dejo, no puedo seguir, arrepiento, no me gusta el curso',
  // "3 cursos", "varias tecnicaturas" y "velas y resina juntas" se reconocen aparte, en entender.ts
  dosCursos:
    'mas de un curso, mas de uno, mas de una, dos a la vez, hacer dos, hacer tres, hacer varios, los dos juntos, las dos juntas, los tres juntos, las tres juntas, combinar, a la vez, al mismo tiempo, simultane*, en paralelo, cuantos cursos puedo, cuantos puedo hacer, cuantas puedo hacer, hay limite de cursos, maximo de cursos, hacer todos los cursos, hacer todas, conviene los dos juntos, hacer ambos, hacer ambas, ambos cursos, otro curso mas, sumar otro, sumar otra, sumar un curso, agregar otro, agregar otra, agregar un curso, hacer otro curso, anotarme en otro, uno y despues otro, uno y despues el otro, termino uno, terminar uno, uno por uno, de a uno, uno solo, solo uno, solamente uno, un solo curso',
  cambio: 'cambiar de curso, cambiarme de curso, cambiarme a otro, cambiar a otro, cambiar por otro, cambio de curso, pasarme a otro, pasarme de curso, si me equivoco de curso',
  diferencia: 'diferencia, tecnicatura, que es una tecnicatura, que es un profesorado, profesorado, profesorado o, que es el master, master, maestria, cual es mejor',
  lista: 'que cursos, cuales cursos, cursos hay, cursos tienen, cursos tenes, cursos dan, cursos das, cursos dictan, lista de cursos, que ensen*, que dan, que se ensena, que clases, que tecnicas, que puedo aprender, todos los cursos, opciones, ver los cursos, los cursos, que disciplinas, que ofrecen, que hacen, que tenes, que tienen, que talleres, informacion de los cursos',
  elegir: 'no se cual, no se que curso, cual me conviene, que me conviene, que me recomend*, recomend*, cual elijo, que elijo, ayudame a elegir, elegir, cual es el mejor, por cual empiezo, estoy indecisa, no me decido, cual es mas facil, el mas facil, dudando, cual me recomend*, busco algo, hacer algo, algo facil, algo sencillo, con las manos, distraer*, despej*, entreten*, relaj*, hobby, manualidad*, pasatiempo, terapia, ocupar la cabeza, ocupar el tiempo, salir de casa, no se cual elegir, encontrar mi curso, sugerencia',
  quien: 'quien es vero, quien da, quien ensena, quien ensenar, quien me va a ensenar, quien es la profesora, veronica, sobre vero, vero garcia, experiencia tiene, hace cuanto ensena, trayectoria, historia, la comarca, curriculum, la profesora, que estudio, cuantos anos hace que',
  robot: 'quien sos, vos quien sos, quien es usted, quien eres, como te llamas, cual es tu nombre, tu nombre, con quien hablo, con quien estoy, quien habla, quien responde, quien respondiendo, me esta respondiendo, quien contesta, quien me contesta, quien escribe, que sos, sos humano, sos humana, sos persona, chatgpt, chat gpt, sos una ia, asistente, ayudante, sos un robot, sos robot, robot, bot, maquina, es automatico, inteligencia artificial, sos real, sos una persona, hablo con vero, hablando con vero, sos vero, eres un, contestador',
  humano: 'hablar con vero, hablar con alguien, hablar con una persona, llamar por telefono, telefono, numero, celular de vero, whatsapp, me llaman, llamenme, la llamo, escribirle, contacto, comunicarme, contactar*, mandar audio, mandame un audio, audio, quiero hablar, atencion, mail, correo, email, me pueden llamar, un audio',
  redes: 'instagram, facebook tiene, insta, redes, youtube, tiktok, ver trabajos, veo trabajos, trabajos de alumna*, ver fotos, fotos de los trabajos',
  ventas: 'comprar un cuadro, comprar cuadro, vend*, venden cuadros, comprar velas, venden velas, comprar una vela, comprar hech*, por encargo, encargo, encargar, hacen a pedido, a pedido, comprar una obra, souvenir*, mayorista, por mayor, hacer un mural, mural, compro un',
  regalo: 'regal*, para regalar, gift, cumpleanos, voucher, de regalo, sorpresa',
  accesibilidad: 'discapacidad, silla de ruedas, rampa, sorda, sordo, no veo bien, artritis, artrosis, parkinson, no escucho, problema en las manos, movilidad, escalera, ascensor, zurda, zurdo, temblor',
  factura: 'factura, recibo, monotributo, comprobante',
  cuenta: 'contrasena, clave, no puedo entrar, no me deja entrar, mi cuenta, ingresar, iniciar sesion, usuario, registrar*, mi aula, aula, crear cuenta, olvide, login, entrar a la pagina',
  paises: 'argentina, uruguay, chile, paraguay, espana, mexico, colombia, peru, otros paises, desde otro pais, soy de uruguay, desde el exterior, ecuador, brasil, bolivia, venezuela, extranjer*',
  eventos: 'san pablo, sao paulo, mega artesanal, feria, exposicion, evento, viaje, congreso',
  otras: 'ceramica, tejido, tejer, crochet, macrame, costura, coser, porcelana, acuarela, dibujo, al oleo, oleo, escultura, guitarra, clase de cocina, reposteria, bijouterie, joyeria, vitraux, mosaico, mosaiquismo, carpinteria, tatuaje, manicura, peluqueria, maquillaje, jabon*, cosmetica, fotografia, encuadernacion, tallado, decoupage, porcelana fria, caligrafia, lettering, bordado a mano, bordar, amigurumi',
  prueba: 'probar en la pagina, jugar, juego, mini taller, probar pintar, probalo aqui, probar aqui, probar gratis',
  informacion: 'informacion, averiguar, quiero saber, consulta, preguntar, me interesa, quisiera saber, contame, estoy interesada, tengo una duda, tengo una pregunta, ayuda, pueden ayudar, me ayudan, necesito ayuda, ayudame',
  saludo: 'hola, buenas, buen dia, buenos dias, buenas tardes, buenas noches, holis, alo, saludos',
  comoestas: 'como estas, como andas, como anda, como va, como te va, como le va, que tal, todo bien, que haces, que contas, que onda, como estamos, como amaneciste, como te sentis',
  bien: 'bien y vos, muy bien, todo bien por suerte, bien gracias, estoy bien, yo bien, aca andamos, aqui andamos, aqui ando, tirando, bien por suerte, bien por aqui, y vos',
  capaz: 'que sabes hacer, que podes hacer, para que servis, en que me ayudas, en que me podes ayudar, como funciona esto, como funciona el chat, como te uso, que te puedo preguntar, que puedo preguntar',
  piropo: 'te quiero mucho, te amo, sos lindo, sos linda, que simpatico, sos simpatico, que amable sos, que inteligente, sos inteligente, sos divino, novia, novio, casate, te casas',
  enojo: 'no servis, no sirve, no sirve para nada, tarado, tarada, tonto, tonta, idiota, inutil, estupid*, boludo, boluda, pelotud*, mierda, no entendes nada, no me entendes, no entendes, sos malo, sos mala, que porqueria',
  chiste: 'chiste, contame algo, un cuento, cantame, cantar, haceme reir, adivinanza',
  yo: 'de donde sos vos, cuantos anos tenes, que edad tenes, donde vivis, tenes hijos, estas casado, estas casada, sos hombre o mujer, sos varon o mujer, sos hombre, sos mujer, cuando naciste, donde estas vos, sos argentino',
  fiestas: 'feliz navidad, feliz ano, feliz ano nuevo, felices fiestas, feliz dia, felices pascuas, bendiciones, dios te bendiga, que dios, buen finde, buen fin de semana',
  triste: 'estoy triste, triste, estoy sola, estoy solo, me siento sola, me siento mal, deprimid*, depresion, estoy mal, fallecio, murio, enviude, viuda, perdi a mi, duelo, angustiad*',
  aburrida: 'aburrid*, me aburro, no se que hacer, estoy al pedo, matar el tiempo',
  risa: 'jaja, jajaja, jajajaja, jeje, jejeje, jiji, jajaj, me haces reir, que gracioso',
  gracias: 'gracias, muy amable, genial, perfecto, buenisimo, excelente, barbaro, joya, que lindo, me encanta, hermoso, divino, te agradezco, me ayudaste, me sirvio, muy util, de gran ayuda, sos un genio, sos genial',
  chau: 'chau, adios, hasta luego, nos vemos, nada mas, eso es todo, eso era todo, chao, listo gracias, bye',
}

export const CURSOS_CLAVES: Record<string, string> = {
  decorativa: 'decorativa, decorativo, pintura decorativa, decoracion, decorar, decoro, hortensia, pintar muebles, mueble',
  country: 'country, cauntri, kantri, contry, countri, cauntri, vaquita, vaca, animales, animalitos, gallina, gallinita, osito, pintura en madera, pintar madera, sobre madera, madera, campestre',
  pinceladas: 'pincelada, pinceladas, pincelad*, one stroke, flor, flores, florcita, rosas, margarita, tulipan, mano alzada, hibisco',
  textil: 'textil, textiles, tela, remera, pintar ropa, ropa, jean, shibori, ecoprint, batik, bordado mexicano, simil bordado, estampar, estampado, shablon, almohadon, indumentaria',
  abstracta: 'abstract*, arte abstracto, cuadro abstracto, texturado, arte moderno',
  mixmedia: 'mixmedia, mix media, mixed media, tecnica mixta, tecnicas mixtas, media mix, mix, scrap*, collage, intervenir objetos',
  velas: 'vela, velas, velitas, velita, aromatic*, vela aromatica, difusor, cera, cera de soja, parafina',
  resina: 'resina, resinas, epoxi, resina epoxi, encapsulad*, bandeja, posavaso',
  sustentable: 'sustentable, sustentab*, recicl*, reutilizar, botella, carton, ecologic*, arte sustentable, basura, frasco, sostenible',
}

/** Desde dónde escribe: nombre y cómo lo escriben. */
export const LUGARES: [string, string][] = [
  ['Córdoba', 'cordoba, villa carlos paz, rio cuarto'],
  ['Mendoza', 'mendoza, san rafael'],
  ['Santa Fe', 'santa fe, rosario, rafaela'],
  ['Entre Ríos', 'entre rios, parana, concordia, gualeguaychu'],
  ['Corrientes', 'corrientes'],
  ['Misiones', 'misiones, posadas'],
  ['Chaco', 'chaco, resistencia'],
  ['Formosa', 'formosa'],
  ['Santiago del Estero', 'santiago del estero'],
  ['Tucumán', 'tucuman'],
  ['Salta', 'salta'],
  ['Jujuy', 'jujuy'],
  ['Catamarca', 'catamarca'],
  ['La Rioja', 'la rioja, rioja'],
  ['San Juan', 'san juan'],
  ['San Luis', 'san luis'],
  ['La Pampa', 'la pampa, pampa, santa rosa'],
  ['Neuquén', 'neuquen'],
  ['Río Negro', 'rio negro, bariloche, viedma, cipolletti'],
  ['Chubut', 'chubut, comodoro, trelew, puerto madryn, esquel'],
  ['Santa Cruz', 'santa cruz, rio gallegos, calafate'],
  ['Tierra del Fuego', 'tierra del fuego, ushuaia, rio grande'],
  ['Mar del Plata', 'mar del plata, necochea, miramar'],
  ['Bahía Blanca', 'bahia blanca'],
  ['Tandil', 'tandil, olavarria, azul provincia'],
  ['La Plata', 'la plata, berisso, ensenada'],
  ['Uruguay', 'uruguay, montevideo'],
  ['Chile', 'chile, santiago de chile, valparaiso'],
  ['Paraguay', 'paraguay, asuncion'],
  ['Bolivia', 'bolivia'],
  ['Perú', 'peru, lima'],
  ['Colombia', 'colombia, bogota, medellin'],
  ['Ecuador', 'ecuador, quito'],
  ['Venezuela', 'venezuela, caracas'],
  ['México', 'mexico'],
  ['España', 'espana, madrid, barcelona'],
  ['Estados Unidos', 'estados unidos, miami, usa'],
  ['Brasil', 'brasil'],
  ['Aldo Bonzi', 'soy de aldo bonzi, vivo en bonzi, soy de bonzi'],
  ['La Matanza', 'matanza, san justo, tapiales, ramos mejia, laferrere, casanova, gonzalez catan, ciudad evita, madero, lomas del mirador, celina, villa luzuriaga'],
  ['zona oeste', 'zona oeste, moron, haedo, castelar, ituzaingo, merlo, moreno provincia, ciudadela, caseros, hurlingham, palomar'],
  ['zona sur', 'zona sur, lomas de zamora, lanus, avellaneda, quilmes, banfield, temperley, adrogue, monte grande, ezeiza, berazategui, florencio varela, burzaco'],
  ['zona norte', 'zona norte, san isidro, vicente lopez, tigre, pilar, san miguel, san martin, olivos, martinez, escobar'],
  ['Ciudad de Buenos Aires', 'en capital, capital federal, caba, almagro, caballito, flores capital, mataderos, liniers, palermo, belgrano, villa lugano, lugano, parque patricios, san cristobal, balvanera, floresta, devoto, pompeya, barracas, soy de boedo, vivo en boedo'],
]

export const NIVELES: Record<string, string> = {
  cero: 'nunca pinte, no se pintar, no se nada, desde cero, de cero, principiante, sin experiencia, no tengo experiencia, no se dibujar, nunca hice, no tengo idea, nunca dibuje, nunca agarre',
  algo: 'algo de experiencia, pinto un poco, ya pinte, un poco, algo se, hice un curso, pinto hace, pintaba, hice algo',
  formada: 'soy profesora, ya soy profesora, tengo experiencia, doy clases, soy docente de arte, tengo formacion, soy artista, tengo titulo',
}
