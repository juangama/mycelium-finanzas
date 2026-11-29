import { describe, expect, it } from 'vitest'
import { proyectar, saldoAl, semanasDesdeHoy } from '../engine/caja'
import { HISTORIA_EJEMPLO, empresaDesdeHistoria, interpretarHistoriaReglas, leerMontoHablado, normalizarPerfil , sumarPerfil } from './historia'

const HOY = '2026-11-28'

describe('leerMontoHablado', () => {
  it('lee montos dichos en voz alta', () => {
    expect(leerMontoHablado('38 mil')).toBe(38000)
    expect(leerMontoHablado('1,5 millones')).toBe(1500000)
    expect(leerMontoHablado('9.500')).toBe(9500)
    expect(leerMontoHablado('12k')).toBe(12000)
    expect(leerMontoHablado('900')).toBe(900)
  })
})

describe('interpretarHistoriaReglas con la historia de ejemplo', () => {
  const p = interpretarHistoriaReglas(HISTORIA_EJEMPLO, HOY)
  it('nombre, giro, saldo y ventas', () => {
    expect(p.empresa).toBe('Panadería La Espiga')
    expect(p.giro).toContain('pan y pastelería')
    expect(p.saldoHoy).toBe(9500)
    expect(p.ventasMensuales).toBe(38000)
  })
  it('clientes con frecuencia y plazo', () => {
    expect(p.ingresos).toEqual([
      { nombre: 'Hotel Brisa', monto: 12000, frecuencia: 'mensual', dia: null, plazoDias: 30 },
      { nombre: 'Café Central', monto: 900, frecuencia: 'semanal', dia: null, plazoDias: null },
    ])
  })
  it('gastos fijos', () => {
    expect(p.gastos.map((g) => [g.concepto, g.monto, g.frecuencia, g.dia])).toEqual([
      ['Arriendo', 3200, 'mensual', 5],
      ['Nómina', 7800, 'quincenal', null],
      ['Proveedores', 2500, 'semanal', null],
    ])
  })
  it('factura por cobrar con fecha', () => {
    expect(p.porCobrar).toEqual([{ nombre: 'Hotel Brisa', monto: 11400, fecha: '2026-12-20' }])
  })
})

describe('empresaDesdeHistoria', () => {
  const p = interpretarHistoriaReglas(HISTORIA_EJEMPLO, HOY)
  const e = empresaDesdeHistoria(p, HOY, HISTORIA_EJEMPLO)
  it('arranca con el saldo de hoy y proyecta', () => {
    expect(saldoAl(e.hoja, HOY)).toBe(9500)
    const res = proyectar(e.hoja, semanasDesdeHoy(HOY, 0, 7))
    for (const r of res) expect(Math.round(r.saldoFinal - (r.saldoInicial + r.ingresos - r.egresos))).toBe(0)
    expect(res.flatMap((r) => r.lineas).some((l) => l.concepto === 'Otras ventas')).toBe(true)
    expect(e.hoja.programados.find((x) => x.concepto === 'Hotel Brisa')?.certeza).toBe('probable')
  })
  it('guarda la historia y deja un mensaje de Reishi', () => {
    expect(e.historia?.texto).toBe(HISTORIA_EJEMPLO)
    expect(e.chat).toHaveLength(1)
  })
})

describe('normalizarPerfil', () => {
  it('descarta basura y coacciona números', () => {
    const p = normalizarPerfil({ empresa: 'Acme!', saldoHoy: '12 mil', ingresos: [{ nombre: 'X', monto: 'abc' }, { nombre: 'Y', monto: 500, frecuencia: 'diaria' }], gastos: 'no' }, 'claude')
    expect(p.empresa).toBe('Acme')
    expect(p.saldoHoy).toBe(12000)
    expect(p.ingresos).toEqual([{ nombre: 'Y', monto: 500, frecuencia: 'mensual', dia: null, plazoDias: null }])
    expect(p.gastos).toEqual([])
  })
})

describe('sumarPerfil', () => {
  it('agrega lo nuevo sin borrar lo anterior', () => {
    const a = interpretarHistoriaReglas(HISTORIA_EJEMPLO, '2026-11-16')
    const b = interpretarHistoriaReglas('Pagamos internet de 120 al mes. Café Sol nos debe 800 para el 10 de diciembre.', '2026-11-16')
    const { perfil, agregados } = sumarPerfil(a, b)
    expect(agregados).toBeGreaterThan(0)
    expect(perfil.gastos.length).toBe(a.gastos.length + 1)
    expect(perfil.porCobrar.length).toBe(a.porCobrar.length + 1)
    expect(perfil.empresa).toBe(a.empresa)
    expect(perfil.saldoHoy).toBe(a.saldoHoy)
  })
})
