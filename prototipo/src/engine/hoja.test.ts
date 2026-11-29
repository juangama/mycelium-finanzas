import { describe, expect, it } from 'vitest'
import { cierreDeMes, proyectar } from './caja'
import { cobertura, construirPestanas, cuentas, movimientos, porCobrar, programados, proyeccionSemanal, tablero, type Celda, type Tabla } from './hoja'
import type { HojaDeCaja } from './types'
import { ESTADO_INICIAL, PERIODOS_DEMO, PERIODOS_HOJA, hojaEscenarioA, hojaVela } from '../demo/datos'
import { crearEmpresa, llenarEjemplo } from '../mvp/logica'

const fila = (t: Tabla, texto: string) => {
  const f = t.filas.find((x) => x[0].v === texto)
  if (!f) throw new Error(`No hay fila "${texto}"`)
  return f
}
const indice = (t: Tabla, texto: string) => t.filas.findIndex((x) => x[0].v === texto)
// -0 + 0 = 0: el total de egresos vacío sale como -0 (se ve igual en pantalla).
const valores = (f: Celda[]) => f.slice(1).map((x) => (typeof x.v === 'number' ? x.v + 0 : x.v))

describe('construirPestanas', () => {
  it('devuelve las 8 pestañas en orden', () => {
    const p = construirPestanas(hojaVela(), { periodos: PERIODOS_HOJA })
    expect(p.map((t) => t.nombre)).toEqual(['Tablero', 'Proyección semanal', 'Movimientos', 'Pagos programados', 'Por cobrar', 'Cuentas', 'Categorías', 'Cómo usar'])
  })
  it('cada fila tiene tantas celdas como columnas', () => {
    for (const t of construirPestanas(hojaVela(), { periodos: PERIODOS_HOJA })) {
      for (const f of t.filas) expect(f.length, t.nombre).toBe(t.columnas.length)
      expect(t.anchos.length, t.nombre).toBe(t.columnas.length)
      if (t.idsFila) expect(t.idsFila.length, t.nombre).toBe(t.filas.length)
    }
  })
  it('funciona con la empresa del MVP recién creada y con el ejemplo', () => {
    const e = crearEmpresa({ nombre: 'X', giro: '', colchon: 0, cuenta: '', saldo: 100, hoy: '2026-11-18' })
    expect(() => construirPestanas(e.hoja, { periodos: PERIODOS_DEMO })).not.toThrow()
    expect(() => construirPestanas(llenarEjemplo(e).hoja, { periodos: PERIODOS_DEMO, nuevas: ['x'] })).not.toThrow()
  })
  it('sin periodos no lanza', () => expect(() => construirPestanas(hojaVela(), { periodos: [] })).not.toThrow())
})

describe('Proyección semanal (hojaVela + PERIODOS_HOJA)', () => {
  const h = hojaVela()
  const t = proyeccionSemanal(h, { periodos: PERIODOS_HOJA })
  const res = proyectar(h, PERIODOS_HOJA)

  it('saldo inicial y final por columna cuadran con proyectar', () => {
    expect(valores(fila(t, 'Saldo inicial'))).toEqual(res.map((r) => r.saldoInicial))
    expect(valores(fila(t, 'Saldo final'))).toEqual(res.map((r) => r.saldoFinal))
    expect(valores(fila(t, 'Saldo final'))).toEqual([41700, 28400, 32600, 10100])
  })
  it('encadenada: saldo final de una semana = inicial de la siguiente', () => {
    const ini = valores(fila(t, 'Saldo inicial'))
    const fin = valores(fila(t, 'Saldo final'))
    for (let i = 1; i < ini.length; i++) expect(ini[i]).toBe(fin[i - 1])
  })
  it('totales de ingresos y egresos', () => {
    expect(valores(fila(t, 'Total ingresos'))).toEqual([9800, 6400, 11600, 8500])
    expect(valores(fila(t, 'Total egresos'))).toEqual([0, -19700, -7400, -31000])
  })
  it('las filas de concepto suman el total de su sección (sin contar las tachadas)', () => {
    for (const [ini, fin] of [['INGRESOS', 'Total ingresos'], ['EGRESOS', 'Total egresos']]) {
      const filas = t.filas.slice(indice(t, ini) + 1, indice(t, fin)).filter((f) => !f[0].estilo?.includes('excluida'))
      const suma = PERIODOS_HOJA.map((_, i) => filas.reduce((s, f) => s + (typeof f[i + 1].v === 'number' ? (f[i + 1].v as number) : 0), 0) + 0)
      expect(suma).toEqual(valores(fila(t, fin)))
    }
  })
  it('subencabezado con el estado de cada semana', () => expect(t.subencabezado).toEqual(['', 'Real', 'Real', 'En curso', 'Proyectado']))
  it('NortePack (riesgo) aparece tachada en su semana y no suma', () => {
    const f = fila(t, 'NortePack · FAC-1042')
    expect(f[0].estilo).toContain('excluida')
    expect(f[3].v).toBe('En riesgo: $14,200')
    expect(f.every((x) => x.estilo?.includes('excluida'))).toBe(true)
  })
  it('Distribuidora Cima (excluida, sin fecha) aparece tachada en la última columna', () => {
    const f = fila(t, 'Distribuidora Cima · FAC-1038')
    expect(f[0].estilo).toContain('excluida')
    expect(f[f.length - 1].v).toBe('Excluida: sin señal')
  })
  it('las tachadas quedan dentro de INGRESOS', () => {
    for (const x of ['NortePack · FAC-1042', 'Distribuidora Cima · FAC-1038']) {
      expect(indice(t, x)).toBeGreaterThan(indice(t, 'INGRESOS'))
      expect(indice(t, x)).toBeLessThan(indice(t, 'Total ingresos'))
    }
  })
  it('con el borrador de NortePack pasa a probable (dorado) y deja de estar tachada', () => {
    const t2 = proyeccionSemanal(hojaVela({ ...ESTADO_INICIAL, borradorNortePack: true }), { periodos: PERIODOS_HOJA })
    const f = fila(t2, 'NortePack · FAC-1042')
    expect(f[0].estilo ?? []).not.toContain('excluida')
    expect(f[3]).toMatchObject({ v: 14200 })
    expect(f[3].estilo).toContain('riesgo')
    expect(valores(fila(t2, 'Saldo final')).slice(2)).toEqual([46800, 24300])
  })
  it('marca en teal las filas nuevas', () => {
    const t2 = proyeccionSemanal(h, { periodos: PERIODOS_HOJA, nuevas: ['NOM-11B'] })
    expect(fila(t2, 'Nómina quincenal · 42 personas')[0].estilo).toContain('nueva')
  })
  // BUG: lineasPendientes(['riesgo','excluido']) también trae egresos en riesgo, y proyeccionSemanal los pinta
  // dentro de INGRESOS como "En riesgo: -$500".
  it('un egreso en riesgo no aparece en la sección de ingresos', () => {
    const h2: HojaDeCaja = hojaVela()
    h2.programados.push({ id: 'R1', vence: '2026-11-18', concepto: 'Pago dudoso', categoria: 'Otros egresos', area: 'Finanzas', tipo: 'Egreso', monto: 500, certeza: 'riesgo', fuente: 'Manual' })
    const t2 = proyeccionSemanal(h2, { periodos: PERIODOS_HOJA })
    expect(indice(t2, 'Pago dudoso')).toBeGreaterThan(indice(t2, 'EGRESOS')) // actual: queda bajo INGRESOS
  })
})

describe('cobertura', () => {
  const vacia: HojaDeCaja = { empresa: 'X', moneda: 'USD', hoy: '2026-11-18', colchon: 0, cuentas: [], categorias: [], movimientos: [], programados: [], porCobrar: [] }
  it('hoja vacía: 0 % y siete pendientes', () => {
    const c = cobertura(vacia)
    expect(c.porcentaje).toBe(0)
    expect(c.items).toHaveLength(7)
    expect(c.items.every((i) => !i.hecho && i.siguiente.length > 0)).toBe(true)
  })
  it('empresa recién creada: solo la cuenta (14 %)', () => {
    const e = crearEmpresa({ nombre: 'X', giro: '', colchon: 0, cuenta: '', saldo: 100, hoy: '2026-11-18' })
    expect(cobertura(e.hoja).porcentaje).toBe(14)
  })
  it('demo completa: 100 %', () => expect(cobertura(hojaVela()).porcentaje).toBe(100))
  it('extracto viejo (más de 15 días) no cuenta', () => {
    const h = hojaVela()
    h.hoy = '2026-12-01'
    expect(cobertura(h).items.find((i) => i.clave === 'extracto')?.hecho).toBe(false)
  })
})

describe('tablero', () => {
  const t = tablero(hojaVela())
  const v = (texto: string) => fila(t, texto)[1].v
  it('indicadores de la demo', () => {
    expect(v('Hoy')).toBe('16/11/2026')
    expect(v('Saldo total en cuentas')).toBe(28400)
    expect(v('Ingresos del mes (registrados)')).toBe(16200)
    expect(v('Egresos del mes (registrados)')).toBe(19700)
    expect(v('Flujo neto del mes')).toBe(-3500)
    expect(v('Colchón mínimo')).toBe(10000)
    expect(v('Por cobrar (total)')).toBe(39200)
    expect(v('Por cobrar vencido')).toBe(30700)
    expect(v('Días con registro en el mes')).toBe(4)
    expect(v('Cobertura de la hoja')).toBe(1)
  })
  it('cierre proyectado = cierreDeMes y sobre el colchón', () => {
    const f = fila(t, 'Cierre proyectado (30/11/2026)')
    expect(f[1].v).toBe(cierreDeMes(hojaVela()).saldo)
    expect(f[1].v).toBe(10100)
    expect(f[1].estilo).not.toContain('revisar')
    expect(fila(t, 'Diferencia contra el colchón')[1]).toMatchObject({ v: 100, estilo: ['calculo', 'positivo'] })
  })
  it('escenario A: cierre bajo el colchón queda por revisar', () => {
    const t2 = tablero(hojaEscenarioA())
    const f = fila(t2, 'Cierre proyectado (30/11/2026)')
    expect(f[1].v).toBe(3300)
    expect(f[1].estilo).toContain('revisar')
    expect(fila(t2, 'Diferencia contra el colchón')[1].estilo).toContain('negativo')
  })
  it('egresos por categoría: ejecutado + programado', () => {
    expect(valores(fila(t, 'Nómina')).slice(1)).toEqual([11500, 22000, 33500])
    expect(valores(fila(t, 'Compras a proveedores')).slice(1)).toEqual([8200, 7400, 15600])
    expect(valores(fila(t, 'Arriendo y servicios')).slice(1)).toEqual([0, 6500, 6500])
  })
  // BUG: "Saldo total en cuentas" usa saldoAl(hoy), que deja fuera los movimientos de hoy. Al pegar el extracto
  // de hoy el Tablero no cambia, pero la pestaña Cuentas sí: las dos pestañas muestran saldos distintos.
  it('saldo del tablero coincide con la suma de la pestaña Cuentas cuando hay movimientos de hoy', () => {
    const h = hojaVela()
    h.movimientos.push({ id: 'M5', fecha: h.hoy, cuentaId: 'principal', tipo: 'Ingreso', categoria: 'Cobro a clientes', descripcion: 'Cobro de hoy', area: 'Finanzas', entrada: 1000, salida: 0, fuente: 'Extracto bancario' })
    const total = cuentas(h).filas.reduce((s, f) => s + (f[6].v as number), 0)
    expect(fila(tablero(h), 'Saldo total en cuentas')[1].v).toBe(total) // esperado 29400, actual 28400
  })
})

describe('otras pestañas', () => {
  const h = hojaVela()
  it('Cuentas: saldo actual $28,400', () => expect(cuentas(h).filas[0].map((x) => x.v)).toEqual(['Cuenta corriente principal', 'Corriente', 31900, '05/11/2026', 16200, 19700, 28400]))
  it('Movimientos ordenados, Entrada o Salida (la otra vacía)', () => {
    const t = movimientos(h, { periodos: [] })
    expect(t.filas.map((f) => f[0].v)).toEqual(['06/11/2026', '09/11/2026', '11/11/2026', '13/11/2026'])
    for (const f of t.filas) expect((f[6].v === null) !== (f[7].v === null)).toBe(true)
  })
  it('Pagos programados ordenados por vencimiento; pagado se muestra así', () => {
    const h2 = hojaVela()
    h2.programados[0].pagado = true
    const t = programados(h2, { periodos: [] })
    expect(t.idsFila).toEqual(['PRV-408', 'OP-210', 'PRV-412', 'NOM-11B'])
    expect(t.filas[0][8].v).toBe('Pagado')
    expect(t.filas[1][8].v).toBe('Confirmado')
  })
  it('Por cobrar: días vencida y si entra en la proyección', () => {
    const t = porCobrar(h, { periodos: [] })
    expect(t.filas.map((f) => [f[0].v, f[5].v, f[9].v])).toEqual([
      ['FAC-1042', 16, 'No'],
      ['FAC-1049', 5, 'Sí, probable'],
      ['FAC-1055', '', 'Sí'],
      ['FAC-1038', 22, 'No'],
    ])
  })
})
