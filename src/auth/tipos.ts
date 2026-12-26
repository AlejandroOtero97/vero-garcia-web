export type Usuaria = { id: string; nombre: string; email: string }

export type Registro = { usuaria: Usuaria | null; faltaConfirmar: boolean }

/** Lo que la web necesita de un sistema de login, sea el de prueba o el real. */
export interface ServicioAuth {
  esDemo: boolean
  actual(): Promise<Usuaria | null>
  registrar(nombre: string, email: string, clave: string): Promise<Registro>
  ingresar(email: string, clave: string): Promise<Usuaria>
  salir(): Promise<void>
  pedirClaveNueva(email: string): Promise<void>
  cambiarClave(clave: string): Promise<void>
  alCambiar(aviso: (u: Usuaria | null, recuperando: boolean) => void): () => void
}

/** Error con un mensaje que se le puede mostrar a la alumna tal cual. */
export class ErrorAuth extends Error {}
