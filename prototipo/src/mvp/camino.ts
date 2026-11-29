// "Tu camino": hacia dónde va el sistema y cuánto falta para que Reishi sea el centro de decisiones del negocio.
import { usd } from '../lib/dinero'
import { clonar, decir, type Empresa } from './logica'

export interface Nivel {
  n: number
  nombre: string
  cuando: string
  queHaces: string
  queGanas: string
  /** 0 a 1: avance dentro del nivel. */
  avance: number
  detalle: string
  /** Acción que el prototipo puede simular para pasar este nivel. */
  simulable?: 'fuentes' | 'equipo'
}

export const FUENTES_CONECTABLES = ['Correo', 'Sistema contable', 'Chat del equipo', 'Carpeta compartida']
export const AREAS_EQUIPO = ['Finanzas', 'Ventas', 'Operaciones']

function diasConRegistro(e: Empresa): number {
  return new Set(e.hoja.movimientos.filter((m) => m.fecha >= e.creada).map((m) => m.fecha)).size
}

export function niveles(e: Empresa): Nivel[] {
  const reales = e.hoja.movimientos.filter((m) => m.fecha >= e.creada).length
  const dias = diasConRegistro(e)
  const extracto = e.hoja.movimientos.some((m) => m.fuente === 'Extracto bancario')
  const fuentes = e.fuentes?.length ?? 0
  const equipo = e.equipo?.length ?? 0
  const decisiones = e.notas.filter((n) => n.type === 'decision').length
  return [
    {
      n: 1,
      nombre: 'Te escucho',
      cuando: 'Día 1',
      queHaces: 'Cuentas tu empresa en un par de minutos, por voz.',
      queGanas: 'Un flujo de caja proyectado sin cargar historial.',
      avance: 1,
      detalle: e.historia ? 'Armado con tu historia.' : 'Armado con tus datos.',
    },
    {
      n: 2,
      nombre: 'Tu caja real',
      cuando: 'Semana 1',
      queHaces: 'Dos minutos al día: «Cuéntame tu día».',
      queGanas: 'Lo estimado se vuelve real e Ideas claras confiables.',
      avance: Math.min(1, dias / 5),
      detalle: `${dias} de 5 días con movimientos reales (${reales} ${reales === 1 ? 'movimiento' : 'movimientos'}).`,
    },
    {
      n: 3,
      nombre: 'Tu banco conciliado',
      cuando: 'Semanas 2 a 4',
      queHaces: 'Pegas o reenvías tu extracto.',
      queGanas: 'Reishi concilia solo y deja de preguntarte lo que ya pasó por el banco.',
      avance: extracto ? 1 : 0,
      detalle: extracto ? 'Ya concilié un extracto.' : 'Pega tu extracto en el modo detallado.',
    },
    {
      n: 4,
      nombre: 'Tus fuentes conectadas',
      cuando: 'Mes 2',
      queHaces: 'Conectas correo, sistema contable, chat y carpeta compartida.',
      queGanas: 'Reishi encuentra el dinero que nadie anotó: promesas de pago, documentos pendientes, desvíos de contrato.',
      avance: Math.min(1, fuentes / FUENTES_CONECTABLES.length),
      detalle: `${fuentes} de ${FUENTES_CONECTABLES.length} fuentes conectadas.`,
      simulable: 'fuentes',
    },
    {
      n: 5,
      nombre: 'Tu equipo en el mismo cerebro',
      cuando: 'Mes 3',
      queHaces: 'Invitas a Finanzas, Ventas y Operaciones con permisos.',
      queGanas: 'Ventas ve sus cobros, Operaciones pide gastos con contexto y nadie ve tus saldos.',
      avance: Math.min(1, equipo / AREAS_EQUIPO.length),
      detalle: `${equipo} de ${AREAS_EQUIPO.length} áreas invitadas.`,
      simulable: 'equipo',
    },
    {
      n: 6,
      nombre: 'Tu centro de decisiones',
      cuando: 'Mes 6',
      queHaces: 'Decides con escenarios y Reishi recuerda cómo resultó cada decisión.',
      queGanas: 'Coach con tus números, cierre de mes listo y un paquete para pedir crédito.',
      avance: Math.min(1, (Math.min(e.dia, 30) / 30) * 0.5 + Math.min(decisiones, 3) / 6),
      detalle: `${Math.min(e.dia, 30)} de 30 días de memoria · ${decisiones} decisiones registradas.`,
    },
  ]
}

/** Nivel actual: el primero que no está completo. */
export function nivelActual(ns: Nivel[]): Nivel {
  return ns.find((x) => x.avance < 1) ?? ns[ns.length - 1]
}

/** Porcentaje del camino: cada nivel pesa lo mismo, con avance parcial. */
export function madurez(ns: Nivel[]): number {
  return Math.round((ns.reduce((s, x) => s + x.avance, 0) / ns.length) * 100)
}

/** Si subió de nivel desde el último aviso, Reishi lo celebra (sin signos de exclamación). */
export function avisarNivel(e0: Empresa): Empresa {
  const ns = niveles(e0)
  const completos = ns.filter((x) => x.avance >= 1).length
  if (completos <= (e0.nivelAvisado ?? 1)) return e0
  const e = clonar(e0)
  const logrado = ns.filter((x) => x.avance >= 1).pop()!
  const sig = nivelActual(ns)
  e.nivelAvisado = completos
  decir(e, 'Reishi', `Completaste el nivel ${logrado.n}, «${logrado.nombre}». Ahora ganas esto: ${logrado.queGanas} ${sig.avance < 1 ? `Siguiente paso: ${sig.queHaces.charAt(0).toLowerCase()}${sig.queHaces.slice(1)}` : ''}`.trim())
  return e
}

export function conectarFuente(e0: Empresa, fuente: string): Empresa {
  const e = clonar(e0)
  if (!e.fuentes?.includes(fuente)) e.fuentes = [...(e.fuentes ?? []), fuente]
  const que: Record<string, string> = {
    Correo: 'Leería promesas de pago, cotizaciones y facturas que te llegan, y las cruzaría con tu hoja.',
    'Sistema contable': 'Traería tus facturas emitidas y por pagar sin que las escribas.',
    'Chat del equipo': 'Vería cuando un cliente avisa que le falta un documento o un pedido urgente de planta.',
    'Carpeta compartida': 'Encontraría contratos y notas de entrega para validar cada cobro y cada pago.',
  }
  decir(e, 'Reishi', `${fuente} conectado en modo de prueba. ${que[fuente] ?? ''} En este prototipo la conexión es simulada.`)
  return avisarNivel(e)
}

export function invitarArea(e0: Empresa, area: string): Empresa {
  const e = clonar(e0)
  if (!e.equipo?.includes(area)) e.equipo = [...(e.equipo ?? []), area]
  const ve: Record<string, string> = {
    Finanzas: 'verá cartera, proveedores y vencimientos, sin tus retiros ni notas privadas',
    Ventas: 'verá el estado de pago de sus clientes y los documentos que faltan, sin saldos ni márgenes',
    Operaciones: 'pedirá gastos con contexto y verá fechas aprobadas, sin saldos ni nómina',
  }
  decir(e, 'Reishi', `Invité a ${area} en modo de prueba: ${ve[area] ?? 'verá solo lo de su área'}. Amanita cuida esos permisos.`)
  return avisarNivel(e)
}

export function resumenCamino(e: Empresa): string {
  const ns = niveles(e)
  const a = nivelActual(ns)
  return `Vas en el ${madurez(ns)}% del camino. Nivel actual: ${a.nombre}. ${a.detalle}${e.hoja.colchon ? ` Colchón: ${usd(e.hoja.colchon)}.` : ''}`
}
