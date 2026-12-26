type Descargas = { save(p: { filename: string; data: Blob }): Promise<unknown> }
type Anfitrion = { use?(nombre: 'downloads'): Promise<Descargas | null> }

const anfitrion = () => (window as { claude?: Anfitrion }).claude

/** Dentro de claude.ai la descarga la hace el visor; en un hosting propio, el navegador. */
const pedirDescargas = async () => (await anfitrion()?.use?.('downloads')) ?? null

export async function puedeGuardar() {
  return anfitrion()?.use ? (await pedirDescargas().catch(() => null)) !== null : true
}

export async function guardarImagen(data: Blob, filename: string) {
  if (anfitrion()?.use) {
    const d = await pedirDescargas()
    if (!d) throw new Error('sin descargas')
    await d.save({ filename, data })
    return
  }
  const url = URL.createObjectURL(data)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
