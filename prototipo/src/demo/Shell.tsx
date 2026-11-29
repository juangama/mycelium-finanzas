import type { ReactNode } from 'react'
import { Archive, Table } from '@phosphor-icons/react'
import { PanelBoveda } from '../components/Boveda'
import { cx } from '../components/ui'
import { ir } from '../lib/ruta'
import { useDemo } from './contexto'
import { irAOperacion } from './operacion'

export const PASOS = ['Entrevista', 'Permisos', 'Día 1', 'Cobro', 'Coach']

export function Lockup({ className }: { className?: string }) {
  return <img src="./brand/mycelium-lockup-light.svg" alt="Mycelium AI" className={cx('h-9 w-auto', className)} />
}

export function DemoShell({ paso, children }: { paso: number | 'hoja'; children: ReactNode }) {
  const { notas, boveda, abrirBoveda, cerrarBoveda, hoja, estado } = useDemo()
  return (
    <div className="min-h-screen bg-cream-50">
      <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream-50/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 md:px-6">
          <button onClick={() => ir('/')} className="flex items-center gap-3" aria-label="Inicio">
            <Lockup />
          </button>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint lg:inline">Vela Industrial · Finanzas</span>
          <nav aria-label="Pasos de la demo" className="order-3 flex w-full gap-1 overflow-x-auto md:order-none md:mx-auto md:w-auto">
            {PASOS.map((p, i) => {
              const n = i + 1
              const activo = paso === n
              return (
                <button
                  key={p}
                  onClick={() => ir(`/demo/${n}`)}
                  aria-current={activo ? 'step' : undefined}
                  className={cx(
                    'flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition-colors',
                    activo ? 'bg-moss text-cream-50' : typeof paso === 'number' && n < paso ? 'text-moss-hover hover:bg-moss-wash' : 'text-ink-soft hover:bg-cream-100',
                  )}
                >
                  <span className={cx('font-mono text-[11px]', activo ? 'text-cream-50/80' : 'text-ink-faint')}>{n}</span>
                  {p}
                </button>
              )
            })}
            <button
              onClick={() => irAOperacion(estado, hoja.colchon)}
              title="Pasar a la operación diaria con lo construido en el onboarding"
              className={cx('flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition-colors', estado.decisionGuardada ? 'border border-moss text-moss-hover hover:bg-moss-wash' : 'text-ink-soft hover:bg-cream-100')}
            >
              <span className="font-mono text-[11px] text-ink-faint">6</span>
              Operación
            </button>
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <button onClick={() => ir('/demo/hoja')} className={cx('inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[13px]', paso === 'hoja' ? 'border-moss bg-moss-wash text-moss-hover' : 'border-cream-300 bg-white text-ink hover:border-moss')}>
              <Table size={16} /> Hoja de caja
            </button>
            <button onClick={() => abrirBoveda()} data-testid="boton-boveda" className={cx('inline-flex items-center gap-1.5 rounded-lg border border-cream-300 bg-white px-3 py-2 text-[13px] text-ink hover:border-moss', estado.decisionGuardada && 'animate-signal border-teal-signal')}>
              <Archive size={16} /> Ver bóveda ({notas.length})
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1280px] px-4 pb-24 pt-8 md:px-6">{children}</main>
      <PanelBoveda notas={notas} hoy={hoja.hoy} abierto={boveda.abierto} enfocar={boveda.enfocar} onCerrar={cerrarBoveda} />
    </div>
  )
}

export function Encabezado({ etiqueta, titulo, children }: { etiqueta: string; titulo: string; children?: ReactNode }) {
  return (
    <div className="mb-7 animate-fadeUp">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-moss">{etiqueta}</p>
      <h1 className="mt-2 max-w-3xl font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.01em] text-ink md:text-[38px]">{titulo}</h1>
      {children}
    </div>
  )
}
