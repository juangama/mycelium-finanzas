import { describe, expect, it } from 'vitest'
import { filasComoTexto, leerLineaLibre, leerTextoExtracto, lineasDesdeItems } from './extracto'
import { leerExtracto } from './logica'

const HOY = '2026-12-10'
const montos = (t: string) => leerTextoExtracto(t, HOY).filas.map((f) => f.monto)

describe('extracto en texto libre (PDF)', () => {
  it('con columna de saldo deduce el signo, ignora encabezados y el saldo anterior', () => {
    const t = `BANCO EJEMPLO · EXTRACTO DE CUENTA
Cuenta corriente principal   Período: diciembre 2026
Fecha Descripción Valor Saldo
01/12/2026 SALDO ANTERIOR 10.000,00
02/12/2026 PAGO HOTEL BRISA FACTURA 1042 11.400,00 21.400,00
03/12/2026 ARRIENDO LOCAL 3.200,00 18.200,00
03/12/2026 COMISION MANEJO 18,00 18.182,00
Página 1 de 1`
    const r = leerTextoExtracto(t, HOY)
    expect(r.filas.map((f) => [f.fecha, f.descripcion, f.monto])).toEqual([
      ['2026-12-02', 'PAGO HOTEL BRISA FACTURA 1042', 11400],
      ['2026-12-03', 'ARRIENDO LOCAL', -3200],
      ['2026-12-03', 'COMISION MANEJO', -18],
    ])
    expect(r.dudosos).toBe(0)
    expect(r.filas[1].categoria).toBe('Arriendo y servicios')
  })
  it('orden descendente con saldo', () => {
    expect(montos(`03/12/2026 COMISION 18,00 18.182,00\n03/12/2026 ARRIENDO 3.200,00 18.200,00\n02/12/2026 PAGO CLIENTE 11.400,00 21.400,00\n01/12/2026 SALDO ANTERIOR 10.000,00`)).toEqual([-18, -3200, 11400])
  })
  it('signos explícitos: menos, paréntesis, CR y DB', () => {
    expect(montos(`05/12 PAGO PROVEEDOR -2.100,00\n05/12 COMISION (18,00)\n06/12 TRANSFERENCIA 950,00 CR\n06/12 COMPRA INSUMOS 300,00 DB\n07/12 RETIRO 40,00-`)).toEqual([-2100, -18, 950, -300, -40])
  })
  it('formato inglés de miles y decimales', () => {
    expect(montos(`2026-12-04 PAYROLL -7,800.00 10,382.00`)).toEqual([-7800])
  })
  it('sin saldo ni signo: decide por palabras clave y lo marca como dudoso', () => {
    const r = leerTextoExtracto(`04/12/2026 ABONO TRANSFERENCIA CAFE CENTRAL 950,00\n04/12/2026 PAGO ENERGIA 180,00`, HOY)
    expect(r.filas.map((f) => f.monto)).toEqual([950, -180])
    expect(r.dudosos).toBe(2)
  })
  it('débito y crédito con cero en la columna vacía', () => {
    expect(montos(`08/12/2026 CONSIGNACION 0,00 1.500,00 19.682,00\n08/12/2026 GASOLINA 60,00 0,00 19.622,00`)).toEqual([1500, -60])
  })
  it('montos sin decimales: solo el último número', () => {
    expect(montos(`09/12/2026 PAGO FACTURA 77 -500`)).toEqual([-500])
  })
  it('fecha con mes en letras y fecha valor repetida', () => {
    const r = leerTextoExtracto(`2 dic 2026 PAGO NOMINA -7.800,00\n03/12/2026 03/12/2026 INTERESES GANADOS 2,15`, HOY)
    expect(r.filas.map((f) => [f.fecha, f.monto])).toEqual([['2026-12-02', -7800], ['2026-12-03', 2.15]])
  })
  it('una línea con fecha y sin monto cuenta como ignorada', () => {
    expect(leerTextoExtracto(`02/12/2026 MOVIMIENTO SIN VALOR\n03/12/2026 PAGO -10,00`, HOY).ignoradas).toBe(1)
  })
  it('una línea sin fecha no es un movimiento', () => {
    expect(leerLineaLibre('Total movimientos 3', HOY)).toBeNull()
  })
})

describe('tablas (CSV) siguen funcionando', () => {
  it('CSV con encabezado y punto y coma', () => {
    const r = leerTextoExtracto(`Fecha;Descripción;Valor\n02/12/2026;Pago Hotel Brisa;11.400,00\n03/12/2026;Arriendo;-3.200,00`, HOY)
    expect(r.filas.map((f) => f.monto)).toEqual([11400, -3200])
    expect(r.dudosos).toBe(0)
  })
})

describe('filasComoTexto', () => {
  it('produce texto que el campo Extracto vuelve a leer igual', () => {
    const r = leerTextoExtracto(`02/12/2026 PAGO; HOTEL 11.400,00 21.400,00\n01/12/2026 SALDO ANTERIOR 10.000,00\n03/12/2026 ARRIENDO 3.200,00 18.200,00`, HOY)
    const vuelta = leerExtracto(filasComoTexto(r.filas), HOY).filas
    expect(vuelta.map((f) => [f.fecha, f.monto])).toEqual(r.filas.map((f) => [f.fecha, f.monto]))
  })
})

describe('lineasDesdeItems', () => {
  it('arma líneas por altura y ordena de izquierda a derecha', () => {
    const items = [
      { str: '11.400,00', x: 400, y: 700, ancho: 50 },
      { str: '02/12/2026', x: 40, y: 700.8, ancho: 50 },
      { str: 'PAGO HOTEL', x: 120, y: 699.5, ancho: 60 },
      { str: '03/12/2026', x: 40, y: 680, ancho: 50 },
      { str: 'ARRIENDO', x: 120, y: 680, ancho: 50 },
      { str: '3.200,00', x: 400, y: 680, ancho: 45 },
      { str: ' ', x: 300, y: 680, ancho: 3 },
    ]
    expect(lineasDesdeItems(items)).toEqual(['02/12/2026 PAGO HOTEL 11.400,00', '03/12/2026 ARRIENDO 3.200,00'])
  })
})
