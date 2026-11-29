import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

export function Eyebrow({ children, className, tono = 'moss' }: { children: ReactNode; className?: string; tono?: 'moss' | 'faint' | 'danger' | 'gold' | 'signal' }) {
  const color = { moss: 'text-moss', faint: 'text-ink-faint', danger: 'text-danger', gold: 'text-gold', signal: 'text-teal-text' }[tono]
  return <p className={cx('font-mono text-[11px] font-medium uppercase tracking-[0.12em]', color, className)}>{children}</p>
}

export type Variante = 'confirmado' | 'probable' | 'contradiccion' | 'neutro' | 'senal'

export function Badge({ children, variante = 'neutro', className }: { children: ReactNode; variante?: Variante; className?: string }) {
  const estilos: Record<Variante, string> = {
    confirmado: 'bg-moss-wash text-moss-hover border-moss-light',
    probable: 'bg-gold-wash text-gold border-[#E3D3A8]',
    contradiccion: 'bg-danger-wash text-danger border-[#E8C3B9]',
    neutro: 'bg-cream-100 text-ink-soft border-cream-200',
    senal: 'bg-teal-wash text-teal-text border-teal-signal animate-signal',
  }
  return (
    <span className={cx('inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-left leading-snug font-mono text-[10.5px] font-medium uppercase tracking-[0.08em]', estilos[variante], className)}>
      {children}
    </span>
  )
}

export function SignalDot({ className }: { className?: string }) {
  return <span aria-hidden className={cx('inline-block h-2 w-2 rounded-full bg-teal-signal animate-signal', className)} />
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: 'primario' | 'secundario' | 'fantasma'; icono?: ReactNode }

export function Boton({ variante = 'primario', icono, className, children, ...rest }: BtnProps) {
  const estilos = {
    primario: 'bg-moss text-cream-50 hover:bg-moss-hover border-moss disabled:bg-cream-300 disabled:border-cream-300 disabled:text-ink-faint',
    secundario: 'bg-cream-50 text-ink border-cream-300 hover:border-moss hover:text-moss-hover disabled:text-ink-faint',
    fantasma: 'bg-transparent text-ink-soft border-transparent hover:text-moss-hover hover:bg-cream-100',
  }[variante]
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 disabled:cursor-not-allowed',
        estilos,
        className,
      )}
    >
      {icono}
      {children}
    </button>
  )
}

export function Tarjeta({ children, className, ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={cx('rounded-xl border border-cream-200 bg-cream-100 p-5', className)}>
      {children}
    </div>
  )
}

export const PERSONAJES = {
  Myko: { img: 'mycelium-myko.jpg', rol: 'Guía de Mycelium' },
  Amanita: { img: 'mycelium-amanita.jpg', rol: 'Seguridad y gobierno' },
  Reishi: { img: 'mycelium-reishi.jpg', rol: 'Finanzas' },
  Bolete: { img: 'mycelium-bolete.jpg', rol: 'Operaciones' },
  Maitake: { img: 'mycelium-maitake.jpg', rol: 'Coach ejecutivo' },
  Truffle: { img: 'mycelium-truffle.jpg', rol: 'Ventas' },
  Shiitake: { img: 'mycelium-shiitake.jpg', rol: 'Personas' },
  Muscaria: { img: 'mycelium-muscaria.jpg', rol: 'Legal y cumplimiento' },
  Celia: { img: 'mycelium-celia.jpg', rol: 'Jefa de gabinete' },
} as const

export type Personaje = keyof typeof PERSONAJES

export function Avatar({ nombre, size = 48, className }: { nombre: Personaje; size?: number; className?: string }) {
  return (
    <img
      src={`./brand/${PERSONAJES[nombre].img}`}
      alt={nombre}
      width={size}
      height={size}
      className={cx('shrink-0 rounded-full border border-cream-200 bg-cream-200 object-cover object-top', className)}
      style={{ width: size, height: size }}
    />
  )
}

export function Mensaje({ de, children, className, etiqueta }: { de: Personaje; children: ReactNode; className?: string; etiqueta?: string }) {
  return (
    <div className={cx('flex gap-4', className)}>
      <Avatar nombre={de} size={52} />
      <div className="min-w-0 flex-1">
        <p className="mb-1 flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-display font-semibold text-ink">{de}</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">{etiqueta ?? PERSONAJES[de].rol}</span>
        </p>
        <div className="rounded-xl rounded-tl-sm border border-cream-200 bg-white/70 px-4 py-3 text-[15px] leading-relaxed text-ink">{children}</div>
      </div>
    </div>
  )
}

export function Kpi({ etiqueta, valor, sub, variante, destello }: { etiqueta: string; valor: string; sub?: ReactNode; variante?: Variante; destello?: boolean }) {
  const colorValor = variante === 'contradiccion' ? 'text-danger' : variante === 'probable' ? 'text-gold' : 'text-ink'
  return (
    <div className={cx('rounded-xl border border-cream-200 bg-cream-100 p-4', destello && 'animate-signal')}>
      <Eyebrow tono="faint">{etiqueta}</Eyebrow>
      <p className={cx('mt-2 font-display text-[26px] font-semibold leading-none tabular-nums', colorValor)}>{valor}</p>
      {sub && <div className="mt-2 text-xs leading-snug text-ink-soft">{sub}</div>}
    </div>
  )
}

export function Cargando({ lineas, paso }: { lineas: string[]; paso: number }) {
  return (
    <div role="status" className="space-y-2 rounded-xl border border-teal-signal/60 bg-teal-wash/50 p-4">
      {lineas.slice(0, paso + 1).map((l, i) => (
        <p key={l} className="flex animate-fadeUp items-center gap-2 font-mono text-[12.5px] text-teal-text">
          <SignalDot className={i < paso ? 'opacity-40' : ''} />
          {l}
        </p>
      ))}
    </div>
  )
}
