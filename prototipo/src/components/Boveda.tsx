import { useEffect, useRef, useState } from 'react'
import { FileText, LockSimple, X } from '@phosphor-icons/react'
import { aMarkdown, NOMBRE_FUENTE, vigente, type NotaBoveda } from '../engine/boveda'
import { conDia } from '../lib/fechas'
import { Badge, Eyebrow, cx, type Variante } from './ui'

const VARIANTE: Record<NotaBoveda['etiqueta'], Variante> = { Contradicción: 'contradiccion', Probable: 'probable', Confirmado: 'confirmado' }

export function PanelBoveda({ notas, hoy, abierto, onCerrar, enfocar, titulo = 'Bóveda de Vela Industrial' }: { notas: NotaBoveda[]; hoy: string; abierto: boolean; onCerrar: () => void; enfocar?: string; titulo?: string }) {
  const [crudo, setCrudo] = useState(false)
  const [abiertaRuta, setAbiertaRuta] = useState<string | null>(null)
  const ruta = abiertaRuta ?? enfocar ?? null
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!abierto) return
    const previo = document.activeElement as HTMLElement | null
    panel.current?.focus()
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', tecla)
    return () => {
      window.removeEventListener('keydown', tecla)
      previo?.focus?.()
    }
  }, [abierto, onCerrar])
  if (!abierto) return null
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Bóveda">
      <button aria-label="Cerrar bóveda" className="absolute inset-0 bg-ink/25" onClick={onCerrar} />
      <aside ref={panel} tabIndex={-1} className="relative flex h-full outline-none w-full max-w-[560px] animate-fadeUp flex-col border-l border-cream-300 bg-cream-50 shadow-2xl">
        <header className="flex items-start gap-3 border-b border-cream-200 px-5 py-4">
          <div className="flex-1">
            <Eyebrow>Bóveda · notas tipadas</Eyebrow>
            <h2 className="mt-1 font-display text-xl font-semibold text-ink">{titulo}</h2>
            <p className="mt-1 text-[13px] text-ink-soft">Cada afirmación cita sus fuentes, su confianza y hasta cuándo sigue vigente.</p>
          </div>
          <button onClick={onCerrar} className="rounded-md p-1.5 text-ink-soft hover:bg-cream-100 hover:text-ink" aria-label="Cerrar">
            <X size={20} />
          </button>
        </header>
        <div className="flex items-center gap-2 border-b border-cream-200 px-5 py-2.5">
          <span className="text-[13px] text-ink-soft">{notas.length} notas</span>
          <div className="ml-auto inline-flex rounded-lg border border-cream-300 bg-white p-0.5 text-[12.5px]">
            {['Vista legible', 'Markdown crudo'].map((v, i) => (
              <button key={v} onClick={() => setCrudo(i === 1)} className={cx('rounded-md px-2.5 py-1', crudo === (i === 1) ? 'bg-moss text-cream-50' : 'text-ink-soft hover:text-ink')}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {notas.map((n) => {
            const v = vigente(n, hoy)
            const expandida = ruta === n.ruta
            return (
              <article key={n.ruta} data-testid="nota-boveda" className={cx('rounded-xl border bg-cream-100 p-4', n.nueva ? 'border-teal-signal animate-signal' : 'border-cream-200')}>
                <button className="flex w-full items-start gap-2 text-left" onClick={() => setAbiertaRuta(expandida ? '' : n.ruta)}>
                  <FileText size={18} className="mt-0.5 shrink-0 text-moss" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-[11.5px] text-ink-faint">vault/{n.ruta}</p>
                    <p className="font-display text-[15px] font-semibold text-ink">{n.titulo}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Badge variante={VARIANTE[n.etiqueta]}>{n.etiqueta}</Badge>
                    {n.nueva && <Badge variante="senal">Nueva</Badge>}
                  </div>
                </button>
                {(expandida || !crudo) && !crudo && (
                  <div className="mt-3 space-y-2 text-[13.5px] leading-relaxed text-ink">
                    <p>{n.claim}</p>
                    {n.cuerpo && <p className="text-ink-soft">{n.cuerpo}</p>}
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 pt-1 font-mono text-[11.5px] text-ink-soft">
                      <dt className="text-ink-faint">type</dt>
                      <dd>{n.type}</dd>
                      <dt className="text-ink-faint">confianza</dt>
                      <dd>{Math.round(n.confidence * 100)}%</dd>
                      <dt className="text-ink-faint">verificada</dt>
                      <dd>{conDia(n.last_verified)} · vigente hasta {conDia(v.venceEl)}{!v.vigente && <span className="ml-1 text-danger">(vencida)</span>}</dd>
                      <dt className="text-ink-faint">fuentes</dt>
                      <dd className="flex flex-wrap gap-1">
                        {n.provenance.map((p) => (
                          <span key={p.source_id} className="rounded border border-cream-300 bg-white px-1.5 py-0.5" title={p.source_id}>
                            {NOMBRE_FUENTE[p.source_type]}
                          </span>
                        ))}
                      </dd>
                      <dt className="text-ink-faint">acceso</dt>
                      <dd className="flex items-center gap-1">
                        <LockSimple size={12} /> {n.areas.join(', ')}
                      </dd>
                    </dl>
                  </div>
                )}
                {crudo && (
                  <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-lg border border-cream-200 bg-white p-3 font-mono text-[11.5px] leading-relaxed text-ink" data-testid="markdown-crudo">
                    {aMarkdown(n)}
                  </pre>
                )}
              </article>
            )
          })}
        </div>
        <footer className="border-t border-cream-200 px-5 py-3 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-faint">Formato de notas de ai-brain-starter · vault como fuente de verdad</footer>
      </aside>
    </div>
  )
}
