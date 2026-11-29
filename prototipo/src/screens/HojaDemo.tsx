import { HojaView } from '../components/Hoja'
import { Mensaje } from '../components/ui'
import { useDemo } from '../demo/contexto'
import { PERIODOS_HOJA } from '../demo/datos'
import { DemoShell, Encabezado } from '../demo/Shell'

export function HojaDemo() {
  const { hoja, nuevas, estado } = useDemo()
  return (
    <DemoShell paso="hoja">
      <Encabezado etiqueta="Hoja de caja · fuente de verdad" titulo="La hoja que Reishi llena por ti" />
      <Mensaje de="Reishi" className="mb-5 max-w-4xl">
        Esta es la misma hoja que verías en tu Google Sheets: pestañas de movimientos, pagos programados, cuentas por cobrar y la proyección semana a semana. Toca cualquier celda para ver de dónde salió el dato.
        {estado.borradorNortePack && ' Lo que acabas de decidir ya está reflejado.'}
      </Mensaje>
      <HojaView hoja={hoja} periodos={PERIODOS_HOJA} nuevas={nuevas} alto={560} />
    </DemoShell>
  )
}
