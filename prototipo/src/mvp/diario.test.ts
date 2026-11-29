import { describe, expect, it } from 'vitest'
import { saldoAl } from '../engine/caja'
import { sumarDias } from '../lib/fechas'
import { aplicarAcciones, ideasClaras, interpretarDiarioReglas, normalizarAcciones, posponer, preguntasDeHoy } from './diario'
import { HISTORIA_EJEMPLO, empresaDesdeHistoria, interpretarHistoriaReglas } from './historia'
import { pasarDia } from './logica'

const HOY = '2026-11-28'
const base = () => empresaDesdeHistoria(interpretarHistoriaReglas(HISTORIA_EJEMPLO, HOY), HOY, HISTORIA_EJEMPLO)

describe('diario sin IA', () => {
  it('entiende un día contado de corrido', () => {
    const r = interpretarDiarioReglas('Hoy me pagó Hotel Brisa 12 mil, pagué la luz 180 y Café Central me debe 900 para el viernes. Tengo en el banco 21.000', HOY)
    const tipos = r.acciones.map((a) => a.tipo)
    expect(tipos).toContain('movimiento')
    expect(tipos).toContain('saldo')
    const mov = r.acciones.filter((a) => a.tipo === 'movimiento') as { monto: number }[]
    expect(mov.map((m) => m.monto).sort((a, b) => a - b)).toEqual([-180, 12000])
  })
  it('sin montos devuelve una respuesta que guía', () => {
    const r = interpretarDiarioReglas('ok', HOY)
    expect(r.acciones).toEqual([])
    expect(r.respuesta).toContain('No encontré montos')
  })
})

describe('aplicarAcciones', () => {
  it('un pago real de un cliente estimado reemplaza el estimado', () => {
    const e0 = base()
    const brisa = e0.hoja.programados.find((p) => p.concepto === 'Hotel Brisa')!
    const e = aplicarAcciones(e0, [{ tipo: 'movimiento', descripcion: 'Hotel Brisa', monto: 11800, fecha: HOY, categoria: 'Cobro a clientes' }])
    expect(saldoAl(e.hoja, sumarDias(HOY, 1))).toBe(9500 + 11800)
    expect(e.hoja.programados.find((p) => p.id === brisa.id)!.pagadas?.length).toBe(1)
    expect(e.chat.some((m) => m.texto.includes('estimado'))).toBe(true)
  })
  it('el saldo real crea un ajuste para cuadrar', () => {
    const e = aplicarAcciones(base(), [{ tipo: 'saldo', saldo: 10000 }])
    expect(saldoAl(e.hoja, sumarDias(HOY, 1))).toBe(10000)
  })
  it('una nota va a la bóveda', () => {
    const e = aplicarAcciones(base(), [{ tipo: 'nota', texto: 'Café Central anda lento con los pagos' }])
    expect(e.notas[0].claim).toBe('Café Central anda lento con los pagos')
  })
})

describe('normalizarAcciones', () => {
  it('filtra acciones inválidas y no acepta movimientos futuros', () => {
    const r = normalizarAcciones({ acciones: [{ tipo: 'movimiento', descripcion: 'X', monto: -50, fecha: '2027-01-01' }, { tipo: 'cobro', cliente: 'Y' }, { tipo: 'raro' }], respuesta: 'Listo!' }, HOY)
    expect(r.acciones).toEqual([{ tipo: 'movimiento', descripcion: 'X', monto: -50, fecha: HOY, categoria: 'Otros egresos' }])
    expect(r.respuesta).toBe('Listo')
  })
})

describe('preguntas de un toque y posponer', () => {
  it('pregunta por lo que vencía hoy y se puede posponer', () => {
    let e = base()
    for (let i = 0; i < 6; i++) e = pasarDia(e)
    const qs = preguntasDeHoy(e)
    expect(qs.length).toBeGreaterThan(0)
    const e2 = posponer(e, qs[0].id)
    expect(preguntasDeHoy(e2).map((q) => q.id)).not.toContain(qs[0].id)
  })
})

describe('ideasClaras', () => {
  it('da tendencia, concentración de clientes y margen', () => {
    const ideas = ideasClaras(base())
    expect(ideas.length).toBeGreaterThanOrEqual(3)
    expect(ideas.some((i) => i.titulo.includes('Hotel Brisa'))).toBe(true)
    expect(ideas.some((i) => /al mes/.test(i.titulo))).toBe(true)
  })
})
