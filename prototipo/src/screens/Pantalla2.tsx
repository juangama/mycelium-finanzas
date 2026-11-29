import { useState } from 'react'
import { ArrowRight, Bank, ChatsCircle, EnvelopeSimple, FolderSimple, LockSimple, Receipt, ShieldCheck } from '@phosphor-icons/react'
import { Boton, Cargando, Eyebrow, Mensaje, Tarjeta, cx } from '../components/ui'
import { DemoShell, Encabezado } from '../demo/Shell'
import { ir } from '../lib/ruta'

const FUENTES = [
  { nombre: 'Sistema contable', detalle: 'Facturas emitidas y por pagar', icono: Receipt },
  { nombre: 'Extracto bancario', detalle: 'Saldo de hoy en PDF o CSV, sin claves bancarias', icono: Bank },
  { nombre: 'Correo', detalle: 'Promesas de pago y cotizaciones', icono: EnvelopeSimple },
  { nombre: 'Chat del equipo', detalle: 'Hilos comerciales y alertas de planta', icono: ChatsCircle },
  { nombre: 'Carpeta compartida', detalle: 'Contratos y notas de entrega', icono: FolderSimple },
]

export const ROLES = [
  {
    nombre: 'Martín (Dueño)',
    ve: 'Saldo bancario, hoja de caja completa, nómina, cartera, promesas, contratos, márgenes y pedidos de otras áreas.',
    oculto: 'Nada.',
    pregunta: '¿Cuánto cierra la caja el 30 de noviembre?',
    respuesta: 'Acceso completo habilitado en bóveda privada.',
    permitido: true,
  },
  {
    nombre: 'Clara (Finanzas)',
    ve: 'Cartera, facturas de proveedores, promesas de pago, hoja operativa y vencimientos.',
    oculto: 'Retiros de socios y notas privadas del dueño.',
    pregunta: '¿Cuánto retiraron los socios este mes?',
    respuesta: 'Este registro existe en la bóveda privada de Dirección, pero tu rol no tiene acceso. Puedes solicitar autorización a Martín.',
    permitido: false,
  },
  {
    nombre: 'Diego (Ventas)',
    ve: 'Estado de pago de sus clientes (al día o vencido) y documentos faltantes para destrabar cobros.',
    oculto: 'Saldo bancario, nómina, costos de proveedores y márgenes.',
    pregunta: '¿Cuánto hay en el banco hoy?',
    respuesta: 'Este dato financiero existe en la bóveda de Finanzas, pero tu rol de Ventas no tiene acceso. Reishi solo comparte alertas de cobro de tus cuentas.',
    permitido: false,
  },
  {
    nombre: 'Sofía (Operaciones)',
    ve: 'Estado de sus solicitudes de mantenimiento y fechas aprobadas de compra.',
    oculto: 'Saldos bancarios, cartera de clientes, nómina y precios de venta.',
    pregunta: '¿Alcanza la caja para pagar la selladora hoy?',
    respuesta: 'La proyección de caja existe en la bóveda privada de Finanzas, pero tu rol de Operaciones no tiene acceso. Recibirás respuesta cuando Dirección defina fecha.',
    permitido: false,
  },
]

const CARGA = ['Construyendo tu hoja de caja desde el saldo de hoy ($28,400)…', 'Cruzando facturas, correos y chat del equipo…', 'Detectadas 3 señales que no estaban en el sistema contable.']

export function Pantalla2() {
  const [modo, setModo] = useState<'hoy' | 'fuentes'>('fuentes')
  const [activas, setActivas] = useState(FUENTES.map(() => true))
  const [rol, setRol] = useState(0)
  const [preguntado, setPreguntado] = useState(false)
  const [carga, setCarga] = useState(-1)
  const r = ROLES[rol]

  const construir = () => {
    setCarga(0)
    setTimeout(() => setCarga(1), 450)
    setTimeout(() => setCarga(2), 900)
    setTimeout(() => ir('/demo/3'), 1400)
  }

  return (
    <DemoShell paso={2}>
      <Encabezado etiqueta="9:05 a. m. · Fuentes y gobierno" titulo="Dónde vive tu caja y quién puede verla" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <Mensaje de="Myko">No necesitas subir meses de historial para empezar. Tu hoja de caja arranca con el saldo de hoy y se completa sola a medida que llegan correos, facturas y extractos.</Mensaje>
          <Tarjeta>
            <Eyebrow tono="faint">Modo de arranque</Eyebrow>
            <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Modo de arranque">
              {[
                { id: 'hoy' as const, t: 'Arrancar desde hoy hacia adelante', d: 'Sin cargar historial. La hoja crece con lo que vaya entrando.' },
                { id: 'fuentes' as const, t: 'Arrancar con saldo de hoy y fuentes activas', d: 'Las fuentes llenan las próximas dos semanas de inmediato.' },
              ].map((o) => (
                <button key={o.id} role="radio" aria-checked={modo === o.id} onClick={() => setModo(o.id)} className={cx('rounded-lg border p-3 text-left', modo === o.id ? 'border-moss bg-moss-wash' : 'border-cream-300 bg-white hover:border-moss')}>
                  <p className={cx('text-[14px] font-medium', modo === o.id ? 'text-moss-hover' : 'text-ink')}>{o.t}</p>
                  <p className="mt-1 text-[12.5px] text-ink-soft">{o.d}</p>
                </button>
              ))}
            </div>
            {modo === 'hoy' && <p className="mt-3 rounded-lg bg-white/70 p-3 text-[13px] text-ink-soft">Sin historial obligatorio. Reishi arranca desde tu saldo de hoy, $28,400, y llena cada fila con los ingresos, costos y pagos que vayan entrando.</p>}
          </Tarjeta>
          <Tarjeta>
            <Eyebrow tono="faint">Fuentes conectadas</Eyebrow>
            <ul className="mt-3 divide-y divide-cream-200">
              {FUENTES.map((f, i) => (
                <li key={f.nombre} className="flex items-center gap-3 py-2.5">
                  <f.icono size={22} className="text-moss" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium text-ink">{f.nombre}</p>
                    <p className="text-[12.5px] text-ink-soft">{f.detalle}</p>
                  </div>
                  <span className={cx('font-mono text-[11px] uppercase tracking-[0.08em]', activas[i] ? 'text-moss' : 'text-ink-faint')}>{activas[i] ? 'Conectado' : 'Pausado'}</span>
                  <button role="switch" aria-checked={activas[i]} aria-label={f.nombre} onClick={() => setActivas((a) => a.map((x, j) => (j === i ? !x : x)))} className={cx('relative h-6 w-11 rounded-full transition-colors', activas[i] ? 'bg-moss' : 'bg-cream-300')}>
                    <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all', activas[i] ? 'left-[22px]' : 'left-0.5')} />
                  </button>
                </li>
              ))}
            </ul>
          </Tarjeta>
        </div>
        <div className="space-y-5">
          <Mensaje de="Amanita">Soy Amanita. Antes de invitar a tu equipo, separamos tu bóveda privada de la bóveda compartida. Cada área recibe el contexto que necesita para trabajar, nunca tus saldos ni tu nómina.</Mensaje>
          <Tarjeta>
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-moss" />
              <Eyebrow tono="faint">Simulador de permisos · ver como</Eyebrow>
            </div>
            <div role="tablist" className="mt-3 flex flex-wrap gap-1.5">
              {ROLES.map((x, i) => (
                <button key={x.nombre} role="tab" aria-selected={rol === i} onClick={() => { setRol(i); setPreguntado(false) }} className={cx('rounded-full border px-3 py-1.5 text-[13px]', rol === i ? 'border-moss bg-moss text-cream-50' : 'border-cream-300 bg-white text-ink-soft hover:border-moss')}>
                  {x.nombre}
                </button>
              ))}
            </div>
            <dl className="mt-4 space-y-3 text-[14px]">
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-moss">Puede ver</dt>
                <dd className="mt-0.5 text-ink">{r.ve}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">Queda oculto</dt>
                <dd className="mt-0.5 text-ink-soft">{r.oculto}</dd>
              </div>
            </dl>
            <div className="mt-4 rounded-lg border border-cream-200 bg-white p-3">
              <p className="text-[12.5px] text-ink-faint">Pregunta de prueba como {r.nombre.split(' ')[0]}</p>
              <button onClick={() => setPreguntado(true)} className="mt-1 text-left text-[14px] font-medium text-ink underline decoration-cream-300 underline-offset-4 hover:decoration-moss">
                {r.pregunta}
              </button>
              {preguntado && (
                <p data-testid="respuesta-permiso" className={cx('mt-2 flex animate-fadeUp gap-2 rounded-md p-2 text-[13px]', r.permitido ? 'bg-moss-wash text-moss-hover' : 'bg-cream-100 text-ink-soft')}>
                  <LockSimple size={16} className="mt-0.5 shrink-0" />
                  {r.respuesta}
                </p>
              )}
            </div>
          </Tarjeta>
          <div className="space-y-3">
            {carga >= 0 && <Cargando lineas={CARGA} paso={carga} />}
            <Boton onClick={construir} disabled={carga >= 0} icono={<ArrowRight size={16} />} className="w-full sm:w-auto">
              Construir mi hoja de caja
            </Boton>
          </div>
        </div>
      </div>
    </DemoShell>
  )
}
