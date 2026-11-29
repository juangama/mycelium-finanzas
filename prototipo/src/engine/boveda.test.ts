import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { aMarkdown, vigente, type NotaBoveda } from './boveda'
import { notasVela } from '../demo/notas'
import { crearEmpresa, llenarEjemplo } from '../mvp/logica'

const todas = (): NotaBoveda[] => [
  ...notasVela({ borradorNortePack: true, decisionGuardada: true, resinasEnRevision: true }),
  ...notasVela({ borradorNortePack: false, decisionGuardada: false, resinasEnRevision: false }),
  ...llenarEjemplo(crearEmpresa({ nombre: 'X', giro: '', colchon: 0, cuenta: '', saldo: 100, hoy: '2026-11-18' })).notas,
]

function frontmatter(md: string) {
  const l = md.split('\n')
  expect(l[0]).toBe('---')
  const cierre = l.indexOf('---', 1)
  expect(cierre).toBeGreaterThan(1)
  return { datos: parse(l.slice(1, cierre).join('\n')) as Record<string, unknown>, resto: l.slice(cierre + 1).join('\n') }
}

describe('aMarkdown', () => {
  it('frontmatter válido en todas las notas (demo y MVP)', () => {
    for (const n of todas()) {
      const { datos, resto } = frontmatter(aMarkdown(n))
      expect(datos.type, n.ruta).toBe(n.type)
      expect(datos).not.toHaveProperty('status')
      expect(datos).not.toHaveProperty('etiqueta')
      expect(datos.source_count, n.ruta).toBe(n.provenance.length)
      expect((datos.provenance as unknown[]).length).toBe(n.provenance.length)
      expect(datos.confidence).toBeCloseTo(n.confidence, 2)
      expect(datos.freshness_days).toBe(n.freshness_days)
      expect(datos.memory_class).toBe(n.memory_class)
      expect(String(datos.last_verified).slice(0, 10)).toBe(n.last_verified)
      expect(resto).toContain(`# ${n.titulo}`)
    }
  })
  it('fact lleva el claim en el frontmatter; los demás tipos en el cuerpo', () => {
    for (const n of todas()) {
      const { datos, resto } = frontmatter(aMarkdown(n))
      if (n.type === 'fact') expect(datos.claim).toBe(n.claim)
      else {
        expect(datos).not.toHaveProperty('claim')
        expect(resto).toContain(n.claim)
      }
    }
  })
  it('provenance conserva tipo e id', () => {
    const n = notasVela({ borradorNortePack: false, decisionGuardada: false, resinasEnRevision: false })[0]
    const { datos } = frontmatter(aMarkdown(n))
    expect((datos.provenance as { source_type: string; source_id: string }[]).map((p) => [p.source_type, p.source_id])).toEqual(n.provenance.map((p) => [p.source_type, p.source_id]))
  })
  it('decisión: outcome vacío, campos extra y cuerpo', () => {
    const d = notasVela({ borradorNortePack: true, decisionGuardada: true, resinasEnRevision: false }).find((n) => n.type === 'decision')!
    const md = aMarkdown(d)
    expect(md).toMatch(/^outcome:$/m)
    const { datos, resto } = frontmatter(md)
    expect(datos.outcome).toBeNull()
    expect(datos).toMatchObject({ stakes: 'high', speed: 'deliberate', pattern: 'compuerta-de-caja', source_count: 2 })
    expect(String(datos.decision_date)).toContain('2026-11-16')
    expect(resto).toContain('Resultado: se completa el jueves 19 nov.')
  })
  it('relación: entidades con espacios se leen bien', () => {
    const r = notasVela({ borradorNortePack: false, decisionGuardada: false, resinasEnRevision: false }).find((n) => n.type === 'relationship')!
    expect(frontmatter(aMarkdown(r)).datos).toMatchObject({ source_entity: 'Selladora Térmica L2', target_entity: 'Caja de noviembre', relationship_kind: 'depends_on' })
  })
  it('claim con comillas, dos puntos y saltos de línea no rompe el YAML', () => {
    const n: NotaBoveda = {
      ruta: 'x.md', titulo: 'Prueba', type: 'fact', etiqueta: 'Probable', claim: 'Dijo: "pago el 3"\ny # no es comentario',
      provenance: [{ source_type: 'email', source_id: 'correo "raro": 1', captured_at: '2026-11-16T09:00:00' }],
      confidence: 0.5, last_verified: '2026-11-16', freshness_days: 7, memory_class: 'episodic', areas: [], extra: { domain: 'a: b #c' },
    }
    const { datos } = frontmatter(aMarkdown(n))
    expect(datos.claim).toBe(n.claim)
    expect(datos.domain).toBe('a: b #c')
    expect((datos.provenance as { source_id: string }[])[0].source_id).toBe('correo "raro": 1')
  })
  it('confidence siempre con dos decimales', () => {
    const n = todas().find((x) => x.confidence === 1)!
    expect(aMarkdown(n)).toMatch(/^confidence: 1\.00$/m)
  })
})

describe('vigente', () => {
  const n = notasVela({ borradorNortePack: false, decisionGuardada: false, resinasEnRevision: false }).find((x) => x.ruta === 'finanzas/almena-promesa-pago.md')!
  it('vigente antes de vencer', () => expect(vigente(n, '2026-11-16')).toEqual({ vigente: true, venceEl: '2026-11-20', dias: 4 }))
  it('el día del vencimiento todavía es vigente', () => expect(vigente(n, '2026-11-20')).toEqual({ vigente: true, venceEl: '2026-11-20', dias: 0 }))
  it('al día siguiente vence', () => expect(vigente(n, '2026-11-21')).toEqual({ vigente: false, venceEl: '2026-11-20', dias: -1 }))
  it('cruza mes', () => expect(vigente({ ...n, last_verified: '2026-11-28', freshness_days: 7 }, '2026-12-05').venceEl).toBe('2026-12-05'))
})
