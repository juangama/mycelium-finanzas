import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { Avatar, Boton, Eyebrow, cx, type Personaje } from '../components/ui'
import { Lockup } from '../demo/Shell'
import { ir } from '../lib/ruta'

const ESCALERA = [
  { cuando: 'Día 1', nombre: 'Te escucho', haces: 'Cuentas tu empresa por voz', ganas: 'Flujo de caja proyectado en minutos' },
  { cuando: 'Semana 1', nombre: 'Tu caja real', haces: 'Dos minutos al día', ganas: 'Lo estimado se vuelve real' },
  { cuando: 'Semanas 2 a 4', nombre: 'Tu banco conciliado', haces: 'Reenvías el extracto', ganas: 'Conciliación sin teclear' },
  { cuando: 'Mes 2', nombre: 'Tus fuentes conectadas', haces: 'Correo, sistema contable, chat', ganas: 'El dinero que nadie anotó' },
  { cuando: 'Mes 3', nombre: 'Tu equipo en el mismo cerebro', haces: 'Invitas áreas con permisos', ganas: 'Cada área con su contexto' },
  { cuando: 'Mes 6', nombre: 'Tu centro de decisiones', haces: 'Decides con escenarios', ganas: 'Memoria de qué funcionó' },
]

const CEREBRO: { quien: Personaje; aporta: string }[] = [
  { quien: 'Truffle', aporta: 'El pipeline de ventas se vuelve ingresos proyectados.' },
  { quien: 'Bolete', aporta: 'Los pedidos de planta llegan como gastos por decidir.' },
  { quien: 'Shiitake', aporta: 'Nómina y contrataciones entran a la caja con su fecha.' },
  { quien: 'Muscaria', aporta: 'Contratos y condiciones de pago validan cada cifra.' },
  { quien: 'Celia', aporta: 'El ritual semanal: qué cambió y qué debes decidir.' },
  { quien: 'Amanita', aporta: 'Quién ve qué, antes de invitar al equipo.' },
]

const RITUALES = [
  { cuando: 'Cada día', que: 'Dos minutos: cuéntame tu día' },
  { cuando: 'Cada lunes', que: 'Briefing: qué entra y qué sale esta semana' },
  { cuando: 'Cada viernes', que: 'Qué cambió y qué debes decidir' },
  { cuando: 'Cada mes', que: 'Cierre listo y una idea clara de hacia dónde vas' },
]

export function Vision() {
  return (
    <div className="min-h-screen bg-cream-50">
      <header className="mx-auto flex max-w-[1180px] items-center gap-3 px-4 py-4 md:px-6">
        <button onClick={() => ir('/')} aria-label="Inicio">
          <Lockup />
        </button>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">Hacia dónde va</span>
      </header>
      <main className="mx-auto max-w-[1180px] px-4 pb-20 pt-4 md:px-6">
        <Eyebrow>Empieza con tu voz</Eyebrow>
        <h1 className="mt-2 max-w-4xl font-display text-[34px] font-semibold leading-[1.08] tracking-[-0.01em] text-ink md:text-[48px]">Termina siendo el centro de operaciones de tu empresa.</h1>
        <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-ink-soft">
          Nadie conecta todo el primer día. Reishi gana tu confianza un escalón a la vez y te muestra siempre en qué nivel vas, qué ganaste y cuál es el siguiente paso.
        </p>

        <section className="mt-10" aria-label="Escalera de adopción">
          <ol className="grid gap-3 md:grid-cols-6">
            {ESCALERA.map((e, i) => (
              <li key={e.nombre} className={cx('relative flex flex-col rounded-xl border p-4', i === 5 ? 'border-moss bg-moss text-cream-50' : 'border-cream-200 bg-cream-100')} style={{ marginTop: `${(5 - i) * 10}px` }}>
                <span className={cx('font-mono text-[10.5px] uppercase tracking-[0.1em]', i === 5 ? 'text-cream-50/80' : 'text-moss')}>
                  {i + 1} · {e.cuando}
                </span>
                <span className={cx('mt-1.5 font-display text-[16px] font-semibold leading-snug', i === 5 ? 'text-cream-50' : 'text-ink')}>{e.nombre}</span>
                <span className={cx('mt-2 text-[12.5px] leading-snug', i === 5 ? 'text-cream-50/85' : 'text-ink-soft')}>{e.haces}</span>
                <span className={cx('mt-auto pt-3 text-[12.5px] font-medium leading-snug', i === 5 ? 'text-cream-50' : 'text-moss-hover')}>{e.ganas}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]" aria-label="Un solo cerebro">
          <div>
            <Eyebrow>Un solo cerebro</Eyebrow>
            <h2 className="mt-2 font-display text-[28px] font-semibold leading-tight text-ink">La caja es donde todas las áreas se cruzan.</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft">
              Por eso es la mejor puerta de entrada. Reishi no trabaja solo: cada compañero de Mycelium alimenta la misma memoria, y las decisiones de cualquier área se ven desde tu caja.
            </p>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[460px]">
            <div className="absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
              <Avatar nombre="Reishi" size={112} className="border-4 border-moss" />
              <span className="mt-1 rounded bg-cream-50 px-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-moss">Reishi · Finanzas</span>
            </div>
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden>
              {CEREBRO.map((_, i) => {
                const a = (i / CEREBRO.length) * Math.PI * 2 - Math.PI / 2
                return <line key={i} x1="50" y1="50" x2={50 + Math.cos(a) * 38} y2={50 + Math.sin(a) * 38} stroke="#A8B59A" strokeWidth="0.4" strokeDasharray="1.2 1.2" />
              })}
            </svg>
            {CEREBRO.map((c, i) => {
              const a = (i / CEREBRO.length) * Math.PI * 2 - Math.PI / 2
              return (
                <div key={c.quien} className="absolute flex w-[120px] -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center" style={{ left: `${50 + Math.cos(a) * 40}%`, top: `${50 + Math.sin(a) * 40}%` }}>
                  <Avatar nombre={c.quien} size={56} />
                  <span className="mt-1 rounded bg-cream-50 px-1 text-[12px] font-medium text-ink">{c.quien}</span>
                  <span className="hidden rounded bg-cream-50 px-1 text-[11px] leading-tight text-ink-soft sm:block">{c.aporta}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="mt-14" aria-label="Rituales">
          <Eyebrow>Rituales, no pantallas</Eyebrow>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {RITUALES.map((r) => (
              <li key={r.cuando} className="rounded-xl border border-cream-200 bg-cream-100 p-4">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-moss">{r.cuando}</p>
                <p className="mt-1 text-[14.5px] text-ink">{r.que}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-12 flex flex-wrap gap-3">
          <Boton onClick={() => ir('/empresa')} icono={<ArrowRight size={16} />}>
            Empezar por el nivel 1: contar mi empresa
          </Boton>
          <Boton variante="secundario" onClick={() => ir('/demo/1')} icono={<ArrowLeft size={16} />}>
            Ver la demo guiada
          </Boton>
        </div>
      </main>
    </div>
  )
}
