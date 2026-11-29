import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Archive, ArrowDown, ArrowRight, CalendarPlus, CaretDown, Check, Lightning, PaperPlaneRight, Trash, TrendDown, TrendUp } from '@phosphor-icons/react'
import { PanelBoveda } from '../components/Boveda'
import { HojaView } from '../components/Hoja'
import { Avatar, Boton, Eyebrow, SignalDot, Tarjeta, cx } from '../components/ui'
import { proyectar, saldoAl, semanas, totalPorCobrar } from '../engine/caja'
import { capacidad, mensajeError } from '../ia/claude'
import { usd } from '../lib/dinero'
import { conDia, corta, lunesDe, sumarDias } from '../lib/fechas'
import { CajaVoz } from './CajaVoz'
import { TuCamino } from './Camino'
import { aplicarAcciones, describirAccion, ideasClaras, interpretarDiarioReglas, normalizarAcciones, posponer, preguntasDeHoy, promptDiario, promptPregunta, type Accion } from './diario'
import { Marco, ModoDetallado } from './MiEmpresa'
import { alertas, clonar, decir, pasarDia, type Cambio, type Empresa, type FormaPregunta, type MensajeChat } from './logica'

// ---------- Números clave y cómo cambian ----------

interface Metricas {
  saldo: number
  minimo: number
  semanaMinimo: string
  fin: number
  cobrar: number
}

function metricas(e: Empresa): Metricas {
  const h = e.hoja
  const res = proyectar(h, semanas(lunesDe(h.hoy), sumarDias(lunesDe(h.hoy), 7 * 7 + 6)))
  const min = res.reduce((a, b) => (b.saldoFinal < a.saldoFinal ? b : a), res[0])
  return { saldo: saldoAl(h, sumarDias(h.hoy, 1)), minimo: min.saldoFinal, semanaMinimo: min.periodo.desde, fin: res[res.length - 1].saldoFinal, cobrar: totalPorCobrar(h).total }
}

function diferencias(a: Metricas, b: Metricas): Cambio[] {
  const c: Cambio[] = []
  const add = (etiqueta: string, x: number, y: number) => Math.abs(x - y) >= 1 && c.push({ etiqueta, antes: x, despues: y })
  add('Saldo hoy', a.saldo, b.saldo)
  add('Por cobrar', a.cobrar, b.cobrar)
  return c
}

/** Aplica un cambio a la empresa, deja el mensaje de la persona en la conversación y anota cómo cambiaron los números. */
function conConversacion(antes: Empresa, despues: Empresa, textoPersona?: string): Empresa {
  const n = clonar(despues)
  if (textoPersona) n.chat.splice(Math.min(antes.chat.length, n.chat.length), 0, { id: `tu-${Date.now()}`, de: 'Tú', texto: textoPersona, fecha: n.hoja.hoy })
  const cambios = diferencias(metricas(antes), metricas(n))
  if (cambios.length) {
    const ultimo = n.chat.length > antes.chat.length ? [...n.chat].reverse().find((m) => m.de === 'Reishi') : undefined
    if (ultimo && n.chat.indexOf(ultimo) >= antes.chat.length) ultimo.cambios = cambios
    else {
      decir(n, 'Reishi', 'Tus números se movieron.')
      n.chat[n.chat.length - 1].cambios = cambios
    }
  }
  return n
}

// ---------- Tablero centrado en la conversación ----------

export function TableroChat({ empresa, onCambio, onBorrar }: { empresa: Empresa; onCambio: (e: Empresa) => void; onBorrar: () => void }) {
  const h = empresa.hoja
  const [boveda, setBoveda] = useState(false)
  const [detalle, setDetalle] = useState(false)
  const [proyeccion, setProyeccion] = useState(false)
  const [formaInicial, setFormaInicial] = useState<FormaPregunta>('cobro')
  const cerrarBoveda = useCallback(() => setBoveda(false), [])
  const detalleRef = useRef<HTMLDivElement>(null)
  const m = metricas(empresa)

  const verDetalle = (forma?: FormaPregunta) => {
    if (forma) {
      setFormaInicial(forma)
      setDetalle(true)
    }
    setTimeout(() => detalleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  return (
    <Marco
      derecha={
        <>
          <span className="rounded-full bg-moss-wash px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-moss-hover" data-testid="dia-actual">
            Día {empresa.dia} · {conDia(h.hoy)}
          </span>
          <button onClick={() => onCambio(pasarDia(empresa))} data-testid="pasar-dia" className="inline-flex items-center gap-1.5 rounded-lg border border-cream-300 bg-white px-3 py-2 text-[13px] text-ink hover:border-moss">
            <CalendarPlus size={16} /> Pasar al día siguiente
          </button>
          <button onClick={() => setBoveda(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-cream-300 bg-white px-3 py-2 text-[13px] text-ink hover:border-moss">
            <Archive size={16} /> Bóveda ({empresa.notas.length})
          </button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Chat empresa={empresa} onCambio={onCambio} onVerDetalle={verDetalle} />

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start" aria-label="Pulso de tu caja">
          <Tarjeta className="bg-white p-4" data-testid="pulso">
            <Eyebrow tono="faint">Pulso de tu caja</Eyebrow>
            <dl className="mt-3 space-y-3">
              <Pulso etiqueta="Saldo hoy" valor={m.saldo} />
              {proyeccion && <Pulso etiqueta={`Punto más bajo · sem. ${corta(m.semanaMinimo)}`} valor={m.minimo} alerta={m.minimo < h.colchon} nota={m.minimo < h.colchon ? `Bajo tu colchón de ${usd(h.colchon)}` : `${usd(m.minimo - h.colchon)} sobre el colchón`} />}
              {proyeccion && <Pulso etiqueta="En 8 semanas" valor={m.fin} nota={m.fin >= m.saldo ? 'Tu caja crece' : 'Tu caja se reduce'} />}
            </dl>
            <button onClick={() => setProyeccion((v) => !v)} data-testid="ver-proyeccion" className="mt-3 block text-left text-[12.5px] text-moss-hover hover:underline">
              {proyeccion ? 'Ocultar la proyección' : 'Ver punto más bajo y proyección a 8 semanas'}
            </button>
            <button onClick={() => verDetalle()} className="mt-2 inline-flex items-center gap-1 text-[12.5px] text-moss-hover hover:underline">
              Ver tus números en detalle <ArrowDown size={12} />
            </button>
          </Tarjeta>
          <TuCamino empresa={empresa} onCambio={(e) => onCambio(conConversacion(empresa, e))} />
        </aside>
      </div>

      <section ref={detalleRef} id="detalle" className="mt-14 scroll-mt-20 space-y-4 border-t border-cream-200 pt-8" aria-label="Tus números en detalle">
        <div>
          <Eyebrow>Tus números en detalle</Eyebrow>
          <h2 className="mt-1 font-display text-[24px] font-semibold text-ink">{h.empresa}</h2>
          <p className="text-[13.5px] text-ink-soft">Todo lo que Reishi anotó a partir de la conversación, con la fuente de cada número.</p>
        </div>
        <IdeasClaras empresa={empresa} />
        <HojaView hoja={h} periodos={semanas(lunesDe(h.hoy) > lunesDe(empresa.creada) ? sumarDias(lunesDe(h.hoy), -7) : lunesDe(h.hoy), sumarDias(lunesDe(h.hoy), 7 * 7 + 6))} nuevas={empresa.nuevas} alto={520} />
        <div className="rounded-xl border border-cream-200">
          <button onClick={() => setDetalle((d) => !d)} aria-expanded={detalle} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[14px] text-ink-soft hover:text-ink">
            <CaretDown size={14} className={cx('transition-transform', detalle && 'rotate-180')} />
            Modo detallado: subir extracto (PDF o CSV), formularios y frase rápida
          </button>
          {detalle && <ModoDetallado key={formaInicial} empresa={empresa} onCambio={(e) => onCambio(conConversacion(empresa, e))} inicial={formaInicial} />}
        </div>
        {empresa.historia && (
          <details className="rounded-xl border border-cream-200 px-4 py-3 text-[13px] text-ink-soft">
            <summary className="cursor-pointer">La historia con la que empezamos</summary>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink">{empresa.historia.texto}</p>
          </details>
        )}
        <Borrar onBorrar={onBorrar} />
      </section>
      <PanelBoveda notas={empresa.notas} hoy={h.hoy} abierto={boveda} onCerrar={cerrarBoveda} titulo={`Bóveda de ${h.empresa}`} />
    </Marco>
  )
}

function Pulso({ etiqueta, valor, nota, alerta }: { etiqueta: string; valor: number; nota?: string; alerta?: boolean }) {
  return (
    <div>
      <dt className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-faint">{etiqueta}</dt>
      <dd className={cx('font-display text-[22px] font-semibold leading-tight tabular-nums', alerta ? (valor < 0 ? 'text-danger' : 'text-gold') : 'text-ink')}>{usd(valor)}</dd>
      {nota && <dd className="text-[12px] text-ink-soft">{nota}</dd>}
    </div>
  )
}

// ---------- La conversación ----------

interface Propuesta {
  texto: string
  acciones: Accion[]
  activas: boolean[]
  respuesta: string
  aviso: string
}

function Chat({ empresa, onCambio, onVerDetalle }: { empresa: Empresa; onCambio: (e: Empresa) => void; onVerDetalle: (f?: FormaPregunta) => void }) {
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState<string | null>(null)
  const [respuestaEnCurso, setRespuestaEnCurso] = useState('')
  const [propuesta, setPropuesta] = useState<Propuesta | null>(null)
  const [conClaude, setConClaude] = useState(false)
  const ctl = useRef<AbortController | null>(null)
  const lista = useRef<HTMLDivElement>(null)
  const rapidas = preguntasDeHoy(empresa)
  useEffect(() => {
    capacidad('sample').then((s) => setConClaude(!!s))
  }, [])

  const mensajes = useMemo<MensajeChat[]>(() => {
    const chat = empresa.chat.slice(-80)
    if (empresa.historia && empresa.chat[0]?.de !== 'Tú' && chat[0] === empresa.chat[0]) return [{ id: 'historia', de: 'Tú', texto: empresa.historia.texto, fecha: empresa.creada }, ...chat]
    return chat
  }, [empresa])

  useEffect(() => {
    const el = lista.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [mensajes.length, pensando, propuesta, respuestaEnCurso, rapidas.length])

  const enviar = async (entrada?: string) => {
    const t = (entrada ?? texto).trim()
    if (!t || pensando) return
    setTexto('')
    setPensando(t)
    const sample = await capacidad('sample')
    const esPregunta = /^¿/.test(t) || /\?\s*$/.test(t)
    if (esPregunta) {
      let respuesta = ''
      if (sample) {
        ctl.current = new AbortController()
        try {
          const r = await sample(promptPregunta(t, empresa), { signal: ctl.current.signal, cache: false, onText: ({ text }: { text: string }) => setRespuestaEnCurso(text) })
          respuesta = r.text
        } catch (e) {
          respuesta = (e as { text?: string }).text || ''
          if ((e as { code?: string }).code === 'cancelled') respuesta ||= 'Detuve la respuesta.'
        }
      }
      if (!respuesta) respuesta = respuestaSinIA(empresa)
      const n = clonar(empresa)
      n.chat.push({ id: `tu-${Date.now()}`, de: 'Tú', texto: t, fecha: n.hoja.hoy })
      decir(n, 'Reishi', respuesta)
      setRespuestaEnCurso('')
      setPensando(null)
      onCambio(n)
      return
    }
    let r: { acciones: Accion[]; respuesta: string } | null = null
    let aviso = ''
    if (sample) {
      ctl.current = new AbortController()
      try {
        r = normalizarAcciones(await sample.json(promptDiario(t, empresa), { signal: ctl.current.signal, modelTier: 'default', effort: 'low', cache: false }), empresa.hoja.hoy)
      } catch (e) {
        if ((e as { code?: string })?.code === 'cancelled') {
          setPensando(null)
          setTexto(t)
          return
        }
        aviso = mensajeError(e)
      }
    }
    if (!r) r = interpretarDiarioReglas(t, empresa.hoja.hoy)
    setPensando(null)
    setPropuesta({ texto: t, ...r, activas: r.acciones.map(() => true), aviso })
  }

  const confirmar = () => {
    if (!propuesta) return
    const elegidas = propuesta.acciones.filter((_, i) => propuesta.activas[i])
    onCambio(conConversacion(empresa, aplicarAcciones(empresa, elegidas, propuesta.respuesta), propuesta.texto))
    setPropuesta(null)
  }

  const sugerencias = [
    { t: '¿Cómo va mi caja?', enviar: true },
    { t: 'Hoy me pagaron ', enviar: false },
    { t: 'Pagué ', enviar: false },
    { t: '¿Qué semana debo cuidar?', enviar: true },
  ]

  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-cream-300 bg-white" aria-label="Conversación con Reishi">
      <header className="flex items-center gap-3 border-b border-cream-200 px-4 py-3">
        <Avatar nombre="Reishi" size={40} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-[16px] font-semibold text-ink">Reishi</p>
          <p className="truncate text-[12.5px] text-ink-soft">Tu compañero de finanzas en {empresa.hoja.empresa}. Cuéntale lo que pasa con el dinero, como te salga.</p>
        </div>
        {conClaude && <span className="hidden rounded-full bg-teal-wash px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-teal-text sm:inline">Con Claude</span>}
      </header>

      <div ref={lista} className="flex-1 space-y-4 overflow-y-auto px-4 py-5" style={{ maxHeight: 'min(68vh, 720px)', minHeight: 420 }} data-testid="chat">
        {mensajes.map((msg, i) => (
          <div key={msg.id}>
            {(i === 0 || mensajes[i - 1].fecha !== msg.fecha) && (
              <p className="my-2 text-center font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">{conDia(msg.fecha)}</p>
            )}
            <Burbuja msg={msg} />
          </div>
        ))}

        {rapidas.length > 0 && !pensando && !propuesta && (
          <div className="flex gap-2" data-testid="preguntas-rapidas">
            <Avatar nombre="Reishi" size={28} className="mt-1" />
            <div className="max-w-[85%] space-y-3 rounded-2xl rounded-tl-sm bg-cream-100 px-4 py-3">
              {rapidas.map((q) => (
                <div key={q.id} className="space-y-2" data-testid="pregunta-rapida">
                  <p className="text-[14.5px] text-ink">{q.texto}</p>
                  <div className="flex flex-wrap gap-2">
                    <Boton className="py-1.5" onClick={() => onCambio(conConversacion(empresa, aplicarAcciones(empresa, [q.accionSi]), q.si))}>
                      {q.si}
                    </Boton>
                    <Boton className="py-1.5" variante="secundario" onClick={() => onCambio(conConversacion(empresa, posponer(empresa, q.id), q.no))}>
                      {q.no}
                    </Boton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {pensando && (
          <>
            <BurbujaPersona texto={pensando} />
            <div className="flex gap-2" role="status">
              <Avatar nombre="Reishi" size={28} className="mt-1" />
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-cream-100 px-4 py-3 text-[14.5px] text-ink">
                {respuestaEnCurso || (
                  <span className="flex items-center gap-2 text-teal-text">
                    <SignalDot /> Reishi está pensando…
                  </span>
                )}
                {conClaude && (
                  <button className="ml-3 text-[12px] text-ink-soft underline" onClick={() => ctl.current?.abort()}>
                    Detener
                  </button>
                )}
              </div>
            </div>
          </>
        )}

        {propuesta && (
          <>
            <BurbujaPersona texto={propuesta.texto} />
            <div className="flex gap-2" data-testid="propuesta-diario">
              <Avatar nombre="Reishi" size={28} className="mt-1" />
              <div className="max-w-[85%] space-y-3 rounded-2xl rounded-tl-sm border border-moss-light bg-moss-wash/40 px-4 py-3">
                {propuesta.aviso && <p className="text-[12.5px] text-gold">{propuesta.aviso}</p>}
                {propuesta.respuesta && <p className="text-[14.5px] text-ink">{propuesta.respuesta}</p>}
                {propuesta.acciones.length > 0 && (
                  <>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint">¿Lo anoto así en tu hoja?</p>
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
                    <Boton className="py-1.5" icono={<Check size={14} />} onClick={confirmar}>
                      Sí, anótalo
                    </Boton>
                  )}
                  <Boton
                    className="py-1.5"
                    variante="secundario"
                    onClick={() => {
                      setTexto(propuesta.texto)
                      setPropuesta(null)
                    }}
                  >
                    {propuesta.acciones.length ? 'Corregir' : 'Volver a escribir'}
                  </Boton>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="border-t border-cream-200 bg-cream-50 px-3 pb-3 pt-2">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {sugerencias.map((s) => (
            <button key={s.t} disabled={!!pensando || !!propuesta} onClick={() => (s.enviar ? enviar(s.t) : setTexto(s.t))} className="rounded-full border border-cream-300 bg-white px-2.5 py-1 text-[12px] text-ink-soft hover:border-moss hover:text-ink disabled:opacity-50">
              {s.t.trim()}
            </button>
          ))}
          <button onClick={() => onVerDetalle('extracto')} className="rounded-full border border-cream-300 bg-white px-2.5 py-1 text-[12px] text-ink-soft hover:border-moss hover:text-ink">
            Subir extracto
          </button>
        </div>
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <CajaVoz id="diario" filas={2} valor={texto} onCambio={setTexto} onEnter={() => enviar()} placeholder="Ej.: Hoy me pagó Hotel Brisa 12 mil y pagué la luz, 180. O pregunta: ¿puedo contratar a alguien más?" />
          </div>
          <Boton onClick={() => enviar()} disabled={!texto.trim() || !!pensando || !!propuesta} className="mb-[2px] h-11 shrink-0 px-3" aria-label="Enviar a Reishi" data-testid="enviar">
            <PaperPlaneRight size={18} />
          </Boton>
        </div>
      </div>
    </section>
  )
}

function BurbujaPersona({ texto }: { texto: string }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-moss px-4 py-2.5 text-[14.5px] leading-relaxed text-cream-50">{texto}</p>
    </div>
  )
}

function Burbuja({ msg }: { msg: MensajeChat }) {
  if (msg.de === 'Tú') return <BurbujaPersona texto={msg.texto} />
  return (
    <div className="flex gap-2">
      <Avatar nombre="Reishi" size={28} className="mt-1" />
      <div className="min-w-0 max-w-[85%] space-y-2">
        <p className="whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-cream-100 px-4 py-2.5 text-[14.5px] leading-relaxed text-ink">{msg.texto}</p>
        {msg.cambios && msg.cambios.length > 0 && <TarjetaCambios cambios={msg.cambios} />}
      </div>
    </div>
  )
}

function TarjetaCambios({ cambios }: { cambios: Cambio[] }) {
  return (
    <div className="rounded-xl border border-teal-signal/70 bg-teal-wash/40 px-3 py-2" data-testid="cambios">
      <p className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-teal-text">
        <SignalDot /> Así cambiaron tus números
      </p>
      <ul className="space-y-0.5">
        {cambios.map((c) => {
          const dif = c.despues - c.antes
          const sube = dif > 0
          return (
            <li key={c.etiqueta} className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
              <span className="w-32 shrink-0 text-ink-soft">{c.etiqueta}</span>
              <span className="tabular-nums text-ink-faint line-through decoration-ink-faint/40">{usd(c.antes)}</span>
              <ArrowRight size={11} className="self-center text-ink-faint" />
              <span className="font-medium tabular-nums text-ink">{usd(c.despues)}</span>
              <span className={cx('inline-flex items-center gap-0.5 tabular-nums', sube ? 'text-moss-hover' : 'text-danger')}>
                {sube ? <TrendUp size={12} /> : <TrendDown size={12} />}
                {usd(dif, { signo: true })}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function respuestaSinIA(e: Empresa): string {
  const ideas = ideasClaras(e).slice(0, 3)
  if (!ideas.length) return 'Todavía tengo pocos datos. Cuéntame qué entró y qué salió hoy y te digo cómo va tu caja.'
  return `Esto es lo que veo en tu hoja:\n${ideas.map((i) => `• ${i.titulo}. ${i.detalle}`).join('\n')}`
}

// ---------- Detalle ----------

function IdeasClaras({ empresa }: { empresa: Empresa }) {
  const ideas = ideasClaras(empresa)
  const vencidos = alertas(empresa).filter((a) => /debía pagar|venció/.test(a.texto))
  return (
    <Tarjeta className="bg-white" data-testid="ideas">
      <div className="flex items-center gap-2">
        <Lightning size={16} className="text-moss" />
        <Eyebrow>Ideas claras sobre tu negocio</Eyebrow>
      </div>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {ideas.map((i) => (
          <li key={i.titulo} className="flex gap-3">
            <span className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', i.nivel === 'confirmado' ? 'bg-moss' : i.nivel === 'probable' ? 'bg-gold' : 'bg-danger')} />
            <div>
              <p className="font-display text-[15px] font-semibold text-ink">{i.titulo}</p>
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
  )
}

function Borrar({ onBorrar }: { onBorrar: () => void }) {
  const [confirmar, setConfirmar] = useState(false)
  return !confirmar ? (
    <button className="inline-flex items-center gap-1.5 text-[13px] text-ink-faint hover:text-danger" onClick={() => setConfirmar(true)}>
      <Trash size={14} /> Borrar mi empresa y empezar de nuevo
    </button>
  ) : (
    <div className="flex flex-wrap items-center gap-2 text-[13px]">
      <span className="text-ink-soft">Se borra todo lo guardado en este navegador.</span>
      <Boton variante="secundario" className="py-1.5" onClick={onBorrar}>
        Sí, borrar
      </Boton>
      <button className="text-ink-faint hover:text-ink" onClick={() => setConfirmar(false)}>
        Cancelar
      </button>
    </div>
  )
}
