import type { NotaBoveda } from '../engine/boveda'
import type { EstadoDemo } from './datos'

export function notasVela(e: EstadoDemo): NotaBoveda[] {
  const notas: NotaBoveda[] = [
    {
      ruta: 'finanzas/nortepack-fac-1042.md',
      titulo: 'NortePack · FAC-1042',
      type: 'fact',
      etiqueta: e.borradorNortePack ? 'Probable' : 'Contradicción',
      claim: e.borradorNortePack
        ? 'Factura FAC-1042 de NortePack ($14,200): la nota de entrega firmada del lote 4B va adjunta en un borrador de cobro. Pago esperado el jueves 19 de noviembre.'
        : 'Factura FAC-1042 de NortePack ($14,200) está retenida por falta de la nota de entrega firmada del lote 4B, aunque el archivo ya existe en Carpeta compartida.',
      provenance: [
        { source_type: 'accounting_system', source_id: 'FAC-1042', captured_at: '2026-11-16T09:05:00-05:00' },
        { source_type: 'email', source_id: 'correo de Laura Gómez a Clara, 05 nov', captured_at: '2026-11-05T10:12:00-05:00' },
        { source_type: 'team_chat', source_id: 'hilo de Diego con NortePack, 12 nov', captured_at: '2026-11-12T16:40:00-05:00' },
        { source_type: 'shared_folder', source_id: 'Nota-Entrega-Lote-4B.pdf', captured_at: '2026-11-14T08:20:00-05:00' },
      ],
      confidence: 0.94,
      last_verified: '2026-11-16',
      freshness_days: 14,
      memory_class: 'procedural',
      areas: ['Dirección', 'Finanzas', 'Ventas'],
      extra: { domain: 'cartera' },
    },
    {
      ruta: 'finanzas/almena-promesa-pago.md',
      titulo: 'Grupo Almena · promesa de pago',
      type: 'fact',
      etiqueta: 'Probable',
      claim: 'Grupo Almena confirmó por correo que la factura FAC-1049 ($11,600) entra en el lote de pagos del jueves 19 de noviembre.',
      provenance: [
        { source_type: 'email', source_id: 'correo de Roberto Silva a Clara, 13 nov', captured_at: '2026-11-13T11:02:00-05:00' },
        { source_type: 'accounting_system', source_id: 'FAC-1049', captured_at: '2026-11-16T09:05:00-05:00' },
      ],
      confidence: 0.82,
      last_verified: '2026-11-13',
      freshness_days: 7,
      memory_class: 'procedural',
      areas: ['Dirección', 'Finanzas', 'Ventas'],
      extra: { domain: 'cartera' },
    },
    {
      ruta: 'finanzas/resinas-sobreprecio-contrato.md',
      titulo: 'Resinas del Norte · sobreprecio',
      type: 'fact',
      etiqueta: 'Contradicción',
      claim: 'La factura PRV-408 de Resinas del Norte llegó en $7,400 frente a los $6,200 pactados en el contrato vigente hasta diciembre (+$1,200).',
      provenance: [
        { source_type: 'accounting_system', source_id: 'PRV-408', captured_at: '2026-11-16T09:05:00-05:00' },
        { source_type: 'shared_folder', source_id: 'Contrato-Resinas-del-Norte-2026.pdf', captured_at: '2026-11-16T09:06:00-05:00' },
      ],
      confidence: 0.96,
      last_verified: '2026-11-16',
      freshness_days: 14,
      memory_class: 'procedural',
      areas: ['Dirección', 'Finanzas'],
      extra: { domain: 'proveedores' },
      cuerpo: e.resinasEnRevision ? 'En revisión con Clara. Ahorro potencial: $1,200.' : undefined,
    },
    {
      ruta: 'operaciones/selladora-l2-reparacion.md',
      titulo: 'Selladora Térmica L2 · reparación',
      type: 'relationship',
      etiqueta: 'Confirmado',
      claim: 'Sofía Ríos (Operaciones) solicitó cambiar el módulo de la Selladora Térmica L2 por $6,800 contra entrega para evitar una parada de planta.',
      provenance: [{ source_type: 'email', source_id: 'correo de Sofía Ríos a Martín, 13 nov 4:40 p. m.', captured_at: '2026-11-13T16:40:00-05:00' }],
      confidence: 0.98,
      last_verified: '2026-11-13',
      freshness_days: 7,
      memory_class: 'procedural',
      areas: ['Dirección', 'Finanzas', 'Operaciones'],
      extra: { source_entity: 'Selladora Térmica L2', target_entity: 'Caja de noviembre', relationship_kind: 'depends_on' },
    },
  ]
  if (e.decisionGuardada) {
    notas.push({
      ruta: 'decisiones/2026-11-16-compuerta-selladora-l2.md',
      titulo: 'Compuerta de 72 horas · Selladora L2',
      type: 'decision',
      etiqueta: 'Confirmado',
      claim: 'Martín eligió pagar la Selladora L2 ($6,800) el jueves 19 de noviembre, cuando NortePack confirme ($14,200), para cerrar noviembre en $17,500, $7,500 sobre el colchón mínimo.',
      provenance: [
        { source_type: 'manual', source_id: 'Martín Soler', captured_at: '2026-11-16T09:12:00-05:00' },
        { source_type: 'claude-session', source_id: 'Maitake · análisis de escenarios', captured_at: '2026-11-16T09:11:00-05:00' },
      ],
      confidence: 1,
      last_verified: '2026-11-16',
      freshness_days: 30,
      memory_class: 'episodic',
      areas: ['Dirección'],
      extra: { decision_date: '2026-11-16', stakes: 'high', speed: 'deliberate', outcome: null, pattern: 'compuerta-de-caja' },
      cuerpo: 'Resultado: se completa el jueves 19 nov.',
      nueva: true,
    })
  }
  return notas
}
