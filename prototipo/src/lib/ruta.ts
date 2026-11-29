import { useEffect, useState } from 'react'

export function rutaActual(): string {
  const h = window.location.hash.replace(/^#/, '')
  return h || '/'
}

export function ir(ruta: string) {
  if (rutaActual() !== ruta) window.location.hash = ruta
  window.scrollTo({ top: 0 })
}

export function useRuta(): string {
  const [ruta, setRuta] = useState(rutaActual)
  useEffect(() => {
    const f = () => setRuta(rutaActual())
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return ruta
}
