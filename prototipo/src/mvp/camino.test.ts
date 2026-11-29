import { describe, expect, it } from 'vitest'
import { avisarNivel, conectarFuente, invitarArea, madurez, nivelActual, niveles } from './camino'
import { aplicarAcciones } from './diario'
import { HISTORIA_EJEMPLO, empresaDesdeHistoria, interpretarHistoriaReglas } from './historia'
import { importarExtracto, pasarDia } from './logica'

const HOY = '2026-11-28'
const base = () => empresaDesdeHistoria(interpretarHistoriaReglas(HISTORIA_EJEMPLO, HOY), HOY, HISTORIA_EJEMPLO)

describe('Tu camino', () => {
  it('arranca en el nivel 2 con el 1 completo', () => {
    const ns = niveles(base())
    expect(ns).toHaveLength(6)
    expect(nivelActual(ns).n).toBe(2)
    expect(madurez(ns)).toBeGreaterThan(15)
  })
  it('cinco días con movimientos completan el nivel 2 y Reishi lo celebra una vez', () => {
    let e = base()
    for (let i = 0; i < 5; i++) {
      e = aplicarAcciones(e, [{ tipo: 'movimiento', descripcion: 'Venta de mostrador', monto: 100, fecha: e.hoja.hoy, categoria: 'Cobro a clientes' }])
      e = avisarNivel(e)
      e = pasarDia(e)
    }
    expect(niveles(e)[1].avance).toBe(1)
    expect(e.chat.filter((m) => m.texto.includes('Completaste el nivel 2')).length).toBe(1)
  })
  it('extracto, fuentes y equipo avanzan los niveles 3 a 5', () => {
    let e = importarExtracto(base(), [{ fecha: HOY, descripcion: 'Comisión', monto: -5, categoria: 'Bancarios y comisiones' }])
    for (const f of ['Correo', 'Sistema contable', 'Chat del equipo', 'Carpeta compartida']) e = conectarFuente(e, f)
    for (const a of ['Finanzas', 'Ventas', 'Operaciones']) e = invitarArea(e, a)
    const ns = niveles(e)
    expect(ns[2].avance).toBe(1)
    expect(ns[3].avance).toBe(1)
    expect(ns[4].avance).toBe(1)
  })
})
