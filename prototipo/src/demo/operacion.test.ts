import { describe, expect, it } from 'vitest'
import { saldoAl } from '../engine/caja'
import { avisarNivel } from '../mvp/camino'
import { aplicarAcciones } from '../mvp/diario'
import { ESTADO_INICIAL, HOY } from './datos'
import { empresaDesdeDemo } from './operacion'

const completo = { borradorNortePack: true, decisionGuardada: true, resinasEnRevision: true }

describe('de la demo guiada a la operación diaria', () => {
  it('Vela Industrial entra con su hoja, su bóveda y la conversación del onboarding', () => {
    const e = empresaDesdeDemo(completo)
    expect(e.hoja.empresa).toBe('Vela Industrial')
    expect(e.hoja.hoy).toBe(HOY)
    expect(saldoAl(e.hoja, HOY)).toBe(28400)
    expect(e.notas).toHaveLength(6)
    expect(e.hoja.programados.some((p) => p.id === 'OPS-L2')).toBe(true)
    expect(e.chat.at(-1)!.texto).toContain('Listo el onboarding')
    const cambios = e.chat.flatMap((m) => m.cambios ?? []).filter((c) => c.etiqueta === 'Cierre del 30 nov')
    expect(cambios.map((c) => [c.antes, c.despues])).toEqual([[10100, 24300], [24300, 17500]])
  })
  it('sin cobro ni decisión, la conversación solo trae el briefing', () => {
    const e = empresaDesdeDemo(ESTADO_INICIAL)
    expect(e.chat.filter((m) => m.de === 'Tú')).toHaveLength(0)
    expect(e.notas).toHaveLength(5)
  })
  it('no celebra de nuevo los niveles que ya cumple y sigue operando', () => {
    const e = empresaDesdeDemo(completo)
    const n = avisarNivel(aplicarAcciones(e, [{ tipo: 'movimiento', descripcion: 'Grupo Almena', monto: 11600, fecha: HOY, categoria: 'Cobro a clientes' }]))
    expect(n.chat.some((m) => m.texto.startsWith('Completaste'))).toBe(false)
    expect(saldoAl(n.hoja, '2026-11-17')).toBe(40000)
  })
})
