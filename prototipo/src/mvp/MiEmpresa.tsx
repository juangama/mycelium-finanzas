import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Archive, ArrowCounterClockwise, ArrowRight, CalendarPlus, CaretDown, ChatCircleText, Check, Lightning, PaperPlaneRight, Sparkle, Trash, X } from '@phosphor-icons/react'
import { PanelBoveda } from '../components/Boveda'
import { HojaView } from '../components/Hoja'
import { Avatar, Badge, Boton, Eyebrow, Kpi, SignalDot, Tarjeta, cx } from '../components/ui'
import { proyectar, saldoAl, semanas, totalPorCobrar } from '../engine/caja'
import { Lockup } from '../demo/Shell'
import { capacidad, mensajeError } from '../ia/claude'
import { leerMonto, usd } from '../lib/dinero'
import { conDia, corta, hoyIso, lunesDe, sumarDias } from '../lib/fechas'
import { ir } from '../lib/ruta'
import { CajaVoz } from './CajaVoz'
import { avisarNivel } from './camino'
import { TuCamino } from './Camino'
import { aplicarAcciones, describirAccion, ideasClaras, interpretarDiarioReglas, normalizarAcciones, posponer, preguntasDeHoy, promptDiario, promptPregunta, type Accion } from './diario'
import { Campo, FormularioPorForma, claseInput } from './Formularios'
import { GUIA_HISTORIA, HISTORIA_EJEMPLO, empresaDesdeHistoria, interpretarHistoriaReglas, normalizarPerfil, promptHistoria, type PerfilHistoria } from './historia'
import { alertas, aplicarInterpretacion, cargar, crearEmpresa, guardar, interpretarFrase, pasarDia, preguntasDelDia, type Empresa, type FormaPregunta } from './logica'

type Etapa = { paso: 'historia' } | { paso: 'revision'; perfil: PerfilHistoria; texto: string; aviso: string } | { paso: 'formulario' }

export function MiEmpresa() {
  const [empresa, setEmpresa] = useState<Empresa | null>(() => cargar())
  const [etapa, setEtapa] = useState<Etapa>({ paso: 'historia' })
  useEffect(() => guardar(empresa), [empresa])
  if (empresa) return <Tablero empresa={empresa} onCambio={(e) => setEmpresa(avisarNivel(e))} onBorrar={() => { setEmpresa(null); setEtapa({ paso: 'historia' }) }} />
  if (etapa.paso === 'revision') return <Revision {...etapa} onVolver={() => setEtapa({ paso: 'historia' })} onCrear={setEmpresa} />
  if (etapa.paso === 'formulario') return <CrearFormulario onCrear={setEmpresa} onVolver={() => setEtapa({ paso: 'historia' })} />
  return <Historia onEntendido={(perfil, texto, aviso) => setEtapa({ paso: 'revision', perfil, texto, aviso })} onFormulario={() => setEtapa({ paso: 'formulario' })} />
}

function Marco({ children, derecha }: { children: React.ReactNode; derecha?: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream-50">
      <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream-50/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-3 px-4 py-2.5 md:px-6">
          <button onClick={() => ir('/')} aria-label="Inicio">
            <Lockup />
          </button>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint sm:inline">Tu empresa · Finanzas</span>
          <div className="ml-auto flex flex-wrap items-center gap-2">{derecha}</div>
        </div>
      </header>
      <main className="mx-auto max-w-[1280px] px-4 pb-24 pt-8 md:px-6">{children}</main>
    </div>
  )
}

// ---------- 1. Cuéntame tu historia ----------

function Historia({ onEntendido, onFormulario }: { onEntendido: (p: PerfilHistoria, texto: string, aviso: string) => void; onFormulario: () => void }) {
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(false)
  const [conClaude, setConClaude] = useState<boolean | null>(null)
  const ctl = useRef<AbortController | null>(null)
  useEffect(() => {
    capacidad('sample').then((s) => setConClaude(!!s))
  }, [])

  const entender = async () => {
    const t = texto.trim()
    if (t.length < 20) return
    const hoy = hoyIso()
    setPensando(true)
    const sample = await capacidad('sample')
    if (sample) {
      ctl.current = new AbortController()
      try {
        const raw = await sample.json(promptHistoria(t, hoy), { signal: ctl.current.signal, modelTier: 'default', effort: 'low' })
        const p = normalizarPerfil(raw, 'claude')
        setPensando(false)
        onEntendido(p, t, '')
        return
      } catch (e) {
        const msg = mensajeError(e)
        if ((e as { code?: string })?.code === 'cancelled') {
          setPensando(false)
          return
        }
        setPensando(false)
        onEntendido(interpretarHistoriaReglas(t, hoy), t, msg)
        return
      }
    }
    setPensando(false)
    onEntendido(interpretarHistoriaReglas(t, hoy), t, '')
  }

  return (
    <Marco>
      <div className="mx-auto max-w-3xl">
        <div className="flex items-start gap-4">
          <Avatar nombre="Reishi" size={64} />
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-moss">Día 1 · sin formularios</p>
            <h1 className="mt-1 font-display text-[32px] font-semibold leading-tight text-ink md:text-[40px]">Cuéntame tu empresa como se la contarías a un amigo</h1>
          </div>
        </div>
        <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
          Soy Reishi y cuido los libros. No necesito tu historial ni que tengas todo a la mano. Háblame un par de minutos y con eso armo tu flujo de caja proyectado. Lo que no sepas hoy, me lo cuentas después.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {GUIA_HISTORIA.map((g) => (
            <span key={g} className="rounded-full border border-cream-300 bg-white px-3 py-1 text-[12.5px] text-ink-soft">
              {g}
            </span>
          ))}
        </div>
        <div className="mt-5">
          <CajaVoz id="historia" grande filas={8} valor={texto} onCambio={setTexto} placeholder="Mi empresa se llama… Hacemos… Vendemos más o menos… Nuestro cliente más grande es… Pagamos arriendo de…" />
        </div>
        {pensando ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-teal-signal bg-teal-wash/50 p-4" role="status">
            <SignalDot />
            <p className="flex-1 text-[14.5px] text-teal-text">Reishi está leyendo tu historia y armando tu flujo de caja. {conClaude ? 'Puede tardar unos segundos.' : ''}</p>
            {conClaude && (
              <button className="text-[13px] text-ink-soft underline" onClick={() => ctl.current?.abort()}>
                Detener
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Boton onClick={entender} disabled={texto.trim().length < 20} icono={<ArrowRight size={16} />}>
              Armar mi flujo de caja
            </Boton>
            <Boton variante="secundario" icono={<Sparkle size={16} />} onClick={() => setTexto(HISTORIA_EJEMPLO)}>
              Usar una historia de ejemplo
            </Boton>
          </div>
        )}
        <p className="mt-6 text-[12.5px] text-ink-faint">
          {conClaude === false ? 'Fuera de claude.ai interpreto tu historia con reglas básicas: entiendo frases claras con montos. ' : ''}
          Todo se guarda solo en este navegador. ¿Prefieres control total desde el inicio?{' '}
          <button className="text-moss-hover underline" onClick={onFormulario}>
            Usar el formulario detallado
          </button>
        </p>
      </div>
    </Marco>
  )
}

// ---------- 2. Esto entendí ----------

const FREC: Record<string, string> = { mensual: 'al mes', quincenal: 'cada 15 días', semanal: 'a la semana', unica: 'una vez' }

function Revision({ perfil, texto, aviso, onVolver, onCrear }: { perfil: PerfilHistoria; texto: string; aviso: string; onVolver: () => void; onCrear: (e: Empresa) => void }) {
  const [p, setP] = useState<PerfilHistoria>(perfil)
  const [saldo, setSaldo] = useState(perfil.saldoHoy !== null ? String(perfil.saldoHoy) : '')
  const quitar = <K extends 'ingresos' | 'gastos' | 'porCobrar' | 'porPagar'>(k: K, i: number) => setP((x) => ({ ...x, [k]: x[k].filter((_, j) => j !== i) }))
  const montoDe = <K extends 'ingresos' | 'gastos' | 'porCobrar' | 'porPagar'>(k: K, i: number, v: string) => {
    const n = leerMonto(v)
    if (n === null) return
    setP((x) => ({ ...x, [k]: x[k].map((it, j) => (j === i ? { ...it, monto: n } : it)) }))
  }
  const crear = () => {
    const s = leerMonto(saldo)
    onCrear(empresaDesdeHistoria({ ...p, saldoHoy: s }, hoyIso(), texto))
  }
  const Lista = ({ titulo, k, items }: { titulo: string; k: 'ingresos' | 'gastos' | 'porCobrar' | 'porPagar'; items: { nombre: string; monto: number; detalle: string }[] }) =>
    items.length ? (
      <Tarjeta className="bg-white">
        <Eyebrow tono="faint">{titulo}</Eyebrow>
        <ul className="mt-2 divide-y divide-cream-200">
          {items.map((it, i) => (
            <li key={i} className="flex flex-wrap items-center gap-2 py-2">
              <span className="min-w-0 flex-1 text-[14.5px] text-ink">
                {it.nombre} <span className="text-[12.5px] text-ink-faint">· {it.detalle}</span>
              </span>
              <input aria-label={`Monto de ${it.nombre}`} defaultValue={it.monto} onBlur={(e) => montoDe(k, i, e.target.value)} inputMode="decimal" className="w-28 rounded-md border border-cream-300 px-2 py-1 text-right text-[14px] tabular-nums focus:border-moss focus:outline-none" />
              <button aria-label={`Quitar ${it.nombre}`} onClick={() => quitar(k, i)} className="rounded p-1 text-ink-faint hover:bg-cream-100 hover:text-danger">
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      </Tarjeta>
    ) : null

  return (
    <Marco>
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-start gap-4">
          <Avatar nombre="Reishi" size={56} />
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-moss">Esto entendí {p.origen === 'reglas' && '· sin IA'}</p>
            <h1 className="mt-1 font-display text-[28px] font-semibold leading-tight text-ink">{p.empresa || 'Tu empresa'}</h1>
            <p className="mt-2 text-[15.5px] leading-relaxed text-ink">{p.resumen}</p>
          </div>
        </div>
        {aviso && <p className="rounded-lg border border-cream-300 bg-white p-3 text-[13px] text-ink-soft">{aviso}</p>}
        <Tarjeta className="grid gap-3 bg-white sm:grid-cols-2">
          <Campo etiqueta="Nombre de la empresa">
            <input className={claseInput} value={p.empresa} onChange={(e) => setP((x) => ({ ...x, empresa: e.target.value }))} />
          </Campo>
          <Campo etiqueta="Saldo de hoy en el banco (USD)" ayuda={saldo ? undefined : 'Si no lo sabes, arranco en $0 y lo ajustamos cuando me lo digas.'}>
            <input className={claseInput} inputMode="decimal" value={saldo} onChange={(e) => setSaldo(e.target.value)} placeholder="0" />
          </Campo>
        </Tarjeta>
        <Lista titulo="Lo que te entra" k="ingresos" items={p.ingresos.map((x) => ({ nombre: x.nombre, monto: x.monto, detalle: `${FREC[x.frecuencia]}${x.plazoDias ? ` · paga a ${x.plazoDias} días` : ''}` }))} />
        {p.ventasMensuales ? <p className="px-1 text-[13px] text-ink-soft">Ventas totales que mencionaste: {usd(p.ventasMensuales)} al mes. Lo que no asignaste a un cliente lo proyecto como «Otras ventas».</p> : null}
        <Lista titulo="Lo que pagas" k="gastos" items={p.gastos.map((x) => ({ nombre: x.concepto, monto: x.monto, detalle: `${FREC[x.frecuencia]}${x.dia ? ` · el ${x.dia}` : ''} · ${x.categoria}` }))} />
        <Lista titulo="Te deben" k="porCobrar" items={p.porCobrar.map((x) => ({ nombre: x.nombre, monto: x.monto, detalle: x.fecha ? conDia(x.fecha) : 'sin fecha' }))} />
        <Lista titulo="Debes" k="porPagar" items={p.porPagar.map((x) => ({ nombre: x.nombre, monto: x.monto, detalle: x.fecha ? conDia(x.fecha) : 'sin fecha' }))} />
        {!p.ingresos.length && !p.gastos.length && !p.ventasMensuales && <p className="rounded-lg bg-gold-wash p-3 text-[14px] text-gold">No encontré montos en tu historia. Puedes volver a contarla con cifras aproximadas, o crear la hoja así y contármelo día a día.</p>}
        {p.faltantes.length > 0 && (
          <Tarjeta>
            <Eyebrow tono="faint">Me lo puedes contar después</Eyebrow>
            <ul className="mt-2 space-y-1 text-[14px] text-ink-soft">
              {p.faltantes.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </Tarjeta>
        )}
        <div className="flex flex-wrap gap-3 pt-1">
          <Boton onClick={crear} icono={<ArrowRight size={16} />}>
            Crear mi flujo de caja
          </Boton>
          <Boton variante="secundario" onClick={onVolver} icono={<ArrowCounterClockwise size={16} />}>
            Volver a contar
          </Boton>
        </div>
      </div>
    </Marco>
  )
}

// ---------- Formulario detallado (para quien quiere control total) ----------

function CrearFormulario({ onCrear, onVolver }: { onCrear: (e: Empresa) => void; onVolver: () => void }) {
  const [nombre, setNombre] = useState('')
  const [giro, setGiro] = useState('')
  const [cuenta, setCuenta] = useState('Cuenta principal')
  const [saldo, setSaldo] = useState('')
  const [colchon, setColchon] = useState('5000')
  const [hoy, setHoy] = useState(hoyIso())
  const s = leerMonto(saldo)
  const c = leerMonto(colchon)
  const listo = nombre.trim() && s !== null && c !== null && c >= 0
  return (
    <Marco>
      <div className="mx-auto max-w-2xl">
        <button className="text-[13px] text-moss-hover underline" onClick={onVolver}>
          Volver a contar mi historia
        </button>
        <h1 className="mt-3 font-display text-[30px] font-semibold leading-tight text-ink">Formulario detallado</h1>
        <p className="mt-2 text-[15px] text-ink-soft">Para quien prefiere cargar cada dato. Empiezas con el saldo de hoy y agregas el resto desde el modo detallado.</p>
        <form
          className="mt-6 grid gap-4 sm:grid-cols-2"
          onSubmit={(ev) => {
            ev.preventDefault()
            if (listo) onCrear(crearEmpresa({ nombre, giro, cuenta, saldo: s!, colchon: c!, hoy }))
          }}
        >
          <Campo etiqueta="Nombre de la empresa">
            <input className={claseInput} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Taller Aurora" />
          </Campo>
          <Campo etiqueta="A qué se dedica">
            <input className={claseInput} value={giro} onChange={(e) => setGiro(e.target.value)} />
          </Campo>
          <Campo etiqueta="Tu cuenta principal">
            <input className={claseInput} value={cuenta} onChange={(e) => setCuenta(e.target.value)} />
          </Campo>
          <Campo etiqueta="Saldo de hoy (USD)">
            <input inputMode="decimal" className={claseInput} value={saldo} onChange={(e) => setSaldo(e.target.value)} placeholder="12000" />
          </Campo>
          <Campo etiqueta="Colchón mínimo (USD)">
            <input inputMode="decimal" className={claseInput} value={colchon} onChange={(e) => setColchon(e.target.value)} />
          </Campo>
          <Campo etiqueta="Fecha de hoy" ayuda={conDia(hoy)}>
            <input type="date" className={claseInput} value={hoy} onChange={(e) => setHoy(e.target.value || hoyIso())} />
          </Campo>
          <div className="sm:col-span-2">
            <Boton type="submit" disabled={!listo} icono={<ArrowRight size={16} />}>
              Crear mi hoja de caja
            </Boton>
          </div>
        </form>
      </div>
    </Marco>
  )
}

// ---------- 3. Tablero con diario ----------

const OPCIONES_AGREGAR: { forma: FormaPregunta; t: string }[] = [
  { forma: 'cobro', t: 'Cobro' },
  { forma: 'pagoFijo', t: 'Pago fijo' },
  { forma: 'proveedor', t: 'Proveedor' },
  { forma: 'nomina', t: 'Nómina' },
  { forma: 'porCobrar', t: 'Factura por cobrar' },
  { forma: 'extracto', t: 'Extracto' },
  { forma: 'cuenta', t: 'Cuenta' },
]

function Tablero({ empresa, onCambio, onBorrar }: { empresa: Empresa; onCambio: (e: Empresa) => void; onBorrar: () => void }) {
  const h = empresa.hoja
  const [boveda, setBoveda] = useState(false)
  const [confirmarBorrado, setConfirmarBorrado] = useState(false)
  const [detallado, setDetallado] = useState(false)
  const cerrarBoveda = useCallback(() => setBoveda(false), [])
  const periodos = useMemo(() => {
    const inicio = lunesDe(h.hoy) > lunesDe(empresa.creada) ? sumarDias(lunesDe(h.hoy), -7) : lunesDe(h.hoy)
    return semanas(inicio, sumarDias(lunesDe(h.hoy), 7 * 7 + 6))
  }, [h.hoy, empresa.creada])
  const futuras = proyectar(h, periodos).filter((r) => r.estado !== 'Real')
  const minimo = futuras.reduce((a, b) => (b.saldoFinal < a.saldoFinal ? b : a), futuras[0])
  const saldo = saldoAl(h, sumarDias(h.hoy, 1))
  const cartera = totalPorCobrar(h)
  const ultimo = [...empresa.chat].reverse().find((m) => m.de === 'Reishi' && m.fecha === h.hoy)
  const ideas = ideasClaras(empresa)
  const vencidos = alertas(empresa).filter((a) => /debía pagar|venció/.test(a.texto))
  const rapidas = preguntasDeHoy(empresa)

  return (
    <Marco
      derecha={
        <>
          <span className="rounded-full bg-moss-wash px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-moss-hover" data-testid="dia-actual">
            Día {empresa.dia} · {conDia(h.hoy)}
          </span>
          <button onClick={() => setBoveda(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-cream-300 bg-white px-3 py-2 text-[13px] text-ink hover:border-moss">
            <Archive size={16} /> Ver bóveda ({empresa.notas.length})
          </button>
        </>
      }
    >
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-moss">{empresa.giro || 'Tu empresa'}</p>
          <h1 className="mt-1 font-display text-[30px] font-semibold leading-tight text-ink">{h.empresa}</h1>
        </div>
        <Boton variante="secundario" icono={<CalendarPlus size={16} />} onClick={() => onCambio(pasarDia(empresa))} data-testid="pasar-dia">
          Pasar al día siguiente
        </Boton>
      </div>

      {ultimo && (
        <p key={ultimo.id} className="mb-4 flex animate-fadeUp gap-2 rounded-xl border border-teal-signal bg-teal-wash/50 px-4 py-3 text-[14px] text-ink" data-testid="ultimo-mensaje">
          <SignalDot className="mt-1.5 shrink-0" />
          <span>
            <span className="font-medium text-teal-text">Reishi: </span>
            {ultimo.texto}
          </span>
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi etiqueta={`Saldo hoy (${conDia(h.hoy)})`} valor={usd(saldo)} sub={`${h.cuentas.length} ${h.cuentas.length === 1 ? 'cuenta' : 'cuentas'}`} />
        <Kpi
          etiqueta="Punto más bajo · 8 semanas"
          valor={usd(minimo.saldoFinal)}
          variante={minimo.saldoFinal < h.colchon ? (minimo.saldoFinal < 0 ? 'contradiccion' : 'probable') : undefined}
          sub={`Semana del ${corta(minimo.periodo.desde)} · ${minimo.saldoFinal < h.colchon ? `bajo tu colchón de ${usd(h.colchon)}` : `${usd(minimo.saldoFinal - h.colchon)} sobre el colchón`}`}
        />
        <Kpi etiqueta="En 8 semanas" valor={usd(futuras[futuras.length - 1].saldoFinal)} sub={futuras[futuras.length - 1].saldoFinal >= saldo ? 'Tu caja crece' : 'Tu caja se reduce'} />
        <Kpi etiqueta="Por cobrar" valor={usd(cartera.total)} sub={cartera.vencido ? `${usd(cartera.vencido)} vencido` : 'Nada vencido'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <div className="min-w-0 space-y-4">
          <Diario empresa={empresa} onCambio={onCambio} />

          {rapidas.length > 0 && (
            <Tarjeta className="bg-white">
              <Eyebrow tono="faint">Un toque y listo</Eyebrow>
              <ul className="mt-2 space-y-3">
                {rapidas.map((q) => (
                  <li key={q.id} className="space-y-2" data-testid="pregunta-rapida">
                    <p className="text-[14.5px] text-ink">{q.texto}</p>
                    <div className="flex gap-2">
                      <Boton className="py-1.5" onClick={() => onCambio(aplicarAcciones(empresa, [q.accionSi]))}>
                        {q.si}
                      </Boton>
                      <Boton className="py-1.5" variante="secundario" onClick={() => onCambio(posponer(empresa, q.id))}>
                        {q.no}
                      </Boton>
                    </div>
                  </li>
                ))}
              </ul>
            </Tarjeta>
          )}

          <Preguntale empresa={empresa} />

          <Tarjeta>
            <Eyebrow tono="faint">Conversación con Reishi</Eyebrow>
            <ol className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1" data-testid="chat">
              {[...empresa.chat].reverse().slice(0, 14).map((m) => (
                <li key={m.id} className="text-[13px] leading-relaxed">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-faint">
                    {conDia(m.fecha)} · {m.de}
                  </span>
                  <p className="text-ink">{m.texto}</p>
                </li>
              ))}
            </ol>
          </Tarjeta>

          <div className="rounded-xl border border-cream-200">
            <button onClick={() => setDetallado((d) => !d)} aria-expanded={detallado} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[14px] text-ink-soft hover:text-ink">
              <CaretDown size={14} className={cx('transition-transform', detallado && 'rotate-180')} />
              Modo detallado: formularios, extractos y frase rápida
            </button>
            {detallado && <ModoDetallado empresa={empresa} onCambio={onCambio} />}
          </div>

          {empresa.historia && (
            <details className="rounded-xl border border-cream-200 px-4 py-3 text-[13px] text-ink-soft">
              <summary className="cursor-pointer">La historia con la que empezamos</summary>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink">{empresa.historia.texto}</p>
            </details>
          )}

          <div className="pt-1">
            {!confirmarBorrado ? (
              <button className="inline-flex items-center gap-1.5 text-[13px] text-ink-faint hover:text-danger" onClick={() => setConfirmarBorrado(true)}>
                <Trash size={14} /> Borrar mi empresa y empezar de nuevo
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-[13px]">
                <span className="text-ink-soft">Se borra todo lo guardado en este navegador.</span>
                <Boton variante="secundario" className="py-1.5" onClick={onBorrar}>
                  Sí, borrar
                </Boton>
                <button className="text-ink-faint hover:text-ink" onClick={() => setConfirmarBorrado(false)}>
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <TuCamino empresa={empresa} onCambio={onCambio} />
          <Tarjeta className="bg-white" data-testid="ideas">
            <div className="flex items-center gap-2">
              <Lightning size={16} className="text-moss" />
              <Eyebrow>Ideas claras sobre tu negocio</Eyebrow>
            </div>
            <ul className="mt-3 space-y-3">
              {ideas.map((i) => (
                <li key={i.titulo} className="flex gap-3">
                  <span className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', i.nivel === 'confirmado' ? 'bg-moss' : i.nivel === 'probable' ? 'bg-gold' : 'bg-danger')} />
                  <div>
                    <p className="font-display text-[15.5px] font-semibold text-ink">{i.titulo}</p>
                    <p className="text-[13.5px] leading-relaxed text-ink-soft">{i.detalle}</p>
                  </div>
                </li>
              ))}
              {vencidos.map((a) => (
                <li key={a.texto} className="flex gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold" />
                  <p className="text-[13.5px] leading-relaxed text-ink">{a.texto}</p>
                </li>
              ))}
            </ul>
          </Tarjeta>
          <HojaView hoja={h} periodos={periodos} nuevas={empresa.nuevas} alto={560} />
        </div>
      </div>
      <PanelBoveda notas={empresa.notas} hoy={h.hoy} abierto={boveda} onCerrar={cerrarBoveda} titulo={`Bóveda de ${h.empresa}`} />
    </Marco>
  )
}

function Diario({ empresa, onCambio }: { empresa: Empresa; onCambio: (e: Empresa) => void }) {
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(false)
  const [propuesta, setPropuesta] = useState<{ acciones: Accion[]; activas: boolean[]; respuesta: string; aviso: string } | null>(null)
  const ctl = useRef<AbortController | null>(null)

  const entender = async () => {
    const t = texto.trim()
    if (!t) return
    setPensando(true)
    const sample = await capacidad('sample')
    let r: { acciones: Accion[]; respuesta: string } | null = null
    let aviso = ''
    if (sample) {
      ctl.current = new AbortController()
      try {
        r = normalizarAcciones(await sample.json(promptDiario(t, empresa), { signal: ctl.current.signal, modelTier: 'default', effort: 'low', cache: false }), empresa.hoja.hoy)
      } catch (e) {
        if ((e as { code?: string })?.code === 'cancelled') {
          setPensando(false)
          return
        }
        aviso = mensajeError(e)
      }
    }
    if (!r) r = interpretarDiarioReglas(t, empresa.hoja.hoy)
    setPensando(false)
    setPropuesta({ ...r, activas: r.acciones.map(() => true), aviso })
  }

  return (
    <Tarjeta className="border-moss-light bg-white">
      <div className="flex items-center gap-3">
        <Avatar nombre="Reishi" size={40} />
        <div>
          <Eyebrow>Cuéntame tu día</Eyebrow>
          <p className="text-[13px] text-ink-soft">Qué entró, qué pagaste, quién te debe. Como te salga.</p>
        </div>
      </div>
      {!propuesta ? (
        <div className="mt-3 space-y-3">
          <CajaVoz id="diario" filas={4} valor={texto} onCambio={setTexto} placeholder="Hoy me pagó Hotel Brisa 12 mil, pagué la luz, 180, y Café Central dice que paga el viernes." />
          {pensando ? (
            <p className="flex items-center gap-2 text-[13.5px] text-teal-text" role="status">
              <SignalDot /> Reishi está anotando…
              <button className="ml-2 text-ink-soft underline" onClick={() => ctl.current?.abort()}>
                Detener
              </button>
            </p>
          ) : (
            <Boton onClick={entender} disabled={!texto.trim()} icono={<PaperPlaneRight size={16} />}>
              Contarle a Reishi
            </Boton>
          )}
        </div>
      ) : (
        <div className="mt-3 space-y-3" data-testid="propuesta-diario">
          {propuesta.aviso && <p className="text-[12.5px] text-gold">{propuesta.aviso}</p>}
          {propuesta.respuesta && <p className="text-[14px] leading-relaxed text-ink">{propuesta.respuesta}</p>}
          {propuesta.acciones.length > 0 && (
            <>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">Esto anotaría en tu hoja</p>
              <ul className="space-y-1.5">
                {propuesta.acciones.map((a, i) => (
                  <li key={i}>
                    <label className="flex cursor-pointer items-start gap-2 text-[14px] text-ink">
                      <input type="checkbox" className="mt-1 h-4 w-4 accent-[#556746]" checked={propuesta.activas[i]} onChange={(e) => setPropuesta((p) => p && { ...p, activas: p.activas.map((x, j) => (j === i ? e.target.checked : x)) })} />
                      {describirAccion(a)}
                    </label>
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="flex flex-wrap gap-2">
            {propuesta.acciones.length > 0 && (
              <Boton
                icono={<Check size={16} />}
                onClick={() => {
                  onCambio(aplicarAcciones(empresa, propuesta.acciones.filter((_, i) => propuesta.activas[i]), propuesta.respuesta))
                  setPropuesta(null)
                  setTexto('')
                }}
              >
                Guardar en mi hoja
              </Boton>
            )}
            <Boton variante="secundario" onClick={() => setPropuesta(null)}>
              {propuesta.acciones.length ? 'Corregir' : 'Volver'}
            </Boton>
          </div>
        </div>
      )}
    </Tarjeta>
  )
}

function Preguntale({ empresa }: { empresa: Empresa }) {
  const [disponible, setDisponible] = useState(false)
  const [pregunta, setPregunta] = useState('')
  const [respuesta, setRespuesta] = useState('')
  const [pensando, setPensando] = useState(false)
  useEffect(() => {
    capacidad('sample').then((s) => setDisponible(!!s))
  }, [])
  if (!disponible) return null
  const sugerencias = ['¿Hacia dónde va mi negocio?', '¿Puedo contratar a alguien más?', '¿Qué semana debo cuidar?']
  const preguntar = async (q: string) => {
    const sample = await capacidad('sample')
    if (!sample || !q.trim()) return
    setPensando(true)
    setRespuesta('')
    try {
      await sample(promptPregunta(q, empresa), { cache: false, onText: ({ text }: { text: string }) => setRespuesta(text) })
    } catch (e) {
      setRespuesta((e as { text?: string }).text || mensajeError(e))
    } finally {
      setPensando(false)
    }
  }
  return (
    <Tarjeta className="bg-white">
      <div className="flex items-center gap-2">
        <ChatCircleText size={16} className="text-moss" />
        <Eyebrow>Pregúntale a Reishi</Eyebrow>
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          preguntar(pregunta)
        }}
      >
        <input className={claseInput} value={pregunta} onChange={(e) => setPregunta(e.target.value)} placeholder="Pregunta lo que quieras sobre tu caja" aria-label="Pregunta para Reishi" />
        <Boton type="submit" disabled={pensando || !pregunta.trim()} className="shrink-0 px-3" aria-label="Preguntar">
          <PaperPlaneRight size={16} />
        </Boton>
      </form>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {sugerencias.map((s) => (
          <button key={s} onClick={() => { setPregunta(s); preguntar(s) }} className="rounded-full border border-cream-300 px-2.5 py-1 text-[12px] text-ink-soft hover:border-moss hover:text-ink">
            {s}
          </button>
        ))}
      </div>
      {(pensando || respuesta) && <p className="mt-3 whitespace-pre-wrap text-[14px] leading-relaxed text-ink">{respuesta || 'Pensando…'}</p>}
    </Tarjeta>
  )
}

function ModoDetallado({ empresa, onCambio }: { empresa: Empresa; onCambio: (e: Empresa) => void }) {
  const [frase, setFrase] = useState('')
  const [agregar, setAgregar] = useState<FormaPregunta>('cobro')
  const interp = useMemo(() => (frase.trim() ? interpretarFrase(frase, empresa.hoja.hoy) : null), [frase, empresa.hoja.hoy])
  const preguntas = preguntasDelDia(empresa).filter((p) => p.forma === 'extracto')
  return (
    <div className="space-y-4 border-t border-cream-200 p-4">
      {preguntas.map((p) => (
        <div key={p.clave} className="rounded-lg border border-cream-200 bg-cream-50 p-3">
          <p className="text-[14px] font-medium text-ink">{p.texto}</p>
          <div className="mt-2">
            <FormularioPorForma key={p.clave + empresa.secuencia} forma={p.forma} empresa={empresa} onCambio={onCambio} />
          </div>
        </div>
      ))}
      <div>
        <Eyebrow tono="faint">Frase rápida</Eyebrow>
        <form
          className="mt-2 space-y-2"
          onSubmit={(ev) => {
            ev.preventDefault()
            if (!interp) return
            onCambio(aplicarInterpretacion(empresa, interp))
            setFrase('')
          }}
        >
          <input className={claseInput} value={frase} onChange={(e) => setFrase(e.target.value)} placeholder="cobro 1200 Acme 3 dic" aria-label="Frase rápida" data-testid="frase" />
          {frase.trim() && (
            <p className={cx('rounded-md p-2 text-[13px]', interp ? 'bg-moss-wash text-moss-hover' : 'bg-cream-50 text-ink-soft')} data-testid="interpretacion">
              {interp ? `Entendí: ${interp.resumen}` : 'Empieza con «cobro» o «pago» y escribe un monto.'}
            </p>
          )}
          <Boton type="submit" disabled={!interp} icono={<Lightning size={16} />}>
            Guardar en la hoja
          </Boton>
        </form>
      </div>
      <div>
        <Eyebrow tono="faint">Agregar a la hoja</Eyebrow>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {OPCIONES_AGREGAR.map((o) => (
            <button key={o.forma} onClick={() => setAgregar(o.forma)} className={cx('rounded-full border px-3 py-1 text-[12.5px]', agregar === o.forma ? 'border-moss bg-moss text-cream-50' : 'border-cream-300 bg-white text-ink-soft hover:border-moss')}>
              {o.t}
            </button>
          ))}
        </div>
        <div className="mt-3">
          <FormularioPorForma key={agregar + empresa.secuencia} forma={agregar} empresa={empresa} onCambio={onCambio} />
        </div>
      </div>
      <Badge variante="neutro">Todo lo de aquí también se puede contar en «Cuéntame tu día»</Badge>
    </div>
  )
}
