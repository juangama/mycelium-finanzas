import { aDiaHabil, corta, enRango, finDeMes, lunesDe, sumarDias } from '../lib/fechas'
import type {
  Certeza,
  EstadoPeriodo,
  HojaDeCaja,
  LineaProyeccion,
  Periodo,
  Programado,
  ResultadoPeriodo,
} from './types'

export const CERTEZAS_EN_PROYECCION: Certeza[] = ['confirmado', 'probable']

export const CATEGORIAS_BASE = [
  { nombre: 'Cobro a clientes', tipo: 'Ingreso' as const },
  { nombre: 'Anticipos de clientes', tipo: 'Ingreso' as const },
  { nombre: 'Préstamos recibidos', tipo: 'Ingreso' as const },
  { nombre: 'Otros ingresos', tipo: 'Ingreso' as const },
  { nombre: 'Compras a proveedores', tipo: 'Egreso' as const },
  { nombre: 'Nómina', tipo: 'Egreso' as const },
  { nombre: 'Arriendo y servicios', tipo: 'Egreso' as const },
  { nombre: 'Transporte y fletes', tipo: 'Egreso' as const },
  { nombre: 'Impuestos y retenciones', tipo: 'Egreso' as const },
  { nombre: 'Pago de préstamos', tipo: 'Egreso' as const },
  { nombre: 'Bancarios y comisiones', tipo: 'Egreso' as const },
  { nombre: 'Honorarios y servicios', tipo: 'Egreso' as const },
  { nombre: 'Mantenimiento y reparaciones', tipo: 'Egreso' as const },
  { nombre: 'Retiros del socio', tipo: 'Egreso' as const },
  { nombre: 'Otros egresos', tipo: 'Egreso' as const },
]

/** Saldo total de las cuentas al inicio del día `fecha` (movimientos anteriores a esa fecha). */
export function saldoAl(hoja: HojaDeCaja, fecha: string): number {
  let saldo = 0
  for (const c of hoja.cuentas) if (c.fechaSaldoInicial <= fecha) saldo += c.saldoInicial
  for (const m of hoja.movimientos) {
    const cuenta = hoja.cuentas.find((c) => c.id === m.cuentaId)
    if (cuenta && m.fecha < cuenta.fechaSaldoInicial) continue
    if (m.fecha < fecha && m.fecha <= hoja.hoy) saldo += m.entrada - m.salida
  }
  return saldo
}

/** Saldo de una cuenta al cierre de hoy. */
export function saldoCuenta(hoja: HojaDeCaja, cuentaId: string) {
  const cuenta = hoja.cuentas.find((c) => c.id === cuentaId)
  if (!cuenta) return { entradas: 0, salidas: 0, saldo: 0 }
  let entradas = 0
  let salidas = 0
  for (const m of hoja.movimientos) {
    if (m.cuentaId !== cuentaId || m.fecha < cuenta.fechaSaldoInicial || m.fecha > hoja.hoy) continue
    entradas += m.entrada
    salidas += m.salida
  }
  return { entradas, salidas, saldo: cuenta.saldoInicial + entradas - salidas }
}

/** Fechas en que cae un programado (con su repetición) entre `desde` y `hasta`, ya corridas a día hábil. */
export function ocurrencias(p: Programado, desde: string, hasta: string): string[] {
  if (!p.periodicidad) {
    const f = aDiaHabil(p.vence)
    return f >= desde && f <= hasta ? [f] : []
  }
  const fechas: string[] = []
  for (let n = 0; n < 400; n++) {
    const base = p.periodicidad === 'mensual' ? sumarMeses(p.vence, n) : sumarDias(p.vence, (p.periodicidad === 'semanal' ? 7 : 14) * n)
    if (base > hasta) break
    const efectiva = aDiaHabil(base)
    if (efectiva >= desde && efectiva <= hasta) fechas.push(efectiva)
  }
  return fechas
}

/** Suma n meses conservando el día original (31 ene + 1 = 28 feb, + 2 = 31 mar). */
function sumarMeses(iso: string, n: number): string {
  const [a, m, d] = iso.split('-').map(Number)
  const primero = new Date(Date.UTC(a, m - 1 + n, 1))
  const ultimo = new Date(Date.UTC(primero.getUTCFullYear(), primero.getUTCMonth() + 1, 0)).getUTCDate()
  primero.setUTCDate(Math.min(d, ultimo))
  return primero.toISOString().slice(0, 10)
}

/** Flujos futuros (desde hoy) que todavía no han pasado por el banco. */
export function lineasPendientes(hoja: HojaDeCaja, hasta: string, certezas = CERTEZAS_EN_PROYECCION): LineaProyeccion[] {
  const lineas: LineaProyeccion[] = []
  const inicioCuentas = hoja.cuentas.reduce((m, c) => (c.fechaSaldoInicial < m ? c.fechaSaldoInicial : m), hoja.hoy)
  const hace7 = sumarDias(hoja.hoy, -7)
  const desdeVencidos = inicioCuentas > hace7 ? inicioCuentas : hace7
  for (const p of hoja.programados) {
    if (p.pagado || !certezas.includes(p.certeza)) continue
    // Un pago único vencido y sin pagar sigue pendiente: se proyecta para hoy.
    // Periódicos: una ocurrencia de los últimos 7 días que no se ha visto en el banco sigue pendiente y se proyecta a hoy,
    // igual que un pago único vencido. Las más viejas (o anteriores al saldo inicial) se dan por atendidas.
    const fechas = p.periodicidad ? ocurrencias(p, desdeVencidos, hasta) : [aDiaHabil(p.vence)]
    fechas.forEach((original, i) => {
      if (original > hasta || p.pagadas?.includes(original)) return
      const fecha = original < hoja.hoy ? hoja.hoy : original
      lineas.push({
        id: p.periodicidad ? `${p.id}#${i}` : p.id,
        fecha,
        concepto: p.concepto,
        categoria: p.categoria,
        tipo: p.tipo,
        monto: p.tipo === 'Ingreso' ? p.monto : -p.monto,
        certeza: p.certeza,
        fuente: p.fuente,
        origen: 'programado',
      })
    })
  }
  for (const c of hoja.porCobrar) {
    if (!certezas.includes(c.certeza) || !c.fechaEsperada) continue
    const fecha = c.fechaEsperada < hoja.hoy ? hoja.hoy : c.fechaEsperada
    if (fecha > hasta) continue
    lineas.push({
      id: c.id,
      fecha,
      concepto: c.factura ? `${c.cliente} · ${c.factura}` : c.cliente,
      categoria: 'Cobro a clientes',
      tipo: 'Ingreso',
      monto: c.monto,
      certeza: c.certeza,
      fuente: c.fuente,
      origen: 'porCobrar',
    })
  }
  return lineas.sort((a, b) => a.fecha.localeCompare(b.fecha))
}

export function estadoDe(periodo: Periodo, hoy: string): EstadoPeriodo {
  if (periodo.hasta < hoy) return 'Real'
  if (periodo.desde <= hoy) return 'En curso'
  return 'Proyectado'
}

/** Proyección encadenada: el saldo final de un periodo es el inicial del siguiente. */
export function proyectar(hoja: HojaDeCaja, periodos: Periodo[], certezas = CERTEZAS_EN_PROYECCION): ResultadoPeriodo[] {
  if (periodos.length === 0) return []
  const ultimo = periodos[periodos.length - 1].hasta
  const pendientes = lineasPendientes(hoja, ultimo, certezas)
  const resultados: ResultadoPeriodo[] = []
  for (const periodo of periodos) {
    const lineas: LineaProyeccion[] = []
    for (const m of hoja.movimientos) {
      if (m.tipo === 'Transferencia') continue
      if (!enRango(m.fecha, periodo.desde, periodo.hasta) || m.fecha > hoja.hoy) continue
      const cuenta = hoja.cuentas.find((c) => c.id === m.cuentaId)
      if (cuenta && m.fecha < cuenta.fechaSaldoInicial) continue
      lineas.push({
        id: m.id,
        fecha: m.fecha,
        concepto: m.descripcion,
        categoria: m.categoria,
        tipo: m.entrada > 0 ? 'Ingreso' : 'Egreso',
        monto: m.entrada - m.salida,
        certeza: 'real',
        fuente: m.fuente,
        origen: 'movimiento',
      })
    }
    for (const l of pendientes) if (enRango(l.fecha, periodo.desde, periodo.hasta)) lineas.push(l)
    lineas.sort((a, b) => a.fecha.localeCompare(b.fecha))
    const ingresos = lineas.filter((l) => l.monto > 0).reduce((s, l) => s + l.monto, 0)
    const egresos = lineas.filter((l) => l.monto < 0).reduce((s, l) => s - l.monto, 0)
    const porCategoria: Record<string, number> = {}
    for (const l of lineas) porCategoria[l.categoria] = (porCategoria[l.categoria] ?? 0) + l.monto
    // Saldo final = lo real hasta el cierre del periodo (o hasta hoy) + lo pendiente hasta el cierre.
    const corteReal = periodo.hasta < hoja.hoy ? periodo.hasta : hoja.hoy
    const real = saldoAl(hoja, sumarDias(corteReal, 1))
    const pendiente = pendientes.filter((l) => l.fecha <= periodo.hasta).reduce((s, l) => s + l.monto, 0)
    const saldoFinal = real + pendiente
    const saldoInicial = saldoFinal - ingresos + egresos
    resultados.push({ periodo, estado: estadoDe(periodo, hoja.hoy), saldoInicial, ingresos, egresos, saldoFinal, lineas, porCategoria })
  }
  return resultados
}

/** Semanas de lunes a domingo que cubren [desde, hasta]. */
export function semanas(desde: string, hasta: string): Periodo[] {
  const periodos: Periodo[] = []
  let inicio = lunesDe(desde)
  while (inicio <= hasta) {
    const fin = sumarDias(inicio, 6)
    periodos.push({ id: inicio, desde: inicio, hasta: fin, etiqueta: `${corta(inicio)} al ${corta(fin)}` })
    inicio = sumarDias(inicio, 7)
  }
  return periodos
}

/** Semanas desde la de `hoy` hasta cubrir `n` semanas más, para el MVP. */
export function semanasDesdeHoy(hoy: string, atras: number, adelante: number): Periodo[] {
  const lunes = lunesDe(hoy)
  return semanas(sumarDias(lunes, -7 * atras), sumarDias(lunes, 7 * adelante + 6))
}

export function cierreDeMes(hoja: HojaDeCaja): { fecha: string; saldo: number } {
  const fin = finDeMes(hoja.hoy)
  const res = proyectar(hoja, [{ id: 'mes', desde: hoja.hoy, hasta: fin, etiqueta: '' }])
  return { fecha: fin, saldo: res[0].saldoFinal }
}

export function totalPorCobrar(hoja: HojaDeCaja) {
  const total = hoja.porCobrar.reduce((s, c) => s + c.monto, 0)
  const vencido = hoja.porCobrar.filter((c) => c.vence < hoja.hoy).reduce((s, c) => s + c.monto, 0)
  return { total, vencido }
}
