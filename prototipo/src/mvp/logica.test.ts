import { afterEach, describe, expect, it } from 'vitest'
import { cierreDeMes, proyectar, saldoAl, semanasDesdeHoy } from '../engine/caja'
import { cobertura } from '../engine/hoja'
import { sumarDias } from '../lib/fechas'
import {
  RITUAL,
  agregarCobro,
  agregarCuenta,
  agregarPago,
  alertas,
  aplicarInterpretacion,
  cambiarColchon,
  cargar,
  categorizar,
  crearEmpresa,
  guardar,
  importarExtracto,
  interpretarFrase,
  leerExtracto,
  leerFecha,
  llenarEjemplo,
  marcarHecho,
  pasarDia,
  preguntasDelDia,
  type Empresa,
} from './logica'

// Miércoles 18 nov 2026. Empresa y datos ficticios.
const HOY = '2026-11-18'
const base = (hoy = HOY, saldo = 10000, colchon = 5000) =>
  crearEmpresa({ nombre: ' Taller Prueba ', giro: ' Carpintería ', colchon, cuenta: ' Cuenta corriente ', saldo, hoy })

/** Empresa creada el 10 nov y con el reloj movido al 18 nov (para probar el extracto). */
function conHistoria(): Empresa {
  const e = base('2026-11-10')
  e.hoja.hoy = HOY
  return e
}

const ultimo = (e: Empresa) => e.chat[e.chat.length - 1].texto

// ---------- crearEmpresa ----------

describe('crearEmpresa', () => {
  it('nace con una cuenta, su saldo y una nota', () => {
    const e = base()
    expect(e.dia).toBe(1)
    expect(e.creada).toBe(HOY)
    expect(e.giro).toBe('Carpintería')
    expect(e.hoja.empresa).toBe('Taller Prueba')
    expect(e.hoja.cuentas).toEqual([{ id: 'c1', nombre: 'Cuenta corriente', tipo: 'Corriente', saldoInicial: 10000, fechaSaldoInicial: HOY }])
    expect(e.hoja.colchon).toBe(5000)
    expect(e.hoja.movimientos).toEqual([])
    expect(e.hoja.programados).toEqual([])
    expect(e.hoja.porCobrar).toEqual([])
    expect(e.hechos).toEqual(['cuentas'])
    expect(e.notas).toHaveLength(1)
    expect(e.notas[0].provenance[0].source_type).toBe('manual')
    expect(e.chat).toHaveLength(1)
    expect(e.chat[0].de).toBe('Reishi')
    expect(e.chat[0].texto).toContain('$10,000')
  })
  it('nombres vacíos usan valores por defecto', () => {
    const e = crearEmpresa({ nombre: '  ', giro: '', colchon: 0, cuenta: '', saldo: 0, hoy: HOY })
    expect(e.hoja.empresa).toBe('Mi empresa')
    expect(e.hoja.cuentas[0].nombre).toBe('Cuenta principal')
  })
  it('saldo de hoy y cierre de mes son el saldo inicial', () => {
    const e = base()
    expect(saldoAl(e.hoja, sumarDias(HOY, 1))).toBe(10000)
    expect(cierreDeMes(e.hoja)).toEqual({ fecha: '2026-11-30', saldo: 10000 })
  })
})

// ---------- agregarCobro / agregarPago / agregarCuenta ----------

describe('agregarCobro', () => {
  it('no muta la empresa original', () => {
    const e = base()
    const antes = JSON.stringify(e)
    agregarCobro(e, { cliente: 'Acme', monto: 1200, fecha: '2026-12-03' })
    expect(JSON.stringify(e)).toBe(antes)
  })
  it('agrega a Por cobrar como probable y marca "cobros"', () => {
    const e = agregarCobro(base(), { cliente: ' Acme ', monto: 1200, fecha: '2026-12-03' })
    expect(e.hoja.porCobrar).toHaveLength(1)
    const c = e.hoja.porCobrar[0]
    expect(c).toMatchObject({ cliente: 'Acme', monto: 1200, vence: '2026-12-03', fechaEsperada: '2026-12-03', certeza: 'probable', estadoContable: 'Esperado', emision: HOY, fuente: 'Manual' })
    expect(c.factura).toBe('')
    expect(e.hechos).toContain('cobros')
    expect(e.nuevas).toEqual([c.id])
    expect(preguntasDelDia(e)).toEqual([])
  })
  it('con factura queda Vigente; certeza confirmada respeta el valor', () => {
    const e = agregarCobro(base(), { cliente: 'Acme', monto: 1200, fecha: '2026-12-03', factura: 'F-9', certeza: 'confirmado' })
    expect(e.hoja.porCobrar[0]).toMatchObject({ factura: 'F-9', estadoContable: 'Vigente', certeza: 'confirmado' })
  })
  it('la nota nueva queda primera y las anteriores dejan de ser nuevas', () => {
    const e = agregarCobro(base(), { cliente: 'Acme', monto: 1200, fecha: '2026-12-03' })
    expect(e.notas).toHaveLength(2)
    expect(e.notas[0].nueva).toBe(true)
    expect(e.notas[1].nueva).toBe(false)
    expect(e.notas[0].etiqueta).toBe('Probable')
  })
  it('ids únicos en cobros sucesivos', () => {
    let e = base()
    for (let i = 0; i < 5; i++) e = agregarCobro(e, { cliente: 'Acme', monto: 100 + i, fecha: '2026-12-03' })
    expect(new Set(e.hoja.porCobrar.map((c) => c.id)).size).toBe(5)
    expect(new Set(e.chat.map((m) => m.id)).size).toBe(e.chat.length)
  })
  it('entra en el cierre de mes', () => {
    const e = agregarCobro(base(), { cliente: 'Acme', monto: 1200, fecha: '2026-11-25' })
    expect(cierreDeMes(e.hoja).saldo).toBe(11200)
  })
})

describe('agregarPago', () => {
  it('egreso por defecto, confirmado y en Pagos programados', () => {
    const e = agregarPago(base(), { concepto: ' Proveedor X ', monto: 700, fecha: '2026-11-20', categoria: 'Compras a proveedores' })
    expect(e.hoja.programados[0]).toMatchObject({ concepto: 'Proveedor X', tipo: 'Egreso', certeza: 'confirmado', monto: 700, vence: '2026-11-20', area: 'Finanzas' })
    expect(cierreDeMes(e.hoja).saldo).toBe(9300)
  })
  it('marcas en hechos según categoría y periodicidad', () => {
    // Un pago único, aunque sea de arriendo, no contesta la pregunta de pagos fijos (QA: la frase rápida la borraba).
    expect(agregarPago(base(), { concepto: 'Arriendo', monto: 1, fecha: HOY, categoria: 'Arriendo y servicios' }).hechos).not.toContain('fijos')
    expect(agregarPago(base(), { concepto: 'Seguro', monto: 1, fecha: HOY, categoria: 'Otros egresos', periodicidad: 'mensual' }).hechos).toContain('fijos')
    const n = agregarPago(base(), { concepto: 'Nómina', monto: 1, fecha: HOY, categoria: 'Nómina' })
    expect(n.hechos).toContain('nomina')
    expect(n.hoja.programados[0].area).toBe('Dirección')
    expect(agregarPago(base(), { concepto: 'Insumos', monto: 1, fecha: HOY, categoria: 'Compras a proveedores' }).hechos).toEqual(['cuentas', 'proveedores'])
    expect(agregarPago(base(), { concepto: 'Venta', monto: 1, fecha: HOY, categoria: 'Otros ingresos', tipo: 'Ingreso' }).hechos).toContain('cobros')
    expect(agregarPago(base(), { concepto: 'Café', monto: 1, fecha: HOY, categoria: 'Otros egresos' }).hechos).toEqual(['cuentas'])
  })
  // BUG: cualquier pago periódico marca "fijos". Si el día 2 el usuario contesta solo la nómina (quincenal),
  // la pregunta de pagos fijos (arriendo, servicios) desaparece y nunca se la hacen.
  it('la nómina quincenal no contesta la pregunta de pagos fijos', () => {
    const e = pasarDia(agregarCobro(base(), { cliente: 'Acme', monto: 1, fecha: HOY }))
    const n = agregarPago(e, { concepto: 'Nómina', monto: 5200, fecha: '2026-11-30', categoria: 'Nómina', periodicidad: 'quincenal' })
    expect(preguntasDelDia(n).map((p) => p.clave)).toEqual(['fijos']) // actual: []
  })
  // BUG: un cobro periódico ("cobro 1000 Acme cada mes") pasa por agregarPago y marca "fijos" (pagos fijos) como hecho.
  it('un ingreso periódico no marca los pagos fijos', () => {
    const e = agregarPago(base(), { concepto: 'Acme', monto: 1000, fecha: '2026-12-01', categoria: 'Cobro a clientes', periodicidad: 'mensual', tipo: 'Ingreso' })
    expect(e.hechos).not.toContain('fijos') // actual: lo contiene
  })
  it('pago mensual se repite en la proyección', () => {
    const e = agregarPago(base(), { concepto: 'Arriendo', monto: 1000, fecha: '2026-11-20', categoria: 'Arriendo y servicios', periodicidad: 'mensual' })
    const r = proyectar(e.hoja, semanasDesdeHoy(HOY, 0, 5))
    expect(r.flatMap((x) => x.lineas).filter((l) => l.concepto === 'Arriendo').map((l) => l.fecha)).toEqual(['2026-11-20', '2026-12-21'])
    expect(e.notas[0].freshness_days).toBe(30)
    expect(ultimo(e)).toContain('cada mes')
  })
})

describe('agregarCuenta', () => {
  it('suma la cuenta con saldo de hoy y el total sube', () => {
    const e = agregarCuenta(base(), ' Ahorros ', 2500)
    expect(e.hoja.cuentas).toHaveLength(2)
    expect(e.hoja.cuentas[1]).toMatchObject({ nombre: 'Ahorros', saldoInicial: 2500, fechaSaldoInicial: HOY })
    expect(e.hoja.cuentas[1].id).not.toBe('c1')
    expect(saldoAl(e.hoja, sumarDias(HOY, 1))).toBe(12500)
    expect(ultimo(e)).toContain('$12,500')
  })
  it('nombre vacío', () => expect(agregarCuenta(base(), '', 0).hoja.cuentas[1].nombre).toBe('Otra cuenta'))
})

// ---------- categorizar ----------

describe('categorizar', () => {
  const egresos: [string, string][] = [
    ['Pago nómina noviembre', 'Nómina'],
    ['Sueldos equipo', 'Nómina'],
    ['Arriendo bodega', 'Arriendo y servicios'],
    ['Factura energía planta', 'Arriendo y servicios'],
    ['Internet oficina', 'Arriendo y servicios'],
    ['Flete a cliente', 'Transporte y fletes'],
    ['Envío de mercancía', 'Transporte y fletes'],
    ['Pago de impuestos', 'Impuestos y retenciones'],
    ['Comisión transferencia', 'Bancarios y comisiones'],
    ['Cuota de manejo tarjeta', 'Bancarios y comisiones'],
    ['Cuota préstamo', 'Pago de préstamos'],
    ['Honorarios contador', 'Honorarios y servicios'],
    ['Reparación montacargas', 'Mantenimiento y reparaciones'],
    ['Compra de insumos', 'Compras a proveedores'],
    ['Café de la oficina', 'Otros egresos'],
  ]
  for (const [d, cat] of egresos) it(`egreso "${d}" → ${cat}`, () => expect(categorizar(d, false)).toBe(cat))
  it('ingresos', () => {
    expect(categorizar('Préstamo recibido', true)).toBe('Préstamos recibidos')
    expect(categorizar('Anticipo de cliente', true)).toBe('Anticipos de clientes')
    expect(categorizar('Pago Acme factura 12', true)).toBe('Cobro a clientes')
    expect(categorizar('Nómina', true)).toBe('Cobro a clientes')
  })
  // BUG: /tax/ sin límite de palabra hace que "Taxi" caiga en impuestos (y /fee/ atrapa "Coffee").
  it('"Taxi a reunión" no es un impuesto', () => {
    expect(categorizar('Taxi a reunión', false)).not.toBe('Impuestos y retenciones') // actual: 'Impuestos y retenciones'
  })
})

// ---------- leerFecha ----------

describe('leerFecha', () => {
  const lf = (t: string, hoy = HOY) => leerFecha(t, hoy)
  it('ISO', () => {
    expect(lf('2026-12-03')).toBe('2026-12-03')
    expect(lf('2026-2-3')).toBe('2026-02-03')
    expect(lf(' 2026-12-03 ')).toBe('2026-12-03')
  })
  it('dd/mm/aaaa, dd-mm-aaaa, dd.mm.aaaa', () => {
    expect(lf('03/12/2026')).toBe('2026-12-03')
    expect(lf('3-12-2026')).toBe('2026-12-03')
    expect(lf('3.12.2026')).toBe('2026-12-03')
  })
  it('dd/mm/aa', () => expect(lf('3/12/26')).toBe('2026-12-03'))
  it('dd/mm usa el año de hoy', () => expect(lf('03/12')).toBe('2026-12-03'))
  it('fechas inválidas', () => {
    for (const t of ['31/02/2026', '29/02/2027', '31/04', '00/12', '12/13/2026', '2026-13-01', '2026-02-30', '32 dic', '0 dic', '30 de febrero', '', 'hola', '3 xyz', '3'])
      expect(lf(t), t).toBeNull()
  })
  it('29 de febrero en año bisiesto', () => expect(lf('29/02/2028')).toBe('2028-02-29'))
  it('nombre de mes', () => {
    expect(lf('3 dic')).toBe('2026-12-03')
    expect(lf('3 Dic.')).toBe('2026-12-03')
    expect(lf('3 de diciembre')).toBe('2026-12-03')
    expect(lf('15 de enero 2027')).toBe('2027-01-15')
    expect(lf('15 de enero de 2027')).toBe('2027-01-15')
    expect(lf('10 septiembre 2026')).toBe('2026-09-10')
  })
  it('sin año: toma el año que deja la fecha más cerca de hoy', () => {
    expect(lf('15 ene')).toBe('2027-01-15')
    expect(lf('3 sep')).toBe('2026-09-03')
  })
  it('sin año y pasó hace poco: se queda en este año (cobro vencido)', () => {
    expect(lf('1 nov')).toBe('2026-11-01')
    expect(lf('20 sep')).toBe('2026-09-20')
  })
  it('con año explícito no se corre aunque ya pasó', () => expect(lf('15 ene 2026')).toBe('2026-01-15'))
  // BUG: la regla "año siguiente" solo existe para nombres de mes; "15/01" en noviembre da enero del año en curso
  // (10 meses atrás). Un cobro escrito así queda vencido y se proyecta para hoy.
  it('dd/mm sin año que ya pasó hace meses es del año siguiente', () => {
    expect(lf('15/01')).toBe('2027-01-15') // actual: '2026-01-15'
  })
  // BUG: en enero, una fecha de diciembre sin año se lee como diciembre del año en curso (11 meses en el futuro).
  // Al pegar el extracto de fin de año todas las filas de diciembre quedan "futuras" y se omiten.
  it('en enero, "28 dic" y "28/12" son del diciembre que acaba de pasar', () => {
    expect(lf('28 dic', '2027-01-05')).toBe('2026-12-28') // actual: '2027-12-28'
    expect(lf('28/12', '2027-01-05')).toBe('2026-12-28') // actual: '2027-12-28'
  })
})

// ---------- leerExtracto ----------

describe('leerExtracto', () => {
  it('CSV con coma, encabezado ignorado y categorías', () => {
    const r = leerExtracto('Fecha,Descripción,Monto\n2026-11-10,Pago cliente Acme,1500\n2026-11-11,Comisión bancaria,-18\n', HOY)
    expect(r.ignoradas).toBe(1)
    expect(r.filas).toEqual([
      { fecha: '2026-11-10', descripcion: 'Pago cliente Acme', monto: 1500, categoria: 'Cobro a clientes' },
      { fecha: '2026-11-11', descripcion: 'Comisión bancaria', monto: -18, categoria: 'Bancarios y comisiones' },
    ])
  })
  it('punto y coma con montos "1.200,50" y fecha dd/mm/aaaa', () => {
    const r = leerExtracto('10/11/2026;Arriendo oficina;-1.800,00\n11/11/2026;Pago Delta;1.200,50', HOY)
    expect(r.filas.map((f) => [f.fecha, f.monto, f.categoria])).toEqual([
      ['2026-11-10', -1800, 'Arriendo y servicios'],
      ['2026-11-11', 1200.5, 'Cobro a clientes'],
    ])
  })
  it('tabulado (pegado desde una hoja de cálculo)', () => {
    const r = leerExtracto('2026-11-12\tNómina quincena\t-5,200.00\r\n2026-11-13\tAnticipo cliente Sur\t$800', HOY)
    expect(r.filas.map((f) => [f.monto, f.categoria])).toEqual([
      [-5200, 'Nómina'],
      [800, 'Anticipos de clientes'],
    ])
  })
  it('comillas protegen comas internas', () => {
    const r = leerExtracto('2026-11-10,"Pago, cliente Acme","1,500.00"', HOY)
    expect(r.filas).toEqual([{ fecha: '2026-11-10', descripcion: 'Pago, cliente Acme', monto: 1500, categoria: 'Cobro a clientes' }])
  })
  it('columnas débito y crédito', () => {
    const r = leerExtracto('Fecha,Descripción,Débito,Crédito\n2026-11-10,Nómina,5200,\n2026-11-11,Pago Delta,,900\n2026-11-12,Fila vacía,,', HOY)
    expect(r.filas.map((f) => f.monto)).toEqual([-5200, 900])
    expect(r.ignoradas).toBe(2)
  })
  it('débito escrito en negativo no cambia de signo', () => {
    expect(leerExtracto('2026-11-10;Flete;-300;', HOY).filas[0].monto).toBe(-300)
  })
  it('ignora filas sin fecha, con pocas columnas, monto cero o sin descripción; salta líneas vacías', () => {
    const r = leerExtracto('\n\nSaldo anterior,,\n2026-11-10,Solo dos\n2026-11-10,Cero,0\n2026-11-10,,500\n2026-11-10,Texto,abc\n   \n', HOY)
    expect(r.filas).toEqual([])
    expect(r.ignoradas).toBe(5)
  })
  it('texto vacío', () => expect(leerExtracto('', HOY)).toEqual({ filas: [], ignoradas: 0 }))
  // BUG: con coma como separador, un monto sin comillas "1.200,50" se parte en dos columnas ("1.200" y "50") y se lee
  // como débito 1200 y crédito 50: entra un egreso de -1150 sin avisar. Esperado: 1200.5 o fila ignorada.
  it('coma separadora con monto europeo sin comillas no inventa un monto', () => {
    const r = leerExtracto('2026-11-10,Pago Delta,1.200,50', HOY)
    expect(r.filas.map((f) => f.monto)).not.toContain(-1150) // actual: [-1150]
  })
  // BUG: el formato bancario común "fecha, descripción, monto, saldo" se toma como débito/crédito:
  // un ingreso de 500 con saldo 10,500 se registra como +10,000.
  it('cuarta columna de saldo no se toma como crédito', () => {
    const r = leerExtracto('Fecha,Descripción,Monto,Saldo\n2026-11-10,Pago Acme,500,10500', HOY)
    expect(r.filas[0].monto).toBe(500) // actual: 10000
  })
})

// ---------- importarExtracto ----------

describe('importarExtracto', () => {
  const fila = (fecha: string, descripcion: string, monto: number) => ({ fecha, descripcion, monto, categoria: categorizar(descripcion, monto > 0) })

  it('omite filas anteriores al saldo inicial y futuras', () => {
    const e = importarExtracto(conHistoria(), [fila('2026-11-09', 'Antes', 100), fila('2026-11-10', 'Mismo día', 50), fila(HOY, 'Hoy', -20), fila('2026-11-19', 'Mañana', 999)])
    expect(e.hoja.movimientos.map((m) => m.descripcion)).toEqual(['Mismo día', 'Hoy'])
    expect(ultimo(e)).toContain('Dejé fuera 2 filas')
    expect(e.hechos).toContain('extracto')
    expect(e.nuevas).toEqual(e.hoja.movimientos.map((m) => m.id))
  })
  it('movimientos bien formados (entrada o salida, nunca las dos)', () => {
    const e = importarExtracto(conHistoria(), [fila('2026-11-12', 'Pago Acme', 300), fila('2026-11-13', 'Flete', -40)])
    expect(e.hoja.movimientos.map((m) => [m.tipo, m.entrada, m.salida, m.fuente, m.cuentaId])).toEqual([
      ['Ingreso', 300, 0, 'Extracto bancario', 'c1'],
      ['Egreso', 0, 40, 'Extracto bancario', 'c1'],
    ])
    expect(saldoAl(e.hoja, sumarDias(HOY, 1))).toBe(10260)
    expect(e.notas[0].provenance[0].source_type).toBe('bank_statement')
  })
  it('reimportar el mismo extracto no duplica', () => {
    const filas = [fila('2026-11-12', 'Pago Acme', 300), fila('2026-11-13', 'Flete', -40)]
    const e = importarExtracto(importarExtracto(conHistoria(), filas), filas)
    expect(e.hoja.movimientos).toHaveLength(2)
    expect(ultimo(e)).toContain('No registré movimientos nuevos')
    expect(e.nuevas).toEqual([])
  })
  // BUG: dos filas idénticas en el mismo extracto (dos comisiones iguales el mismo día) se toman como duplicado
  // y la segunda se pierde. Esperado: solo se descartan las repetidas contra lo ya registrado.
  it('dos cargos idénticos legítimos en el mismo extracto se registran los dos', () => {
    const e = importarExtracto(conHistoria(), [fila('2026-11-12', 'Comisión bancaria', -5), fila('2026-11-12', 'Comisión bancaria', -5)])
    expect(e.hoja.movimientos).toHaveLength(2) // actual: 1
  })
  it('usa la cuenta indicada o la primera', () => {
    const e0 = agregarCuenta(conHistoria(), 'Ahorros', 0)
    const id = e0.hoja.cuentas[1].id
    expect(importarExtracto(e0, [fila(HOY, 'Pago Acme', 10)], id).hoja.movimientos[0].cuentaId).toBe(id)
    expect(importarExtracto(e0, [fila(HOY, 'Pago Acme', 10)], 'no-existe').hoja.movimientos[0].cuentaId).toBe('c1')
  })
  it('conciliación: un egreso igual a un pago programado lo marca pagado y no se cuenta dos veces', () => {
    let e = agregarPago(conHistoria(), { concepto: 'Proveedor de insumos', monto: 2100, fecha: HOY, categoria: 'Compras a proveedores' })
    expect(cierreDeMes(e.hoja).saldo).toBe(7900)
    e = importarExtracto(e, [fila(HOY, 'Transferencia proveedor', -2100)])
    expect(e.hoja.programados[0].pagado).toBe(true)
    expect(cierreDeMes(e.hoja).saldo).toBe(7900)
    expect(e.chat.some((m) => m.texto.includes('Lo marqué como pagado'))).toBe(true)
  })
  it('conciliación: un ingreso con el nombre del cliente y el mismo monto saca la factura de Por cobrar', () => {
    let e = agregarCobro(conHistoria(), { cliente: 'Acme Industrial', monto: 1500, fecha: '2026-11-20' })
    e = importarExtracto(e, [fila(HOY, 'TRANSFERENCIA ACME SAS', 1500)])
    expect(e.hoja.porCobrar).toEqual([])
    expect(cierreDeMes(e.hoja).saldo).toBe(11500)
  })
  it('conciliación: monto distinto no saca la factura', () => {
    let e = agregarCobro(conHistoria(), { cliente: 'Acme', monto: 1500, fecha: '2026-11-20' })
    e = importarExtracto(e, [fila(HOY, 'Pago Acme', 1000)])
    expect(e.hoja.porCobrar).toHaveLength(1)
  })
  it('conciliación: un ingreso no marca pagado un egreso del mismo monto', () => {
    let e = agregarPago(conHistoria(), { concepto: 'Luz', monto: 300, fecha: HOY, categoria: 'Arriendo y servicios' })
    e = importarExtracto(e, [fila(HOY, 'Pago cliente', 300)])
    expect(e.hoja.programados[0].pagado).toBeUndefined()
  })
  // BUG: conciliar compara solo la primera palabra del cliente. Con "Grupo Almena" y "Grupo Boreal" por el mismo
  // monto, el pago de Boreal saca de Por cobrar la factura de Almena.
  it('conciliación no confunde clientes que comparten la primera palabra', () => {
    let e = agregarCobro(conHistoria(), { cliente: 'Grupo Almena', monto: 1000, fecha: '2026-11-20' })
    e = agregarCobro(e, { cliente: 'Grupo Boreal', monto: 1000, fecha: '2026-11-20' })
    e = importarExtracto(e, [fila(HOY, 'Transferencia Grupo Boreal', 1000)])
    expect(e.hoja.porCobrar.map((c) => c.cliente)).toEqual(['Grupo Almena']) // actual: ['Grupo Boreal']
  })
  // BUG: los pagos periódicos nunca se concilian (conciliar exige !periodicidad). El arriendo mensual que vence hoy
  // y ya aparece en el extracto se cuenta dos veces en el cierre del mes, aunque pasarDia promete "lo concilio".
  it('conciliación: el pago periódico que vence hoy y ya salió del banco no se cuenta dos veces', () => {
    let e = agregarPago(conHistoria(), { concepto: 'Arriendo de oficina', monto: 1800, fecha: HOY, categoria: 'Arriendo y servicios', periodicidad: 'mensual' })
    e = importarExtracto(e, [fila(HOY, 'Arriendo oficina', -1800)])
    expect(cierreDeMes(e.hoja).saldo).toBe(8200) // actual: 6400
  })
})

// ---------- interpretarFrase ----------

describe('interpretarFrase', () => {
  const f = (t: string, hoy = HOY) => interpretarFrase(t, hoy)

  it('"cobro 1200 Acme 3 dic"', () =>
    expect(f('cobro 1200 Acme 3 dic')).toMatchObject({ tipo: 'cobro', monto: 1200, concepto: 'Acme', fecha: '2026-12-03', categoria: 'Cobro a clientes', periodicidad: undefined }))
  it('"pago arriendo 2500 cada mes el 5" (el 5 ya pasó: próximo mes)', () =>
    expect(f('pago arriendo 2500 cada mes el 5')).toMatchObject({ tipo: 'pago', monto: 2500, concepto: 'Arriendo', fecha: '2026-12-05', periodicidad: 'mensual', categoria: 'Arriendo y servicios' }))
  it('"pago arriendo 2500 cada mes el 5" en diciembre pasa a enero del año siguiente', () =>
    expect(f('pago arriendo 2500 cada mes el 5', '2026-12-18')?.fecha).toBe('2027-01-05'))
  it('"pago luz 120 el 25" (todavía no pasa: este mes)', () => expect(f('pago luz 120 el 25')?.fecha).toBe('2026-11-25'))
  it('"cobro 800 Comercial Sur el viernes"', () =>
    expect(f('cobro 800 Comercial Sur el viernes')).toMatchObject({ tipo: 'cobro', monto: 800, concepto: 'Comercial Sur', fecha: '2026-11-20' }))
  it('"pago nómina 5200 quincenal 30 nov"', () =>
    expect(f('pago nómina 5200 quincenal 30 nov')).toMatchObject({ tipo: 'pago', monto: 5200, concepto: 'Nómina', fecha: '2026-11-30', periodicidad: 'quincenal', categoria: 'Nómina' }))
  it('"me pagan 2.5k mañana"', () => expect(f('me pagan 2.5k mañana')).toMatchObject({ tipo: 'cobro', monto: 2500, concepto: 'Cliente', fecha: '2026-11-19' }))
  it('"pago proveedor 1,250.50 fin de mes"', () =>
    expect(f('pago proveedor 1,250.50 fin de mes')).toMatchObject({ tipo: 'pago', monto: 1250.5, concepto: 'Proveedor', fecha: '2026-11-30', categoria: 'Compras a proveedores' }))
  it('hoy, pasado mañana, próxima semana', () => {
    expect(f('pago luz 120 hoy')).toMatchObject({ fecha: HOY, concepto: 'Luz', categoria: 'Arriendo y servicios' })
    expect(f('cobro $3,400 Grupo Andino pasado mañana')).toMatchObject({ fecha: '2026-11-20', monto: 3400, concepto: 'Grupo Andino' })
    expect(f('me paga 500 Delta la próxima semana')).toMatchObject({ fecha: '2026-11-25', concepto: 'Delta' })
  })
  it('días de la semana: el mismo día de hoy es la próxima semana', () => {
    expect(f('cobro 1200 Acme el lunes')?.fecha).toBe('2026-11-23')
    expect(f('cobro 1200 Acme el miércoles')?.fecha).toBe('2026-11-25')
    expect(f('cobro 1200 Acme el sabado')?.fecha).toBe('2026-11-21')
  })
  it('fechas con nombre de mes y año', () => {
    expect(f('cobro 1200 Acme el 15 de diciembre')).toMatchObject({ fecha: '2026-12-15', concepto: 'Acme' })
    expect(f('cobro 1200 Acme 15 ene')?.fecha).toBe('2027-01-15')
    expect(f('cobro 1200 Acme 3 dic 2027')?.fecha).toBe('2027-12-03')
    expect(f('cobro 1200 Acme 3/12')?.fecha).toBe('2026-12-03')
    expect(f('cobro 1200 Acme 2026-12-09')?.fecha).toBe('2026-12-09')
  })
  it('"el día 10" y categoría por concepto', () => expect(f('pago 450 contador el día 10')).toMatchObject({ fecha: '2026-12-10', concepto: 'Contador', categoria: 'Honorarios y servicios' }))
  it('sin fecha: cobro a una semana, pago hoy', () => {
    expect(f('cobro 1200 Acme')?.fecha).toBe('2026-11-25')
    expect(f('pago 300 internet')?.fecha).toBe(HOY)
  })
  it('mayúsculas y espacios de más', () => expect(f('  Cobro   1200   ACME   3 DIC ')).toMatchObject({ monto: 1200, concepto: 'ACME', fecha: '2026-12-03' }))
  it('monto con miles europeos y USD', () => {
    expect(f('pago 1.200,50 luz')?.monto).toBe(1200.5)
    expect(f('pago 1200 usd arriendo')).toMatchObject({ monto: 1200, concepto: 'Arriendo' })
  })
  it('otros verbos', () => {
    expect(f('entra 500 hoy')?.tipo).toBe('cobro')
    expect(f('gasto 60 papelería')?.tipo).toBe('pago')
    expect(f('debo 900 proveedor el viernes')?.tipo).toBe('pago')
  })
  it('sin monto, monto cero o negativo → null', () => {
    expect(f('cobro Acme 3 dic')).toBeNull()
    expect(f('pago arriendo cada mes')).toBeNull()
    expect(f('pago 0 luz')).toBeNull()
    expect(f('pago -50 luz')).toBeNull()
  })
  it('sin verbo o vacío → null', () => {
    expect(f('Acme 1200 3 dic')).toBeNull()
    expect(f('')).toBeNull()
    expect(f('   ')).toBeNull()
    expect(f('pagoarriendo 2500')).toBeNull()
  })
  it('resumen legible', () => expect(f('cobro 1200 Acme 3 dic')?.resumen).toBe('Cobro de $1,200 · Acme · jue 3 dic · Cobro a clientes'))
  // BUG: el monto se toma del primer número; en "FAC-1042" el guion hace que se lea -1042 y la frase entera da null.
  it('número de factura con guion no impide leer el monto', () => {
    expect(f('cobro FAC-1042 14200 NortePack 3 dic')?.monto).toBe(14200) // actual: null
  })
})

// ---------- aplicarInterpretacion ----------

describe('aplicarInterpretacion', () => {
  it('cobro único va a Por cobrar', () => {
    const e = aplicarInterpretacion(base(), interpretarFrase('cobro 1200 Acme 3 dic', HOY)!)
    expect(e.hoja.porCobrar[0]).toMatchObject({ cliente: 'Acme', monto: 1200, fechaEsperada: '2026-12-03', certeza: 'probable' })
    expect(e.hoja.programados).toEqual([])
  })
  it('pago periódico va a Pagos programados con su repetición', () => {
    const e = aplicarInterpretacion(base(), interpretarFrase('pago arriendo 2500 cada mes el 5', HOY)!)
    expect(e.hoja.programados[0]).toMatchObject({ concepto: 'Arriendo', monto: 2500, vence: '2026-12-05', periodicidad: 'mensual', tipo: 'Egreso', categoria: 'Arriendo y servicios' })
    expect(e.hechos).toContain('fijos')
  })
  it('cobro periódico va a Pagos programados como Ingreso', () => {
    const e = aplicarInterpretacion(base(), interpretarFrase('cobro 900 Acme cada mes el 25', HOY)!)
    expect(e.hoja.programados[0]).toMatchObject({ tipo: 'Ingreso', categoria: 'Cobro a clientes', periodicidad: 'mensual', vence: '2026-11-25' })
    expect(cierreDeMes(e.hoja).saldo).toBe(10900)
  })
})

// ---------- Ritual ----------

describe('preguntasDelDia y pasarDia', () => {
  it('el ritual tiene una pregunta por clave y días 1 a 7', () => {
    expect(new Set(RITUAL.map((p) => p.clave)).size).toBe(RITUAL.length)
    expect(Math.min(...RITUAL.map((p) => p.dia))).toBe(1)
    expect(Math.max(...RITUAL.map((p) => p.dia))).toBe(7)
  })
  it('día 1: solo el cobro esperado', () => expect(preguntasDelDia(base()).map((p) => p.clave)).toEqual(['cobros']))
  it('pasarDia avanza reloj y día sin mutar', () => {
    const e = base()
    const e2 = pasarDia(e)
    expect(e.dia).toBe(1)
    expect(e.hoja.hoy).toBe(HOY)
    expect(e2.dia).toBe(2)
    expect(e2.hoja.hoy).toBe('2026-11-19')
    expect(e2.nuevas).toEqual([])
    expect(e2.notas.every((n) => !n.nueva)).toBe(true)
    expect(ultimo(e2)).toContain('día 2')
    expect(ultimo(e2)).toContain('tus pagos fijos y tu nómina')
  })
  it('las preguntas sin contestar se acumulan', () => {
    const e = pasarDia(pasarDia(base()))
    expect(preguntasDelDia(e).map((p) => p.clave)).toEqual(['cobros', 'fijos', 'nomina', 'cartera'])
  })
  it('una semana contestando todo deja el ritual vacío', () => {
    let e = base()
    e = agregarCobro(e, { cliente: 'Acme', monto: 1000, fecha: '2026-11-25' })
    e = pasarDia(e)
    e = agregarPago(e, { concepto: 'Arriendo', monto: 800, fecha: '2026-11-27', categoria: 'Arriendo y servicios', periodicidad: 'mensual' })
    e = agregarPago(e, { concepto: 'Nómina', monto: 2000, fecha: '2026-11-30', categoria: 'Nómina', periodicidad: 'quincenal' })
    expect(preguntasDelDia(e)).toEqual([])
    e = pasarDia(e)
    expect(preguntasDelDia(e).map((p) => p.clave)).toEqual(['cartera'])
    e = marcarHecho(e, 'cartera')
    e = pasarDia(e)
    e = importarExtracto(e, [{ fecha: e.hoja.hoy, descripcion: 'Comisión', monto: -5, categoria: 'Bancarios y comisiones' }])
    e = pasarDia(e)
    e = agregarPago(e, { concepto: 'Insumos', monto: 300, fecha: '2026-11-26', categoria: 'Compras a proveedores' })
    e = pasarDia(e)
    expect(preguntasDelDia(e).map((p) => p.clave)).toEqual(['colchon'])
    e = cambiarColchon(e, 3000)
    expect(e.hoja.colchon).toBe(3000)
    e = pasarDia(e)
    expect(e.dia).toBe(7)
    expect(preguntasDelDia(e).map((p) => p.clave)).toEqual(['resumen'])
    e = marcarHecho(e, 'resumen')
    expect(preguntasDelDia(e)).toEqual([])
    expect(ultimo(pasarDia(e))).toContain('Hoy no tengo preguntas nuevas')
  })
  it('avisa lo que vence hoy', () => {
    const e = pasarDia(agregarPago(base(), { concepto: 'Luz', monto: 120, fecha: '2026-11-19', categoria: 'Arriendo y servicios' }))
    expect(ultimo(e)).toContain('Hoy vence: Luz ($120)')
  })
  it('marcarHecho no duplica ni muta', () => {
    const e = base()
    const e2 = marcarHecho(marcarHecho(e, 'cobros'), 'cobros')
    expect(e2.hechos).toEqual(['cuentas', 'cobros'])
    expect(e.hechos).toEqual(['cuentas'])
  })
})

// ---------- Alertas ----------

describe('alertas', () => {
  it('empresa recién creada a mitad de semana no alerta (el saldo inicial cuenta en la semana)', () => {
    expect(alertas(base())).toEqual([])
  })
  it('bajo el colchón', () => {
    const e = agregarPago(base(), { concepto: 'Proveedor', monto: 6000, fecha: '2026-11-20', categoria: 'Compras a proveedores' })
    const a = alertas(e)
    expect(a[0].nivel).toBe('probable')
    expect(a[0].texto).toContain('$4,000')
    expect(a[0].texto).toContain('por debajo de tu colchón de $5,000')
  })
  it('en negativo', () => {
    const e = agregarPago(base(), { concepto: 'Proveedor', monto: 12000, fecha: '2026-11-20', categoria: 'Compras a proveedores' })
    const a = alertas(e)
    expect(a[0].nivel).toBe('contradiccion')
    expect(a[0].texto).toContain('en negativo')
    expect(a[0].texto).toContain('-$2,000')
  })
  it('pago grande que depende de un cobro probable', () => {
    let e = agregarCobro(base(), { cliente: 'Acme', monto: 5000, fecha: '2026-11-19' })
    e = agregarPago(e, { concepto: 'Máquina', monto: 4000, fecha: '2026-11-20', categoria: 'Otros egresos' })
    expect(alertas(e).some((x) => x.texto.includes('Máquina ($4,000) depende de 1 cobro probable'))).toBe(true)
  })
  it('cobro esperado vencido', () => {
    let e = agregarCobro(base(), { cliente: 'Acme', monto: 100, fecha: '2026-11-19' })
    e = pasarDia(pasarDia(e))
    expect(alertas(e).some((x) => x.texto.includes('Acme debía pagar $100'))).toBe(true)
  })
  it('nota vencida', () => {
    let e = base()
    for (let i = 0; i < 7; i++) e = pasarDia(e)
    expect(alertas(e).some((x) => x.texto.includes('venció'))).toBe(false) // vence el 25, hoy 25
    e = pasarDia(e)
    expect(alertas(e).some((x) => x.texto.includes('"Saldo inicial · Cuenta corriente" venció el mié 25 nov'))).toBe(true)
  })
  it('todo en orden: mensaje confirmado con el cierre', () => {
    const e = agregarCobro(base(), { cliente: 'Acme', monto: 1000, fecha: '2026-11-25', certeza: 'confirmado' })
    expect(alertas(e)).toEqual([{ nivel: 'confirmado', texto: 'Tu caja cierra el mes en $11,000, $6,000 sobre el colchón.' }])
  })
  it('como máximo cinco', () => {
    let e = base()
    for (let i = 0; i < 8; i++) e = agregarCobro(e, { cliente: `Cliente ${i}`, monto: 10, fecha: '2026-11-19' })
    e = pasarDia(pasarDia(e))
    expect(alertas(e).length).toBe(5)
  })
})

// ---------- llenarEjemplo ----------

describe('llenarEjemplo', () => {
  const e = llenarEjemplo(base())
  it('llena cobros, pagos y extracto', () => {
    expect(e.hoja.porCobrar).toHaveLength(2)
    expect(e.hoja.programados).toHaveLength(3)
    expect(e.hoja.movimientos).toHaveLength(2)
    for (const k of ['cuentas', 'cobros', 'fijos', 'nomina', 'cartera', 'extracto', 'proveedores']) expect(e.hechos).toContain(k)
    expect(new Set(e.hechos).size).toBe(e.hechos.length)
    expect(cobertura(e.hoja).porcentaje).toBe(100)
  })
  it('invariantes de la hoja', () => {
    for (const m of e.hoja.movimientos) {
      expect((m.entrada > 0) !== (m.salida > 0)).toBe(true)
      expect(m.fecha >= e.hoja.cuentas[0].fechaSaldoInicial && m.fecha <= e.hoja.hoy).toBe(true)
    }
    const ids = [...e.hoja.porCobrar, ...e.hoja.programados, ...e.hoja.movimientos].map((x) => x.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(e.nuevas.every((id) => ids.includes(id))).toBe(true)
    expect(new Set(e.chat.map((m) => m.id)).size).toBe(e.chat.length)
    const r = proyectar(e.hoja, semanasDesdeHoy(e.hoja.hoy, 0, 4))
    for (const x of r) {
      expect(Number.isFinite(x.saldoFinal)).toBe(true)
      expect(x.saldoFinal).toBeCloseTo(x.saldoInicial + x.ingresos - x.egresos, 6)
    }
    for (let i = 1; i < r.length; i++) expect(r[i].saldoInicial).toBe(r[i - 1].saldoFinal)
    expect(saldoAl(e.hoja, sumarDias(e.hoja.hoy, 1))).toBe(10000 + 1500 - 18)
    expect(() => alertas(e)).not.toThrow()
  })
  it('no muta la empresa original', () => {
    const b = base()
    const antes = JSON.stringify(b)
    llenarEjemplo(b)
    expect(JSON.stringify(b)).toBe(antes)
  })
})

// ---------- Guardado ----------

describe('cargar y guardar', () => {
  const g = globalThis as { localStorage?: unknown }
  afterEach(() => {
    delete g.localStorage
  })
  it('sin localStorage no lanzan', () => {
    expect(g.localStorage).toBeUndefined()
    expect(() => guardar(base())).not.toThrow()
    expect(() => guardar(null)).not.toThrow()
    expect(cargar()).toBeNull()
  })
  it('con localStorage: ida y vuelta, borrar y datos corruptos', () => {
    const m = new Map<string, string>()
    g.localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v), removeItem: (k: string) => m.delete(k) }
    const e = llenarEjemplo(base())
    guardar(e)
    expect(cargar()).toEqual(e)
    guardar(null)
    expect(cargar()).toBeNull()
    m.set('mycelium-finanzas-empresa-v1', '{roto')
    expect(cargar()).toBeNull()
    m.set('mycelium-finanzas-empresa-v1', JSON.stringify({ version: 2, hoja: {} }))
    expect(cargar()).toBeNull()
  })
})

describe('interpretarFrase con la palabra de tiempo al inicio', () => {
  it('"Hoy entró el pago de Grupo Almena, 11.600" es un ingreso real de hoy', () => {
    const i = interpretarFrase('Hoy entró el pago de Grupo Almena, 11.600', '2026-11-16')!
    expect(i).toMatchObject({ tipo: 'cobro', real: true, monto: 11600, fecha: '2026-11-16' })
    expect(i.concepto).toContain('Grupo Almena')
  })
  it('"Ayer pagué la luz 180" es un egreso real de ayer', () => {
    expect(interpretarFrase('Ayer pagué la luz 180', '2026-11-16')).toMatchObject({ tipo: 'pago', real: true, monto: 180, fecha: '2026-11-15' })
  })
  it('"Me llegó la transferencia de Café Central por 950"', () => {
    expect(interpretarFrase('llegó la transferencia de Café Central por 950', '2026-11-16')).toMatchObject({ tipo: 'cobro', real: true, monto: 950 })
  })
})
