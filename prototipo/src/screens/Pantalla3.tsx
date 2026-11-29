import { useMemo, useState } from 'react'
import { ArrowRight, ArrowSquareOut, ChatCircleText, Check } from '@phosphor-icons/react'
import { HojaView } from '../components/Hoja'
import { Avatar, Badge, Boton, Eyebrow, Kpi, Mensaje, SignalDot, Tarjeta, cx } from '../components/ui'
import { proyectar, saldoAl } from '../engine/caja'
import { useDemo } from '../demo/contexto'
import { PERIODOS_DEMO } from '../demo/datos'
import { DemoShell, Encabezado } from '../demo/Shell'
import { conDia } from '../lib/fechas'
import { usd } from '../lib/dinero'
import { ir } from '../lib/ruta'

const NOMBRES: Record<string, string> = { 'OP-210': 'arriendo y servicios', 'PRV-412': 'Logística Vía Sur', 'NOM-11B': 'nómina quincenal' }

export function Pantalla3() {
  const { hoja, estado, set, nuevas } = useDemo()
  const [pregunta, setPregunta] = useState(false)
  const res = useMemo(() => proyectar(hoja, PERIODOS_DEMO), [hoja])
  const [s1, s2] = res
  const pagos = s2.lineas.filter((l) => l.monto < 0)
  const pagos15 = res.reduce((s, r) => s + r.egresos, 0) - (estado.decisionGuardada ? 6800 : 0)
  const cierre = s2.saldoFinal
  const probable = estado.borradorNortePack

  return (
    <DemoShell paso={3}>
      <Encabezado etiqueta="9:07 a. m. · Briefing Día 1" titulo="Reishi recuerda el dinero que nadie anotó" />
      <Mensaje de="Reishi" className="mb-6 max-w-4xl">
        Hola Martín, soy Reishi y cuido los libros. Sin pedirte meses de historial, armé tu hoja de caja desde el saldo de hoy ({usd(saldoAl(hoja, hoja.hoy))}) con tus ingresos proyectados, costos y pagos programados. De esta hoja nacen tus alertas y tus respuestas.
      </Mensaje>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-testid="kpis">
        <Kpi etiqueta="Saldo hoy (16 nov)" valor={usd(saldoAl(hoja, hoja.hoy))} sub="Extracto bancario de hoy" />
        <Kpi etiqueta="Pagos programados (15 días)" valor={usd(pagos15)} sub="Incluye nómina $22,000 el 30 nov" />
        <Kpi
          etiqueta="Ingresos en riesgo"
          valor={probable ? '$14,200 en trámite' : usd(14200)}
          variante={probable ? 'probable' : 'contradiccion'}
          sub={probable ? 'Borrador listo, falta confirmación' : 'NortePack trabada por un documento'}
          destello={probable}
        />
        <Kpi
          etiqueta="Cierre proyectado (30 nov)"
          valor={probable ? `${usd(cierre)} probable` : usd(cierre)}
          variante={cierre <= hoja.colchon * 1.05 ? 'probable' : undefined}
          destello={probable}
          sub={
            cierre <= hoja.colchon * 1.05 ? (
              <Badge variante="probable">Al límite del colchón de {usd(hoja.colchon)}</Badge>
            ) : (
              <Badge variante="confirmado">{usd(cierre - hoja.colchon)} sobre el colchón</Badge>
            )
          }
        />
      </div>

      {probable && (
        <p className="mt-3 flex animate-fadeUp items-start gap-2 text-[13.5px] text-ink-soft" data-testid="movimiento-cierre">
          <SignalDot className="mt-1.5 shrink-0" />
          <span>
            El cierre pasó de <span className="font-medium text-ink">$10,100</span> a <span className="font-medium text-ink">$24,300</span> con el cobro a NortePack en trámite
            {estado.decisionGuardada && (
              <>
                {' '}y quedó en <span className="font-medium text-ink">$17,500</span> al programar la Selladora L2 para el jueves 19
              </>
            )}
            . Sigue siendo probable hasta que el dinero entre.
          </span>
        </p>
      )}

      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Eyebrow tono="faint">Pregúntale a tu hoja:</Eyebrow>
          <button
            onClick={() => setPregunta((p) => !p)}
            aria-pressed={pregunta}
            className={cx('inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13.5px]', pregunta ? 'border-moss bg-moss-wash text-moss-hover' : 'border-cream-300 bg-white text-ink hover:border-moss')}
          >
            <ChatCircleText size={16} /> ¿Qué pagos tenemos programados para la siguiente semana?
          </button>
          <button onClick={() => ir('/demo/hoja')} className="ml-auto inline-flex items-center gap-1.5 text-[13px] text-moss-hover hover:underline">
            Abrir hoja completa <ArrowSquareOut size={14} />
          </button>
        </div>
        {pregunta && (
          <div className="mb-3 flex animate-fadeUp gap-3 rounded-xl border border-moss-light bg-moss-wash/60 p-4" data-testid="respuesta-hoja">
            <Avatar nombre="Reishi" size={36} />
            <p className="text-[14.5px] leading-relaxed text-ink">
              Para la próxima semana (23 al 30 de noviembre) tienes {pagos.length} pagos programados por {usd(s2.egresos)}:{' '}
              {pagos.map((p, i) => `${i === pagos.length - 1 && i > 0 ? 'y ' : ''}${NOMBRES[p.id.split('#')[0]] ?? p.concepto} el ${conDia(p.fecha)} (${usd(-p.monto)})`).join(', ')}.{' '}
              <span className="text-ink-soft">Fuente: hoja de caja, pestaña Pagos programados.</span>
            </p>
          </div>
        )}
        <HojaView hoja={hoja} periodos={PERIODOS_DEMO} compacta alto={9999} resaltarIds={pregunta ? pagos.map((p) => p.id.split('#')[0]) : []} nuevas={nuevas} />
        <p className="mt-2 text-[12.5px] text-ink-faint">
          Semana 1 cierra en {usd(s1.saldoFinal)}. Lo tachado no entra en la proyección hasta que haya una señal.
        </p>
      </section>

      <section className="mt-10">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <Eyebrow tono="faint">3 hallazgos que no estaban en el sistema contable</Eyebrow>
          <Badge variante="senal" className="animate-none">Dinero encontrado: $14,200 trabados + $1,200 de sobreprecio</Badge>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Tarjeta className="flex flex-col">
            <div className="flex flex-wrap gap-2">
              <Badge variante={probable ? 'probable' : 'contradiccion'}>{probable ? 'Cobro en trámite' : 'Contradicción entre fuentes'}</Badge>
              <Badge variante="senal">
                <SignalDot /> 3 fuentes cruzadas
              </Badge>
            </div>
            <h3 className="mt-3 font-display text-[17px] font-semibold leading-snug text-ink">NortePack debe $14,200 desde hace 16 días por un documento olvidado</h3>
            <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-soft">El sistema contable solo dice Vencida. En el chat de Ventas, la cliente avisó que espera la nota de entrega del lote 4B, y el PDF ya está en Carpeta compartida.</p>
            <Boton className="mt-4 self-start" onClick={() => ir('/demo/4')} icono={<ArrowRight size={16} />}>
              {probable ? 'Ver el cobro' : 'Resolver cobro con Reishi'}
            </Boton>
          </Tarjeta>
          <Tarjeta className="flex flex-col">
            <Badge variante="probable" className="self-start">Alerta de Operaciones · Bolete</Badge>
            <h3 className="mt-3 font-display text-[17px] font-semibold leading-snug text-ink">Planta pidió reparar la Selladora L2 esta semana por $6,800</h3>
            <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-soft">Sofía envió la cotización el viernes por correo. Si la pagas hoy sin esperar a que NortePack confirme, tu caja cierra noviembre en $3,300, por debajo del colchón.</p>
            <Boton className="mt-4 self-start" variante={estado.borradorNortePack ? 'primario' : 'secundario'} onClick={() => ir('/demo/5')} icono={<ArrowRight size={16} />}>
              Analizar decisión con Maitake
            </Boton>
          </Tarjeta>
          <Tarjeta className="flex flex-col">
            <Badge variante="probable" className="self-start">Desvío de contrato · Caso 3</Badge>
            <h3 className="mt-3 font-display text-[17px] font-semibold leading-snug text-ink">Resinas del Norte facturó $1,200 por encima del contrato</h3>
            <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-soft">La factura PRV-408 llegó por $7,400 (se paga el 20 nov), pero el contrato vigente en Carpeta compartida fija $6,200 hasta diciembre (+19,4 %).</p>
            {estado.resinasEnRevision ? (
              <p className="mt-4 flex items-center gap-2 rounded-lg bg-moss-wash px-3 py-2 text-[13.5px] text-moss-hover">
                <Check size={16} weight="bold" /> En revisión con Clara · Ahorro potencial $1,200
              </p>
            ) : (
              <Boton className="mt-4 self-start" variante="secundario" onClick={() => set({ resinasEnRevision: true })}>
                Marcar factura en revisión
              </Boton>
            )}
          </Tarjeta>
        </div>
      </section>
    </DemoShell>
  )
}
