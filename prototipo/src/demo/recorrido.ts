// Demo guiada como un recorrido: cada paso es una fuente que llega y cambia lo que Reishi sabe.
import type { NotaBoveda } from '../engine/boveda'
import type { HojaDeCaja } from '../engine/types'
import { hojaVela, type EstadoDemo } from './datos'
import { notasVela } from './notas'

export type FuenteId = 'extracto' | 'contable' | 'correo' | 'chat' | 'carpeta'

export const FUENTES: { id: FuenteId; nombre: string; detalle: string }[] = [
  { id: 'extracto', nombre: 'Extracto bancario', detalle: 'Saldo y movimientos' },
  { id: 'contable', nombre: 'Sistema contable', detalle: 'Facturas y pagos' },
  { id: 'correo', nombre: 'Correo', detalle: 'Promesas y pedidos' },
  { id: 'chat', nombre: 'Chat del equipo', detalle: 'Lo que se habla' },
  { id: 'carpeta', nombre: 'Carpeta compartida', detalle: 'Contratos y documentos' },
]

export type Hablante = 'Myko' | 'Amanita' | 'Reishi' | 'Bolete' | 'Maitake' | 'Martín'

export interface Llegada {
  fuente: FuenteId
  cuando: string
  de?: string
  titulo: string
  lineas: string[]
}

export type Interaccion = 'perfil' | 'permisos' | 'cobro' | 'decision' | 'revision'

export interface Paso {
  capitulo: string
  titulo: string
  /** Qué debe entender el jurado de este paso, en una frase. */
  idea: string
  llega?: Llegada[]
  mensajes: { de: Hablante; texto: string }[]
  interaccion?: Interaccion
  /** Mensajes que aparecen después de la interacción. */
  despues?: { de: Hablante; texto: string }[]
}

export const PASOS: Paso[] = [
  {
    capitulo: 'Onboarding',
    titulo: 'Reishi conoce a Martín',
    idea: 'No hay formularios: Mycelium plantea una hipótesis y la persona solo confirma.',
    mensajes: [
      { de: 'Myko', texto: 'Hola Martín. Por tu correo y la estructura de Vela Industrial, asumo que diriges una empresa B2B de unas 40 personas y que cada lunes lo que más te importa es saber qué dinero entra y qué sale. Confianza: 85 %.' },
      { de: 'Myko', texto: '¿Es así? Y dime cuánto es lo mínimo que quieres tener siempre en el banco.' },
    ],
    interaccion: 'perfil',
    despues: [
      { de: 'Martín', texto: 'Así es. Nunca quiero bajar de $10,000.' },
      { de: 'Myko', texto: 'Anotado en tu bóveda privada: colchón de $10,000. Confianza: 98 %. Te presento a Reishi, que cuida los libros.' },
    ],
  },
  {
    capitulo: 'Onboarding',
    titulo: 'Fuentes y permisos',
    idea: 'Se conectan las fuentes que ya existen y se decide quién ve qué antes de invitar al equipo.',
    mensajes: [
      { de: 'Reishi', texto: 'No necesito tu historial. Conecto cinco fuentes que ya tienes y armo tu caja desde el saldo de hoy: extracto bancario, sistema contable, correo, chat del equipo y carpeta compartida.' },
      { de: 'Amanita', texto: 'Soy Amanita. Antes de que entre tu equipo, separo lo privado de lo compartido. Toca un rol para ver qué vería cada uno.' },
    ],
    interaccion: 'permisos',
  },
  {
    capitulo: 'Día 1',
    titulo: 'Llega el saldo de hoy',
    idea: 'La hoja de caja nace con una sola fila: el saldo real del banco.',
    llega: [{ fuente: 'extracto', cuando: 'lun 16 nov, 9:05 a. m.', titulo: 'Extracto de la cuenta corriente', lineas: ['06 nov  Industrias Faro  +$9,800', '09 nov  Polímeros Alfa  -$8,200', '11 nov  Empaques Delta  +$6,400', '13 nov  Cargas laborales  -$11,500', 'Saldo hoy: $28,400'] }],
    mensajes: [{ de: 'Reishi', texto: 'Tu hoja de caja nace aquí: $28,400 en el banco hoy. Todavía no sé qué viene; eso me lo dirán las otras fuentes.' }],
  },
  {
    capitulo: 'Día 1',
    titulo: 'Lo que dice el sistema contable',
    idea: 'Con solo el sistema contable, la foto es mala: tres facturas vencidas que nadie sabe si se van a pagar.',
    llega: [
      {
        fuente: 'contable',
        cuando: 'lun 16 nov, 9:06 a. m.',
        titulo: 'Facturas por cobrar y por pagar',
        lineas: ['Por cobrar: NortePack $14,200 · vencida', 'Por cobrar: Grupo Almena $11,600 · vencida', 'Por cobrar: Soluciones Boreal $8,500 · vence 25 nov', 'Por cobrar: Distribuidora Cima $4,900 · vencida', 'Por pagar: Resinas $7,400 · Arriendo $6,500 · Fletes $2,500 · Nómina $22,000'],
      },
    ],
    mensajes: [
      { de: 'Reishi', texto: 'Con lo que dice el sistema contable, noviembre cierra en -$1,500. Hay $38,400 por pagar y solo cuento con Soluciones Boreal, que paga puntual hace seis meses. Las otras tres facturas están vencidas y no tengo ninguna señal de que vayan a pagar.' },
    ],
  },
  {
    capitulo: 'Día 1',
    titulo: 'Lo que dice el correo',
    idea: 'Una promesa por correo cambia la proyección: lo probable entra, pero marcado como probable.',
    llega: [
      { fuente: 'correo', cuando: 'vie 13 nov', de: 'Roberto Silva, Grupo Almena', titulo: 'Re: factura FAC-1049', lineas: ['«Ya quedó programada en el lote de pagos del jueves 19 de noviembre.»'] },
      { fuente: 'correo', cuando: 'jue 5 nov', de: 'Laura Gómez, NortePack', titulo: 'Re: factura FAC-1042', lineas: ['«Programamos pago para el 10 de noviembre.»'] },
    ],
    mensajes: [
      { de: 'Reishi', texto: 'Grupo Almena prometió pagar el jueves 19: lo cuento como probable y el cierre sube a $10,100, justo en tu colchón. NortePack prometió pagar el 10 y no pagó: la dejo en riesgo hasta entender por qué.' },
    ],
  },
  {
    capitulo: 'Día 1',
    titulo: 'El chat y la carpeta: la contradicción',
    idea: 'Lo que ninguna fuente sabe sola: cruzarlas revela por qué no paga NortePack.',
    llega: [
      { fuente: 'chat', cuando: 'jue 12 nov', de: 'Laura Gómez a Diego (Ventas)', titulo: 'Hilo con NortePack', lineas: ['«No hemos liberado el pago porque nos falta la nota de entrega firmada del lote 4B.»'] },
      { fuente: 'carpeta', cuando: 'sáb 14 nov', titulo: 'Nota-Entrega-Lote-4B.pdf', lineas: ['Firmada por bodega. Subida a la carpeta compartida.'] },
    ],
    mensajes: [
      { de: 'Reishi', texto: 'Aquí está la contradicción. El sistema contable solo dice «vencida». El correo dice que pagaban el 10. El chat dice que no pagan porque falta la nota de entrega. Y la nota ya está en la carpeta compartida, firmada. Hay $14,200 trabados por un documento que nadie envió.' },
    ],
  },
  {
    capitulo: 'Caso 1',
    titulo: 'El cobro con memoria',
    idea: 'Reishi redacta con toda la historia; la persona aprueba. Nada se envía solo.',
    mensajes: [{ de: 'Reishi', texto: 'Te dejé el correo listo para Laura, con la nota de entrega adjunta. La memoria vive en Mycelium: puedes redactar con Claude o con ChatGPT sin perder el contexto. Tú decides si va a tus borradores.' }],
    interaccion: 'cobro',
    despues: [
      { de: 'Martín', texto: 'Guárdalo en mis borradores.' },
      { de: 'Reishi', texto: 'Listo. Los $14,200 pasan a probables para el jueves 19: el cierre sube a $24,300. Siguen en dorado hasta que el dinero entre.' },
    ],
  },
  {
    capitulo: 'Caso 2',
    titulo: 'Planta pide $6,800',
    idea: 'Una decisión de otra área, vista desde la caja: el coach compara caminos con números exactos y no decide por ti.',
    llega: [{ fuente: 'correo', cuando: 'vie 13 nov, 4:40 p. m.', de: 'Sofía Ríos, Planta', titulo: 'Selladora Térmica L2', lineas: ['«El técnico puede cambiar el módulo esta semana por $6,800 contra entrega. Si esperamos a diciembre corremos riesgo de parar la línea.»'] }],
    mensajes: [
      { de: 'Bolete', texto: 'Operaciones necesita reparar la Selladora L2 esta semana: $6,800.' },
      { de: 'Maitake', texto: 'No decido por ti. Si pagas hoy sin esperar a NortePack, noviembre cierra en $3,300, bajo tu colchón; y si Almena se atrasa, en -$8,300. Si pagas el jueves 19, cuando NortePack confirme, cierra en $17,500 y la máquina se repara el viernes 20.' },
    ],
    interaccion: 'decision',
    despues: [
      { de: 'Martín', texto: 'Pago el jueves 19, cuando NortePack confirme.' },
      { de: 'Maitake', texto: 'Guardé la decisión en tu bóveda con el resultado en blanco. El jueves te pregunto cómo salió.' },
    ],
  },
  {
    capitulo: 'Caso 3',
    titulo: 'El contrato que nadie revisó',
    idea: 'Cruzar la factura con el contrato encuentra dinero que se estaba yendo.',
    llega: [{ fuente: 'carpeta', cuando: 'contrato vigente', titulo: 'Contrato Resinas del Norte', lineas: ['Precio pactado hasta diciembre: $6,200 por entrega.', 'Factura PRV-408 recibida: $7,400.'] }],
    mensajes: [{ de: 'Reishi', texto: 'Resinas del Norte facturó $1,200 por encima del contrato. Si se corrige, el cierre de noviembre sube a $18,700.' }],
    interaccion: 'revision',
    despues: [{ de: 'Reishi', texto: 'La dejé en revisión con Clara, de Finanzas. Ahorro potencial: $1,200.' }],
  },
  {
    capitulo: 'Día a día',
    titulo: 'Lo que quedó construido',
    idea: 'En minutos, con fuentes que ya existían, Vela Industrial tiene una caja con memoria. Desde aquí se opera cada día.',
    mensajes: [{ de: 'Reishi', texto: 'Esto es lo que construimos juntos esta mañana. Desde ahora trabajamos día a día: me cuentas lo que pasa, subes el extracto cuando lo tengas y me preguntas lo que quieras.' }],
  },
]

export interface Avance {
  perfil: boolean
  cobro: boolean
  decision: boolean
  revision: boolean
}

export const AVANCE_INICIAL: Avance = { perfil: false, cobro: false, decision: false, revision: false }

export function estadoDemo(a: Avance): EstadoDemo {
  return { borradorNortePack: a.cobro, decisionGuardada: a.decision, resinasEnRevision: a.revision }
}

/** La hoja de caja tal como la conoce Reishi en cada paso del recorrido. */
export function hojaEnPaso(paso: number, a: Avance): HojaDeCaja {
  const h = hojaVela(estadoDemo(a))
  if (paso < 2) {
    h.cuentas = []
    h.movimientos = []
  }
  if (paso < 3) {
    h.programados = []
    h.porCobrar = []
  }
  if (paso === 3) {
    h.porCobrar = h.porCobrar.map((c) =>
      c.id === 'FAC-1049' ? { ...c, certeza: 'riesgo', senal: 'Vencida desde el 11 nov. Sin señal de pago.' } : c.id === 'FAC-1042' ? { ...c, senal: 'Vencida desde el 31 oct. Sin señal de pago.' } : c,
    )
  }
  if (paso === 4) h.porCobrar = h.porCobrar.map((c) => (c.id === 'FAC-1042' ? { ...c, senal: 'Prometió pagar el 10 nov por correo y no pagó.' } : c))
  return h
}

/** Fuentes ya leídas en cada paso. */
export function fuentesLeidas(paso: number): FuenteId[] {
  const orden: [number, FuenteId][] = [
    [2, 'extracto'],
    [3, 'contable'],
    [4, 'correo'],
    [5, 'chat'],
    [5, 'carpeta'],
  ]
  return orden.filter(([p]) => paso >= p).map(([, f]) => f)
}

/** Lo que la bóveda va guardando, paso a paso. */
export function notasEnPaso(paso: number, a: Avance): NotaBoveda[] {
  const todas = notasVela(estadoDemo(a))
  const desde: Record<string, number> = {
    'finanzas/almena-promesa-pago.md': 4,
    'finanzas/nortepack-fac-1042.md': 5,
    'operaciones/selladora-l2-reparacion.md': 7,
    'decisiones/2026-11-16-compuerta-selladora-l2.md': 7,
    'finanzas/resinas-sobreprecio-contrato.md': 8,
  }
  const perfil: NotaBoveda = {
    ruta: 'perfil/martin-soler.md',
    titulo: 'Perfil · Martín Soler',
    type: 'fact',
    etiqueta: 'Confirmado',
    claim: 'Martín dirige Vela Industrial (B2B, 42 personas). Cada lunes revisa qué entra y qué sale. Colchón mínimo en banco: $10,000.',
    provenance: [{ source_type: 'manual', source_id: 'entrevista con Myko', captured_at: '2026-11-16T09:04:00-05:00' }],
    confidence: 0.98,
    last_verified: '2026-11-16',
    freshness_days: 90,
    memory_class: 'procedural',
    areas: ['Dirección'],
  }
  const lista = todas.filter((n) => paso >= (desde[n.ruta] ?? 99))
  return a.perfil ? [perfil, ...lista] : lista
}
