import { describe, expect, it } from 'vitest'
import { proyectar, saldoAl, totalPorCobrar } from '../engine/caja'
import { ESTADO_INICIAL, PERIODOS_DEMO, hojaEscenarioA, hojaEscenarioB, hojaVela } from './datos'

const cierres = (h: ReturnType<typeof hojaVela>) => proyectar(h, PERIODOS_DEMO).map((r) => r.saldoFinal)

describe('Cifras del SPEC, sección 3.5', () => {
  it('saldo de hoy y cartera', () => {
    const h = hojaVela()
    expect(saldoAl(h, h.hoy)).toBe(28400)
    expect(totalPorCobrar(h)).toEqual({ total: 39200, vencido: 30700 })
  })
  it('estado base', () => expect(cierres(hojaVela(ESTADO_INICIAL))).toEqual([32600, 10100]))
  it('tras Pantalla 4', () => expect(cierres(hojaVela({ ...ESTADO_INICIAL, borradorNortePack: true }))).toEqual([46800, 24300]))
  it('escenario A', () => expect(cierres(hojaEscenarioA())).toEqual([25800, 3300]))
  it('escenario A con Almena atrasada', () => expect(cierres(hojaEscenarioA({ almenaAtrasada: true }))[1]).toBe(-8300))
  it('escenario B', () => expect(cierres(hojaEscenarioB())).toEqual([40000, 17500]))
  it('escenario B con Resinas corregida', () => expect(cierres(hojaEscenarioB({ resinasCorregida: true }))[1]).toBe(18700))
  it('pagos de la próxima semana suman $31,000', () => {
    const [, s2] = proyectar(hojaVela(), PERIODOS_DEMO)
    expect(s2.egresos).toBe(31000)
    expect(s2.lineas.filter((l) => l.monto < 0)).toHaveLength(3)
  })
})
