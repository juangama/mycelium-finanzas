import { describe, expect, it } from 'vitest'
import { proyectar, saldoAl } from '../engine/caja'
import { HOY, PERIODOS_DEMO } from './datos'
import { AVANCE_INICIAL, PASOS, etapaDe, fuentesLeidas, hojaEnPaso, notasEnPaso } from './recorrido'

const cierre = (paso: number, a = AVANCE_INICIAL) => proyectar(hojaEnPaso(paso, a), PERIODOS_DEMO)[1].saldoFinal
const todo = { enviados: PASOS.map((_, i) => i), perfil: true, cobro: true, decision: true, revision: true }

describe('la demo como recorrido: cada fuente cambia la caja', () => {
  it('10 pasos', () => expect(PASOS).toHaveLength(10))
  it('antes del extracto no hay cuenta; con el extracto, $28,400', () => {
    expect(hojaEnPaso(1, AVANCE_INICIAL).cuentas).toHaveLength(0)
    expect(saldoAl(hojaEnPaso(2, AVANCE_INICIAL), HOY)).toBe(28400)
    expect(cierre(2)).toBe(28400)
  })
  it('solo con el sistema contable: -$1,500', () => expect(cierre(3)).toBe(-1500))
  it('con la promesa de Almena por correo: $10,100', () => expect(cierre(4)).toBe(10100))
  it('el chat y la carpeta no mueven la caja, revelan la contradicción', () => expect(cierre(5)).toBe(10100))
  it('con el cobro a NortePack: $24,300', () => expect(cierre(6, { ...AVANCE_INICIAL, cobro: true })).toBe(24300))
  it('con la decisión de planta: $17,500', () => expect(cierre(7, { ...AVANCE_INICIAL, cobro: true, decision: true })).toBe(17500))
  it('las fuentes y la bóveda crecen paso a paso', () => {
    expect(fuentesLeidas(1)).toEqual([])
    expect(fuentesLeidas(5)).toEqual(['extracto', 'contable', 'correo', 'chat', 'carpeta'])
    expect(notasEnPaso(3, todo).map((n) => n.titulo)).toEqual(['Perfil · Martín Soler'])
    expect(notasEnPaso(9, todo)).toHaveLength(6)
  })

  it('antes de que Martín comparta, el paso muestra lo del paso anterior', () => {
    const conEnvio = PASOS.findIndex((p) => p.envio)
    expect(conEnvio).toBeGreaterThanOrEqual(0)
    expect(etapaDe(conEnvio, AVANCE_INICIAL)).toBe(conEnvio - 1)
    expect(etapaDe(conEnvio, { ...AVANCE_INICIAL, enviados: [conEnvio] })).toBe(conEnvio)
  })
  it('arranca en cero: sin envíos no hay cuentas', () => {
    expect(hojaEnPaso(etapaDe(0, AVANCE_INICIAL), AVANCE_INICIAL).cuentas).toHaveLength(0)
  })
})
