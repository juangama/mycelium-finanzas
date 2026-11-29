// Al terminar el onboarding guiado, Vela Industrial pasa a la operación diaria en el tablero de conversación.
import { guardar, type Cambio, type Empresa, type MensajeChat } from '../mvp/logica'
import { ir } from '../lib/ruta'
import { proyectar } from '../engine/caja'
import { usd } from '../lib/dinero'
import { COLCHON, HOY, PERIODOS_DEMO, hojaVela, type EstadoDemo } from './datos'
import { notasVela } from './notas'
import { niveles } from '../mvp/camino'
import { NOTA_PERFIL } from './recorrido'

const cierre = (e: EstadoDemo) => proyectar(hojaVela(e), PERIODOS_DEMO)[1].saldoFinal

export function empresaDesdeDemo(estado: EstadoDemo, colchon = COLCHON): Empresa {
  const hoja = hojaVela(estado)
  hoja.colchon = colchon
  // En la operación diaria la caja sigue viva: la nómina se repite cada quincena y entran las ventas de diciembre.
  hoja.programados = hoja.programados.map((x) => (x.id === 'NOM-11B' ? { ...x, periodicidad: 'quincenal' as const } : x))
  hoja.programados.push({
    id: 'VEN-DIC', ref: 'VEN-DIC', vence: '2026-12-04', concepto: 'Ventas de la semana (estimado)', categoria: 'Cobro a clientes',
    area: 'Ventas', tipo: 'Ingreso', monto: 16500, certeza: 'probable', fuente: 'Historial', nota: 'Estimado de Reishi: promedio semanal de cobros; se vuelve real con el extracto', periodicidad: 'semanal',
  })
  let n = 0
  const msg = (de: MensajeChat['de'], texto: string, cambios?: Cambio[]): MensajeChat => ({ id: `demo-${++n}`, de, texto, fecha: HOY, cambios })

  const base = { borradorNortePack: false, decisionGuardada: false, resinasEnRevision: false }
  const conCobro = { ...base, borradorNortePack: true }
  const chat: MensajeChat[] = [
    msg('Reishi', `Hola Martín. Armé tu hoja de caja desde el saldo de hoy ($28,400), sin pedirte historial. Con lo programado, noviembre cierra en ${usd(cierre(base))}, justo en el límite de tu colchón de ${usd(colchon)}.`),
    msg('Reishi', 'Encontré tres cosas que no estaban en el sistema contable: NortePack retiene $14,200 por una nota de entrega que ya está en la carpeta compartida, planta pide $6,800 para la Selladora L2 y Resinas del Norte facturó $1,200 por encima del contrato.'),
  ]
  if (estado.resinasEnRevision) {
    chat.push(msg('Tú', 'Marca la factura de Resinas del Norte en revisión.'))
    chat.push(msg('Reishi', 'Hecho. La dejé en revisión con Clara: el ahorro potencial es de $1,200.'))
  }
  if (estado.borradorNortePack) {
    chat.push(msg('Tú', 'Prepara el cobro a NortePack con la nota de entrega.'))
    chat.push(
      msg('Reishi', 'Dejé el borrador para Laura en tus borradores, con Nota-Entrega-Lote-4B.pdf adjunto. Los $14,200 quedan como probables hasta que el dinero entre.', [
        { etiqueta: 'Por cobrar en proyección', antes: 0, despues: 14200 },
        { etiqueta: 'Cierre del 30 nov', antes: cierre(base), despues: cierre(conCobro) },
      ]),
    )
  }
  if (estado.decisionGuardada) {
    chat.push(msg('Tú', 'Pagaré la selladora el jueves 19, cuando NortePack confirme.'))
    chat.push(
      msg('Reishi', 'Guardé la decisión en tu bóveda con el resultado en blanco. El jueves 19 te pregunto si NortePack pagó y si liberamos el pago a Sofía.', [{ etiqueta: 'Cierre del 30 nov', antes: cierre(conCobro), despues: cierre(estado) }]),
    )
  }
  chat.push(
    msg(
      'Reishi',
      'Listo el onboarding. Desde ahora trabajamos día a día: cuéntame qué entra y qué sale, pega o sube el extracto cuando lo tengas, y pregúntame lo que quieras sobre tu caja. Usa «Pasar al día siguiente» para ver cómo avanza la semana.',
    ),
  )

  const empresa: Empresa = {
    version: 1,
    giro: 'Empaques técnicos B2B · 42 personas',
    dia: 1,
    creada: HOY,
    hoja,
    notas: [NOTA_PERFIL, ...notasVela(estado)].map((x) => ({ ...x, nueva: false })),
    chat,
    nuevas: [],
    hechos: ['cuentas', 'cobros', 'fijos', 'nomina', 'cartera', 'proveedores', 'colchon', 'resumen'],
    secuencia: 1000,
    fuentes: ['Correo', 'Sistema contable', 'Chat del equipo', 'Carpeta compartida'],
    equipo: [],
    nivelAvisado: 1,
  }
  // Los niveles que ya cumple al salir del onboarding no se vuelven a celebrar.
  empresa.nivelAvisado = niveles(empresa).filter((x) => x.avance >= 1).length
  return empresa
}

/** Guarda Vela Industrial como la empresa en operación y abre el tablero de conversación. */
export function irAOperacion(estado: EstadoDemo, colchon = COLCHON) {
  guardar(empresaDesdeDemo(estado, colchon))
  ir('/empresa')
}
