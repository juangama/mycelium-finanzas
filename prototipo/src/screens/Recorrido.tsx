import { useEffect, useMemo, useRef, useState } from 'react'
import { Archive, ArrowCounterClockwise, ArrowLeft, ArrowRight, Bank, ChatsCircle, Check, CheckCircle, EnvelopeSimple, FilePdf, FolderSimple, Receipt, TrendDown, TrendUp, X } from '@phosphor-icons/react'
import { PanelBoveda } from '../components/Boveda'
import { HojaView } from '../components/Hoja'
import { Avatar, Badge, Boton, Eyebrow, SignalDot, cx } from '../components/ui'
import { proyectar, saldoAl } from '../engine/caja'
import { PERIODOS_DEMO, PERIODOS_HOJA, HOY } from '../demo/datos'
import { irAOperacion } from '../demo/operacion'
import { AVANCE_INICIAL, FUENTES, PASOS, estadoDemo, etapaDe, fuentesLeidas, hojaEnPaso, notasEnPaso, type Avance, type FuenteId, type Hablante, type Llegada } from '../demo/recorrido'
import { Lockup } from '../demo/Shell'
import { usd } from '../lib/dinero'
import { ir } from '../lib/ruta'
import { BORRADORES } from './Pantalla4'
import { ROLES } from './Pantalla2'

const COLCHON = 10000
const ICONO: Record<FuenteId, typeof Bank> = { extracto: Bank, contable: Receipt, correo: EnvelopeSimple, chat: ChatsCircle, carpeta: FolderSimple }
const NOMBRE_FUENTE: Record<FuenteId, string> = Object.fromEntries(FUENTES.map((f) => [f.id, f.nombre])) as Record<FuenteId, string>
const CLAVE = 'mycelium-recorrido-vela'

/** Qué decisiones ya se tomaron hasta el paso `i` (las que vienen después aún no existen). */
function avanceHasta(i: number, a: Avance): Avance {
  return { enviados: a.enviados, perfil: a.perfil && i >= 0, cobro: a.cobro && i >= 6, decision: a.decision && i >= 7, revision: a.revision && i >= 8 }
}

function numeros(i: number, a: Avance) {
  const h = hojaEnPaso(etapaDe(i, a), avanceHasta(i, a))
  const r = proyectar(h, PERIODOS_DEMO)
  return { saldo: saldoAl(h, HOY), cierre: r[1].saldoFinal, filas: h.movimientos.length + h.programados.length + h.porCobrar.length, conCuenta: h.cuentas.length > 0 }
}

function leerSesion(): { paso: number; avance: Avance } {
  try {
    const t = sessionStorage.getItem(CLAVE)
    if (t) {
      const v = JSON.parse(t)
      if (v?.avance?.enviados) return v
    }
  } catch {
    /* sin almacenamiento */
  }
  return { paso: 0, avance: AVANCE_INICIAL }
}

export function Recorrido() {
  const inicial = leerSesion()
  const [paso, setPaso] = useState(inicial.paso)
  const [avance, setAvance] = useState<Avance>(inicial.avance)
  const [boveda, setBoveda] = useState(false)
  const [hojaAbierta, setHojaAbierta] = useState(false)
  const linea = useRef<HTMLDivElement>(null)
  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify({ paso, avance }))
    } catch {
      /* sin almacenamiento */
    }
  }, [paso, avance])
  useEffect(() => {
    const el = linea.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [paso, avance])

  const actual = PASOS[paso]
  const etapa = etapaDe(paso, avance)
  const hoja = useMemo(() => hojaEnPaso(etapa, avance), [etapa, avance])
  const notas = notasEnPaso(etapa, avance)
  const n = numeros(paso, avance)
  const nPrevio = paso > 0 ? numeros(paso - 1, avance) : n
  const pendiente = (!!actual.envio && !avance.enviados.includes(paso)) || (actual.interaccion === 'perfil' && !avance.perfil) || (actual.interaccion === 'cobro' && !avance.cobro) || (actual.interaccion === 'decision' && !avance.decision)
  const nuevasFilas = useMemo(() => {
    if (paso === 0) return []
    const antes = hojaEnPaso(etapaDe(paso - 1, avance), avanceHasta(paso - 1, avance))
    const ids = (h: typeof hoja) => new Set([...h.programados.map((x) => x.id), ...h.porCobrar.filter((c) => c.certeza === 'confirmado' || c.certeza === 'probable').map((x) => x.id)])
    const a = ids(antes)
    return [...ids(hoja)].filter((x) => !a.has(x))
  }, [paso, avance, hoja])
  const enviar = (i: number) => setAvance((a) => ({ ...a, enviados: [...a.enviados, i], perfil: a.perfil || i === 0 }))

  const reiniciar = () => {
    setPaso(0)
    setAvance(AVANCE_INICIAL)
  }

  return (
    <div className="min-h-screen bg-cream-50">
      <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream-50/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 md:px-6">
          <button onClick={() => ir('/')} aria-label="Inicio">
            <Lockup />
          </button>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint lg:inline">Demo guiada · Vela Industrial · lun 16 nov</span>
          <ol className="order-3 flex w-full gap-1 overflow-x-auto md:order-none md:mx-auto md:w-auto" aria-label="Pasos de la demo">
            {PASOS.map((p, i) => (
              <li key={p.titulo}>
                <button
                  onClick={() => i <= paso && setPaso(i)}
                  disabled={i > paso}
                  title={`${p.capitulo} · ${p.titulo}`}
                  aria-current={i === paso ? 'step' : undefined}
                  className={cx('h-7 min-w-7 rounded-full px-2 font-mono text-[11px] transition-colors', i === paso ? 'bg-moss text-cream-50' : i < paso ? 'bg-moss-wash text-moss-hover hover:bg-moss-light/40' : 'bg-cream-100 text-ink-faint')}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <button onClick={reiniciar} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-[13px] text-ink-soft hover:text-ink" title="Empezar de nuevo">
              <ArrowCounterClockwise size={16} />
            </button>
            <button onClick={() => setBoveda(true)} data-testid="boton-boveda" className="inline-flex items-center gap-1.5 rounded-lg border border-cream-300 bg-white px-3 py-2 text-[13px] text-ink hover:border-moss">
              <Archive size={16} /> Bóveda ({notas.length})
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1440px] gap-5 px-4 pb-16 pt-5 md:px-6 grid-cols-[minmax(0,1fr)] lg:grid-cols-[210px_minmax(0,1fr)_400px]">
        {/* 1. De dónde llega la información */}
        <aside className="order-2 min-w-0 space-y-4 lg:order-none lg:sticky lg:top-20 lg:self-start" aria-label="Fuentes">
          <div className="rounded-xl border border-cream-200 bg-cream-100 p-4">
            <Eyebrow>1 · Lo que Martín comparte</Eyebrow>
            <ul className="mt-3 space-y-2" data-testid="fuentes">
              {FUENTES.map((f) => {
                const Icono = ICONO[f.id]
                const leyendo = !!actual.llega?.some((l) => l.fuente === f.id) && avance.enviados.includes(paso)
                const leida = fuentesLeidas(etapa).includes(f.id)
                const conectada = leida
                return (
                  <li key={f.id} className={cx('flex items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors', leyendo ? 'border-teal-signal bg-teal-wash/60' : leida ? 'border-moss-light bg-white' : 'border-cream-200 bg-cream-50')}>
                    <Icono size={18} className={leyendo ? 'text-teal-text' : leida ? 'text-moss' : 'text-ink-faint'} />
                    <div className="min-w-0 flex-1">
                      <p className={cx('text-[13px] font-medium', conectada ? 'text-ink' : 'text-ink-faint')}>{f.nombre}</p>
                      <p className="text-[11px] text-ink-faint">{leyendo ? 'Reishi lo está leyendo' : leida ? 'Ya lo compartió' : 'Todavía no'}</p>
                    </div>
                    {leyendo ? <SignalDot /> : leida ? <Check size={14} className="text-moss" /> : null}
                  </li>
                )
              })}
            </ul>
          </div>
          <div className="rounded-xl border border-moss-light bg-white p-4" data-testid="idea-paso">
            <Eyebrow tono="faint">Qué estás viendo</Eyebrow>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink">{actual.idea}</p>
          </div>
        </aside>

        {/* 2. Qué entiende Reishi */}
        <section className="order-1 flex min-w-0 flex-col overflow-hidden rounded-2xl border border-cream-300 bg-white lg:order-none" aria-label="Conversación">
          <div className="border-b border-cream-200 px-4 py-3">
            <Eyebrow>2 · Qué entiende Reishi</Eyebrow>
            <p className="mt-0.5 font-display text-[17px] font-semibold text-ink">
              {actual.capitulo} · {actual.titulo}
            </p>
          </div>
          <div ref={linea} className="flex-1 space-y-4 overflow-y-auto px-4 py-5" style={{ maxHeight: 'min(70vh, 760px)', minHeight: 460 }} data-testid="linea">
            {PASOS.slice(0, paso + 1).map((p, i) => (
              <div key={p.titulo} className="space-y-3">
                <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">
                  <span className="h-px flex-1 bg-cream-200" />
                  {i + 1} · {p.capitulo} · {p.titulo}
                  <span className="h-px flex-1 bg-cream-200" />
                </p>
                {p.antes?.map((m, j) => <Burbuja key={`a${j}`} de={m.de} texto={m.texto} />)}
                {p.envio && !avance.enviados.includes(i) && i === paso && <Compositor texto={p.envio.texto} adjuntos={p.llega} boton={p.envio.boton} onEnviar={() => enviar(i)} />}
                {p.envio && avance.enviados.includes(i) && <EnvioMartin texto={p.envio.texto} adjuntos={p.llega} />}
                {(!p.envio || avance.enviados.includes(i)) && p.mensajes.map((m, j) => (
                  <Burbuja key={j} de={m.de} texto={m.texto} />
                ))}
                {(!p.envio || avance.enviados.includes(i)) && p.interaccion && (
                  <Interaccion
                    tipo={p.interaccion}
                    activa={i === paso}
                    avance={avance}
                    onAvance={(x) => setAvance((a) => ({ ...a, ...x }))}
                  />
                )}
                {p.despues && hecho(p.interaccion, avance) && p.despues.map((m, j) => <Burbuja key={`d${j}`} de={m.de} texto={m.texto} />)}
                <CambioPaso i={i} avance={avance} />
                {i === PASOS.length - 1 && <Resumen avance={avance} />}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-cream-200 bg-cream-50 px-4 py-3">
            <Boton variante="secundario" disabled={paso === 0} onClick={() => setPaso((p) => p - 1)} icono={<ArrowLeft size={16} />}>
              Anterior
            </Boton>
            <span className="flex-1 text-center font-mono text-[11px] text-ink-faint">
              Paso {paso + 1} de {PASOS.length}
            </span>
            {paso < PASOS.length - 1 ? (
              <Boton disabled={pendiente} onClick={() => setPaso((p) => p + 1)} data-testid="siguiente" icono={<ArrowRight size={16} />}>
                {pendiente ? (actual.envio && !avance.enviados.includes(paso) ? 'Comparte arriba para seguir' : 'Responde arriba para seguir') : `Siguiente: ${PASOS[paso + 1].titulo}`}
              </Boton>
            ) : (
              <Boton onClick={() => irAOperacion(estadoDemo(avance), COLCHON)} data-testid="ir-operacion" icono={<ArrowRight size={16} />}>
                Empezar la operación diaria
              </Boton>
            )}
          </div>
        </section>

        {/* 3. Lo que se construye */}
        <aside className="order-3 min-w-0 space-y-4 lg:sticky lg:top-20 lg:self-start" aria-label="Lo que se construye">
          <div className="rounded-xl border border-cream-200 bg-cream-100 p-4" data-testid="construye">
            <Eyebrow>3 · Lo que se construye</Eyebrow>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Numero etiqueta="Saldo hoy" valor={n.conCuenta ? n.saldo : null} antes={nPrevio.conCuenta ? nPrevio.saldo : null} />
              <Numero etiqueta="Cierre 30 nov" valor={n.conCuenta ? n.cierre : null} antes={nPrevio.conCuenta ? nPrevio.cierre : null} colchon />
            </div>
            <p className="mt-2 text-[11.5px] text-ink-faint">Colchón: {avance.perfil ? usd(COLCHON) : 'sin definir'} · {fuentesLeidas(etapa).length} de 5 fuentes compartidas · {n.filas} filas en la hoja</p>
          </div>
          <div className="overflow-hidden rounded-xl border border-cream-200 bg-white">
            <div className="flex items-center justify-between px-3 py-2">
              <Eyebrow tono="faint">Hoja de caja</Eyebrow>
              {n.conCuenta && (
                <button onClick={() => setHojaAbierta(true)} className="text-[12px] text-moss-hover hover:underline">
                  Ver completa
                </button>
              )}
            </div>
            {n.conCuenta ? (
              <HojaView hoja={hoja} periodos={PERIODOS_DEMO} compacta alto={360} nuevas={nuevasFilas} />
            ) : (
              <p className="px-3 pb-4 text-[13px] text-ink-soft">Vacía. Nace cuando Martín comparta su saldo.</p>
            )}
          </div>
          <div className="rounded-xl border border-cream-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <Eyebrow tono="faint">Bóveda · {notas.length} notas</Eyebrow>
              <button onClick={() => setBoveda(true)} className="text-[12px] text-moss-hover hover:underline">
                Abrir
              </button>
            </div>
            <ul className="mt-2 space-y-1.5">
              {notas.length === 0 && <li className="text-[12.5px] text-ink-faint">Todavía vacía.</li>}
              {notas.map((x) => (
                <li key={x.ruta} className="flex items-center gap-2 text-[12.5px] text-ink">
                  <Badge variante={x.etiqueta === 'Contradicción' ? 'contradiccion' : x.etiqueta === 'Probable' ? 'probable' : 'confirmado'} className="shrink-0 px-1.5 text-[9.5px]">
                    {x.etiqueta}
                  </Badge>
                  <span className="truncate">{x.titulo}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </main>

      {hojaAbierta && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/30 p-4" role="dialog" aria-modal="true" aria-label="Hoja de caja completa">
          <div className="w-full max-w-6xl rounded-xl bg-cream-50 p-3 shadow-2xl">
            <div className="mb-2 flex justify-end">
              <button onClick={() => setHojaAbierta(false)} className="rounded-md p-1.5 text-ink-soft hover:bg-cream-100" aria-label="Cerrar">
                <X size={20} />
              </button>
            </div>
            <HojaView hoja={hoja} periodos={PERIODOS_HOJA} alto={560} nuevas={nuevasFilas} />
          </div>
        </div>
      )}
      <PanelBoveda notas={notas} hoy={HOY} abierto={boveda} onCerrar={() => setBoveda(false)} />
    </div>
  )
}

function hecho(t: string | undefined, a: Avance) {
  if (t === 'perfil') return a.perfil
  if (t === 'cobro') return a.cobro
  if (t === 'decision') return a.decision
  if (t === 'revision') return a.revision
  return false
}

const PERSONAJE: Record<Exclude<Hablante, 'Martín'>, 'Myko' | 'Amanita' | 'Reishi' | 'Bolete' | 'Maitake'> = { Myko: 'Myko', Amanita: 'Amanita', Reishi: 'Reishi', Bolete: 'Bolete', Maitake: 'Maitake' }

function Burbuja({ de, texto }: { de: Hablante; texto: string }) {
  if (de === 'Martín')
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-tr-sm bg-moss px-4 py-2.5 text-[14.5px] leading-relaxed text-cream-50">{texto}</p>
      </div>
    )
  return (
    <div className="flex animate-fadeUp gap-2">
      <Avatar nombre={PERSONAJE[de]} size={30} className="mt-0.5" />
      <div className="min-w-0 max-w-[88%]">
        <p className="mb-0.5 text-[11.5px] font-medium text-ink-soft">{de}</p>
        <p className="rounded-2xl rounded-tl-sm bg-cream-100 px-4 py-2.5 text-[14.5px] leading-relaxed text-ink">{texto}</p>
      </div>
    </div>
  )
}

function Adjuntos({ adjuntos }: { adjuntos?: Llegada[] }) {
  if (!adjuntos?.length) return null
  return (
    <div className="mt-2 space-y-2">
      {adjuntos.map((l) => (
        <TarjetaLlegada key={l.titulo} l={l} />
      ))}
    </div>
  )
}

function Compositor({ texto, adjuntos, boton, onEnviar }: { texto: string; adjuntos?: Llegada[]; boton: string; onEnviar: () => void }) {
  return (
    <div className="ml-auto max-w-[88%] rounded-2xl border-2 border-dashed border-moss bg-moss-wash/30 p-3" data-testid="compositor">
      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-moss">Martín va a compartir</p>
      <p className="mt-1 text-[14px] text-ink">{texto}</p>
      <Adjuntos adjuntos={adjuntos} />
      <Boton className="mt-3" onClick={onEnviar} data-testid="enviar-a-reishi" icono={<ArrowRight size={16} />}>
        {boton}
      </Boton>
    </div>
  )
}

function EnvioMartin({ texto, adjuntos }: { texto: string; adjuntos?: Llegada[] }) {
  return (
    <div className="ml-auto max-w-[88%] animate-fadeUp">
      <p className="mb-0.5 text-right text-[11.5px] font-medium text-ink-soft">Martín</p>
      <div className="rounded-2xl rounded-tr-sm bg-moss px-4 py-2.5 text-[14.5px] leading-relaxed text-cream-50">
        {texto}
        <Adjuntos adjuntos={adjuntos} />
      </div>
    </div>
  )
}

function TarjetaLlegada({ l }: { l: Llegada }) {
  const Icono = ICONO[l.fuente]
  return (
    <div className="rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-left" data-testid="llegada">
      <p className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-teal-text">
        <Icono size={14} /> {NOMBRE_FUENTE[l.fuente]} · {l.cuando}
      </p>
      <p className="mt-1 text-[13.5px] font-medium text-ink">
        {l.titulo}
        {l.de && <span className="font-normal text-ink-soft"> · {l.de}</span>}
      </p>
      <ul className="mt-1 space-y-0.5 font-mono text-[12px] text-ink-soft">
        {l.lineas.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  )
}

function CambioPaso({ i, avance }: { i: number; avance: Avance }) {
  if (i === 0) return null
  const a = numeros(i - 1, avance)
  const b = numeros(i, avance)
  const filas: { e: string; x: number | null; y: number }[] = []
  if (b.conCuenta && (!a.conCuenta || a.saldo !== b.saldo)) filas.push({ e: 'Saldo hoy', x: a.conCuenta ? a.saldo : null, y: b.saldo })
  if (b.conCuenta && (!a.conCuenta || a.cierre !== b.cierre)) filas.push({ e: 'Cierre del 30 nov', x: a.conCuenta ? a.cierre : null, y: b.cierre })
  if (!filas.length) return null
  return (
    <div className="ml-9 max-w-[88%] rounded-xl border border-teal-signal/70 bg-teal-wash/40 px-3 py-2" data-testid="cambios">
      <p className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-teal-text">
        <SignalDot /> Así cambió tu caja
      </p>
      {filas.map((f) => {
        const d = f.x === null ? null : f.y - f.x
        return (
          <p key={f.e} className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
            <span className="w-32 text-ink-soft">{f.e}</span>
            {f.x !== null && <span className="tabular-nums text-ink-faint line-through decoration-ink-faint/40">{usd(f.x)}</span>}
            {f.x !== null && <ArrowRight size={11} className="self-center text-ink-faint" />}
            <span className={cx('font-medium tabular-nums', f.y < 0 ? 'text-danger' : f.y < COLCHON * 1.02 ? 'text-gold' : 'text-ink')}>{usd(f.y)}</span>
            {d !== null && d !== 0 && (
              <span className={cx('inline-flex items-center gap-0.5 tabular-nums', d > 0 ? 'text-moss-hover' : 'text-danger')}>
                {d > 0 ? <TrendUp size={12} /> : <TrendDown size={12} />}
                {usd(d, { signo: true })}
              </span>
            )}
          </p>
        )
      })}
    </div>
  )
}

function Numero({ etiqueta, valor, antes, colchon }: { etiqueta: string; valor: number | null; antes: number | null; colchon?: boolean }) {
  const d = valor !== null && antes !== null ? valor - antes : 0
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-faint">{etiqueta}</p>
      <p key={valor ?? 'x'} className={cx('animate-fadeUp font-display text-[22px] font-semibold leading-tight tabular-nums', valor === null ? 'text-ink-faint' : valor < 0 ? 'text-danger' : colchon && valor < COLCHON * 1.02 ? 'text-gold' : 'text-ink')}>
        {valor === null ? '$0' : usd(valor)}
      </p>
      {valor === null && <p className="text-[11.5px] text-ink-faint">Aún sin datos</p>}
      {d !== 0 && <p className={cx('text-[11.5px] tabular-nums', d > 0 ? 'text-moss-hover' : 'text-danger')}>{usd(d, { signo: true })} en este paso</p>}
    </div>
  )
}

function Interaccion({ tipo, activa, avance, onAvance }: { tipo: string; activa: boolean; avance: Avance; onAvance: (x: Partial<Avance>) => void }) {
  const [rol, setRol] = useState(1)
  const [modelo, setModelo] = useState<keyof typeof BORRADORES>('Claude')
  const [eligioA, setEligioA] = useState(false)

  if (tipo === 'perfil') {
    return null
  }
  if (tipo === '__perfil_viejo') {
    if (avance.perfil) return null
    return (
      <div className="ml-9 flex flex-wrap gap-2">
        <Boton disabled={!activa} onClick={() => onAvance({ perfil: true })} icono={<Check size={16} />} data-testid="confirmar-perfil">
          Sí, así es · colchón de $10,000
        </Boton>
      </div>
    )
  }
  if (tipo === 'permisos') {
    const r = ROLES[rol]
    return (
      <div className="ml-9 max-w-[88%] rounded-xl border border-cream-200 bg-cream-50 p-3">
        <div className="flex flex-wrap gap-1.5">
          {ROLES.map((x, i) => (
            <button key={x.nombre} onClick={() => setRol(i)} className={cx('rounded-full border px-2.5 py-1 text-[12.5px]', rol === i ? 'border-moss bg-moss text-cream-50' : 'border-cream-300 bg-white text-ink-soft hover:border-moss')}>
              {x.nombre}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-ink">
          <span className="font-medium text-moss-hover">Ve: </span>
          {r.ve}
        </p>
        <p className="mt-1 text-[13px] text-ink-soft">
          <span className="font-medium">No ve: </span>
          {r.oculto}
        </p>
      </div>
    )
  }
  if (tipo === 'cobro') {
    return (
      <div className="ml-9 max-w-[88%] space-y-2 rounded-xl border border-cream-300 bg-white p-3" data-testid="borrador-cobro">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-faint">Redactar con:</span>
          {(Object.keys(BORRADORES) as (keyof typeof BORRADORES)[]).map((m) => (
            <button key={m} disabled={avance.cobro} onClick={() => setModelo(m)} className={cx('rounded-full border px-2.5 py-0.5 text-[12px]', modelo === m ? 'border-moss bg-moss text-cream-50' : 'border-cream-300 text-ink-soft')}>
              {m}
            </button>
          ))}
        </div>
        <p className="text-[12.5px] text-ink-soft">
          Para: laura.gomez@nortepack.com · Adjunto: <FilePdf size={13} className="inline text-danger" /> Nota-Entrega-Lote-4B.pdf <CheckCircle size={13} weight="fill" className="inline text-moss" />
        </p>
        <p className="whitespace-pre-wrap rounded-lg bg-cream-50 p-3 text-[13.5px] leading-relaxed text-ink" data-testid="borrador">{BORRADORES[modelo].texto}</p>
        {!avance.cobro && (
          <Boton disabled={!activa} onClick={() => onAvance({ cobro: true })} icono={<EnvelopeSimple size={16} />}>
            Guardar en mis borradores
          </Boton>
        )}
      </div>
    )
  }
  if (tipo === 'decision') {
    if (avance.decision) return null
    return (
      <div className="ml-9 grid max-w-[88%] gap-2 sm:grid-cols-2" data-testid="escenarios">
        <div className={cx('rounded-xl border p-3', eligioA ? 'border-danger bg-danger-wash/40' : 'border-cream-300 bg-white')}>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-faint">A · Pagar hoy</p>
          <p className="font-display text-[22px] font-semibold text-danger">$3,300</p>
          <p className="text-[12.5px] text-ink-soft">Cierre 30 nov, $6,700 bajo el colchón. Si Almena se atrasa: -$8,300.</p>
          <Boton variante="secundario" className="mt-2 py-1.5" disabled={!activa} onClick={() => setEligioA(true)}>
            Pagar hoy
          </Boton>
          {eligioA && <p className="mt-2 text-[12.5px] text-danger">Con este camino la nómina del 30 queda en riesgo. Maitake no te frena, pero te muestra el número.</p>}
        </div>
        <div className="rounded-xl border-2 border-moss bg-white p-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-moss">B · Pagar el jueves 19</p>
          <p className="font-display text-[22px] font-semibold text-moss-hover">$17,500</p>
          <p className="text-[12.5px] text-ink-soft">Cierre 30 nov, $7,500 sobre el colchón. Máquina reparada el viernes 20.</p>
          <Boton className="mt-2 py-1.5" disabled={!activa || !avance.cobro} onClick={() => onAvance({ decision: true })} data-testid="elegir-b">
            Pagar el jueves 19
          </Boton>
        </div>
      </div>
    )
  }
  if (tipo === 'revision') {
    if (avance.revision) return null
    return (
      <div className="ml-9">
        <Boton variante="secundario" disabled={!activa} onClick={() => onAvance({ revision: true })}>
          Marcar en revisión con Clara
        </Boton>
      </div>
    )
  }
  return null
}

function Resumen({ avance }: { avance: Avance }) {
  const h = hojaEnPaso(PASOS.length - 1, avance)
  const notas = notasEnPaso(PASOS.length - 1, avance)
  const items = [
    { n: '5', t: 'cosas que Martín compartió, sin dar acceso a nada' },
    { n: String(h.movimientos.length + h.programados.length + h.porCobrar.length), t: 'filas en la hoja de caja, cada una con su fuente' },
    { n: String(notas.length), t: 'notas en la bóveda, con confianza y vigencia' },
    { n: '$14,200', t: 'destrabados de NortePack con un borrador' },
    { n: avance.decision ? '1' : '0', t: 'decisión guardada para revisar cómo salió' },
    { n: '$17,500', t: 'de cierre en noviembre, frente a -$1,500 con solo el sistema contable' },
  ]
  return (
    <div className="ml-9 grid max-w-[88%] gap-2 sm:grid-cols-2" data-testid="resumen">
      {items.map((x) => (
        <div key={x.t} className="rounded-xl border border-moss-light bg-moss-wash/40 p-3">
          <p className="font-display text-[22px] font-semibold text-moss-hover">{x.n}</p>
          <p className="text-[12.5px] text-ink">{x.t}</p>
        </div>
      ))}
    </div>
  )
}
