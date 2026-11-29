import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ESTADO_INICIAL, hojaVela, type EstadoDemo } from './datos'
import { notasVela } from './notas'

export interface Perfil {
  rol: string
  decision: string
  colchon: number
}

export const PERFIL_SUGERIDO: Perfil = { rol: 'Socio fundador / Dirección', decision: 'Saber qué dinero entra y sale esta semana', colchon: 10000 }

interface Ctx {
  estado: EstadoDemo
  set: (p: Partial<EstadoDemo>) => void
  perfil: Perfil | null
  setPerfil: (p: Perfil) => void
  hoja: ReturnType<typeof hojaVela>
  notas: ReturnType<typeof notasVela>
  boveda: { abierto: boolean; enfocar?: string }
  abrirBoveda: (enfocar?: string) => void
  cerrarBoveda: () => void
  nuevas: string[]
  reiniciar: () => void
}

const C = createContext<Ctx | null>(null)

const CLAVE_SESION = 'mycelium-demo-vela'

function leerSesion(): { estado: EstadoDemo; perfil: Perfil | null } | null {
  try {
    const t = sessionStorage.getItem(CLAVE_SESION)
    return t ? JSON.parse(t) : null
  } catch {
    return null
  }
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const guardado = leerSesion()
  const [estado, setEstado] = useState<EstadoDemo>(guardado?.estado ?? ESTADO_INICIAL)
  const [perfil, setPerfil] = useState<Perfil | null>(guardado?.perfil ?? null)
  const [boveda, setBoveda] = useState<{ abierto: boolean; enfocar?: string }>({ abierto: false })
  const [nuevas, setNuevas] = useState<string[]>([])
  const cerrarBoveda = useCallback(() => setBoveda({ abierto: false }), [])
  useEffect(() => {
    window.addEventListener('hashchange', cerrarBoveda)
    return () => window.removeEventListener('hashchange', cerrarBoveda)
  }, [cerrarBoveda])
  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ estado, perfil }))
    } catch {
      /* sin almacenamiento: la demo sigue en memoria */
    }
  }, [estado, perfil])
  const valor = useMemo<Ctx>(() => {
    const hoja = hojaVela(estado)
    if (perfil) hoja.colchon = perfil.colchon
    return {
      estado,
      set: (p) => {
        setEstado((e) => ({ ...e, ...p }))
        if (p.borradorNortePack) setNuevas((n) => [...n, 'FAC-1042'])
        if (p.decisionGuardada) setNuevas((n) => [...n, 'OPS-L2'])
      },
      perfil,
      setPerfil,
      hoja,
      notas: notasVela(estado),
      boveda,
      abrirBoveda: (enfocar) => setBoveda({ abierto: true, enfocar }),
      cerrarBoveda,
      nuevas,
      reiniciar: () => {
        setEstado(ESTADO_INICIAL)
        setPerfil(null)
        setNuevas([])
      },
    }
  }, [estado, perfil, boveda, nuevas, cerrarBoveda])
  return <C.Provider value={valor}>{children}</C.Provider>
}

export function useDemo() {
  const v = useContext(C)
  if (!v) throw new Error('useDemo fuera de DemoProvider')
  return v
}
