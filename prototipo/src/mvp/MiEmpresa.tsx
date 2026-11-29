import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowCounterClockwise, ArrowRight, Lightning, Plus, Sparkle, X } from '@phosphor-icons/react'
import { Avatar, Badge, Boton, Eyebrow, SignalDot, Tarjeta, cx } from '../components/ui'
import { Lockup } from '../demo/Shell'
import { capacidad, mensajeError } from '../ia/claude'
import { leerMonto, usd } from '../lib/dinero'
import { conDia, hoyIso } from '../lib/fechas'
import { ir } from '../lib/ruta'
import { CajaVoz } from './CajaVoz'
import { Entrevista } from './Entrevista'
import { TableroChat } from './Conversacion'
import { avisarNivel } from './camino'
import { Campo, FormularioPorForma, claseInput } from './Formularios'
import { CATEGORIAS_GASTO, GUIA_HISTORIA, HISTORIA_EJEMPLO, empresaDesdeHistoria, interpretarHistoriaReglas, normalizarPerfil, promptHistoria, sumarPerfil, type PerfilHistoria } from './historia'
import { aplicarInterpretacion, cargar, crearEmpresa, guardar, interpretarFrase, preguntasDelDia, type Empresa, type FormaPregunta } from './logica'

type Etapa = { paso: 'entrevista' } | { paso: 'historia' } | { paso: 'revision'; perfil: PerfilHistoria; texto: string; aviso: string } | { paso: 'formulario' }

export function MiEmpresa() {
  const [empresa, setEmpresa] = useState<Empresa | null>(() => cargar())
  const [etapa, setEtapa] = useState<Etapa>({ paso: 'entrevista' })
  useEffect(() => guardar(empresa), [empresa])
  if (empresa) return <TableroChat empresa={empresa} onCambio={(e) => setEmpresa(avisarNivel(e))} onBorrar={() => { setEmpresa(null); setEtapa({ paso: 'entrevista' }) }} />
  if (etapa.paso === 'revision') return <Revision {...etapa} onVolver={() => setEtapa({ paso: 'entrevista' })} onCrear={setEmpresa} />
  if (etapa.paso === 'entrevista') return <Marco><Entrevista onListo={(perfil, texto) => setEtapa({ paso: 'revision', perfil, texto, aviso: '' })} onHistoria={() => setEtapa({ paso: 'historia' })} onFormulario={() => setEtapa({ paso: 'formulario' })} /></Marco>
  if (etapa.paso === 'formulario') return <CrearFormulario onCrear={setEmpresa} onVolver={() => setEtapa({ paso: 'historia' })} />
  return <Historia onEntendido={(perfil, texto, aviso) => setEtapa({ paso: 'revision', perfil, texto, aviso })} onFormulario={() => setEtapa({ paso: 'formulario' })} />
}

export function Marco({ children, derecha }: { children: React.ReactNode; derecha?: React.ReactNode }) {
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

type Clave = 'ingresos' | 'gastos' | 'porCobrar' | 'porPagar'
interface FilaNueva {
  nombre: string
  monto: number
  frecuencia: 'mensual' | 'quincenal' | 'semanal' | 'unica'
  categoria: string
  fecha: string
}

const VACIO: Record<Clave, string> = {
  ingresos: 'Todavía no hay ingresos.',
  gastos: 'Todavía no hay pagos.',
  porCobrar: 'Nadie te debe por ahora.',
  porPagar: 'No debes nada por ahora.',
}

function ListaRevision({ titulo, k, items, onQuitar, onMonto, onAgregar }: { titulo: string; k: Clave; items: { nombre: string; monto: number; detalle: string }[]; onQuitar: (k: Clave, i: number) => void; onMonto: (k: Clave, i: number, v: string) => void; onAgregar: (k: Clave, f: FilaNueva) => void }) {
  const [abierta, setAbierta] = useState(false)
  return (
    <Tarjeta className="bg-white" data-testid={`lista-${k}`}>
      <Eyebrow tono="faint">{titulo}</Eyebrow>
      {items.length ? (
        <ul className="mt-2 divide-y divide-cream-200">
          {items.map((it, i) => (
            <li key={`${it.nombre}-${i}`} className="flex flex-wrap items-center gap-2 py-2">
              <span className="min-w-0 flex-1 text-[14.5px] text-ink">
                {it.nombre} <span className="text-[12.5px] text-ink-faint">· {it.detalle}</span>
              </span>
              <input aria-label={`Monto de ${it.nombre}`} defaultValue={it.monto} onBlur={(e) => onMonto(k, i, e.target.value)} inputMode="decimal" className="w-28 rounded-md border border-cream-300 px-2 py-1 text-right text-[14px] tabular-nums focus:border-moss focus:outline-none" />
              <button aria-label={`Quitar ${it.nombre}`} onClick={() => onQuitar(k, i)} className="rounded p-1 text-ink-faint hover:bg-cream-100 hover:text-danger">
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-[13.5px] text-ink-faint">{VACIO[k]}</p>
      )}
      {abierta ? (
        <NuevaFila k={k} onCancelar={() => setAbierta(false)} onListo={(f) => { onAgregar(k, f); setAbierta(false) }} />
      ) : (
        <button onClick={() => setAbierta(true)} data-testid={`agregar-fila-${k}`} className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-moss-hover hover:underline">
          <Plus size={14} /> Agregar fila
        </button>
      )}
    </Tarjeta>
  )
}

function NuevaFila({ k, onListo, onCancelar }: { k: Clave; onListo: (f: FilaNueva) => void; onCancelar: () => void }) {
  const [nombre, setNombre] = useState('')
  const [monto, setMonto] = useState('')
  const [frecuencia, setFrecuencia] = useState<FilaNueva['frecuencia']>('mensual')
  const [categoria, setCategoria] = useState(CATEGORIAS_GASTO[0])
  const [fecha, setFecha] = useState('')
  const m = leerMonto(monto)
  const listo = nombre.trim() && m !== null && m > 0
  const deuda = k === 'porCobrar' || k === 'porPagar'
  const etiqueta = k === 'ingresos' ? 'Cliente o ingreso' : k === 'gastos' ? 'Concepto' : k === 'porCobrar' ? 'Quién te debe' : 'A quién le debes'
  const guardar = () => listo && onListo({ nombre: nombre.trim(), monto: m!, frecuencia, categoria, fecha })
  return (
    <div className="mt-3 grid gap-2 rounded-lg border border-cream-200 bg-cream-50 p-3 sm:grid-cols-2" data-testid={`nueva-fila-${k}`}>
      <Campo etiqueta={etiqueta}>
        <input className={claseInput} value={nombre} onChange={(e) => setNombre(e.target.value)} autoFocus />
      </Campo>
      <Campo etiqueta="Monto (USD)">
        <input className={claseInput} inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && guardar()} placeholder="0" />
      </Campo>
      {deuda ? (
        <Campo etiqueta="Fecha en que vence (opcional)">
          <input type="date" className={claseInput} value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </Campo>
      ) : (
        <Campo etiqueta="Cada cuánto">
          <select className={claseInput} value={frecuencia} onChange={(e) => setFrecuencia(e.target.value as FilaNueva['frecuencia'])}>
            <option value="mensual">Al mes</option>
            <option value="quincenal">Cada 15 días</option>
            <option value="semanal">A la semana</option>
            <option value="unica">Una sola vez</option>
          </select>
        </Campo>
      )}
      {k === 'gastos' && (
        <Campo etiqueta="Categoría">
          <select className={claseInput} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            {CATEGORIAS_GASTO.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Campo>
      )}
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <Boton onClick={guardar} disabled={!listo} data-testid={`guardar-fila-${k}`} icono={<Plus size={16} />}>
          Agregar
        </Boton>
        <Boton variante="secundario" onClick={onCancelar}>
          Cancelar
        </Boton>
      </div>
    </div>
  )
}

function Revision({ perfil, texto, aviso, onVolver, onCrear }: { perfil: PerfilHistoria; texto: string; aviso: string; onVolver: () => void; onCrear: (e: Empresa) => void }) {
  const [p, setP] = useState<PerfilHistoria>(perfil)
  const [saldo, setSaldo] = useState(perfil.saldoHoy !== null ? String(perfil.saldoHoy) : '')
  const quitar = <K extends 'ingresos' | 'gastos' | 'porCobrar' | 'porPagar'>(k: K, i: number) => setP((x) => ({ ...x, [k]: x[k].filter((_, j) => j !== i) }))
  const montoDe = <K extends 'ingresos' | 'gastos' | 'porCobrar' | 'porPagar'>(k: K, i: number, v: string) => {
    const n = leerMonto(v)
    if (n === null) return
    setP((x) => ({ ...x, [k]: x[k].map((it, j) => (j === i ? { ...it, monto: n } : it)) }))
  }
  const [extra, setExtra] = useState('')
  const [leyendo, setLeyendo] = useState(false)
  const [avisoExtra, setAvisoExtra] = useState('')
  const [textoTotal, setTextoTotal] = useState(texto)
  const agregar = async () => {
    const t = extra.trim()
    if (!t) return
    setLeyendo(true)
    let nuevo: PerfilHistoria | null = null
    const sample = await capacidad('sample')
    if (sample) {
      try {
        nuevo = normalizarPerfil(await sample.json(promptHistoria(t, hoyIso()), { modelTier: 'default', effort: 'low' }), 'claude')
      } catch {
        nuevo = null
      }
    }
    // Sin IA, «internet, 120 al mes» se lee como «internet de 120 al mes».
    if (!nuevo) nuevo = interpretarHistoriaReglas(t.replace(/,\s+(?=\$?\d)/g, ' de '), hoyIso())
    const { perfil: suma, agregados } = sumarPerfil(p, nuevo)
    setLeyendo(false)
    if (!agregados) {
      setAvisoExtra('No encontré un monto en eso. Prueba con algo como «Pagamos internet de 120 al mes» o «Café Sol nos debe 800 para el 10 de diciembre».')
      return
    }
    setP(suma)
    if (nuevo.saldoHoy !== null) setSaldo(String(nuevo.saldoHoy))
    setTextoTotal((x) => `${x}\n${t}`)
    setExtra('')
    setAvisoExtra(`Listo, agregué ${agregados === 1 ? '1 dato' : `${agregados} datos`}. Revísalos arriba.`)
  }
  const crear = () => {
    const s = leerMonto(saldo)
    onCrear(empresaDesdeHistoria({ ...p, saldoHoy: s }, hoyIso(), textoTotal))
  }
  const agregarFila = (k: Clave, fila: FilaNueva) =>
    setP((x) => {
      if (k === 'ingresos') return { ...x, ingresos: [...x.ingresos, { nombre: fila.nombre, monto: fila.monto, frecuencia: fila.frecuencia, dia: null, plazoDias: null }] }
      if (k === 'gastos') return { ...x, gastos: [...x.gastos, { concepto: fila.nombre, monto: fila.monto, categoria: fila.categoria, frecuencia: fila.frecuencia, dia: null }] }
      return { ...x, [k]: [...x[k], { nombre: fila.nombre, monto: fila.monto, fecha: fila.fecha || null }] }
    })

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
        <ListaRevision onQuitar={quitar} onMonto={montoDe} onAgregar={agregarFila} titulo="Lo que te entra" k="ingresos" items={p.ingresos.map((x) => ({ nombre: x.nombre, monto: x.monto, detalle: `${FREC[x.frecuencia]}${x.plazoDias ? ` · paga a ${x.plazoDias} días` : ''}` }))} />
        {p.ventasMensuales ? <p className="px-1 text-[13px] text-ink-soft">Ventas totales que mencionaste: {usd(p.ventasMensuales)} al mes. Lo que no asignaste a un cliente lo proyecto como «Otras ventas».</p> : null}
        <ListaRevision onQuitar={quitar} onMonto={montoDe} onAgregar={agregarFila} titulo="Lo que pagas" k="gastos" items={p.gastos.map((x) => ({ nombre: x.concepto, monto: x.monto, detalle: `${FREC[x.frecuencia]}${x.dia ? ` · el ${x.dia}` : ''} · ${x.categoria}` }))} />
        <ListaRevision onQuitar={quitar} onMonto={montoDe} onAgregar={agregarFila} titulo="Te deben" k="porCobrar" items={p.porCobrar.map((x) => ({ nombre: x.nombre, monto: x.monto, detalle: x.fecha ? conDia(x.fecha) : 'sin fecha' }))} />
        <ListaRevision onQuitar={quitar} onMonto={montoDe} onAgregar={agregarFila} titulo="Debes" k="porPagar" items={p.porPagar.map((x) => ({ nombre: x.nombre, monto: x.monto, detalle: x.fecha ? conDia(x.fecha) : 'sin fecha' }))} />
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
        <Tarjeta className="bg-white" data-testid="agregar-mas">
          <Eyebrow tono="faint">¿Se me pasó algo? Agrégalo aquí</Eyebrow>
          <p className="mt-1 text-[13.5px] text-ink-soft">Cuéntamelo con tus palabras, por voz o por texto: un cliente, un gasto, una factura que te deben o una que debes.</p>
          <div className="mt-3">
            <CajaVoz id="agregar-historia" filas={2} valor={extra} onCambio={setExtra} onEnter={agregar} placeholder="Ej.: También pagamos internet, 120 al mes. Café Sol nos debe 800 para el 10 de diciembre." />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Boton variante="secundario" onClick={agregar} disabled={!extra.trim() || leyendo} data-testid="agregar-dato" icono={<ArrowRight size={16} />}>
              {leyendo ? 'Leyendo…' : 'Agregar'}
            </Boton>
            {avisoExtra && <p className="text-[13px] text-ink-soft" role="status">{avisoExtra}</p>}
          </div>
        </Tarjeta>
        <div className="flex flex-wrap gap-3 pt-1">
          <Boton onClick={crear} icono={<ArrowRight size={16} />}>
            Crear mi flujo de caja
          </Boton>
          <Boton variante="secundario" onClick={onVolver} icono={<ArrowCounterClockwise size={16} />}>
            Empezar de nuevo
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

export function ModoDetallado({ empresa, onCambio, inicial = 'cobro' }: { empresa: Empresa; onCambio: (e: Empresa) => void; inicial?: FormaPregunta }) {
  const [frase, setFrase] = useState('')
  const [agregar, setAgregar] = useState<FormaPregunta>(inicial)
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
