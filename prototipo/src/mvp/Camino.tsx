import { useState } from 'react'
import { ArrowRight, Check, LockSimple, Path } from '@phosphor-icons/react'
import { Eyebrow, Tarjeta, cx } from '../components/ui'
import { ir } from '../lib/ruta'
import { AREAS_EQUIPO, FUENTES_CONECTABLES, conectarFuente, invitarArea, madurez, nivelActual, niveles } from './camino'
import type { Empresa } from './logica'

/** Tarjeta del tablero: dónde va el cliente en el camino y cuál es su siguiente paso. */
export function TuCamino({ empresa, onCambio }: { empresa: Empresa; onCambio: (e: Empresa) => void }) {
  const ns = niveles(empresa)
  const actual = nivelActual(ns)
  const pct = madurez(ns)
  const [abierto, setAbierto] = useState(false)
  return (
    <Tarjeta className="bg-white" data-testid="tu-camino">
      <div className="flex flex-wrap items-center gap-3">
        <Path size={18} className="text-moss" />
        <Eyebrow>Tu camino hacia un centro de decisiones</Eyebrow>
        <button onClick={() => ir('/vision')} className="ml-auto inline-flex items-center gap-1 text-[12.5px] text-moss-hover hover:underline">
          Ver el camino completo <ArrowRight size={12} />
        </button>
      </div>
      <div className="mt-3 flex items-end gap-3">
        <p className="font-display text-[34px] font-semibold leading-none text-ink">{pct}%</p>
        <p className="pb-1 text-[13px] text-ink-soft">
          Nivel {actual.n} de 6 · <span className="font-medium text-ink">{actual.nombre}</span>
        </p>
      </div>
      <ol className="mt-3 grid grid-cols-6 gap-1" aria-label="Niveles">
        {ns.map((x) => (
          <li key={x.n} title={`${x.n}. ${x.nombre}`} className="h-2 overflow-hidden rounded-full bg-cream-200">
            <div className={cx('h-full rounded-full', x.avance >= 1 ? 'bg-moss' : 'bg-gold')} style={{ width: `${Math.round(x.avance * 100)}%` }} />
          </li>
        ))}
      </ol>
      <div className="mt-3 rounded-lg bg-cream-50 p-3">
        <p className="text-[13.5px] text-ink">
          <span className="font-medium">Siguiente paso: </span>
          {actual.queHaces}
        </p>
        <p className="mt-1 text-[13px] text-ink-soft">
          Ganas: {actual.queGanas} <span className="text-ink-faint">· {actual.detalle}</span>
        </p>
        {actual.simulable === 'fuentes' && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {FUENTES_CONECTABLES.map((f) => {
              const ok = empresa.fuentes?.includes(f)
              return (
                <button key={f} disabled={ok} onClick={() => onCambio(conectarFuente(empresa, f))} className={cx('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px]', ok ? 'border-moss bg-moss-wash text-moss-hover' : 'border-cream-300 bg-white text-ink-soft hover:border-moss')}>
                  {ok && <Check size={11} weight="bold" />} {ok ? f : `Conectar ${f.toLowerCase()}`}
                </button>
              )
            })}
          </div>
        )}
        {actual.simulable === 'equipo' && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {AREAS_EQUIPO.map((a) => {
              const ok = empresa.equipo?.includes(a)
              return (
                <button key={a} disabled={ok} onClick={() => onCambio(invitarArea(empresa, a))} className={cx('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px]', ok ? 'border-moss bg-moss-wash text-moss-hover' : 'border-cream-300 bg-white text-ink-soft hover:border-moss')}>
                  {ok && <Check size={11} weight="bold" />} {ok ? a : `Invitar a ${a}`}
                </button>
              )
            })}
          </div>
        )}
        {actual.simulable && <p className="mt-1.5 text-[11.5px] text-ink-faint">En el prototipo la conexión es simulada.</p>}
      </div>
      <button onClick={() => setAbierto((x) => !x)} className="mt-2 text-[12.5px] text-ink-soft underline-offset-2 hover:underline" aria-expanded={abierto}>
        {abierto ? 'Ocultar los 6 niveles' : 'Ver los 6 niveles'}
      </button>
      {abierto && (
        <ol className="mt-2 space-y-2">
          {ns.map((x) => (
            <li key={x.n} className="flex gap-2 text-[13px]">
              <span className={cx('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10.5px]', x.avance >= 1 ? 'border-moss bg-moss text-cream-50' : x === actual ? 'border-gold text-gold' : 'border-cream-300 text-ink-faint')}>
                {x.avance >= 1 ? <Check size={10} weight="bold" /> : x === actual ? x.n : <LockSimple size={10} />}
              </span>
              <span>
                <span className="font-medium text-ink">{x.nombre}</span> <span className="text-ink-faint">· {x.cuando}</span>
                <span className="block text-ink-soft">{x.queGanas}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Tarjeta>
  )
}
