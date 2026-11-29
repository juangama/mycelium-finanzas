import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Archive, CheckCircle, Wrench } from '@phosphor-icons/react'
import { Avatar, Badge, Boton, Eyebrow, Mensaje, SignalDot, Tarjeta, cx } from '../components/ui'
import { proyectar } from '../engine/caja'
import { useDemo } from '../demo/contexto'
import { PERIODOS_DEMO, hojaEscenarioA, hojaEscenarioB } from '../demo/datos'
import { DemoShell, Encabezado } from '../demo/Shell'
import { irAOperacion } from '../demo/operacion'
import { usd } from '../lib/dinero'
import { ir } from '../lib/ruta'

export function Pantalla5() {
  const { estado, set, abrirBoveda, hoja } = useDemo()
  const [tarea, setTarea] = useState(true)
  const c = useMemo(() => {
    const cierre = (h: ReturnType<typeof hojaEscenarioA>) => proyectar(h, PERIODOS_DEMO).map((r) => r.saldoFinal)
    return { a: cierre(hojaEscenarioA()), aAtraso: cierre(hojaEscenarioA({ almenaAtrasada: true }))[1], b: cierre(hojaEscenarioB()), bResinas: cierre(hojaEscenarioB({ resinasCorregida: true }))[1] }
  }, [])
  const colchon = hoja.colchon
  const guardada = estado.decisionGuardada

  return (
    <DemoShell paso={5}>
      <Encabezado etiqueta="9:11 a. m. · Caso 2 · Coach estratégico" titulo="Una decisión de planta vista desde tu caja" />
      <div className="mb-5 flex max-w-4xl gap-3 rounded-xl border border-cream-200 bg-cream-100 p-4">
        <Avatar nombre="Bolete" size={40} />
        <div>
          <Eyebrow tono="faint">Bolete · Operaciones</Eyebrow>
          <p className="mt-1 text-[14.5px] text-ink">Sofía reportó que la Selladora Térmica L2 requiere cambio de módulo esta semana por $6,800 contra entrega. Sin el ajuste, existe riesgo de parada antes de fin de mes.</p>
        </div>
      </div>
      <Mensaje de="Maitake" etiqueta="Coach ejecutivo · activado por evento de caja" className="mb-6 max-w-4xl">
        Reishi me compartió tu hoja de caja al 30 de noviembre junto con el pedido de planta. No voy a decidir por ti, pero aquí tienes los dos caminos con tus números exactos para que elijas con calma.
      </Mensaje>
      {!estado.borradorNortePack && (
        <p className="mb-4 rounded-lg border border-cream-300 bg-white p-3 text-[13.5px] text-ink-soft">
          Aún no guardas el borrador de cobro a NortePack. El escenario B depende de esa confirmación.{' '}
          <button className="text-moss-hover underline" onClick={() => ir('/demo/4')}>
            Ir al cobro
          </button>
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2" data-testid="escenarios">
        <Tarjeta className="bg-white">
          <Eyebrow tono="faint">Escenario A</Eyebrow>
          <h3 className="mt-1 font-display text-[18px] font-semibold text-ink">Pagar hoy, sin esperar a que NortePack confirme</h3>
          <dl className="mt-4 space-y-2 text-[14px]">
            <Fila t="Cierre semana 1 (22 nov)" v={usd(c.a[0])} />
            <Fila t="Cierre semana 2 (30 nov)" v={usd(c.a[1])} fuerte tono="danger" />
          </dl>
          <Badge variante="contradiccion" className="mt-3">{usd(colchon - c.a[1])} bajo tu colchón</Badge>
          <p className="mt-3 text-[13.5px] text-ink-soft">Si Grupo Almena se atrasa más del 30 nov, la caja cae a {usd(c.aAtraso)} y no cubre la nómina.</p>
          <p className="mt-3 flex items-center gap-2 text-[13.5px] text-ink">
            <Wrench size={16} className="text-ink-faint" /> Máquina reparada el martes 17 nov.
          </p>
        </Tarjeta>
        <Tarjeta className="border-2 border-moss bg-white">
          <Eyebrow>Escenario B</Eyebrow>
          <h3 className="mt-1 font-display text-[18px] font-semibold text-ink">Pagar cuando NortePack confirme (jueves 19 nov)</h3>
          <dl className="mt-4 space-y-2 text-[14px]">
            <Fila t="Cierre semana 1 (22 nov)" v={usd(c.b[0])} />
            <Fila t="Cierre semana 2 (30 nov)" v={usd(c.b[1])} fuerte tono="moss" />
          </dl>
          <Badge variante="confirmado" className="mt-3">+{usd(c.b[1] - colchon)} sobre tu colchón</Badge>
          <p className="mt-3 text-[13.5px] text-ink-soft">Nómina de $22,000 cubierta aunque un cliente se retrase. Si se corrige el sobreprecio de Resinas, el cierre sube a {usd(c.bResinas)}.</p>
          <p className="mt-3 flex items-center gap-2 text-[13.5px] text-ink">
            <Wrench size={16} className="text-moss" /> Máquina reparada el viernes 20 nov, 3 días de espera gestionables.
          </p>
        </Tarjeta>
      </div>

      <Tarjeta className="mt-5">
        <Eyebrow>Aprendizaje aplicado · regla de caja</Eyebrow>
        <p className="mt-2 max-w-4xl text-[14.5px] leading-relaxed text-ink">
          Una regla práctica que usan muchas empresas B2B es no aprobar un gasto urgente antes de confirmar el ingreso que lo financia. Para tu empresa: compuertas de 72 horas, con la orden de trabajo autorizada y el pago condicionado a la confirmación escrita del cobro.
        </p>
        <label className={cx('mt-4 flex cursor-pointer gap-3 rounded-lg border p-3 text-[14px]', tarea ? 'border-moss bg-moss-wash/60' : 'border-cream-300 bg-white')}>
          <input type="checkbox" checked={tarea} disabled={guardada} onChange={(e) => setTarea(e.target.checked)} className="mt-1 h-4 w-4 accent-[#556746]" />
          <span>Guardar la regla de compuerta y crear un recordatorio el jueves 19 nov: confirmar el ingreso de NortePack ($14,200) y liberar el pago de la Selladora L2 ($6,800) a Sofía.</span>
        </label>
        {!guardada ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Boton disabled={!tarea} onClick={() => set({ decisionGuardada: true, borradorNortePack: true })} icono={<Archive size={16} />}>
              Guardar decisión y tarea en la bóveda
            </Boton>
            <Boton variante="secundario" onClick={() => ir('/demo/3')} icono={<ArrowLeft size={16} />}>
              Volver al Día 1
            </Boton>
          </div>
        ) : (
          <div className="mt-4 animate-fadeUp space-y-3" data-testid="decision-guardada">
            <p className="flex gap-2 rounded-lg border border-teal-signal bg-teal-wash/60 p-3 text-[14px] text-ink">
              <SignalDot className="mt-1.5 shrink-0" />
              <span>
                <Badge variante="confirmado" className="mr-2">Nota verificada</Badge>
                Decisión registrada en tu bóveda. El resultado queda en blanco y Maitake te lo pedirá el jueves 19 de noviembre.
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Boton onClick={() => abrirBoveda('decisiones/2026-11-16-compuerta-selladora-l2.md')} icono={<Archive size={16} />}>
                Inspeccionar la nueva nota
              </Boton>
              <Boton variante="secundario" onClick={() => ir('/demo/hoja')} icono={<CheckCircle size={16} />}>
                Ver la hoja con la decisión
              </Boton>
              <Boton variante="secundario" onClick={() => ir('/vision')}>
                Hacia dónde va
              </Boton>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-4 rounded-xl border-2 border-moss bg-moss-wash/50 p-4" data-testid="ir-operacion">
              <Avatar nombre="Reishi" size={44} />
              <div className="min-w-0 flex-1">
                <p className="font-display text-[17px] font-semibold text-ink">Onboarding completo. Ahora empieza el día a día.</p>
                <p className="text-[13.5px] text-ink-soft">Vela Industrial entra a su tablero de operación con todo lo que construimos: la hoja de caja, la bóveda, el cobro en trámite y la decisión de planta. Desde ahí le cuentas a Reishi lo que pasa cada día.</p>
              </div>
              <Boton onClick={() => irAOperacion(estado, hoja.colchon)} icono={<ArrowRight size={16} />}>
                Empezar la operación diaria
              </Boton>
            </div>
          </div>
        )}
      </Tarjeta>
    </DemoShell>
  )
}

function Fila({ t, v, fuerte, tono }: { t: string; v: string; fuerte?: boolean; tono?: 'danger' | 'moss' }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-cream-200 pb-2">
      <dt className="text-ink-soft">{t}</dt>
      <dd className={cx('tabular-nums', fuerte ? 'font-display text-[24px] font-semibold' : 'font-medium', tono === 'danger' && 'text-danger', tono === 'moss' && 'text-moss-hover')}>{v}</dd>
    </div>
  )
}
