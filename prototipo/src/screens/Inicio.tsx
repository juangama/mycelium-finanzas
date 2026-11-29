import { ArrowRight, Buildings, PlayCircle, Table } from '@phosphor-icons/react'
import { Avatar, Boton, Eyebrow, Tarjeta } from '../components/ui'
import { useDemo } from '../demo/contexto'
import { Lockup } from '../demo/Shell'
import { ir } from '../lib/ruta'

function empezarDemo() {
  try {
    sessionStorage.removeItem('mycelium-recorrido-vela')
  } catch {
    /* sin almacenamiento */
  }
  ir('/demo')
}

export function Inicio() {
  const { reiniciar } = useDemo()
  return (
    <div className="min-h-screen bg-cream-50">
      <header className="mx-auto flex max-w-[1180px] items-center gap-3 px-4 py-5 md:px-6">
        <Lockup />
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">Finanzas · Reishi</span>
      </header>
      <main className="mx-auto max-w-[1180px] px-4 pb-20 pt-6 md:px-6 md:pt-12">
        <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <Eyebrow>Reto Mycelium · propuesta para Finanzas</Eyebrow>
            <h1 className="mt-3 font-display text-[40px] font-semibold leading-[1.05] tracking-[-0.015em] text-ink md:text-[56px]">Reishi recuerda el dinero que nadie anotó.</h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-soft">
              La caja de una pyme vive repartida entre el sistema contable, el correo, el chat del equipo y una carpeta compartida. Reishi la junta en una hoja de caja que se llena sola, cita de dónde sale cada número y avisa cuando dos fuentes se contradicen.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Boton
                icono={<PlayCircle size={18} />}
                onClick={() => {
                  reiniciar()
                  empezarDemo()
                }}
              >
                Ver la demo guiada
              </Boton>
              <Boton variante="secundario" icono={<Buildings size={18} />} onClick={() => ir('/empresa')}>
                Contar mi empresa
              </Boton>
            </div>
          </div>
          <div className="flex items-end justify-center gap-3">
            {(['Myko', 'Amanita', 'Reishi', 'Bolete', 'Maitake'] as const).map((n, i) => (
              <div key={n} className="flex flex-col items-center gap-2" style={{ marginBottom: i % 2 ? 0 : 28 }}>
                <Avatar nombre={n} size={i === 2 ? 108 : 76} />
                <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">{n}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-2">
          <Tarjeta className="flex flex-col">
            <Eyebrow tono="faint">2 minutos · Vela Industrial</Eyebrow>
            <h2 className="mt-2 font-display text-[22px] font-semibold text-ink">Demo guiada</h2>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-soft">
              Un lunes a las 9:04 a. m. en una empresa de empaques de 42 personas. Martín le comparte a Reishi lo que ya tiene y, en una mañana, esto es lo que Reishi encuentra:
            </p>
            <ul className="mt-3 space-y-1.5 text-[14px] text-ink">
              <li>$14,200 de NortePack trabados por una nota de entrega que ya estaba en la carpeta compartida.</li>
              <li>Una reparación de $6,800 que, pagada hoy, deja la caja en $3,300 antes de la nómina.</li>
              <li>Un proveedor que facturó $1,200 por encima del contrato.</li>
            </ul>
            <button
              className="mt-4 inline-flex items-center gap-1.5 self-start text-[14px] font-medium text-moss-hover hover:underline"
              onClick={() => {
                reiniciar()
                empezarDemo()
              }}
            >
              Empezar <ArrowRight size={15} />
            </button>
          </Tarjeta>
          <Tarjeta className="flex flex-col">
            <Eyebrow tono="faint">Por voz o por texto · tu empresa</Eyebrow>
            <h2 className="mt-2 font-display text-[22px] font-semibold text-ink">Cuéntame tu empresa</h2>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-soft">
              Háblale a Reishi un par de minutos sobre tu negocio: qué haces, cuánto vendes, tus clientes y tus gastos. Con eso arma tu flujo de caja proyectado, y cada día le cuentas qué pasó con el dinero. Sin formularios.
            </p>
            <button className="mt-4 inline-flex items-center gap-1.5 self-start text-[14px] font-medium text-moss-hover hover:underline" onClick={() => ir('/empresa')}>
              Contar mi empresa <ArrowRight size={15} />
            </button>
          </Tarjeta>
        </div>
        <button onClick={() => ir('/vision')} className="mt-6 inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-3 text-left text-[14px] text-ink hover:border-moss">
          <span>
            <span className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-moss">Hacia dónde va</span>
            De tu voz al centro de operaciones de tu empresa, en 6 niveles
          </span>
          <ArrowRight size={16} className="text-moss" />
        </button>
        <p className="mt-10 flex items-center gap-2 text-[12.5px] text-ink-faint">
          <Table size={14} /> Prototipo para el hackathon de 30X. Empresas, personas y cifras ficticias. Sin backend: lo que creas se guarda solo en tu navegador.
        </p>
      </main>
    </div>
  )
}
