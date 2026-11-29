import { describe, expect, it } from 'vitest'
import {
  CATEGORIAS_BASE,
  CERTEZAS_EN_PROYECCION,
  cierreDeMes,
  estadoDe,
  lineasPendientes,
  ocurrencias,
  proyectar,
  saldoAl,
  saldoCuenta,
  semanas,
  semanasDesdeHoy,
  totalPorCobrar,
} from './caja'
import type { Cuenta, HojaDeCaja, Movimiento, Periodo, PorCobrar, Programado } from './types'
import { diaSemana } from '../lib/fechas'
import { PERIODOS_DEMO, PERIODOS_HOJA, hojaEscenarioB, hojaVela } from '../demo/datos'

// ---------- Fábricas de datos ficticios ----------

const HOY = '2026-11-16' // lunes

function cuenta(id: string, saldoInicial: number, fechaSaldoInicial = '2026-11-01'): Cuenta {
  return { id, nombre: `Cuenta ${id}`, tipo: 'Corriente', saldoInicial, fechaSaldoInicial }
}

let n = 0
function mov(fecha: string, monto: number, extra: Partial<Movimiento> = {}): Movimiento {
  n++
  return {
    id: `M${n}`,
    fecha,
    cuentaId: 'a',
    tipo: monto >= 0 ? 'Ingreso' : 'Egreso',
    categoria: monto >= 0 ? 'Cobro a clientes' : 'Otros egresos',
    descripcion: `mov ${n}`,
    area: 'Finanzas',
    entrada: monto > 0 ? monto : 0,
    salida: monto < 0 ? -monto : 0,
    fuente: 'Extracto bancario',
    ...extra,
  }
}

function prog(vence: string, monto: number, extra: Partial<Programado> = {}): Programado {
  n++
  return {
    id: `P${n}`,
    vence,
    concepto: `prog ${n}`,
    categoria: 'Otros egresos',
    area: 'Finanzas',
    tipo: 'Egreso',
    monto,
    certeza: 'confirmado',
    fuente: 'Manual',
    ...extra,
  }
}

function cobro(fechaEsperada: string | undefined, monto: number, extra: Partial<PorCobrar> = {}): PorCobrar {
  n++
  return {
    id: `C${n}`,
    factura: `F-${n}`,
    cliente: `Cliente ${n}`,
    monto,
    emision: '2026-10-01',
    vence: '2026-11-30',
    estadoContable: 'Vigente',
    senal: '',
    fechaEsperada,
    certeza: 'confirmado',
    fuente: 'Manual',
    ...extra,
  }
}

function hoja(parcial: Partial<HojaDeCaja> = {}): HojaDeCaja {
  return {
    empresa: 'Empresa de prueba',
    moneda: 'USD',
    hoy: HOY,
    colchon: 0,
    cuentas: [cuenta('a', 1000)],
    categorias: CATEGORIAS_BASE.map((c) => ({ ...c })),
    movimientos: [],
    programados: [],
    porCobrar: [],
    ...parcial,
  }
}

const per = (desde: string, hasta: string, id = desde): Periodo => ({ id, desde, hasta, etiqueta: id })

// ---------- saldoAl ----------

describe('saldoAl', () => {
  it('solo saldo inicial', () => expect(saldoAl(hoja(), HOY)).toBe(1000))
  it('cuenta con saldo inicial posterior a la fecha no cuenta', () =>
    expect(saldoAl(hoja({ cuentas: [cuenta('a', 1000, '2026-11-20')] }), HOY)).toBe(0))
  it('el saldo inicial cuenta desde su propio día', () =>
    expect(saldoAl(hoja({ cuentas: [cuenta('a', 1000, HOY)] }), HOY)).toBe(1000))
  it('movimientos anteriores a la fecha suman, los del mismo día no', () => {
    const h = hoja({ movimientos: [mov('2026-11-10', 500), mov('2026-11-12', -200), mov(HOY, 999)] })
    expect(saldoAl(h, HOY)).toBe(1300)
    expect(saldoAl(h, '2026-11-17')).toBe(2299)
  })
  it('ignora movimientos anteriores al saldo inicial de su cuenta', () => {
    const h = hoja({ cuentas: [cuenta('a', 1000, '2026-11-05')], movimientos: [mov('2026-11-03', 700), mov('2026-11-06', 100)] })
    expect(saldoAl(h, HOY)).toBe(1100)
  })
  it('varias cuentas', () => {
    const h = hoja({
      cuentas: [cuenta('a', 1000), cuenta('b', 2500)],
      movimientos: [mov('2026-11-10', 300), mov('2026-11-11', -400, { cuentaId: 'b' })],
    })
    expect(saldoAl(h, HOY)).toBe(3400)
  })
  it('una transferencia entre cuentas no cambia el total', () => {
    const h = hoja({
      cuentas: [cuenta('a', 1000), cuenta('b', 0)],
      movimientos: [
        mov('2026-11-10', -400, { tipo: 'Transferencia', categoria: 'Transferencia' }),
        mov('2026-11-10', 400, { cuentaId: 'b', tipo: 'Transferencia', categoria: 'Transferencia' }),
      ],
    })
    expect(saldoAl(h, HOY)).toBe(1000)
  })
  it('sin cuentas ni movimientos es 0', () => expect(saldoAl(hoja({ cuentas: [] }), HOY)).toBe(0))
  // BUG: saldoAl cuenta como real un movimiento con fecha posterior a hoy (saldoCuenta y proyectar sí lo excluyen).
  it('no cuenta como real un movimiento con fecha posterior a hoy', () => {
    const h = hoja({ movimientos: [mov('2026-11-20', 5000)] })
    expect(saldoAl(h, '2026-11-25')).toBe(1000) // actual: 6000
  })
})

// ---------- saldoCuenta ----------

describe('saldoCuenta', () => {
  it('cuenta inexistente', () => expect(saldoCuenta(hoja(), 'zzz')).toEqual({ entradas: 0, salidas: 0, saldo: 0 }))
  it('suma entradas y salidas de su cuenta hasta hoy inclusive', () => {
    const h = hoja({
      cuentas: [cuenta('a', 1000), cuenta('b', 50)],
      movimientos: [mov('2026-11-10', 500), mov(HOY, -200), mov('2026-11-12', 999, { cuentaId: 'b' })],
    })
    expect(saldoCuenta(h, 'a')).toEqual({ entradas: 500, salidas: 200, saldo: 1300 })
    expect(saldoCuenta(h, 'b')).toEqual({ entradas: 999, salidas: 0, saldo: 1049 })
  })
  it('excluye movimientos futuros', () => {
    const h = hoja({ movimientos: [mov('2026-11-17', 500)] })
    expect(saldoCuenta(h, 'a').saldo).toBe(1000)
  })
  it('excluye movimientos anteriores al saldo inicial', () => {
    const h = hoja({ cuentas: [cuenta('a', 1000, '2026-11-05')], movimientos: [mov('2026-11-04', 300)] })
    expect(saldoCuenta(h, 'a')).toEqual({ entradas: 0, salidas: 0, saldo: 1000 })
  })
  it('incluye transferencias (mueven saldo de la cuenta)', () => {
    const h = hoja({ movimientos: [mov('2026-11-10', -300, { tipo: 'Transferencia' })] })
    expect(saldoCuenta(h, 'a').saldo).toBe(700)
  })
  it('demo: saldo de hoy $28,400 cuadra con saldoAl de mañana', () => {
    const h = hojaVela()
    expect(saldoCuenta(h, 'principal')).toEqual({ entradas: 16200, salidas: 19700, saldo: 28400 })
  })
  it('la suma de saldoCuenta cuadra con saldoAl del día siguiente a hoy', () => {
    const h = hoja({
      cuentas: [cuenta('a', 1000), cuenta('b', 2000, '2026-11-10')],
      movimientos: [mov('2026-11-05', 100), mov('2026-11-09', 50, { cuentaId: 'b' }), mov('2026-11-12', -70, { cuentaId: 'b' }), mov(HOY, 10)],
    })
    const total = saldoCuenta(h, 'a').saldo + saldoCuenta(h, 'b').saldo
    expect(total).toBe(saldoAl(h, '2026-11-17'))
    expect(total).toBe(3040)
  })
})

// ---------- ocurrencias ----------

describe('ocurrencias', () => {
  it('pago único: devuelve su fecha corrida a día hábil', () => {
    expect(ocurrencias(prog('2026-11-21', 10), '2026-11-01', '2026-11-30')).toEqual(['2026-11-23'])
    expect(ocurrencias(prog('2026-11-18', 10), '2026-11-01', '2026-11-30')).toEqual(['2026-11-18'])
  })
  // BUG: para un pago único la función ignora desde/hasta y devuelve la fecha aunque esté fuera del rango.
  it('pago único fuera del rango no tiene ocurrencias', () => {
    expect(ocurrencias(prog('2026-12-15', 10), '2026-11-01', '2026-11-30')).toEqual([]) // actual: ['2026-12-15']
  })
  it('mensual: mismo día cada mes, corrido a día hábil', () => {
    const p = prog('2026-09-05', 10, { periodicidad: 'mensual' })
    // 05 sep sáb → 07 sep; 05 oct lun; 05 nov jue; 05 dic sáb → 07 dic
    expect(ocurrencias(p, '2026-09-01', '2026-12-31')).toEqual(['2026-09-07', '2026-10-05', '2026-11-05', '2026-12-07'])
  })
  it('mensual: recorta por desde y hasta', () => {
    const p = prog('2026-01-10', 10, { periodicidad: 'mensual' })
    expect(ocurrencias(p, '2026-11-01', '2026-12-31')).toEqual(['2026-11-10', '2026-12-10'])
  })
  it('mensual: incluye la que se corre dentro del rango desde antes de desde', () => {
    const p = prog('2026-11-14', 10, { periodicidad: 'mensual' }) // sáb → lun 16
    expect(ocurrencias(p, '2026-11-16', '2026-11-30')).toEqual(['2026-11-16'])
  })
  it('mensual: excluye la que se corre fuera de hasta', () => {
    const p = prog('2026-11-28', 10, { periodicidad: 'mensual' }) // sáb → lun 30
    expect(ocurrencias(p, '2026-11-01', '2026-11-29')).toEqual([])
  })
  it('mensual: el 31 cae en el último día de meses de 30 días y en febrero', () => {
    const p = prog('2027-01-29', 10, { periodicidad: 'mensual' })
    // 29 ene vie; 28 feb dom → 01 mar; 29 mar lun
    expect(ocurrencias(p, '2027-01-01', '2027-03-31')).toEqual(['2027-01-29', '2027-03-01', '2027-03-29'])
  })
  it('mensual: 31 de oct a 30 de nov', () => {
    const p = prog('2025-10-31', 10, { periodicidad: 'mensual' }) // vie 31 oct 2025
    expect(ocurrencias(p, '2025-10-01', '2025-11-30')).toEqual(['2025-10-31']) // 30 nov 2025 dom → lun 01 dic, fuera
    expect(ocurrencias(p, '2025-10-01', '2025-12-01')).toEqual(['2025-10-31', '2025-12-01'])
  })
  // BUG: sumarMes encadena desde la fecha ya recortada: 31 ene → 28 feb → 28 mar (debería volver al 31 mar).
  it('mensual: después de febrero vuelve al día 31', () => {
    const p = prog('2027-01-31', 10, { periodicidad: 'mensual' }) // dom → lun 01 feb
    // feb 28 dom → 01 mar; mar 31 mié
    expect(ocurrencias(p, '2027-01-01', '2027-03-31')).toEqual(['2027-02-01', '2027-03-01', '2027-03-31']) // actual: [..., '2027-03-29'] (28 mar dom → 29)
  })
  it('mensual: cruza el año', () => {
    const p = prog('2026-11-10', 10, { periodicidad: 'mensual' })
    expect(ocurrencias(p, '2026-11-01', '2027-02-28')).toEqual(['2026-11-10', '2026-12-10', '2027-01-11', '2027-02-10'])
  })
  it('quincenal: cada 14 días', () => {
    const p = prog('2026-11-06', 10, { periodicidad: 'quincenal' }) // viernes
    expect(ocurrencias(p, '2026-11-01', '2026-12-31')).toEqual(['2026-11-06', '2026-11-20', '2026-12-04', '2026-12-18'])
  })
  it('quincenal en domingo siempre corre al lunes', () => {
    const p = prog('2026-11-01', 10, { periodicidad: 'quincenal' })
    const f = ocurrencias(p, '2026-11-01', '2026-12-31')
    expect(f).toEqual(['2026-11-02', '2026-11-16', '2026-11-30', '2026-12-14', '2026-12-28'])
    for (const x of f) expect(diaSemana(x)).toBe(1)
  })
  it('periódico que empieza después de hasta no tiene ocurrencias', () => {
    expect(ocurrencias(prog('2027-01-05', 10, { periodicidad: 'mensual' }), '2026-11-01', '2026-12-31')).toEqual([])
  })
  it('rango vacío (desde > hasta) no tiene ocurrencias', () => {
    expect(ocurrencias(prog('2026-11-05', 10, { periodicidad: 'mensual' }), '2026-12-31', '2026-11-01')).toEqual([])
  })
})

// ---------- lineasPendientes ----------

describe('lineasPendientes', () => {
  it('egresos con signo negativo e ingresos positivos', () => {
    const h = hoja({ programados: [prog('2026-11-18', 100), prog('2026-11-19', 40, { tipo: 'Ingreso', categoria: 'Otros ingresos' })] })
    const l = lineasPendientes(h, '2026-11-30')
    expect(l.map((x) => x.monto)).toEqual([-100, 40])
    expect(l.every((x) => x.origen === 'programado')).toBe(true)
  })
  it('pagado no se cuenta', () => {
    const h = hoja({ programados: [prog('2026-11-18', 100, { pagado: true })] })
    expect(lineasPendientes(h, '2026-11-30')).toEqual([])
  })
  it('riesgo y excluido quedan fuera por defecto', () => {
    expect(CERTEZAS_EN_PROYECCION).toEqual(['confirmado', 'probable'])
    const h = hoja({
      programados: [prog('2026-11-18', 1, { certeza: 'riesgo' }), prog('2026-11-18', 2, { certeza: 'excluido' }), prog('2026-11-18', 3, { certeza: 'probable' })],
      porCobrar: [cobro('2026-11-20', 10, { certeza: 'riesgo' }), cobro('2026-11-20', 20, { certeza: 'excluido' }), cobro('2026-11-20', 30, { certeza: 'probable' })],
    })
    expect(lineasPendientes(h, '2026-11-30').map((x) => Math.abs(x.monto)).sort((a, b) => a - b)).toEqual([3, 30])
  })
  it('certezas personalizadas (solo confirmado)', () => {
    const h = hoja({ porCobrar: [cobro('2026-11-20', 10, { certeza: 'probable' }), cobro('2026-11-20', 20)] })
    expect(lineasPendientes(h, '2026-11-30', ['confirmado']).map((x) => x.monto)).toEqual([20])
  })
  it('pago único vencido sin pagar se proyecta a hoy', () => {
    const h = hoja({ programados: [prog('2026-11-05', 100)] })
    const [l] = lineasPendientes(h, '2026-11-30')
    expect(l.fecha).toBe(HOY)
  })
  it('pago único en fin de semana se corre al lunes', () => {
    const h = hoja({ programados: [prog('2026-11-21', 100)] })
    expect(lineasPendientes(h, '2026-11-30')[0].fecha).toBe('2026-11-23')
  })
  it('pago único que se corre después de hasta queda fuera', () => {
    const h = hoja({ programados: [prog('2026-11-28', 100)] }) // sáb → 30
    expect(lineasPendientes(h, '2026-11-29')).toEqual([])
  })
  it('periódico: una línea por ocurrencia desde hoy con id único', () => {
    const h = hoja({ programados: [prog('2026-10-10', 100, { id: 'ARR', periodicidad: 'mensual' })] })
    const l = lineasPendientes(h, '2027-01-31')
    // La ocurrencia del 10 nov (6 días antes de hoy, sin pagar) sigue pendiente y se proyecta a hoy.
    expect(l.map((x) => x.fecha)).toEqual(['2026-11-16', '2026-12-10', '2027-01-11'])
    expect(new Set(l.map((x) => x.id)).size).toBe(3)
    expect(l.every((x) => x.id.startsWith('ARR#'))).toBe(true)
  })
  it('periódico marcado pagado no genera ocurrencias', () => {
    const h = hoja({ programados: [prog('2026-11-20', 100, { periodicidad: 'quincenal', pagado: true })] })
    expect(lineasPendientes(h, '2026-12-31')).toEqual([])
  })
  // Diseño: una ocurrencia periódica de los últimos 7 días sin pagar sigue pendiente (a hoy); una más vieja se da por atendida.
  it('periódico: la ocurrencia reciente sin pagar se proyecta a hoy', () => {
    const h = hoja({ programados: [prog('2026-11-13', 100, { periodicidad: 'mensual' })] }) // vie 13 nov
    expect(lineasPendientes(h, '2026-12-31').map((x) => x.fecha)).toEqual(['2026-11-16', '2026-12-14'])
  })
  it('periódico: la ocurrencia de hace más de 7 días ya no se proyecta', () => {
    const h = hoja({ programados: [prog('2026-11-05', 100, { periodicidad: 'mensual' })] })
    expect(lineasPendientes(h, '2026-12-31').map((x) => x.fecha)).toEqual(['2026-12-07'])
  })
  it('periódico: la ocurrencia ya pagada no vuelve', () => {
    const h = hoja({ programados: [prog('2026-11-13', 100, { periodicidad: 'mensual', pagadas: ['2026-11-13'] })] })
    expect(lineasPendientes(h, '2026-12-31').map((x) => x.fecha)).toEqual(['2026-12-14'])
  })
  it('por cobrar vencido se proyecta a hoy; sin fecha esperada no entra', () => {
    const h = hoja({ porCobrar: [cobro('2026-11-01', 10), cobro(undefined, 20)] })
    const l = lineasPendientes(h, '2026-11-30')
    expect(l).toHaveLength(1)
    expect(l[0]).toMatchObject({ fecha: HOY, monto: 10, tipo: 'Ingreso', categoria: 'Cobro a clientes', origen: 'porCobrar' })
  })
  it('por cobrar después de hasta queda fuera', () => {
    expect(lineasPendientes(hoja({ porCobrar: [cobro('2026-12-05', 10)] }), '2026-11-30')).toEqual([])
  })
  it('viene ordenado por fecha', () => {
    const h = hoja({ programados: [prog('2026-11-27', 1), prog('2026-11-17', 2)], porCobrar: [cobro('2026-11-20', 3), cobro('2026-11-16', 4)] })
    const f = lineasPendientes(h, '2026-11-30').map((x) => x.fecha)
    expect(f).toEqual([...f].sort())
  })
  it('demo base: Almena, Boreal y cuatro pagos; NortePack (riesgo) y Cima (excluido) fuera', () => {
    const l = lineasPendientes(hojaVela(), '2026-11-30')
    expect(l.map((x) => x.id.split('#')[0]).sort()).toEqual(['FAC-1049', 'FAC-1055', 'NOM-11B', 'OP-210', 'PRV-408', 'PRV-412'].sort())
    expect(l.filter((x) => x.monto < 0).reduce((s, x) => s - x.monto, 0)).toBe(38400)
  })
})

// ---------- estadoDe ----------

describe('estadoDe', () => {
  const p = per('2026-11-16', '2026-11-22')
  it('Real si terminó antes de hoy', () => expect(estadoDe(p, '2026-11-23')).toBe('Real'))
  it('En curso si hoy está dentro (extremos incluidos)', () => {
    expect(estadoDe(p, '2026-11-16')).toBe('En curso')
    expect(estadoDe(p, '2026-11-22')).toBe('En curso')
  })
  it('Proyectado si empieza después de hoy', () => expect(estadoDe(p, '2026-11-15')).toBe('Proyectado'))
})

// ---------- proyectar ----------

describe('proyectar', () => {
  it('sin periodos devuelve []', () => expect(proyectar(hoja(), [])).toEqual([]))

  it('invariante saldoFinal = saldoInicial + ingresos - egresos y encadenamiento', () => {
    const h = hoja({
      cuentas: [cuenta('a', 1000), cuenta('b', 500)],
      movimientos: [mov('2026-11-03', 200), mov('2026-11-10', -50, { cuentaId: 'b' }), mov(HOY, 30)],
      programados: [prog('2026-11-18', 400), prog('2026-11-05', 25, { periodicidad: 'quincenal' })],
      porCobrar: [cobro('2026-11-25', 900), cobro('2026-11-10', 60, { certeza: 'probable' })],
    })
    const r = proyectar(h, semanas('2026-11-02', '2026-12-13'))
    for (const x of r) {
      expect(x.saldoFinal).toBe(x.saldoInicial + x.ingresos - x.egresos)
      expect(x.ingresos).toBe(x.lineas.filter((l) => l.monto > 0).reduce((s, l) => s + l.monto, 0))
      expect(Object.values(x.porCategoria).reduce((s, v) => s + v, 0)).toBe(x.ingresos - x.egresos)
      expect(x.ingresos).toBeGreaterThanOrEqual(0)
      expect(x.egresos).toBeGreaterThanOrEqual(0)
    }
    for (let i = 1; i < r.length; i++) expect(r[i].saldoInicial).toBe(r[i - 1].saldoFinal)
  })

  it('el saldo inicial del primer periodo es saldoAl de su inicio', () => {
    const h = hoja({ movimientos: [mov('2026-11-03', 200)] })
    expect(proyectar(h, [per('2026-11-09', '2026-11-15')])[0].saldoInicial).toBe(1200)
  })

  it('las transferencias no cuentan como ingreso ni egreso', () => {
    const h = hoja({
      cuentas: [cuenta('a', 1000), cuenta('b', 0)],
      movimientos: [
        mov('2026-11-10', -400, { tipo: 'Transferencia' }),
        mov('2026-11-10', 400, { cuentaId: 'b', tipo: 'Transferencia' }),
      ],
    })
    const [r] = proyectar(h, [per('2026-11-09', '2026-11-15')])
    expect(r).toMatchObject({ ingresos: 0, egresos: 0, saldoInicial: 1000, saldoFinal: 1000, lineas: [] })
  })

  it('movimiento con fecha futura (después de hoy) no cuenta como real', () => {
    const h = hoja({ movimientos: [mov('2026-11-18', 777)] })
    const [r] = proyectar(h, [per('2026-11-16', '2026-11-22')])
    expect(r.ingresos).toBe(0)
    expect(r.lineas).toEqual([])
  })

  it('movimientos anteriores al saldo inicial de su cuenta no entran', () => {
    const h = hoja({ cuentas: [cuenta('a', 1000, '2026-11-11')], movimientos: [mov('2026-11-10', 300), mov('2026-11-12', 50)] })
    const [r] = proyectar(h, [per('2026-11-16', '2026-11-22')])
    expect(r.saldoInicial).toBe(1050)
  })

  it('pagado no se cuenta dos veces (movimiento real + programado pagado)', () => {
    const h = hoja({
      movimientos: [mov(HOY, -300, { categoria: 'Nómina' })],
      programados: [prog(HOY, 300, { categoria: 'Nómina', pagado: true })],
    })
    const [r] = proyectar(h, [per('2026-11-16', '2026-11-22')])
    expect(r.egresos).toBe(300)
    expect(r.saldoFinal).toBe(700)
  })

  it('certezas riesgo/excluido no mueven el saldo', () => {
    const h = hoja({
      programados: [prog('2026-11-18', 500, { certeza: 'riesgo' })],
      porCobrar: [cobro('2026-11-18', 900, { certeza: 'excluido' }), cobro('2026-11-19', 100, { certeza: 'riesgo' })],
    })
    const [r] = proyectar(h, [per('2026-11-16', '2026-11-22')])
    expect(r.saldoFinal).toBe(1000)
  })

  it('pago vencido sin pagar cae en el periodo que contiene hoy', () => {
    const h = hoja({ programados: [prog('2026-11-04', 200)], porCobrar: [cobro('2026-11-02', 50)] })
    const r = proyectar(h, [per('2026-11-02', '2026-11-08'), per('2026-11-09', '2026-11-15'), per('2026-11-16', '2026-11-22')])
    expect(r.map((x) => x.lineas.length)).toEqual([0, 0, 2])
    expect(r[2].saldoFinal).toBe(850)
  })

  it('porCategoria agrupa con signo', () => {
    const h = hoja({ programados: [prog('2026-11-17', 100, { categoria: 'Nómina' }), prog('2026-11-18', 50, { categoria: 'Nómina' })], porCobrar: [cobro('2026-11-19', 70)] })
    const [r] = proyectar(h, [per('2026-11-16', '2026-11-22')])
    expect(r.porCategoria).toEqual({ Nómina: -150, 'Cobro a clientes': 70 })
  })

  it('estado de cada periodo', () => {
    const r = proyectar(hoja(), [per('2026-11-09', '2026-11-15'), per('2026-11-16', '2026-11-22'), per('2026-11-23', '2026-11-29')])
    expect(r.map((x) => x.estado)).toEqual(['Real', 'En curso', 'Proyectado'])
  })

  it('cada línea cae solo en un periodo (no se duplica)', () => {
    const h = hojaVela()
    const r = proyectar(h, semanas('2026-11-02', '2026-11-30'))
    const ids = r.flatMap((x) => x.lineas.map((l) => l.id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('varias cuentas: proyección total suma ambas', () => {
    const h = hoja({ cuentas: [cuenta('a', 1000), cuenta('b', 2000)], movimientos: [mov('2026-11-16', -100, { cuentaId: 'b' })] })
    const [r] = proyectar(h, [per('2026-11-16', '2026-11-22')])
    expect(r.saldoInicial).toBe(3000)
    expect(r.saldoFinal).toBe(2900)
  })

  // BUG: si un periodo empieza antes de la fechaSaldoInicial de una cuenta, ese saldo inicial nunca entra
  // en la cadena (saldoAl lo omite y proyectar no lo suma al llegar su fecha). Con PERIODOS_HOJA de la demo
  // (02-08 nov, cuenta abierta el 05 nov con $31,900) la semana 1 abre en $0 y la cadena queda $31,900 abajo.
  it('demo PERIODOS_HOJA: la cadena cuadra con el saldo real y con PERIODOS_DEMO', () => {
    const h = hojaVela()
    const r = proyectar(h, PERIODOS_HOJA)
    expect(r[1].saldoFinal).toBe(28400) // actual: -3500
    expect(r[3].saldoFinal).toBe(proyectar(h, PERIODOS_DEMO)[1].saldoFinal) // esperado 10100, actual -21800
  })

  // BUG: si el primer periodo empieza después de hoy, saldoAl solo usa movimientos reales y los pendientes
  // entre hoy y ese inicio (incluidos los vencidos que se proyectan a hoy) se pierden.
  it('periodo futuro arranca con lo proyectado entre hoy y su inicio', () => {
    const h = hoja({ programados: [prog('2026-11-18', 400)], porCobrar: [cobro('2026-11-10', 100)] })
    const [r] = proyectar(h, [per('2026-11-23', '2026-11-29')])
    expect(r.saldoInicial).toBe(700) // actual: 1000
  })
  it('periodo futuro: con el periodo de hoy incluido sí cuadra (control del bug anterior)', () => {
    const h = hoja({ programados: [prog('2026-11-18', 400)], porCobrar: [cobro('2026-11-10', 100)] })
    const r = proyectar(h, [per('2026-11-16', '2026-11-22'), per('2026-11-23', '2026-11-29')])
    expect(r[1].saldoInicial).toBe(700)
  })

  it('demo escenario B: semana 1 incluye NortePack y la Selladora', () => {
    const [s1] = proyectar(hojaEscenarioB(), PERIODOS_DEMO)
    expect(s1.lineas.map((l) => l.id).sort()).toEqual(['FAC-1042', 'FAC-1049', 'OPS-L2', 'PRV-408'].sort())
  })
})

// ---------- semanas ----------

describe('semanas', () => {
  it('lunes a domingo que cubren el rango', () => {
    const s = semanas('2026-11-18', '2026-12-01')
    expect(s.map((x) => [x.desde, x.hasta])).toEqual([
      ['2026-11-16', '2026-11-22'],
      ['2026-11-23', '2026-11-29'],
      ['2026-11-30', '2026-12-06'],
    ])
    expect(s[0].etiqueta).toBe('16 nov al 22 nov')
    expect(s[0].id).toBe('2026-11-16')
  })
  it('un solo día da una semana', () => expect(semanas('2026-11-22', '2026-11-22')).toHaveLength(1))
  it('cruza año', () => {
    const s = semanas('2026-12-30', '2027-01-05')
    expect(s.map((x) => x.desde)).toEqual(['2026-12-28', '2027-01-04'])
  })
  it('semanas contiguas sin huecos', () => {
    const s = semanas('2026-01-01', '2026-12-31')
    expect(s).toHaveLength(53)
    for (const x of s) expect(diaSemana(x.desde)).toBe(1)
  })
})

describe('semanasDesdeHoy', () => {
  it('2 atrás y 1 adelante desde un miércoles', () => {
    const s = semanasDesdeHoy('2026-11-18', 2, 1)
    expect(s.map((x) => x.desde)).toEqual(['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23'])
  })
  it('0 y 0 es solo la semana de hoy', () => {
    expect(semanasDesdeHoy('2026-11-22', 0, 0).map((x) => [x.desde, x.hasta])).toEqual([['2026-11-16', '2026-11-22']])
  })
})

// ---------- cierreDeMes ----------

describe('cierreDeMes', () => {
  it('demo base cierra noviembre en $10,100', () => expect(cierreDeMes(hojaVela())).toEqual({ fecha: '2026-11-30', saldo: 10100 }))
  it('demo escenario B cierra en $17,500', () => expect(cierreDeMes(hojaEscenarioB()).saldo).toBe(17500))
  it('excluye lo que cae después de fin de mes', () => {
    const h = hoja({ programados: [prog('2026-12-02', 500)], porCobrar: [cobro('2026-11-27', 200)] })
    expect(cierreDeMes(h)).toEqual({ fecha: '2026-11-30', saldo: 1200 })
  })
  it('incluye movimientos reales de hoy', () => {
    const h = hoja({ movimientos: [mov(HOY, -100)] })
    expect(cierreDeMes(h).saldo).toBe(900)
  })
  it('hoy último día del mes', () => {
    const h = hoja({ hoy: '2026-11-30', programados: [prog('2026-11-30', 100)] })
    expect(cierreDeMes(h)).toEqual({ fecha: '2026-11-30', saldo: 900 })
  })
  it('febrero', () => expect(cierreDeMes(hoja({ hoy: '2027-02-10', cuentas: [cuenta('a', 5, '2027-01-01')] }))).toEqual({ fecha: '2027-02-28', saldo: 5 }))
})

// ---------- totalPorCobrar ----------

describe('totalPorCobrar', () => {
  it('vacío', () => expect(totalPorCobrar(hoja())).toEqual({ total: 0, vencido: 0 }))
  it('vencido es estrictamente antes de hoy; incluye excluidos', () => {
    const h = hoja({
      porCobrar: [
        cobro(undefined, 100, { vence: '2026-11-15', certeza: 'excluido' }),
        cobro(undefined, 200, { vence: HOY }),
        cobro(undefined, 300, { vence: '2026-12-01' }),
      ],
    })
    expect(totalPorCobrar(h)).toEqual({ total: 600, vencido: 100 })
  })
})
