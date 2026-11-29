// "Cuéntame tu historia": de un relato libre (voz o texto) a un flujo de caja proyectado.
import type { Periodicidad } from '../engine/types'
import { leerMonto, usd } from '../lib/dinero'
import { aIso, conDia, finDeMes, sumarDias } from '../lib/fechas'
import { agregarCobro, agregarPago, crearEmpresa, decir, leerFecha, marcar, type Empresa } from './logica'

export type Frecuencia = Periodicidad | 'unica'

export interface IngresoHistoria {
  nombre: string
  monto: number
  frecuencia: Frecuencia
  dia: number | null
  plazoDias: number | null
}

export interface GastoHistoria {
  concepto: string
  monto: number
  categoria: string
  frecuencia: Frecuencia
  dia: number | null
}

export interface DeudaHistoria {
  nombre: string
  monto: number
  fecha: string | null
}

export interface PerfilHistoria {
  empresa: string
  giro: string
  saldoHoy: number | null
  colchon: number | null
  ventasMensuales: number | null
  ingresos: IngresoHistoria[]
  gastos: GastoHistoria[]
  porCobrar: DeudaHistoria[]
  porPagar: DeudaHistoria[]
  faltantes: string[]
  resumen: string
  /** 'claude' si lo interpretó Claude; 'reglas' si fue el respaldo sin IA. */
  origen: 'claude' | 'reglas' | 'entrevista'
}

export const CATEGORIAS_GASTO = ['Compras a proveedores', 'Nómina', 'Arriendo y servicios', 'Transporte y fletes', 'Impuestos y retenciones', 'Pago de préstamos', 'Bancarios y comisiones', 'Honorarios y servicios', 'Mantenimiento y reparaciones', 'Retiros del socio', 'Otros egresos']

export const HISTORIA_EJEMPLO =
  'Mi empresa se llama Panadería La Espiga. Hacemos pan y pastelería para cafeterías y hoteles. Vendemos más o menos 38 mil dólares al mes. ' +
  'Nuestro cliente más grande es Hotel Brisa, que nos compra unos 12 mil al mes y nos paga a 30 días. Café Central nos compra unos 900 a la semana. ' +
  'Hoy tengo en el banco 9.500. Pagamos arriendo de 3.200 el 5 de cada mes. La nómina es de 7.800 quincenal. ' +
  'A los proveedores de harina y mantequilla les pagamos unos 2.500 cada semana. Hotel Brisa nos debe una factura de 11.400 que vence el 20 de diciembre.'

export const GUIA_HISTORIA = ['Cómo se llama tu empresa y qué hace', 'Cuánto vendes más o menos al mes', 'Tus clientes principales y cada cuánto te pagan', 'Tus gastos fijos: arriendo, nómina, proveedores', 'Cuánto tienes hoy en el banco', 'Si alguien te debe o le debes algo']

// ---------- Prompt para Claude ----------

export function promptHistoria(texto: string, hoy: string): string {
  return `Eres Reishi, el compañero de finanzas de Mycelium. Una persona dueña de una pyme te contó su negocio con sus propias palabras (puede venir de un dictado por voz, con errores). Extrae los datos para armar un flujo de caja proyectado en USD.

Hoy es ${hoy} (AAAA-MM-DD).

Reglas:
- No inventes datos. Si dice "más o menos" o "unos", usa ese número como estimado.
- Montos en número sin símbolos (38 mil = 38000; 1,5 millones = 1500000).
- frecuencia: "mensual", "quincenal", "semanal" o "unica".
- dia: día del mes en que ocurre (1 a 31) si lo dice; si no, null.
- plazoDias: días que tarda ese cliente en pagar si lo dice ("a 30 días" = 30; "de contado" = 0); si no, null.
- categoria de cada gasto: una de ${CATEGORIAS_GASTO.join(', ')}.
- ingresos: clientes o fuentes de ingreso recurrentes que mencione, con su monto por periodo.
- ventasMensuales: el total que dice vender al mes, si lo dice.
- porCobrar: facturas concretas que le deben; porPagar: deudas concretas que debe pagar. fecha en AAAA-MM-DD si la dice, si no null.
- faltantes: hasta 4 preguntas cortas, en español y en segunda persona, sobre lo que más mejoraría la proyección y no dijo.
- resumen: una o dos frases cálidas en segunda persona sobre lo que entendiste, sin signos de exclamación.

Responde solo con JSON con esta forma exacta:
{"empresa": string, "giro": string, "saldoHoy": number|null, "colchon": number|null, "ventasMensuales": number|null,
 "ingresos": [{"nombre": string, "monto": number, "frecuencia": string, "dia": number|null, "plazoDias": number|null}],
 "gastos": [{"concepto": string, "monto": number, "categoria": string, "frecuencia": string, "dia": number|null}],
 "porCobrar": [{"nombre": string, "monto": number, "fecha": string|null}],
 "porPagar": [{"nombre": string, "monto": number, "fecha": string|null}],
 "faltantes": [string], "resumen": string}

Historia:
"""
${texto.slice(0, 12000)}
"""`
}

const FRECUENCIAS: Frecuencia[] = ['mensual', 'quincenal', 'semanal', 'unica']

function num(v: unknown): number | null {
  if (typeof v === 'number' && isFinite(v)) return v
  if (typeof v === 'string') return leerMontoHablado(v)
  return null
}

function txt(v: unknown, max = 80): string {
  return typeof v === 'string' ? v.replace(/[!¡—]/g, '').trim().slice(0, max) : ''
}

function dia(v: unknown): number | null {
  const n = num(v)
  return n !== null && n >= 1 && n <= 31 ? Math.round(n) : null
}

function fecha(v: unknown): string | null {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null
}

/** Revisa y limpia lo que devuelve Claude: nada se usa sin validar. */
export function normalizarPerfil(raw: unknown, origen: PerfilHistoria['origen']): PerfilHistoria {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const lista = (v: unknown) => (Array.isArray(v) ? v.slice(0, 20) : []) as Record<string, unknown>[]
  const freq = (v: unknown): Frecuencia => (FRECUENCIAS.includes(v as Frecuencia) ? (v as Frecuencia) : 'mensual')
  return {
    empresa: txt(r.empresa, 60),
    giro: txt(r.giro, 120),
    saldoHoy: num(r.saldoHoy),
    colchon: num(r.colchon),
    ventasMensuales: num(r.ventasMensuales),
    ingresos: lista(r.ingresos)
      .map((x) => ({ nombre: txt(x.nombre) || 'Cliente', monto: Math.abs(num(x.monto) ?? 0), frecuencia: freq(x.frecuencia), dia: dia(x.dia), plazoDias: num(x.plazoDias) }))
      .filter((x) => x.monto > 0),
    gastos: lista(r.gastos)
      .map((x) => ({ concepto: txt(x.concepto) || 'Gasto', monto: Math.abs(num(x.monto) ?? 0), categoria: CATEGORIAS_GASTO.includes(String(x.categoria)) ? String(x.categoria) : 'Otros egresos', frecuencia: freq(x.frecuencia), dia: dia(x.dia) }))
      .filter((x) => x.monto > 0),
    porCobrar: lista(r.porCobrar).map((x) => ({ nombre: txt(x.nombre) || 'Cliente', monto: Math.abs(num(x.monto) ?? 0), fecha: fecha(x.fecha) })).filter((x) => x.monto > 0),
    porPagar: lista(r.porPagar).map((x) => ({ nombre: txt(x.nombre) || 'Pago', monto: Math.abs(num(x.monto) ?? 0), fecha: fecha(x.fecha) })).filter((x) => x.monto > 0),
    faltantes: (Array.isArray(r.faltantes) ? r.faltantes : []).map((x) => txt(x, 140)).filter(Boolean).slice(0, 4),
    resumen: txt(r.resumen, 400),
    origen,
  }
}

// ---------- Respaldo sin IA: reglas ----------

/** "38 mil" = 38000, "1,5 millones" = 1500000, "9.500" = 9500, "12k" = 12000. */
export function leerMontoHablado(t: string): number | null {
  const m = t
    .toLowerCase()
    .replace(/usd|d[oó]lares|\$/g, '')
    .trim()
    .match(/^(\d[\d.,]*)\s*(k|mil|millones|mill[oó]n|m)?$/)
  if (!m) return null
  const mult = m[2] === 'mil' || m[2] === 'k' ? 1000 : m[2] ? 1_000_000 : 1
  let base: number | null
  if (mult > 1) base = Number(m[1].replace(',', '.'))
  else base = leerMonto(m[1])
  if (base === null || !isFinite(base)) return null
  return Math.round(base * mult * 100) / 100
}

const MONTO = /(\d[\d.,]*\s*(?:k|mil|millones|mill[oó]n)?)(?![\d])/gi
const NOMBRE = "([A-ZÁÉÍÓÚÑ][\\wÁÉÍÓÚÑáéíóúñ&'.-]*(?:\\s+(?:de |del |la |el |y )?[A-ZÁÉÍÓÚÑ][\\wÁÉÍÓÚÑáéíóúñ&'.-]*)*)"

function montosDe(s: string): number[] {
  const limpio = s
    .replace(/\bel (?:d[ií]a )?\d{1,2}(?: de cada mes| de [a-záéíóú]+)?/gi, ' ')
    .replace(/\ba \d{1,3} d[ií]as\b/gi, ' ')
    .replace(/\b\d{1,2} de [a-záéíóú]+\b/gi, ' ')
    .replace(/\b\d{4}\b/g, (x) => (Number(x) >= 1990 && Number(x) <= 2100 ? ' ' : x))
  const out: number[] = []
  for (const m of limpio.matchAll(MONTO)) {
    const v = leerMontoHablado(m[1].trim().replace(/[.,]+$/, ''))
    const despues = limpio.slice((m.index ?? 0) + m[0].length)
    if (v !== null && v < 100 && /^\s*[a-záéíóúñ]/i.test(despues) && !UNIDAD.test(despues)) continue
    if (v !== null && v > 0) out.push(v)
  }
  return out
}

/** Lo que puede seguir a un monto sin que deje de ser monto: "120 al mes", "50 dólares", "80 cada semana". */
const UNIDAD = /^\s*(?:k\b|mil|mill|d[oó]lar|usd|al\b|a la\b|a\b|por\b|cada\b|el\b|los\b|la\b|de\b|en\b|y\b|semanal|mensual|quincenal|diario)/i

/** Partes de una respuesta: separa por comas, puntos, líneas y "y" antes de otro concepto con monto. */
function partes(texto: string): string[] {
  return texto
    .split(/[,;\n…]|\.(?:\s|$)|\s+y\s+(?=[^\d]{2,40}\$?\d)/i)
    .map((x) => x.trim())
    .filter(Boolean)
}

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

export function primerMonto(texto: string): number | null {
  return montosDe(texto)[0] ?? null
}

/** Ventas al mes a partir de una respuesta corta ("unos 9 mil al mes", "2 mil por semana"). */
export function leerVentas(texto: string): number | null {
  const v = primerMonto(texto)
  if (v === null) return null
  const f = frecuenciaDe(texto, 'mensual')
  return f === 'semanal' ? Math.round(v * 4.33) : f === 'quincenal' ? v * 2 : v
}

/** Pagos fijos dichos de corrido: "nómina 4.200 cada quincena, arriendo 1.500 el 5, repuestos 900 a la semana". */
export function leerPagos(texto: string): GastoHistoria[] {
  const out: GastoHistoria[] = []
  for (const c of partes(texto)) {
    const monto = primerMonto(c)
    if (monto === null) continue
    const regla = GASTOS.find(([r]) => r.test(c))
    const libre = c
      .replace(/\$?\d[\d.,]*\s*(?:k|mil|millones)?.*$/i, '')
      .replace(/^(?:y\s+)?(?:tambi[eé]n\s+)?(?:pagamos|pago|gastamos|gasto|compramos|el|la|los|las|un|una)\s+/i, '')
      .replace(/\s+(?:de|del|es de|son|por|que es)$/i, '')
      .trim()
    out.push({ concepto: regla ? regla[1] : mayuscula(libre || 'Otro pago'), monto, categoria: regla ? regla[2] : 'Otros egresos', frecuencia: frecuenciaDe(c, 'mensual'), dia: diaDe(c) })
  }
  return out
}

/** Quién te debe (o a quién le debes), dicho de corrido: "Andes 2.000 para el 20 de diciembre, Bici Club 800". */
export function leerDeudas(texto: string, hoy: string): DeudaHistoria[] {
  const out: DeudaHistoria[] = []
  for (const c of partes(texto)) {
    const monto = primerMonto(c)
    if (monto === null) continue
    const f = c.match(/(\d{1,2}\s+de\s+[a-záéíóú]+)/i)
    const nombre = c
      .replace(/\b(?:para|antes|hasta|el)\b.*$/i, '')
      .replace(/\$?\d[\d.,]*\s*(?:k|mil|millones|d[oó]lares)?/gi, ' ')
      .replace(/\b(?:me|nos|le|les)?\s*(?:debe|deben|debo|debemos|pagar|una factura de|factura de|unos|como)\b/gi, ' ')
      .replace(/^\s*(?:a|al|a la|y)\s+/i, '')
      .replace(/\s+/g, ' ')
      .trim()
    out.push({ nombre: mayuscula(nombre || 'Sin nombre'), monto, fecha: f ? leerFecha(f[1], hoy) : null })
  }
  return out
}

function frecuenciaDe(s: string, defecto: Frecuencia): Frecuencia {
  if (/semana|semanal/i.test(s)) return 'semanal'
  if (/quincen/i.test(s)) return 'quincenal'
  if (/\bmes\b|mensual|meses/i.test(s)) return 'mensual'
  return defecto
}

function diaDe(s: string): number | null {
  const m = s.match(/\b(?:el|los|cada) (?:d[ií]a )?(\d{1,2})(?: de cada mes| de mes|\b)/i)
  return m ? dia(Number(m[1])) : null
}

const GASTOS: [RegExp, string, string][] = [
  [/arriendo|alquiler|renta\b/i, 'Arriendo', 'Arriendo y servicios'],
  [/n[oó]mina|sueldos?|salarios?|empleados/i, 'Nómina', 'Nómina'],
  [/proveedor/i, 'Proveedores', 'Compras a proveedores'],
  [/materia prima|insumos|mercanc[ií]a|harina|repuestos|materiales|piezas/i, 'Insumos', 'Compras a proveedores'],
  [/\bluz\b|energ[ií]a|agua|internet|servicios p[uú]blicos|tel[eé]fono/i, 'Servicios', 'Arriendo y servicios'],
  [/pr[eé]stamo|cr[eé]dito|cuota/i, 'Préstamo', 'Pago de préstamos'],
  [/impuesto/i, 'Impuestos', 'Impuestos y retenciones'],
  [/transporte|flete|gasolina|combustible/i, 'Transporte', 'Transporte y fletes'],
  [/contador|abogado|honorarios|asesor/i, 'Honorarios', 'Honorarios y servicios'],
  [/publicidad|marketing|software|suscripci/i, 'Suscripciones y publicidad', 'Otros egresos'],
]

export function interpretarHistoriaReglas(texto: string, hoy: string): PerfilHistoria {
  const p: PerfilHistoria = { empresa: '', giro: '', saldoHoy: null, colchon: null, ventasMensuales: null, ingresos: [], gastos: [], porCobrar: [], porPagar: [], faltantes: [], resumen: '', origen: 'reglas' }
  const oraciones = texto
    .replace(/\s+/g, ' ')
    .split(/(?<=[.;!?…])\s+|\n+|,?\s+y\s+(?=(?:le\s+deb|deb[eo]mos\b|debo\b|[A-ZÁÉÍÓÚÑ][^\s,]*(?:\s+[A-ZÁÉÍÓÚÑ][^\s,]*)*\s+(?:nos|me)\s+debe))/)
    .map((x) => x.trim())
    .filter(Boolean)
  for (const o of oraciones) {
    const n = o.toLowerCase()
    const montos = montosDe(o)
    // Nombre de la empresa
    const mn = o.match(new RegExp(`(?:se llama|mi empresa es|mi negocio es|nuestra empresa es|empresa llamada|negocio llamado)\\s+${NOMBRE}`))
    if (mn && !p.empresa) {
      p.empresa = mn[1].replace(/\s+y$/, '').replace(/[.,;]+$/, '').trim()
      continue
    }
    // Giro
    const mg = o.match(/(?:nos dedicamos a|me dedico a|hacemos|fabricamos|ofrecemos|producimos|reparamos|distribuimos|importamos|somos una? )\s*([^.]{3,100})/i)
    if (mg && !p.giro && !montos.length) {
      p.giro = mg[1].replace(/[.;]$/, '').trim()
      continue
    }
    // Saldo en banco
    if (/banco|cuenta|caja/.test(n) && /tengo|tenemos|hay|saldo/.test(n) && montos.length) {
      p.saldoHoy = montos[0]
      continue
    }
    // Colchón
    if (/colch[oó]n|m[ií]nimo/.test(n) && montos.length) {
      p.colchon = montos[0]
      continue
    }
    // Deudas concretas
    const md = o.match(new RegExp(`${NOMBRE}\\s+(?:nos|me)\\s+debe`))
    if (md && montos.length) {
      const f = o.match(/(\d{1,2}\s+de\s+[a-záéíóú]+)/i)
      p.porCobrar.push({ nombre: md[1].replace(/[.,;]+$/, ''), monto: montos[0], fecha: f ? leerFecha(f[1], hoy) : null })
      continue
    }
    const mdeb = o.match(/deb(?:o|emos)\s+(?:unos\s+|como\s+)?\$?\d[\d.,]*\s*(?:mil|k)?\s+a(?:l|\s+la|\s+los)?\s+(.+?)(?=\s+(?:para|antes|el|que|hasta)\b|[.,;]|$)/i)
    if (mdeb && montos.length) {
      const f = o.match(/(\d{1,2}\s+de\s+[a-záéíóú]+)/i)
      p.porPagar.push({ nombre: mayuscula(mdeb[1].trim()), monto: montos[0], fecha: f ? leerFecha(f[1], hoy) : null })
      continue
    }
    const mpp = o.match(/(?:le )?debemos\s+(?:a\s+)?([^\d,]{2,40}?)\s+(?:unos|una|un)?/i)
    if (/debemos|le debo|tenemos que pagar/.test(n) && montos.length && mpp) {
      const f = o.match(/(\d{1,2}\s+de\s+[a-záéíóú]+)/i)
      p.porPagar.push({ nombre: mpp[1].trim() || 'Deuda', monto: montos[0], fecha: f ? leerFecha(f[1], hoy) : null })
      continue
    }
    // Cliente recurrente
    const mc = o.match(new RegExp(`${NOMBRE}(?:,\\s*que)?\\s+(?:nos|me)\\s+(?:compra|paga|pide|encarga)`))
    if (mc && montos.length) {
      const plazo = o.match(/a (\d{1,3}) d[ií]as/i)
      const nombre = mc[1].replace(/[.,;]+$/, '').replace(/^(?:Nuestro|Mi|El|La)\s+(?:cliente\s+)?(?:m[aá]s grande\s+)?(?:es\s+)?/i, '').trim()
      p.ingresos.push({ nombre, monto: montos[0], frecuencia: frecuenciaDe(o, 'mensual'), dia: diaDe(o), plazoDias: plazo ? Number(plazo[1]) : /contado/.test(n) ? 0 : null })
      continue
    }
    // Ventas totales
    if (/vendemos|facturamos|ventas|vendo|facturo/.test(n) && montos.length) {
      const f = frecuenciaDe(o, 'mensual')
      p.ventasMensuales = f === 'semanal' ? Math.round(montos[0] * 4.33) : f === 'quincenal' ? montos[0] * 2 : montos[0]
      continue
    }
    // Gastos (puede haber varios por oración)
    const clausulas = o.split(/,|;|\sy\s(?=(?:la|el|los|las|a|pagamos|gastamos|en)\s)/i)
    for (const c of clausulas) {
      const regla = GASTOS.find(([r]) => r.test(c))
      const m = montosDe(c)
      if (!regla || !m.length) continue
      const defecto: Frecuencia = regla[2] === 'Nómina' ? 'mensual' : 'mensual'
      p.gastos.push({ concepto: regla[1], monto: m[0], categoria: regla[2], frecuencia: frecuenciaDe(c, frecuenciaDe(o, defecto)), dia: diaDe(c) })
    }
  }
  if (!p.empresa) {
    const m = texto.match(new RegExp(`^\\s*(?:Somos|Soy de|Tengo)\\s+${NOMBRE}`))
    if (m) p.empresa = m[1]
  }
  if (p.saldoHoy === null) p.faltantes.push('¿Cuánto tienes hoy en el banco?')
  if (!p.ingresos.length && !p.ventasMensuales) p.faltantes.push('¿Cuánto vendes más o menos al mes y quiénes te compran?')
  if (!p.gastos.some((g) => g.categoria === 'Nómina')) p.faltantes.push('¿Tienes empleados? ¿Cuánto pagas de nómina y cada cuánto?')
  if (!p.gastos.some((g) => g.categoria === 'Arriendo y servicios')) p.faltantes.push('¿Pagas arriendo o servicios fijos? ¿Cuánto y qué día?')
  p.faltantes = p.faltantes.slice(0, 4)
  p.resumen = resumenPerfil(p)
  return p
}

export function equivalenteMensual(monto: number, f: Frecuencia): number {
  return f === 'semanal' ? monto * 4.33 : f === 'quincenal' ? monto * 2 : f === 'unica' ? 0 : monto
}

export function resumenPerfil(p: PerfilHistoria): string {
  const ingresos = p.ingresos.reduce((s, x) => s + equivalenteMensual(x.monto, x.frecuencia), 0)
  const gastos = p.gastos.reduce((s, x) => s + equivalenteMensual(x.monto, x.frecuencia), 0)
  const entra = Math.max(ingresos, p.ventasMensuales ?? 0)
  const partes = [`${p.empresa || 'Tu empresa'}${p.giro ? `, ${p.giro}` : ''}.`]
  if (entra) partes.push(`Te entran cerca de ${usd(Math.round(entra / 100) * 100)} al mes`)
  if (gastos) partes.push(`${entra ? 'y' : 'Tienes'} gastos fijos de unos ${usd(Math.round(gastos / 100) * 100)} al mes`)
  return partes.join(' ').replace(/ mes y/, ' mes y') + (entra || gastos ? '.' : '')
}

// ---------- De la historia a la hoja ----------

/** Próxima fecha (desde hoy) para algo que ocurre el día `d` del mes. */
function proximoDia(hoy: string, d: number): string {
  const [a, m] = hoy.split('-').map(Number)
  const ultimo = (aa: number, mm: number) => new Date(Date.UTC(aa, mm, 0)).getUTCDate()
  let f = aIso(new Date(Date.UTC(a, m - 1, Math.min(d, ultimo(a, m)))))
  if (f < hoy) f = aIso(new Date(Date.UTC(m === 12 ? a + 1 : a, m === 12 ? 0 : m, Math.min(d, ultimo(m === 12 ? a + 1 : a, m === 12 ? 1 : m + 1)))))
  return f
}

function primeraFechaGasto(hoy: string, g: GastoHistoria): string {
  if (g.dia) return proximoDia(hoy, g.dia)
  if (g.frecuencia === 'semanal') return sumarDias(hoy, 4)
  if (g.categoria === 'Nómina') {
    const quince = proximoDia(hoy, 15)
    const fin = finDeMes(hoy)
    return g.frecuencia === 'quincenal' ? (quince < fin ? quince : fin) : fin
  }
  if (g.categoria === 'Arriendo y servicios') return proximoDia(hoy, 5)
  return proximoDia(hoy, 10)
}

function primeraFechaIngreso(hoy: string, i: IngresoHistoria): string {
  if (i.dia) return proximoDia(hoy, i.dia)
  if (i.frecuencia === 'semanal') return sumarDias(hoy, Math.min(7, Math.max(1, i.plazoDias ?? 3)))
  return sumarDias(hoy, Math.min(45, Math.max(3, i.plazoDias ?? 15)))
}

export function colchonSugerido(p: PerfilHistoria): number {
  const nomina = p.gastos.filter((g) => g.categoria === 'Nómina').reduce((s, g) => s + equivalenteMensual(g.monto, g.frecuencia), 0)
  const fijos = p.gastos.reduce((s, g) => s + equivalenteMensual(g.monto, g.frecuencia), 0)
  const base = nomina ? nomina / 2 : fijos / 3
  return Math.max(1000, Math.round(base / 500) * 500)
}

export function empresaDesdeHistoria(p: PerfilHistoria, hoy: string, texto: string): Empresa {
  const colchon = p.colchon ?? colchonSugerido(p)
  let e = crearEmpresa({ nombre: p.empresa || 'Mi empresa', giro: p.giro, colchon, cuenta: 'Cuenta principal', saldo: p.saldoHoy ?? 0, hoy })
  e.chat = []
  const nota = 'Estimado de tu historia'
  for (const i of p.ingresos) {
    const f = primeraFechaIngreso(hoy, i)
    if (i.frecuencia === 'unica') e = agregarCobro(e, { cliente: i.nombre, monto: i.monto, fecha: f })
    else e = agregarPago(e, { concepto: i.nombre, monto: i.monto, fecha: f, categoria: 'Cobro a clientes', periodicidad: i.frecuencia, tipo: 'Ingreso', certeza: 'probable', nota, silencioso: true })
  }
  // Lo que vende y no explicó por cliente se reparte por semanas como "otras ventas".
  const explicado = p.ingresos.reduce((s, i) => s + equivalenteMensual(i.monto, i.frecuencia), 0)
  if (p.ventasMensuales && p.ventasMensuales > explicado * 1.05) {
    const semanal = Math.round((p.ventasMensuales - explicado) / 4.33)
    e = agregarPago(e, { concepto: 'Otras ventas', monto: semanal, fecha: sumarDias(hoy, 5), categoria: 'Cobro a clientes', periodicidad: 'semanal', tipo: 'Ingreso', certeza: 'probable', nota: `${nota}: ventas sin cliente asignado`, silencioso: true })
  }
  for (const g of p.gastos) {
    e = agregarPago(e, { concepto: g.concepto, monto: g.monto, fecha: primeraFechaGasto(hoy, g), categoria: g.categoria, periodicidad: g.frecuencia === 'unica' ? undefined : g.frecuencia, certeza: 'confirmado', nota, silencioso: true })
  }
  for (const d of p.porCobrar) e = agregarCobro(e, { cliente: d.nombre, monto: d.monto, fecha: d.fecha ?? sumarDias(hoy, 15) })
  for (const d of p.porPagar) e = agregarPago(e, { concepto: d.nombre, monto: d.monto, fecha: d.fecha ?? sumarDias(hoy, 10), categoria: 'Otros egresos', silencioso: true })
  for (const clave of ['cuentas', 'cobros', 'fijos', 'nomina', 'cartera', 'proveedores', 'colchon', 'resumen']) marcar(e, clave)
  e.chat = []
  e.historia = { texto, perfil: p }
  e.nuevas = [...e.hoja.programados.map((x) => x.id), ...e.hoja.porCobrar.map((x) => x.id)]
  decir(
    e,
    'Reishi',
    `${p.resumen || resumenPerfil(p)} Con eso armé tu flujo de caja proyectado desde hoy, ${conDia(hoy)}. Lo que me contaste queda como estimado; cada día que me cuentes qué pasó con la plata, lo cambio por lo real.`,
  )
  return e
}

/** Suma a un perfil ya entendido lo que la persona agrega después ("se me olvidó…"). Lo nuevo no borra lo anterior. */
export function sumarPerfil(a: PerfilHistoria, b: PerfilHistoria): { perfil: PerfilHistoria; agregados: number } {
  const agregados = b.ingresos.length + b.gastos.length + b.porCobrar.length + b.porPagar.length + (b.saldoHoy !== null ? 1 : 0) + (b.colchon !== null ? 1 : 0) + (b.ventasMensuales !== null ? 1 : 0)
  return {
    agregados,
    perfil: {
      ...a,
      empresa: a.empresa || b.empresa,
      giro: a.giro || b.giro,
      saldoHoy: b.saldoHoy ?? a.saldoHoy,
      colchon: b.colchon ?? a.colchon,
      ventasMensuales: b.ventasMensuales ?? a.ventasMensuales,
      ingresos: [...a.ingresos, ...b.ingresos],
      gastos: [...a.gastos, ...b.gastos],
      porCobrar: [...a.porCobrar, ...b.porCobrar],
      porPagar: [...a.porPagar, ...b.porPagar],
    },
  }
}
