// Acceso a las capacidades de claude.ai cuando la app corre como artefacto.
// Fuera de claude.ai (Vercel, local) todo resuelve null y la app usa sus reglas.

type Muestra = ((input: string | { role: 'user' | 'assistant'; content: string }[], opts?: Record<string, unknown>) => Promise<{ text: string; truncated: boolean }>) & {
  json: <T>(input: string, opts?: Record<string, unknown>) => Promise<T>
}

interface Dictado {
  start(o?: { language?: string }): Promise<void>
  stop(): Promise<void>
  active(): boolean
  onPartial(h: (e: { text: string }) => void): () => void
  onFinal(h: (e: { text: string }) => void): () => void
  onState(h: (e: { state: string; reason?: string }) => void): () => void
}

interface Descargas {
  save(r: { filename: string; data: Blob | ArrayBuffer | string }): Promise<{ status: string }>
}

interface MapaCapacidades {
  sample: Muestra
  dictation: Dictado
  downloads: Descargas
}

const cache = new Map<string, Promise<unknown>>()

export function capacidad<K extends keyof MapaCapacidades>(nombre: K): Promise<MapaCapacidades[K] | null> {
  if (!cache.has(nombre)) {
    const w = window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }
    const p = w.claude?.use ? w.claude.use(nombre).catch(() => null) : Promise.resolve(null)
    cache.set(nombre, p)
  }
  return cache.get(nombre) as Promise<MapaCapacidades[K] | null>
}

export type { Dictado, Muestra }

/** Mensaje para la persona según el código de error de Claude. */
export function mensajeError(e: unknown): string {
  const code = (e as { code?: string })?.code
  switch (code) {
    case 'not_granted':
    case 'sampling_disabled':
      return 'No tengo permiso para usar Claude aquí. Lo interpreto con mis reglas básicas.'
    case 'rate_limited':
      return 'Claude está ocupado por ahora. Intenta de nuevo en un momento.'
    case 'invalid_json':
    case 'empty_completion':
      return 'No logré ordenar la respuesta. Intenta de nuevo.'
    case 'cancelled':
      return ''
    default:
      return 'Algo falló al hablar con Claude. Uso mis reglas básicas.'
  }
}
