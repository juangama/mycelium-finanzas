import { useEffect, useMemo, useState } from 'react'
import { DownloadSimple, Table } from '@phosphor-icons/react'
import { construirPestanas, type Celda, type Tabla } from '../engine/hoja'
import type { HojaDeCaja, Periodo } from '../engine/types'
import { usd } from '../lib/dinero'
import { descargarXlsx } from '../lib/xlsx'
import { cx } from './ui'

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function textoCelda(celda: Celda): string {
  if (celda.v === null || celda.v === '') return ''
  if (celda.formato === 'dinero' && typeof celda.v === 'number') return usd(celda.v)
  if (celda.formato === 'pct' && typeof celda.v === 'number') return `${Math.round(celda.v * 100)}%`
  return String(celda.v)
}

function claseCelda(celda: Celda, resaltada: boolean) {
  const e = celda.estilo ?? []
  return cx(
    'border-b border-r border-[#E6E1D6] px-2 py-[5px] text-[12.5px] leading-tight',
    celda.formato === 'dinero' || celda.formato === 'pct' ? 'text-right tabular-nums' : 'text-left',
    e.includes('texto-largo') ? 'whitespace-normal' : 'whitespace-nowrap overflow-hidden text-ellipsis',
    e.includes('seccion') && 'bg-cream-100 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-moss',
    e.includes('encabezado2') && 'bg-cream-100 font-semibold text-ink',
    e.includes('total') && 'font-semibold',
    e.includes('calculo') && !e.includes('total') && 'text-ink-soft',
    e.includes('revisar') && 'bg-gold-wash',
    e.includes('riesgo') && 'bg-gold-wash text-gold',
    e.includes('excluida') && 'text-ink-faint line-through decoration-ink-faint/50',
    e.includes('negativo') && 'text-danger',
    e.includes('positivo') && 'text-moss-hover',
    e.includes('nueva') && 'animate-rowIn',
    resaltada && 'bg-moss-wash',
    typeof celda.v === 'number' && celda.formato === 'dinero' && celda.v < 0 && !e.includes('total') && 'text-danger',
  )
}

export interface HojaViewProps {
  hoja: HojaDeCaja
  periodos: Periodo[]
  pestanaInicial?: string
  resaltarIds?: string[]
  nuevas?: string[]
  /** Muestra solo la pestaña inicial, sin pestañas ni barra (vista resumida). */
  compacta?: boolean
  alto?: number
  titulo?: string
}

export function HojaView({ hoja, periodos, pestanaInicial = 'Proyección semanal', resaltarIds = [], nuevas = [], compacta, alto = 520, titulo }: HojaViewProps) {
  const pestanas = useMemo(() => construirPestanas(hoja, { periodos, nuevas }), [hoja, periodos, nuevas])
  const [activa, setActiva] = useState(pestanaInicial)
  const [sel, setSel] = useState<{ f: number; c: number } | null>(null)
  const [descargando, setDescargando] = useState(false)
  useEffect(() => setActiva(pestanaInicial), [pestanaInicial])
  useEffect(() => setSel(null), [activa])
  const tabla = pestanas.find((p) => p.nombre === activa) ?? pestanas[0]
  const celdaSel = sel ? tabla.filas[sel.f]?.[sel.c] : null
  const resaltar = new Set(resaltarIds)

  const nombreArchivo = `Hoja de caja - ${hoja.empresa}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ._-]/g, '').trim() + '.xlsx'

  return (
    <div className="overflow-hidden rounded-xl border border-cream-300 bg-white shadow-[0_1px_0_rgba(21,20,15,0.04)]" data-testid="hoja-de-caja">
      {!compacta && (
        <div className="flex flex-wrap items-center gap-3 border-b border-cream-200 bg-cream-50 px-3 py-2">
          <Table size={20} weight="duotone" className="text-moss" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[15px] font-semibold text-ink">{titulo ?? `Hoja de caja · ${hoja.empresa}`}</p>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">USD · se actualiza con cada fuente</p>
          </div>
          <button
            type="button"
            onClick={async () => {
              setDescargando(true)
              try {
                await descargarXlsx(pestanas, nombreArchivo)
              } catch {
                /* la persona canceló o el visor no permite descargas */
              } finally {
                setDescargando(false)
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-cream-300 bg-white px-3 py-1.5 text-[13px] text-ink hover:border-moss hover:text-moss-hover"
          >
            <DownloadSimple size={16} />
            {descargando ? 'Preparando…' : 'Descargar .xlsx'}
          </button>
        </div>
      )}
      {!compacta && (
        <div className="flex items-stretch border-b border-cream-200 bg-white font-mono text-[12px]">
          <div className="w-16 shrink-0 border-r border-cream-200 px-2 py-1.5 text-center text-ink-faint">{sel ? `${LETRAS[sel.c]}${sel.f + (tabla.subencabezado ? 3 : 2)}` : ''}</div>
          <div className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5">
            <span className="italic text-ink-faint">fx</span>
            <span className="truncate text-ink" data-testid="barra-formula">
              {celdaSel ? (
                <>
                  {textoCelda(celdaSel) || ' '}
                  {celdaSel.fuente && <span className="ml-3 text-teal-text">Fuente: {celdaSel.fuente}</span>}
                </>
              ) : (
                <span className="text-ink-faint">Selecciona una celda para ver de dónde salió el dato</span>
              )}
            </span>
          </div>
        </div>
      )}
      <div className="overflow-auto" style={{ maxHeight: alto }}>
        <table className="border-separate border-spacing-0" style={{ minWidth: '100%' }}>
          <thead className="sticky top-0 z-10">
            {!compacta && (
              <tr>
                <th className="sticky left-0 z-20 w-10 border-b border-r border-[#E6E1D6] bg-[#F3F0EA]" />
                {tabla.columnas.map((_, i) => (
                  <th key={i} className="border-b border-r border-[#E6E1D6] bg-[#F3F0EA] py-0.5 text-center font-mono text-[10.5px] font-normal text-ink-faint">
                    {LETRAS[i]}
                  </th>
                ))}
              </tr>
            )}
            <tr>
              {!compacta && <th className="sticky left-0 z-20 border-b border-r border-[#E6E1D6] bg-[#F3F0EA] px-1 font-mono text-[10.5px] font-normal text-ink-faint">1</th>}
              {tabla.columnas.map((col, i) => (
                <th key={col + i} style={{ minWidth: compacta && i === 0 ? 170 : tabla.anchos[i], maxWidth: compacta && i === 0 ? undefined : tabla.anchos[i] }} className={cx('border-b border-r border-[#E6E1D6] bg-cream-100 px-2 py-1.5 text-[12px] font-semibold text-ink', i === 0 ? 'text-left' : 'text-right', tabla.nombre !== 'Proyección semanal' && 'text-left')}>
                  {col}
                </th>
              ))}
            </tr>
            {tabla.subencabezado && (
              <tr>
                {!compacta && <th className="sticky left-0 z-20 border-b border-r border-[#E6E1D6] bg-[#F3F0EA] px-1 font-mono text-[10.5px] font-normal text-ink-faint">2</th>}
                {tabla.subencabezado.map((s, i) => (
                  <th key={i} className={cx('border-b border-r border-[#E6E1D6] bg-cream-50 px-2 py-1 text-right font-mono text-[10px] font-medium uppercase tracking-[0.08em]', s === 'Real' ? 'text-ink-faint' : s === 'En curso' ? 'text-moss' : 'text-gold')}>
                    {s}
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {tabla.filas.map((fila, f) => {
              const id = tabla.idsFila?.[f]
              const resaltada = !!id && resaltar.has(id)
              return (
                <tr key={(id ?? '') + f} data-fila={id} className={resaltada ? 'fila-resaltada' : undefined}>
                  {!compacta && <td className="sticky left-0 z-[5] border-b border-r border-[#E6E1D6] bg-[#F3F0EA] px-1 text-center font-mono text-[10.5px] text-ink-faint">{f + (tabla.subencabezado ? 3 : 2)}</td>}
                  {fila.map((celda, i) => (
                    <td
                      key={i}
                      onClick={() => setSel({ f, c: i })}
                      onFocus={() => setSel({ f, c: i })}
                      tabIndex={compacta ? undefined : 0}
                      style={{ minWidth: compacta && i === 0 ? 170 : tabla.anchos[i], maxWidth: compacta && i === 0 ? undefined : tabla.anchos[i] }}
                      className={cx(claseCelda(celda, resaltada), compacta && i === 0 && '!whitespace-normal', 'cursor-cell bg-clip-padding', sel?.f === f && sel?.c === i && 'outline outline-2 -outline-offset-2 outline-moss')}
                      title={celda.fuente ? `Fuente: ${celda.fuente}` : undefined}
                    >
                      {textoCelda(celda)}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {!compacta && <PestanasHoja pestanas={pestanas} activa={tabla.nombre} onCambiar={setActiva} />}
    </div>
  )
}

function PestanasHoja({ pestanas, activa, onCambiar }: { pestanas: Tabla[]; activa: string; onCambiar: (n: string) => void }) {
  return (
    <div role="tablist" aria-label="Pestañas de la hoja" className="flex gap-0.5 overflow-x-auto border-t border-cream-200 bg-[#F3F0EA] px-2 pt-1">
      {pestanas.map((p) => (
        <button
          key={p.nombre}
          role="tab"
          aria-selected={p.nombre === activa}
          onClick={() => onCambiar(p.nombre)}
          className={cx(
            'whitespace-nowrap rounded-t-md px-3 py-1.5 text-[12.5px]',
            p.nombre === activa ? 'border-b-2 border-moss bg-white font-semibold text-moss-hover' : 'text-ink-soft hover:bg-white/60',
          )}
        >
          {p.nombre}
        </button>
      ))}
    </div>
  )
}
