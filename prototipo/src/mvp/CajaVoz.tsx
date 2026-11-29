import { Microphone, StopCircle } from '@phosphor-icons/react'
import { cx } from '../components/ui'
import { useVoz } from '../ia/voz'

/** Campo de texto grande con micrófono: lo dictado se agrega al texto. */
export function CajaVoz({ valor, onCambio, placeholder, filas = 6, id, grande, onEnter }: { valor: string; onCambio: (f: (prev: string) => string) => void; placeholder: string; filas?: number; id: string; grande?: boolean; onEnter?: () => void }) {
  const voz = useVoz((t) => onCambio((prev) => (prev ? prev + t : t.trimStart())))
  return (
    <div className="space-y-2">
      <div className={cx('relative rounded-2xl border bg-white transition-colors', voz.escuchando ? 'border-teal-signal shadow-[0_0_0_4px_rgba(94,234,212,0.25)]' : 'border-cream-300 focus-within:border-moss')}>
        <label htmlFor={id} className="sr-only">
          {placeholder}
        </label>
        <textarea
          id={id}
          value={valor}
          onChange={(e) => onCambio(() => e.target.value)}
          onKeyDown={(e) => {
            if (onEnter && e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              onEnter()
            }
          }}
          rows={filas}
          placeholder={placeholder}
          className={cx('block w-full resize-y rounded-2xl bg-transparent px-4 pb-14 pt-3 text-ink placeholder:text-ink-faint focus:outline-none', grande ? 'text-[16px] leading-relaxed' : 'text-[14.5px] leading-relaxed')}
        />
        {voz.parcial && <p className="pointer-events-none absolute bottom-14 left-4 right-4 truncate text-[14px] italic text-ink-faint">{voz.parcial}</p>}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center gap-2">
          {voz.disponible && (
            <button
              type="button"
              onClick={voz.alternar}
              aria-pressed={voz.escuchando}
              className={cx(
                'inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-medium transition-colors',
                voz.escuchando ? 'bg-teal-text text-cream-50' : 'bg-moss text-cream-50 hover:bg-moss-hover',
              )}
            >
              {voz.escuchando ? <StopCircle size={18} weight="fill" /> : <Microphone size={18} weight="fill" />}
              {voz.escuchando ? 'Detener' : grande ? 'Contarlo con mi voz' : 'Hablar'}
            </button>
          )}
          {voz.escuchando && <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-teal-text">Escuchando…</span>}
          {!voz.disponible && <span className="text-[12px] text-ink-faint">Escribe como si me lo contaras. El micrófono se activa en Chrome o dentro de claude.ai.</span>}
        </div>
      </div>
      {voz.error && <p className="text-[12.5px] text-gold">{voz.error}</p>}
    </div>
  )
}
