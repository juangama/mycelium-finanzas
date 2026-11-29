// Onboarding en 5 preguntas cortas, una a la vez. Cada respuesta se lee sola y la hoja de caja se arma en vivo.
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight } from '@phosphor-icons/react'
import { HojaView } from '../components/Hoja'
import { Avatar, Boton, Eyebrow, Tarjeta, cx } from '../components/ui'
import { proyectar, semanas } from '../engine/caja'
import { usd } from '../lib/dinero'
import { conDia, hoyIso, lunesDe, sumarDias } from '../lib/fechas'
import { CajaVoz } from './CajaVoz'
import { empresaDesdeHistoria, equivalenteMensual, leerDeudas, leerPagos, leerVentas, primerMonto, resumenPerfil, type PerfilHistoria } from './historia'

const FREC: Record<string, string> = { mensual: 'al mes', quincenal: 'cada 15 días', semanal: 'a la semana', unica: 'una vez' }

interface Pregunta {
  texto: string
  ayuda: string
  rapidas: { t: string; valor: string; agrega?: boolean }[]
}

const PREGUNTAS: Pregunta[] = [
  { texto: 'Hola, soy Reishi. Para armar tu caja te hago 5 preguntas cortas. ¿Cómo se llama tu empresa y a qué se dedica?', ayuda: 'Ej.: Taller Rueda, reparamos bicicletas', rapidas: [] },
  { texto: '¿Cuánto tienes hoy en el banco, más o menos?', ayuda: 'Ej.: 3.800', rapidas: [{ t: 'No sé exacto', valor: 'No sé' }] },
  { texto: '¿Cuánto vendes más o menos al mes?', ayuda: 'Ej.: unos 9 mil al mes, o 2 mil por semana', rapidas: [{ t: 'Unos 5 mil al mes', valor: 'Unos 5 mil al mes' }, { t: 'Unos 20 mil al mes', valor: 'Unos 20 mil al mes' }, { t: 'Unos 60 mil al mes', valor: 'Unos 60 mil al mes' }] },
  {
    texto: '¿Cuáles son tus pagos fijos grandes? Dímelos de corrido, con el monto y cada cuánto.',
    ayuda: 'Ej.: nómina 4.200 cada quincena, arriendo 1.500 el 5, repuestos 900 a la semana',
    rapidas: [{ t: 'Nómina', valor: 'Nómina de ', agrega: true }, { t: 'Arriendo', valor: 'Arriendo de ', agrega: true }, { t: 'Proveedores', valor: 'Proveedores ', agrega: true }, { t: 'Servicios', valor: 'Servicios de ', agrega: true }],
  },
  { texto: 'Última: ¿alguien te debe algo importante ahora?', ayuda: 'Ej.: Bici Andes me debe 2.000 para el 20 de diciembre', rapidas: [{ t: 'Nadie', valor: 'Nadie' }] },
]

const PERFIL_VACIO: PerfilHistoria = { empresa: '', giro: '', saldoHoy: null, colchon: null, ventasMensuales: null, ingresos: [], gastos: [], porCobrar: [], porPagar: [], faltantes: [], resumen: '', origen: 'entrevista' }

interface Linea {
  de: 'Reishi' | 'Tú'
  texto: string
}

/** Lee una respuesta según la pregunta. Devuelve el perfil nuevo y lo que Reishi entendió, o null si no entendió. */
function leer(n: number, t: string, p: PerfilHistoria, hoy: string): { perfil: PerfilHistoria; entendi: string } | null {
  const no = /^(no|nadie|ninguno|nada|no s[eé])\b/i.test(t.trim())
  if (n === 0) {
    const limpio = t.replace(/^(?:mi empresa|mi negocio|la empresa)?\s*(?:se llama|es|somos)\s+/i, '').trim()
    const [nombre, ...resto] = limpio.split(/,|\s+-\s+|\.\s|:\s/)
    const giro = resto.join(', ').replace(/^\s*(?:y\s+)?(?:nos dedicamos a|somos)\s+/i, '').trim()
    if (!nombre.trim()) return null
    return { perfil: { ...p, empresa: nombre.trim(), giro }, entendi: `${nombre.trim()}${giro ? `: ${giro}` : ''}.` }
  }
  if (n === 1) {
    if (no) return { perfil: { ...p, saldoHoy: null }, entendi: 'Arranco en $0 y lo ajustamos cuando subas tu extracto.' }
    const v = primerMonto(t)
    return v === null ? null : { perfil: { ...p, saldoHoy: v }, entendi: `Saldo de hoy: ${usd(v)}. Tu hoja nace con esta fila.` }
  }
  if (n === 2) {
    if (no) return { perfil: p, entendi: 'Sin ventas por ahora. Lo anotamos cuando me cuentes tus cobros.' }
    const v = leerVentas(t)
    return v === null ? null : { perfil: { ...p, ventasMensuales: v }, entendi: `Ventas de unos ${usd(v)} al mes. Las proyecto por semana como probables, no como seguras.` }
  }
  if (n === 3) {
    if (no) return { perfil: p, entendi: 'Sin pagos fijos por ahora.' }
    const g = leerPagos(t)
    if (!g.length) return null
    return { perfil: { ...p, gastos: [...p.gastos, ...g] }, entendi: `Anoté ${g.map((x) => `${x.concepto} ${usd(x.monto)} ${FREC[x.frecuencia]}`).join(', ')}.` }
  }
  if (no) return { perfil: p, entendi: 'Perfecto, nadie te debe por ahora.' }
  const d = leerDeudas(t, hoy)
  if (!d.length) return null
  return { perfil: { ...p, porCobrar: [...p.porCobrar, ...d] }, entendi: `Anoté que te deben ${d.map((x) => `${x.nombre} ${usd(x.monto)}${x.fecha ? ` para el ${conDia(x.fecha)}` : ''}`).join(', ')}.` }
}

export function Entrevista({ onListo, onHistoria, onFormulario }: { onListo: (p: PerfilHistoria, texto: string) => void; onHistoria: () => void; onFormulario: () => void }) {
  const hoy = hoyIso()
  const [n, setN] = useState(0)
  const [perfil, setPerfil] = useState<PerfilHistoria>(PERFIL_VACIO)
  const [texto, setTexto] = useState('')
  const [lineas, setLineas] = useState<Linea[]>([{ de: 'Reishi', texto: PREGUNTAS[0].texto }])
  const respuestas = useRef<string[]>([])
  const caja = useRef<HTMLDivElement>(null)
  useEffect(() => {
    caja.current?.scrollTo({ top: caja.current.scrollHeight, behavior: 'smooth' })
  }, [lineas])
  const fin = n >= PREGUNTAS.length

  const empresa = useMemo(() => empresaDesdeHistoria({ ...perfil, resumen: '' }, hoy, ''), [perfil, hoy])
  const periodos = useMemo(() => semanas(lunesDe(hoy), sumarDias(lunesDe(hoy), 7 * 3 + 6)), [hoy])
  const cierre = useMemo(() => {
    const r = proyectar(empresa.hoja, semanas(lunesDe(hoy), sumarDias(lunesDe(hoy), 7 * 7 + 6)))
    return r[r.length - 1].saldoFinal
  }, [empresa, hoy])
  const fijos = perfil.gastos.reduce((s, g) => s + equivalenteMensual(g.monto, g.frecuencia), 0)
  const deben = perfil.porCobrar.reduce((s, d) => s + d.monto, 0)

  const siguiente = (nuevas: Linea[]) => {
    const k = n + 1
    setN(k)
    setLineas((l) => [...l, ...nuevas, ...(k < PREGUNTAS.length ? [{ de: 'Reishi' as const, texto: PREGUNTAS[k].texto }] : [{ de: 'Reishi' as const, texto: 'Listo. Con esto ya tienes tu caja de las próximas 8 semanas. Revisa lo que entendí y créala. Lo demás me lo cuentas día a día.' }])])
    setTexto('')
  }
  const responder = (valor?: string) => {
    const t = (valor ?? texto).trim()
    if (!t || fin) return
    const r = leer(n, t, perfil, hoy)
    if (!r) {
      setLineas((l) => [...l, { de: 'Tú', texto: t }, { de: 'Reishi', texto: `No encontré un monto ahí. ¿Me lo dices con un número? ${PREGUNTAS[n].ayuda}.` }])
      setTexto('')
      return
    }
    respuestas.current.push(t)
    setPerfil(r.perfil)
    siguiente([{ de: 'Tú', texto: t }, { de: 'Reishi', texto: r.entendi }])
  }
  const saltar = () => siguiente([{ de: 'Tú', texto: 'Saltar' }, { de: 'Reishi', texto: 'Sin problema, me lo cuentas después.' }])
  const terminar = () => onListo({ ...perfil, resumen: resumenPerfil(perfil), faltantes: perfil.saldoHoy === null ? ['¿Cuánto tienes hoy en el banco?'] : [] }, respuestas.current.join('\n'))

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <Tarjeta className="flex min-w-0 flex-col bg-white p-0" data-testid="entrevista">
        <div className="flex items-center gap-3 border-b border-cream-200 px-4 py-3">
          <Avatar nombre="Reishi" size={40} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[17px] font-semibold text-ink">Armemos tu caja</p>
            <p className="text-[12.5px] text-ink-soft">5 preguntas cortas. Responde por voz o por texto, o salta la que no sepas.</p>
          </div>
          <span className="font-mono text-[11px] text-ink-faint" data-testid="progreso-entrevista">
            {Math.min(n + 1, 5)} de 5
          </span>
        </div>
        <div ref={caja} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" style={{ maxHeight: 'min(56vh, 560px)', minHeight: 260 }} aria-live="polite">
          {lineas.map((l, i) => (
            <div key={i} className={cx('max-w-[88%] rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed', l.de === 'Tú' ? 'ml-auto rounded-tr-sm bg-moss text-cream-50' : 'rounded-tl-sm bg-cream-100 text-ink')}>
              {l.texto}
            </div>
          ))}
        </div>
        <div className="border-t border-cream-200 p-3">
          {fin ? (
            <Boton onClick={terminar} data-testid="terminar-entrevista" icono={<ArrowRight size={16} />}>
              Ver lo que entendí
            </Boton>
          ) : (
            <>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {PREGUNTAS[n].rapidas.map((r) => (
                  <button key={r.t} onClick={() => (r.agrega ? setTexto((x) => `${x}${x.trim() ? ', ' : ''}${r.valor}`) : responder(r.valor))} className="rounded-full border border-cream-300 bg-white px-3 py-1 text-[12.5px] text-ink-soft hover:border-moss">
                    {r.t}
                  </button>
                ))}
                <button onClick={saltar} className="rounded-full px-3 py-1 text-[12.5px] text-ink-faint underline">
                  Saltar
                </button>
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <CajaVoz id="respuesta" filas={2} valor={texto} onCambio={setTexto} onEnter={() => responder()} placeholder={PREGUNTAS[n].ayuda} />
                </div>
                <Boton onClick={() => responder()} disabled={!texto.trim()} className="mb-[2px] h-11 px-3" data-testid="responder" aria-label="Responder">
                  <ArrowRight size={16} />
                </Boton>
              </div>
            </>
          )}
          <p className="mt-3 text-[12.5px] text-ink-faint">
            ¿Prefieres otra forma?{' '}
            <button className="text-moss-hover underline" onClick={onHistoria}>
              Contártelo todo de una vez
            </button>{' '}
            ·{' '}
            <button className="text-moss-hover underline" onClick={onFormulario}>
              Formulario detallado
            </button>
          </p>
        </div>
      </Tarjeta>

      <aside className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:self-start" aria-label="Tu caja se arma">
        <Tarjeta className="bg-cream-100 p-4" data-testid="caja-en-vivo">
          <Eyebrow tono="faint">Tu caja se arma en vivo</Eyebrow>
          <p className="mt-3 text-[11px] uppercase tracking-[0.08em] text-ink-faint">Saldo hoy</p>
          <p className="font-display text-[30px] font-semibold tabular-nums text-ink">{usd(perfil.saldoHoy ?? 0)}</p>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-[13px]">
            <dt className="text-ink-soft">Ventas al mes</dt>
            <dd className="text-right tabular-nums text-ink">{perfil.ventasMensuales ? usd(perfil.ventasMensuales) : '·'}</dd>
            <dt className="text-ink-soft">Pagos fijos al mes</dt>
            <dd className="text-right tabular-nums text-ink">{fijos ? usd(Math.round(fijos)) : '·'}</dd>
            <dt className="text-ink-soft">Te deben</dt>
            <dd className="text-right tabular-nums text-ink">{deben ? usd(deben) : '·'}</dd>
            {n >= 3 && (
              <>
                <dt className="text-ink-soft">En 8 semanas</dt>
                <dd className={cx('text-right tabular-nums', cierre < 0 ? 'text-danger' : 'text-ink')}>{usd(cierre)}</dd>
              </>
            )}
          </dl>
        </Tarjeta>
        {perfil.saldoHoy !== null || perfil.ventasMensuales || perfil.gastos.length ? (
          <div className="min-w-0 overflow-x-auto">
            <HojaView hoja={empresa.hoja} periodos={periodos} compacta alto={360} />
          </div>
        ) : (
          <Tarjeta className="bg-white p-4 text-[13.5px] text-ink-soft">Tu hoja de caja está vacía. Nace con tu primera respuesta.</Tarjeta>
        )}
      </aside>
    </div>
  )
}
