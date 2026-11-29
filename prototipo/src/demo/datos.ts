// Dataset de Vela Industrial (SPEC.md, sección 3). Empresa y datos ficticios.
import { CATEGORIAS_BASE } from '../engine/caja'
import type { HojaDeCaja, Periodo, Programado } from '../engine/types'

export const HOY = '2026-11-16'
export const COLCHON = 10000
export const CUENTA = 'principal'

export const SEMANA_1: Periodo = { id: 's1', desde: '2026-11-16', hasta: '2026-11-22', etiqueta: 'Esta semana · 16-22 nov' }
export const SEMANA_2: Periodo = { id: 's2', desde: '2026-11-23', hasta: '2026-11-30', etiqueta: 'Próxima semana · 23-30 nov' }
export const PERIODOS_DEMO = [SEMANA_1, SEMANA_2]

/** Periodos para la pestaña Proyección semanal (incluye dos semanas reales del extracto). */
export const PERIODOS_HOJA: Periodo[] = [
  { id: 'r1', desde: '2026-11-02', hasta: '2026-11-08', etiqueta: '02-08 nov' },
  { id: 'r2', desde: '2026-11-09', hasta: '2026-11-15', etiqueta: '09-15 nov' },
  { ...SEMANA_1, etiqueta: '16-22 nov' },
  { ...SEMANA_2, etiqueta: '23-30 nov' },
]

export const SELLADORA: Programado = {
  id: 'OPS-L2',
  ref: 'OPS-L2',
  vence: '2026-11-19',
  concepto: 'Selladora Térmica L2 · Operaciones',
  categoria: 'Mantenimiento y reparaciones',
  area: 'Operaciones',
  tipo: 'Egreso',
  monto: 6800,
  certeza: 'confirmado',
  fuente: 'Correo',
  nota: 'Aprobada con compuerta: se paga cuando NortePack confirme.',
}

export interface EstadoDemo {
  /** Pantalla 4: borrador guardado, NortePack pasa a probable. */
  borradorNortePack: boolean
  /** Pantalla 5: decisión guardada (escenario B). */
  decisionGuardada: boolean
  /** Pantalla 3: factura de Resinas marcada en revisión. */
  resinasEnRevision: boolean
}

export const ESTADO_INICIAL: EstadoDemo = { borradorNortePack: false, decisionGuardada: false, resinasEnRevision: false }

export function hojaVela(e: EstadoDemo = ESTADO_INICIAL): HojaDeCaja {
  const programados: Programado[] = [
    {
      id: 'PRV-408', ref: 'PRV-408', vence: '2026-11-20', concepto: 'Resinas del Norte · 20 ton de resina', categoria: 'Compras a proveedores',
      area: 'Finanzas', tipo: 'Egreso', monto: 7400, certeza: 'confirmado', fuente: 'Sistema contable',
      alerta: e.resinasEnRevision ? 'En revisión con Clara · Ahorro potencial $1,200' : 'Contrato fija $6,200 · +$1,200',
    },
    {
      id: 'OP-210', ref: 'OP-210', vence: '2026-11-25', concepto: 'Arriendo y servicios de planta', categoria: 'Arriendo y servicios',
      area: 'Dirección', tipo: 'Egreso', monto: 6500, certeza: 'confirmado', fuente: 'Sistema contable', nota: 'Pago mensual', periodicidad: 'mensual',
    },
    {
      id: 'PRV-412', ref: 'PRV-412', vence: '2026-11-27', concepto: 'Logística Vía Sur · fletes', categoria: 'Transporte y fletes',
      area: 'Operaciones', tipo: 'Egreso', monto: 2500, certeza: 'confirmado', fuente: 'Sistema contable', nota: 'Factura validada',
    },
    {
      id: 'NOM-11B', ref: 'NOM-11B', vence: '2026-11-30', concepto: 'Nómina quincenal · 42 personas', categoria: 'Nómina',
      area: 'Dirección', tipo: 'Egreso', monto: 22000, certeza: 'confirmado', fuente: 'Sistema contable', nota: 'Crítico e inamovible',
    },
  ]
  if (e.decisionGuardada) programados.push(SELLADORA)

  return {
    empresa: 'Vela Industrial',
    moneda: 'USD',
    hoy: HOY,
    colchon: COLCHON,
    cuentas: [{ id: CUENTA, nombre: 'Cuenta corriente principal', tipo: 'Corriente', saldoInicial: 31900, fechaSaldoInicial: '2026-11-05' }],
    categorias: CATEGORIAS_BASE.map((c) => ({ ...c })),
    movimientos: [
      { id: 'M1', fecha: '2026-11-06', cuentaId: CUENTA, tipo: 'Ingreso', categoria: 'Cobro a clientes', descripcion: 'Industrias Faro · pago de factura', area: 'Finanzas', entrada: 9800, salida: 0, fuente: 'Extracto bancario' },
      { id: 'M2', fecha: '2026-11-09', cuentaId: CUENTA, tipo: 'Egreso', categoria: 'Compras a proveedores', descripcion: 'Polímeros Alfa · materia prima', area: 'Operaciones', entrada: 0, salida: 8200, fuente: 'Extracto bancario' },
      { id: 'M3', fecha: '2026-11-11', cuentaId: CUENTA, tipo: 'Ingreso', categoria: 'Cobro a clientes', descripcion: 'Empaques Delta · pago de factura', area: 'Finanzas', entrada: 6400, salida: 0, fuente: 'Extracto bancario' },
      { id: 'M4', fecha: '2026-11-13', cuentaId: CUENTA, tipo: 'Egreso', categoria: 'Nómina', descripcion: 'Cargas laborales', area: 'Dirección', entrada: 0, salida: 11500, fuente: 'Extracto bancario' },
    ],
    programados,
    porCobrar: [
      {
        id: 'FAC-1042', factura: 'FAC-1042', cliente: 'NortePack', contacto: 'Laura Gómez (Compras)', monto: 14200, emision: '2026-10-01', vence: '2026-10-31',
        estadoContable: 'Vencida, sin notas',
        senal: e.borradorNortePack
          ? 'Borrador con la nota de entrega listo. Pago esperado el jue 19 nov.'
          : 'Contradicción: espera la nota de entrega del lote 4B, que ya está en Carpeta compartida.',
        fechaEsperada: '2026-11-19', certeza: e.borradorNortePack ? 'probable' : 'riesgo', fuente: 'Chat del equipo',
      },
      {
        id: 'FAC-1049', factura: 'FAC-1049', cliente: 'Grupo Almena', contacto: 'Roberto Silva (Tesorería)', monto: 11600, emision: '2026-10-12', vence: '2026-11-11',
        estadoContable: 'Vencida', senal: 'Promesa por correo: lote de pagos del jue 19 nov.', fechaEsperada: '2026-11-19', certeza: 'probable', fuente: 'Correo',
      },
      {
        id: 'FAC-1055', factura: 'FAC-1055', cliente: 'Soluciones Boreal', contacto: 'Ana Ruiz (Finanzas)', monto: 8500, emision: '2026-10-26', vence: '2026-11-25',
        estadoContable: 'Vigente', senal: 'Paga el día exacto hace 6 meses.', fechaEsperada: '2026-11-25', certeza: 'confirmado', fuente: 'Historial',
      },
      {
        id: 'FAC-1038', factura: 'FAC-1038', cliente: 'Distribuidora Cima', contacto: 'Carlos Vera (Gerencia)', monto: 4900, emision: '2026-09-25', vence: '2026-10-25',
        estadoContable: 'Vencida', senal: 'Sin señal: dos correos sin respuesta desde el 02 nov.', certeza: 'excluido', fuente: 'Correo',
      },
    ],
  }
}

/** Escenario A de la Pantalla 5: pagar la reparación hoy, sin esperar a que NortePack confirme. */
export function hojaEscenarioA(opciones: { almenaAtrasada?: boolean } = {}): HojaDeCaja {
  const h = hojaVela(ESTADO_INICIAL)
  h.programados.push({ ...SELLADORA, vence: HOY })
  if (opciones.almenaAtrasada) h.porCobrar = h.porCobrar.map((c) => (c.id === 'FAC-1049' ? { ...c, fechaEsperada: '2026-12-04' } : c))
  return h
}

/** Escenario B: NortePack confirma y la reparación se paga el jueves 19. */
export function hojaEscenarioB(opciones: { resinasCorregida?: boolean } = {}): HojaDeCaja {
  const h = hojaVela({ borradorNortePack: true, decisionGuardada: true, resinasEnRevision: false })
  if (opciones.resinasCorregida) h.programados = h.programados.map((p) => (p.id === 'PRV-408' ? { ...p, monto: 6200 } : p))
  return h
}
