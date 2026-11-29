// Modelo de datos de la Hoja de caja. Todas las fechas son ISO (AAAA-MM-DD).

export type Fuente =
  | 'Extracto bancario'
  | 'Sistema contable'
  | 'Correo'
  | 'Chat del equipo'
  | 'Carpeta compartida'
  | 'Historial'
  | 'Manual'

export type TipoCategoria = 'Ingreso' | 'Egreso'

export interface Categoria {
  nombre: string
  tipo: TipoCategoria
  presupuestoMensual?: number
}

export interface Cuenta {
  id: string
  nombre: string
  tipo: string
  saldoInicial: number
  fechaSaldoInicial: string
}

export type TipoMovimiento = 'Ingreso' | 'Egreso' | 'Transferencia'

export interface Movimiento {
  id: string
  fecha: string
  cuentaId: string
  tipo: TipoMovimiento
  categoria: string
  descripcion: string
  area: string
  entrada: number
  salida: number
  fuente: Fuente
}

/** Certeza de un flujo futuro. Solo confirmado y probable entran en la proyección. */
export type Certeza = 'confirmado' | 'probable' | 'riesgo' | 'excluido'

export type Periodicidad = 'mensual' | 'quincenal' | 'semanal'

export interface Programado {
  id: string
  ref?: string
  vence: string
  concepto: string
  categoria: string
  area: string
  tipo: TipoCategoria
  /** Monto siempre positivo; el tipo define el signo. */
  monto: number
  certeza: Certeza
  fuente: Fuente
  /** Si ya se pagó o cobró, queda fuera de la proyección para no contarlo dos veces. */
  pagado?: boolean
  /** Repetición mensual opcional: el mismo día de cada mes. */
  periodicidad?: Periodicidad
  /** Fechas de ocurrencias periódicas ya pagadas (conciliadas con el extracto). */
  pagadas?: string[]
  nota?: string
  alerta?: string
}

export interface PorCobrar {
  id: string
  factura: string
  cliente: string
  contacto?: string
  monto: number
  emision: string
  vence: string
  estadoContable: string
  senal: string
  fechaEsperada?: string
  certeza: Certeza
  fuente: Fuente
}

export interface HojaDeCaja {
  empresa: string
  moneda: 'USD'
  hoy: string
  colchon: number
  cuentas: Cuenta[]
  categorias: Categoria[]
  movimientos: Movimiento[]
  programados: Programado[]
  porCobrar: PorCobrar[]
}

export interface Periodo {
  id: string
  desde: string
  hasta: string
  etiqueta: string
}

export type EstadoPeriodo = 'Real' | 'En curso' | 'Proyectado'

export interface LineaProyeccion {
  id: string
  fecha: string
  concepto: string
  categoria: string
  tipo: TipoCategoria
  /** Con signo: positivo entra, negativo sale. */
  monto: number
  certeza: Certeza | 'real'
  fuente: Fuente
  origen: 'movimiento' | 'programado' | 'porCobrar'
}

export interface ResultadoPeriodo {
  periodo: Periodo
  estado: EstadoPeriodo
  saldoInicial: number
  ingresos: number
  egresos: number
  saldoFinal: number
  lineas: LineaProyeccion[]
  porCategoria: Record<string, number>
}
