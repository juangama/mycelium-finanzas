// Notas tipadas con el formato de ai-brain-starter (templates/schemas/).
import { diasEntre, sumarDias } from '../lib/fechas'

export type TipoNota = 'fact' | 'decision' | 'relationship' | 'outcome'
export type Etiqueta = 'Contradicción' | 'Probable' | 'Confirmado'

export type TipoFuente = 'email' | 'manual' | 'claude-session' | 'accounting_system' | 'bank_statement' | 'team_chat' | 'shared_folder'

export const NOMBRE_FUENTE: Record<TipoFuente, string> = {
  email: 'Correo',
  manual: 'Manual',
  'claude-session': 'Sesión con un compañero',
  accounting_system: 'Sistema contable',
  bank_statement: 'Extracto bancario',
  team_chat: 'Chat del equipo',
  shared_folder: 'Carpeta compartida',
}

export interface Procedencia {
  source_type: TipoFuente
  source_id: string
  captured_at: string
}

export interface NotaBoveda {
  ruta: string
  titulo: string
  type: TipoNota
  /** Etiqueta legible; la calcula la app y no se escribe en el Markdown crudo. */
  etiqueta: Etiqueta
  claim: string
  provenance: Procedencia[]
  confidence: number
  last_verified: string
  freshness_days: number
  memory_class: 'episodic' | 'procedural'
  /** Visible solo a estas áreas (permisos de Amanita). */
  areas: string[]
  extra?: Record<string, string | number | null>
  cuerpo?: string
  nueva?: boolean
}

export function vigente(nota: NotaBoveda, hoy: string): { vigente: boolean; venceEl: string; dias: number } {
  const venceEl = sumarDias(nota.last_verified, nota.freshness_days)
  return { vigente: venceEl >= hoy, venceEl, dias: diasEntre(hoy, venceEl) }
}

function yamlValor(v: string | number | null): string {
  if (v === null || v === '') return ''
  if (typeof v === 'number') return String(v)
  return /[:#\-[\]{},&*!|>'"%@`]/.test(v) ? JSON.stringify(v) : v
}

export function aMarkdown(nota: NotaBoveda): string {
  const l: string[] = ['---', `type: ${nota.type}`]
  if (nota.extra) for (const [k, v] of Object.entries(nota.extra)) l.push(`${k}:${v === null || v === '' ? '' : ' ' + yamlValor(v)}`)
  if (nota.type === 'fact') l.splice(2, 0, `claim: ${JSON.stringify(nota.claim)}`)
  l.push('provenance:')
  for (const p of nota.provenance) {
    l.push(`  - source_type: ${p.source_type}`)
    l.push(`    source_id: ${JSON.stringify(p.source_id)}`)
    l.push(`    captured_at: ${p.captured_at}`)
  }
  l.push(`confidence: ${nota.confidence.toFixed(2)}`)
  l.push(`last_verified: ${nota.last_verified}`)
  l.push(`freshness_days: ${nota.freshness_days}`)
  l.push(`source_count: ${nota.provenance.length}`)
  l.push(`memory_class: ${nota.memory_class}`)
  l.push('---', '', `# ${nota.titulo}`, '')
  if (nota.type !== 'fact') l.push(nota.claim, '')
  if (nota.cuerpo) l.push(nota.cuerpo, '')
  return l.join('\n')
}
