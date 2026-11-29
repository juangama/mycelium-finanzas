import { useEffect } from 'react'
import { DemoProvider } from './demo/contexto'
import { useRuta } from './lib/ruta'
import { Inicio } from './screens/Inicio'
import { HojaDemo } from './screens/HojaDemo'
import { Pantalla1 } from './screens/Pantalla1'
import { Pantalla2 } from './screens/Pantalla2'
import { Pantalla3 } from './screens/Pantalla3'
import { Pantalla4 } from './screens/Pantalla4'
import { Pantalla5 } from './screens/Pantalla5'
import { MiEmpresa } from './mvp/MiEmpresa'
import { Vision } from './screens/Vision'
import { Recorrido } from './screens/Recorrido'

const TITULOS: Record<string, string> = {
  '/': 'Mycelium · Finanzas',
  '/demo/1': 'Entrevista · Mycelium',
  '/demo/2': 'Permisos · Mycelium',
  '/demo/3': 'Día 1 · Mycelium',
  '/demo/4': 'Cobro · Mycelium',
  '/demo/5': 'Coach · Mycelium',
  '/demo/hoja': 'Hoja de caja · Mycelium',
  '/empresa': 'Mi empresa · Mycelium',
  '/vision': 'Hacia dónde va · Mycelium',
  '/demo': 'Demo guiada · Mycelium',
}

export function App() {
  const ruta = useRuta()
  useEffect(() => {
    document.title = TITULOS[ruta] ?? TITULOS['/']
  }, [ruta])
  return (
    <DemoProvider>
      <Vista ruta={ruta} />
    </DemoProvider>
  )
}

function Vista({ ruta }: { ruta: string }) {
  switch (ruta) {
    case '/demo/1':
      return <Pantalla1 />
    case '/demo/2':
      return <Pantalla2 />
    case '/demo/3':
      return <Pantalla3 />
    case '/demo/4':
      return <Pantalla4 />
    case '/demo/5':
      return <Pantalla5 />
    case '/demo/hoja':
      return <HojaDemo />
    case '/empresa':
      return <MiEmpresa />
    case '/vision':
      return <Vision />
    case '/demo':
      return <Recorrido />
    default:
      return <Inicio />
  }
}
