// Modo Crea tu empresa: la hoja se arma día a día, sin cargar historial.
import { CATEGORIAS_BASE, cierreDeMes, ocurrencias, proyectar, saldoAl, semanasDesdeHoy } from '../engine/caja'
import type { NotaBoveda, TipoFuente } from '../engine/boveda'
import type { Fuente, HojaDeCaja, Movimiento, Periodicidad, PorCobrar, Programado } from '../engine/types'
import { leerMonto, usd } from '../lib/dinero'
import { aDiaHabil, aIso, conDia, diaSemana, diasEntre, sumarDias } from '../lib/fechas'

export interface Cambio {
  etiqueta: string
  antes: number
  despues: number
}

export interface MensajeChat {
  id: string
  de: 'Reishi' | 'Tú'
  texto: string
  fecha: string
  /** Cómo cambiaron los números clave con este mensaje. */
  cambios?: Cambio[]
}

export interface Empresa {
  version: 1
  giro: string
  /** Día del ritual (1 = el día en que se creó la empresa). */
  dia: number
  creada: string
  hoja: HojaDeCaja
  notas: NotaBoveda[]
  chat: MensajeChat[]
  nuevas: string[]
  /** Pasos del ritual ya atendidos (clave de pregunta). */
  hechos: string[]
  secuencia: number
  /** La historia con la que nació la empresa, si se creó contándola. */
  historia?: { texto: string; perfil: import('./historia').PerfilHistoria }
  /** Fuentes conectadas (simuladas en el prototipo) y áreas invitadas con permisos. */
  fuentes?: string[]
  equipo?: string[]
  /** Último nivel del camino que Reishi ya celebró. */
  nivelAvisado?: number
}

const FUENTE_A_TIPO: Record<Fuente, TipoFuente> = {
  'Extracto bancario': 'bank_statement',
  'Sistema contable': 'accounting_system',
  Correo: 'email',
  'Chat del equipo': 'team_chat',
  'Carpeta compartida': 'shared_folder',
  Historial: 'accounting_system',
  Manual: 'manual',
}

export function crearEmpresa(d: { nombre: string; giro: string; colchon: number; cuenta: string; saldo: number; hoy: string }): Empresa {
  const e: Empresa = {
    version: 1,
    giro: d.giro.trim(),
    dia: 1,
    creada: d.hoy,
    hoja: {
      empresa: d.nombre.trim() || 'Mi empresa',
      moneda: 'USD',
      hoy: d.hoy,
      colchon: d.colchon,
      cuentas: [{ id: 'c1', nombre: d.cuenta.trim() || 'Cuenta principal', tipo: 'Corriente', saldoInicial: d.saldo, fechaSaldoInicial: d.hoy }],
      categorias: CATEGORIAS_BASE.map((c) => ({ ...c })),
      movimientos: [],
      programados: [],
      porCobrar: [],
    },
    notas: [],
    chat: [],
    nuevas: ['c1'],
    hechos: ['cuentas'],
    secuencia: 1,
  }
  agregarNota(e, {
    ruta: 'finanzas/saldo-inicial.md',
    titulo: `Saldo inicial · ${e.hoja.cuentas[0].nombre}`,
    claim: `El ${conDia(d.hoy)} la cuenta ${e.hoja.cuentas[0].nombre} tenía ${usd(d.saldo)}. Desde aquí arranca la hoja de caja.`,
    fuente: 'Manual',
    confianza: 0.9,
    vigencia: 7,
  })
  decir(e, 'Reishi', `Listo. Tu hoja de caja nace hoy con una sola fila: ${usd(d.saldo)} en ${e.hoja.cuentas[0].nombre}. No necesito tu historial. Cada día te haré una o dos preguntas y la hoja irá tomando forma.`)
  return e
}

export function sig(e: Empresa, prefijo: string) {
  e.secuencia += 1
  return `${prefijo}-${e.secuencia}`
}

export function decir(e: Empresa, de: MensajeChat['de'], texto: string) {
  e.chat.push({ id: sig(e, 'msg'), de, texto, fecha: e.hoja.hoy })
}

export function slug(t: string) {
  return t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
}

export function agregarNota(e: Empresa, n: { ruta: string; titulo: string; claim: string; fuente: Fuente; confianza: number; vigencia: number; etiqueta?: NotaBoveda['etiqueta'] }) {
  e.notas.forEach((x) => (x.nueva = false))
  e.notas.unshift({
    ruta: n.ruta,
    titulo: n.titulo,
    type: 'fact',
    etiqueta: n.etiqueta ?? (n.confianza >= 0.9 ? 'Confirmado' : 'Probable'),
    claim: n.claim,
    provenance: [{ source_type: FUENTE_A_TIPO[n.fuente], source_id: n.fuente === 'Manual' ? 'respuesta en el ritual diario' : n.fuente, captured_at: `${e.hoja.hoy}T09:00:00` }],
    confidence: n.confianza,
    last_verified: e.hoja.hoy,
    freshness_days: n.vigencia,
    memory_class: 'procedural',
    areas: ['Dirección', 'Finanzas'],
    nueva: true,
  })
}

export function clonar(e: Empresa): Empresa {
  return JSON.parse(JSON.stringify(e))
}

// ---------- Acciones ----------

export interface NuevoCobro {
  cliente: string
  monto: number
  fecha: string
  factura?: string
  /** Si la factura ya existe en el sistema contable (Por cobrar) o es solo un ingreso esperado. */
  certeza?: 'confirmado' | 'probable'
}

export function agregarCobro(e0: Empresa, c: NuevoCobro): Empresa {
  const e = clonar(e0)
  const id = sig(e, 'cob')
  const pc: PorCobrar = {
    id,
    factura: c.factura?.trim() || '',
    cliente: c.cliente.trim() || 'Cliente',
    monto: c.monto,
    emision: e.hoja.hoy,
    vence: c.fecha,
    estadoContable: c.factura ? 'Vigente' : 'Esperado',
    senal: c.certeza === 'confirmado' ? 'Confirmado por el cliente.' : 'Lo esperas según tu respuesta del día.',
    fechaEsperada: c.fecha,
    certeza: c.certeza ?? 'probable',
    fuente: 'Manual',
  }
  e.hoja.porCobrar.push(pc)
  e.nuevas = [id]
  marcar(e, 'cobros')
  agregarNota(e, {
    ruta: `finanzas/cobro-${slug(pc.cliente)}-${e.secuencia}.md`,
    titulo: `${pc.cliente} · cobro esperado`,
    claim: `${pc.cliente} debe pagar ${usd(pc.monto)} el ${conDia(c.fecha)}.`,
    fuente: 'Manual',
    confianza: pc.certeza === 'confirmado' ? 0.9 : 0.7,
    vigencia: 7,
  })
  decir(e, 'Reishi', `Anotado: ${pc.cliente} por ${usd(pc.monto)} el ${conDia(c.fecha)}. Lo dejo como ${pc.certeza === 'confirmado' ? 'confirmado' : 'probable'} en la hoja, pestaña Por cobrar.`)
  return e
}

export interface NuevoPago {
  concepto: string
  monto: number
  fecha: string
  categoria: string
  periodicidad?: Periodicidad
  tipo?: 'Ingreso' | 'Egreso'
  certeza?: 'confirmado' | 'probable'
  nota?: string
  silencioso?: boolean
}

export function agregarPago(e0: Empresa, p: NuevoPago): Empresa {
  const e = clonar(e0)
  const id = sig(e, 'pag')
  const tipo = p.tipo ?? 'Egreso'
  const prog: Programado = {
    id,
    ref: id.toUpperCase(),
    vence: p.fecha,
    concepto: p.concepto.trim() || 'Pago',
    categoria: p.categoria,
    area: p.categoria === 'Nómina' ? 'Dirección' : 'Finanzas',
    tipo,
    monto: p.monto,
    certeza: p.certeza ?? 'confirmado',
    fuente: 'Manual',
    periodicidad: p.periodicidad,
    nota: p.nota,
  }
  e.hoja.programados.push(prog)
  e.nuevas = [id]
  if (tipo === 'Egreso' && p.categoria !== 'Nómina' && p.periodicidad) marcar(e, 'fijos')
  if (p.categoria === 'Nómina') marcar(e, 'nomina')
  if (p.categoria === 'Compras a proveedores') marcar(e, 'proveedores')
  if (tipo === 'Ingreso') marcar(e, 'cobros')
  const repite = p.periodicidad === 'mensual' ? ', cada mes' : p.periodicidad === 'quincenal' ? ', cada 15 días' : p.periodicidad === 'semanal' ? ', cada semana' : ''
  const habil = aDiaHabil(p.fecha)
  const corrido = habil !== p.fecha ? ` (cae en fin de semana: se paga el ${conDia(habil)})` : ''
  agregarNota(e, {
    ruta: `finanzas/${tipo === 'Ingreso' ? 'ingreso' : 'pago'}-${slug(prog.concepto)}-${e.secuencia}.md`,
    titulo: `${prog.concepto} · ${tipo === 'Ingreso' ? 'ingreso' : 'pago'} programado`,
    claim: `${prog.concepto}: ${usd(p.monto)} el ${conDia(p.fecha)}${corrido}${repite}. Categoría ${p.categoria}.`,
    fuente: 'Manual',
    confianza: 0.9,
    vigencia: p.periodicidad ? 30 : 14,
  })
  if (!p.silencioso) decir(e, 'Reishi', `Anotado en Pagos programados: ${prog.concepto}, ${usd(p.monto)} el ${conDia(p.fecha)}${corrido}${repite}.`)
  return e
}

export function marcar(e: Empresa, clave: string) {
  if (!e.hechos.includes(clave)) e.hechos.push(clave)
}

export function agregarCuenta(e0: Empresa, nombre: string, saldo: number): Empresa {
  const e = clonar(e0)
  const id = sig(e, 'c')
  e.hoja.cuentas.push({ id, nombre: nombre.trim() || 'Otra cuenta', tipo: 'Corriente', saldoInicial: saldo, fechaSaldoInicial: e.hoja.hoy })
  e.nuevas = [id]
  marcar(e, 'cuentas')
  agregarNota(e, {
    ruta: `finanzas/cuenta-${slug(nombre || 'otra')}-${e.secuencia}.md`,
    titulo: `Saldo inicial · ${nombre.trim() || 'Otra cuenta'}`,
    claim: `El ${conDia(e.hoja.hoy)} la cuenta ${nombre.trim() || 'nueva'} tenía ${usd(saldo)}.`,
    fuente: 'Manual',
    confianza: 0.9,
    vigencia: 7,
  })
  decir(e, 'Reishi', `Sumé ${nombre.trim() || 'la cuenta'} con ${usd(saldo)}. Saldo total de hoy: ${usd(saldoAl(e.hoja, sumarDias(e.hoja.hoy, 1)))}.`)
  return e
}

// ---------- Extracto ----------

const REGLAS: [RegExp, string][] = [
  [/n[oó]mina|salari|sueldo|payroll/i, 'Nómina'],
  [/arriendo|alquiler|renta|rent|energ|agua|luz|internet|tel[eé]fon|servicio p/i, 'Arriendo y servicios'],
  [/flete|transport|env[ií]o|log[ií]stic|mensajer/i, 'Transporte y fletes'],
  [/impuest|retenci|\btax(es)?\b|\biva\b/i, 'Impuestos y retenciones'],
  [/comisi[oó]n|cuota de manejo|bancari|\bfees?\b/i, 'Bancarios y comisiones'],
  [/pr[eé]stamo|cr[eé]dito|\bcuota\b|\bloan\b/i, 'Pago de préstamos'],
  [/honorari|asesor|consult|abogad|contador/i, 'Honorarios y servicios'],
  [/repara|manten/i, 'Mantenimiento y reparaciones'],
  [/proveedor|compra|materia|insumo|mercanc/i, 'Compras a proveedores'],
]

export function categorizar(descripcion: string, entrada: boolean): string {
  if (entrada) return /pr[eé]stamo|cr[eé]dito|loan/i.test(descripcion) ? 'Préstamos recibidos' : /anticipo/i.test(descripcion) ? 'Anticipos de clientes' : 'Cobro a clientes'
  for (const [r, c] of REGLAS) if (r.test(descripcion)) return c
  return 'Otros egresos'
}

export function leerFecha(texto: string, hoy: string): string | null {
  const t = texto.trim().toLowerCase()
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (m) return valida(+m[1], +m[2], +m[3])
  m = t.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?$/)
  if (m) {
    if (m[3]) return valida(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2], +m[1])
    return masCercana(hoy, +m[2], +m[1])
  }
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  m = t.match(/^(\d{1,2})\s*(?:de\s+)?([a-záéíóú]{3,})\.?(?:\s+(?:de\s+)?(\d{4}))?$/)
  if (m) {
    const mes = meses.findIndex((x) => m![2].normalize('NFD').replace(/[̀-ͯ]/g, '').startsWith(x))
    if (mes >= 0) {
      if (m[3]) return valida(+m[3], mes + 1, +m[1])
      return masCercana(hoy, mes + 1, +m[1])
    }
  }
  return null
}

/** Sin año: el año que deja la fecha más cerca de hoy (28 dic visto el 5 ene es del año anterior). */
function masCercana(hoy: string, mes: number, dia: number): string | null {
  const a = +hoy.slice(0, 4)
  const candidatas = [a - 1, a, a + 1].map((x) => valida(x, mes, dia)).filter((x): x is string => !!x)
  if (!candidatas.length) return null
  return candidatas.reduce((mejor, f) => (Math.abs(diasEntre(hoy, f)) < Math.abs(diasEntre(hoy, mejor)) ? f : mejor))
}

function valida(a: number, m: number, d: number): string | null {
  if (m < 1 || m > 12 || d < 1 || d > 31) return null
  const f = new Date(Date.UTC(a, m - 1, d))
  if (f.getUTCMonth() !== m - 1) return null
  return aIso(f)
}

export interface FilaExtracto {
  fecha: string
  descripcion: string
  monto: number
  categoria: string
  silencioso?: boolean
}

/** Lee texto pegado de un extracto: CSV, punto y coma o tabulado. Columnas: fecha, descripción, monto (o débito y crédito). */
export function leerExtracto(texto: string, hoy: string): { filas: FilaExtracto[]; ignoradas: number } {
  const filas: FilaExtracto[] = []
  let ignoradas = 0
  for (const cruda of texto.split(/\r?\n/)) {
    const linea = cruda.trim()
    if (!linea) continue
    const sep = linea.includes('\t') ? '\t' : linea.includes(';') ? ';' : ','
    const partes = partir(linea, sep).map((x) => x.trim())
    const fecha = leerFecha(partes[0] ?? '', hoy)
    if (!fecha || partes.length < 3) {
      ignoradas++
      continue
    }
    const descripcion = partes[1]
    let monto: number | null = null
    if (partes.length >= 4) {
      const [c2, c3] = [partes[2], partes[3]]
      const vacia = (x: string) => !x || leerMonto(x) === 0
      if (vacia(c2) !== vacia(c3)) {
        // Débito y crédito en columnas separadas: solo una trae valor.
        const debito = leerMonto(c2 || '0') ?? 0
        const credito = leerMonto(c3 || '0') ?? 0
        monto = credito - Math.abs(debito)
      } else if (sep === ',' && /^\d{1,2}$/.test(c3) && /^-?[\d.]+$/.test(c2) && partes.length === 4) {
        // "1.200,50" partido por la coma separadora.
        monto = leerMonto(`${c2},${c3}`)
      } else monto = leerMonto(c2) // fecha, descripción, monto, saldo: el saldo se ignora
    } else monto = leerMonto(partes[2])
    if (monto === null || monto === 0 || !descripcion) {
      ignoradas++
      continue
    }
    filas.push({ fecha, descripcion, monto, categoria: categorizar(descripcion, monto > 0) })
  }
  return { filas, ignoradas }
}

function partir(linea: string, sep: string): string[] {
  const out: string[] = []
  let actual = ''
  let comillas = false
  for (const ch of linea) {
    if (ch === '"') comillas = !comillas
    else if (ch === sep && !comillas) {
      out.push(actual)
      actual = ''
    } else actual += ch
  }
  out.push(actual)
  return out
}

export function importarExtracto(e0: Empresa, filas: FilaExtracto[], cuentaId?: string): Empresa {
  const e = clonar(e0)
  const cuenta = e.hoja.cuentas.find((c) => c.id === cuentaId) ?? e.hoja.cuentas[0]
  const ids: string[] = []
  let omitidas = 0
  const previos = new Set(e.hoja.movimientos.map((m) => `${m.fecha}|${m.descripcion}|${m.entrada - m.salida}`))
  for (const f of filas) {
    // El saldo inicial ya incluye todo lo anterior a su fecha; lo futuro aún no ha pasado.
    if (f.fecha < cuenta.fechaSaldoInicial || f.fecha > e.hoja.hoy) {
      omitidas++
      continue
    }
    const manual = e.hoja.movimientos.findIndex((m) => m.fuente === 'Manual' && m.fecha === f.fecha && m.entrada - m.salida === f.monto)
    if (manual >= 0) {
      // Lo que la persona contó a mano queda confirmado por el banco.
      e.hoja.movimientos[manual].fuente = 'Extracto bancario'
      omitidas++
      continue
    }
    if (previos.has(`${f.fecha}|${f.descripcion}|${f.monto}`)) {
      omitidas++
      continue
    }
    const id = sig(e, 'mov')
    const m: Movimiento = {
      id,
      fecha: f.fecha,
      cuentaId: cuenta.id,
      tipo: f.monto > 0 ? 'Ingreso' : 'Egreso',
      categoria: f.categoria,
      descripcion: f.descripcion,
      area: 'Finanzas',
      entrada: f.monto > 0 ? f.monto : 0,
      salida: f.monto < 0 ? -f.monto : 0,
      fuente: 'Extracto bancario',
    }
    e.hoja.movimientos.push(m)
    ids.push(id)
    conciliar(e, m)
  }
  e.nuevas = ids
  if (ids.length) marcar(e, 'extracto')
  if (ids.length) {
    agregarNota(e, {
      ruta: `finanzas/extracto-${e.hoja.hoy}.md`,
      titulo: `Extracto de ${cuenta.nombre} · ${conDia(e.hoja.hoy)}`,
      claim: `Se registraron ${ids.length} movimientos del extracto de ${cuenta.nombre}. Saldo de hoy: ${usd(saldoAl(e.hoja, sumarDias(e.hoja.hoy, 1)))}.`,
      fuente: 'Extracto bancario',
      confianza: 0.98,
      vigencia: 7,
    })
  }
  const nota = omitidas ? ` Dejé fuera ${omitidas} ${omitidas === 1 ? 'fila' : 'filas'}: anteriores al saldo inicial, futuras o repetidas.` : ''
  decir(e, 'Reishi', ids.length ? `Registré ${ids.length} movimientos del extracto en la pestaña Movimientos y los clasifiqué por categoría.${nota}` : `No registré movimientos nuevos.${nota}`)
  return e
}

export function normal(t: string) {
  return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim()
}

const GENERICAS = new Set(['grupo', 'comercial', 'industrial', 'industrias', 'sociedad', 'empresa', 'compania', 'servicios', 'soluciones', 'distribuidora', 'cliente', 'sas', 'ltda', 'inc', 'llc', 'corp', 'del', 'los', 'las'])

export function palabrasClave(nombre: string): string[] {
  return normal(nombre)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !GENERICAS.has(w))
}

/** Un movimiento que la persona cuenta que ya pasó ("pagué 320 papelería hoy"). */
export function registrarMovimiento(e0: Empresa, f: FilaExtracto, cuentaId?: string): Empresa {
  const e = clonar(e0)
  const cuenta = e.hoja.cuentas.find((c) => c.id === cuentaId) ?? e.hoja.cuentas[0]
  const id = sig(e, 'mov')
  const m: Movimiento = {
    id,
    fecha: f.fecha < cuenta.fechaSaldoInicial ? cuenta.fechaSaldoInicial : f.fecha,
    cuentaId: cuenta.id,
    tipo: f.monto > 0 ? 'Ingreso' : 'Egreso',
    categoria: f.categoria,
    descripcion: f.descripcion,
    area: 'Finanzas',
    entrada: f.monto > 0 ? f.monto : 0,
    salida: f.monto < 0 ? -f.monto : 0,
    fuente: 'Manual',
  }
  e.hoja.movimientos.push(m)
  e.nuevas = [id]
  conciliar(e, m)
  if (f.silencioso) return e
  decir(e, 'Reishi', `Registré en Movimientos: ${f.descripcion}, ${usd(f.monto, { signo: true })} el ${conDia(m.fecha)}. Saldo de hoy: ${usd(saldoAl(e.hoja, sumarDias(e.hoja.hoy, 1)))}. Cuando llegue el extracto lo cruzo para no contarlo dos veces.`)
  return e
}

/** Si un movimiento del extracto coincide con un pago o cobro pendiente, lo marca como atendido. */
export function conciliar(e: Empresa, m: Movimiento): boolean {
  const monto = m.entrada || m.salida
  const desc = normal(m.descripcion)
  if (m.entrada > 0) {
    // El banco suele recortar el nombre: basta una palabra distintiva del cliente, si solo un cliente coincide.
    const coinciden = e.hoja.porCobrar
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => c.certeza !== 'excluido' && Math.abs(c.monto - monto) < 0.01)
      .filter(({ c }) => desc.includes(normal(c.cliente)) || palabrasClave(c.cliente).some((w) => new RegExp(`\\b${w}\\b`).test(desc)))
    const i = coinciden.length === 1 ? coinciden[0].i : -1
    if (i >= 0) {
      const [c] = e.hoja.porCobrar.splice(i, 1)
      decir(e, 'Reishi', `El pago de ${c.cliente} por ${usd(c.monto)} ya entró al banco. Lo saqué de Por cobrar para no contarlo dos veces.`)
      return true
    }
    return conciliarPorNombre(e, m)
  }
  const candidatos = e.hoja.programados.filter((x) => x.tipo === 'Egreso' && Math.abs(x.monto - monto) < 0.01)
  for (const p of candidatos) {
    if (!p.periodicidad) {
      if (p.pagado) continue
      p.pagado = true
      decir(e, 'Reishi', `${p.concepto} por ${usd(p.monto)} ya salió del banco. Lo marqué como pagado.`)
      return true
    }
    // Periódico: la ocurrencia más cercana (hasta 7 días) a la fecha del movimiento.
    const cerca = ocurrencias(p, sumarDias(m.fecha, -7), sumarDias(m.fecha, 7)).filter((f) => !p.pagadas?.includes(f))
    if (!cerca.length) continue
    const f = cerca.reduce((a, b) => (Math.abs(diasEntre(m.fecha, b)) < Math.abs(diasEntre(m.fecha, a)) ? b : a))
    p.pagadas = [...(p.pagadas ?? []), f]
    decir(e, 'Reishi', `${p.concepto} del ${conDia(f)} por ${usd(p.monto)} ya salió del banco. Lo marqué como pagado.`)
    return true
  }
  return conciliarPorNombre(e, m)
}

/** Un pago periódico estimado (de la historia) se reemplaza por el real aunque el monto difiera: basta el nombre y la fecha cercana. */
function conciliarPorNombre(e: Empresa, m: Movimiento): boolean {
  const tipo = m.entrada > 0 ? 'Ingreso' : 'Egreso'
  const desc = normal(m.descripcion)
  for (const p of e.hoja.programados) {
    if (p.tipo !== tipo || !p.periodicidad) continue
    const claves = palabrasClave(p.concepto)
    if (!claves.length || !claves.some((w) => new RegExp(`\\b${w}\\b`).test(desc))) continue
    const ventana = p.periodicidad === 'mensual' ? 31 : p.periodicidad === 'quincenal' ? 15 : 7
    const desde = sumarDias(m.fecha, -ventana) < e.creada ? e.creada : sumarDias(m.fecha, -ventana)
    const cerca = ocurrencias(p, desde, sumarDias(m.fecha, ventana)).filter((f) => !p.pagadas?.includes(f))
    if (!cerca.length) continue
    const f = cerca.reduce((a, b) => (Math.abs(diasEntre(m.fecha, b)) < Math.abs(diasEntre(m.fecha, a)) ? b : a))
    p.pagadas = [...(p.pagadas ?? []), f]
    const real = m.entrada || m.salida
    const dif = real - p.monto
    decir(e, 'Reishi', `${p.concepto}: lo real fue ${usd(real)} frente a ${usd(p.monto)} estimados${Math.abs(dif) >= 1 ? ` (${usd(dif, { signo: true })})` : ''}. Reemplacé el estimado del ${conDia(f)} por lo real.`)
    return true
  }
  return false
}

// ---------- Frase rápida ----------

export interface Interpretacion {
  tipo: 'cobro' | 'pago'
  /** Verbo en pasado (pagué, cobré, compré…): ya pasó por el banco. */
  real: boolean
  monto: number
  concepto: string
  fecha: string
  periodicidad?: 'mensual' | 'quincenal'
  categoria: string
  resumen: string
}

const PALABRAS_COBRO = /^(me pagaron|nos pagaron|me consignaron|me transfirieron|nos consignaron|nos transfirieron|entr[oó]|lleg[oó]|ingres[oó]|cobro|cobr[eé]|cobrar|cbro|me pagan|me paga|me deben|me debe|nos deben|nos debe|nos pagan|entra|ingreso|recibo|recib[ií]|factura a|factur[eé]|venta|vend[ií])(?=\s|$)/i
const PASADO = /^(me pagaron|nos pagaron|me consignaron|me transfirieron|nos consignaron|nos transfirieron|entr[oó]|lleg[oó]|ingres[oó]|cobr[eé]|recib[ií]|vend[ií]|pagu[eé]|pag[eé]|gast[eé]|compr[eé])(?=\s|$)/i
const PALABRAS_PAGO = /^(pago|pgo|pag[eé]|pagu[eé]|pagar|pagamos|pagaremos|sale|egreso|gasto|gast[eé]|debo|debemos|compra|compr[eé]|abono)(?=\s|$)/i

/** Entiende frases como "cobro 1200 Acme 3 dic" o "pago arriendo 2500 cada mes el 5". Sin IA: reglas. */
export function interpretarFrase(frase: string, hoy: string): Interpretacion | null {
  let t = frase
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/(\d+(?:[.,]\d+)?)\s*(mil|millones|mill[oó]n)\b/gi, (_, n: string, u: string) => String(Math.round(Number(n.replace(',', '.')) * (u.toLowerCase() === 'mil' ? 1000 : 1_000_000))))
  if (!t) return null
  // "Hoy entró…", "Ayer pagué…": la palabra de tiempo al inicio fija la fecha.
  let fechaInicial: string | null = null
  const tm = t.match(/^(hoy|ayer|anoche|esta ma[ñn]ana)\s*,?\s+/i)
  if (tm) {
    fechaInicial = /ayer|anoche/i.test(tm[1]) ? sumarDias(hoy, -1) : hoy
    t = t.slice(tm[0].length)
  }
  let tipo: 'cobro' | 'pago' | null = null
  const pasado = PASADO.test(t)
  const mc = t.match(PALABRAS_COBRO)
  const mp = t.match(PALABRAS_PAGO)
  if (mc) {
    tipo = 'cobro'
    t = t.slice(mc[0].length)
  } else if (mp) {
    tipo = 'pago'
    t = t.slice(mp[0].length)
  } else return null

  let periodicidad: Interpretacion['periodicidad']
  if (/cada mes|mensual|todos los meses/i.test(t)) periodicidad = 'mensual'
  else if (/quincenal|cada 15 d[ií]as|cada quincena/i.test(t)) periodicidad = 'quincenal'
  t = t.replace(/cada mes|mensual(?:mente)?|todos los meses|quincenal|cada 15 d[ií]as|cada quincena/gi, ' ')

  let fecha: string | null = fechaInicial
  const relativas: [RegExp, () => string][] = [
    [/\bhoy\b/i, () => hoy],
    [/\bpasado ma[ñn]ana\b/i, () => sumarDias(hoy, 2)],
    [/\bma[ñn]ana\b/i, () => sumarDias(hoy, 1)],
    [/\b(la )?pr[oó]xima semana\b/i, () => sumarDias(hoy, 7)],
    [/\bfin de mes\b/i, () => finMes(hoy)],
  ]
  for (const [r, f] of relativas)
    if (r.test(t)) {
      fecha = f()
      t = t.replace(r, ' ')
      break
    }
  if (!fecha) {
    const dias = ['domingo', 'lunes', 'martes', 'mi[eé]rcoles', 'jueves', 'viernes', 's[aá]bado']
    for (let i = 0; i < 7 && !fecha; i++) {
      const r = new RegExp(`\\b(el )?${dias[i]}\\b`, 'i')
      if (r.test(t)) {
        let delta = (i - diaSemana(hoy) + 7) % 7
        if (delta === 0) delta = 7
        fecha = sumarDias(hoy, delta)
        t = t.replace(r, ' ')
      }
    }
  }
  if (!fecha) {
    const r = /\b(?:el\s+)?(\d{1,2}\s*(?:de\s+)?(?:ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-záéíóú]*\.?(?:\s+(?:de\s+)?\d{4})?|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/i
    const m = t.match(r)
    if (m) {
      fecha = leerFecha(m[1], hoy)
      if (fecha) t = t.replace(m[0], ' ')
    }
  }
  if (!fecha) {
    const m = t.match(/\bel (?:d[ií]a )?(\d{1,2})\b/i)
    if (m) {
      const d = +m[1]
      const [a, mes] = hoy.split('-').map(Number)
      fecha = valida(a, mes, d)
      if (fecha && fecha < hoy) fecha = valida(mes === 12 ? a + 1 : a, mes === 12 ? 1 : mes + 1, d)
      if (fecha) t = t.replace(m[0], ' ')
    }
  }

  const mm = t.match(/(?:^|\s)((?:usd\s*)?\$?\s?\d[\d.,]*k?(?:\s*usd)?)(?=\s|$)/i)
  const monto = mm ? leerMonto(mm[1]) : null
  if (!monto || monto <= 0) return null
  t = t.replace(mm![1], ' ')

  const concepto = t
    .replace(/[,;:.]+(?=\s|$)/g, ' ')
    .replace(/(?<![\p{L}\p{N}])(de|a|por|para|el|la|los|las|en|con|del|hoy)(?![\p{L}\p{N}])/giu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const conceptoFinal = concepto ? concepto.charAt(0).toUpperCase() + concepto.slice(1) : tipo === 'cobro' ? 'Cliente' : 'Pago'
  fecha ??= pasado ? hoy : tipo === 'cobro' ? sumarDias(hoy, 7) : hoy
  const real = pasado && fecha <= hoy && !periodicidad
  const categoria = tipo === 'cobro' ? 'Cobro a clientes' : categorizar(conceptoFinal, false)
  const repite = periodicidad === 'mensual' ? ', cada mes' : periodicidad === 'quincenal' ? ', cada 15 días' : ''
  return {
    tipo,
    real,
    monto,
    concepto: conceptoFinal,
    fecha,
    periodicidad,
    categoria,
    resumen: `${real ? (tipo === 'cobro' ? 'Entró' : 'Salió') : tipo === 'cobro' ? 'Cobro' : 'Pago'} ${real ? '' : 'de '}${usd(monto)} · ${conceptoFinal} · ${conDia(fecha)}${repite} · ${categoria}${real ? ' · ya pasó por el banco' : ''}`,
  }
}

function finMes(hoy: string) {
  const [a, m] = hoy.split('-').map(Number)
  return aIso(new Date(Date.UTC(a, m, 0)))
}

export function aplicarInterpretacion(e: Empresa, i: Interpretacion): Empresa {
  if (i.real) return registrarMovimiento(e, { fecha: i.fecha, descripcion: i.concepto, monto: i.tipo === 'cobro' ? i.monto : -i.monto, categoria: i.tipo === 'cobro' ? 'Cobro a clientes' : i.categoria })
  if (i.tipo === 'cobro' && !i.periodicidad) return agregarCobro(e, { cliente: i.concepto, monto: i.monto, fecha: i.fecha })
  return agregarPago(e, { concepto: i.concepto, monto: i.monto, fecha: i.fecha, categoria: i.categoria, periodicidad: i.periodicidad, tipo: i.tipo === 'cobro' ? 'Ingreso' : 'Egreso' })
}

// ---------- Ritual diario ----------

export type FormaPregunta = 'cuenta' | 'cobro' | 'pagoFijo' | 'nomina' | 'porCobrar' | 'extracto' | 'proveedor' | 'colchon' | 'resumen'

export interface Pregunta {
  clave: string
  dia: number
  forma: FormaPregunta
  titulo: string
  texto: string
  sugerencia: string
}

export const RITUAL: Pregunta[] = [
  { clave: 'cobros', dia: 1, forma: 'cobro', titulo: 'Un cobro que esperas', texto: '¿Esperas recibir algún pago de un cliente en los próximos días?', sugerencia: 'Empieza por el más grande. Basta con cliente, monto y fecha aproximada.' },
  { clave: 'fijos', dia: 2, forma: 'pagoFijo', titulo: 'Tus pagos fijos', texto: '¿Qué pagas todos los meses sin falta? Arriendo, servicios, cuotas.', sugerencia: 'El arriendo suele ser el más grande. Anótalo una vez y la hoja lo repite cada mes.' },
  { clave: 'nomina', dia: 2, forma: 'nomina', titulo: 'Tu nómina', texto: '¿Cuánto pagas de nómina y cada cuánto?', sugerencia: 'Si pagas quincenal, escribe el monto de una quincena.' },
  { clave: 'cartera', dia: 3, forma: 'porCobrar', titulo: 'Facturas por cobrar', texto: '¿Qué facturas te deben tus clientes hoy?', sugerencia: 'Si alguna está vencida, ponle la fecha en que crees que te pagan.' },
  { clave: 'extracto', dia: 4, forma: 'extracto', titulo: 'Tu extracto', texto: 'Pega las últimas líneas de tu extracto bancario. Yo las clasifico.', sugerencia: 'Copia desde tu banca en línea o abre el CSV y pega las filas: fecha, descripción, monto.' },
  { clave: 'proveedores', dia: 5, forma: 'proveedor', titulo: 'Lo que debes a proveedores', texto: '¿Qué facturas de proveedores tienes por pagar este mes?', sugerencia: 'Con la fecha de pago acordada basta.' },
  { clave: 'colchon', dia: 6, forma: 'colchon', titulo: 'Tu colchón', texto: 'Mira tu proyección. ¿El colchón mínimo que definiste sigue teniendo sentido?', sugerencia: 'Una regla simple: el colchón cubre al menos media nómina.' },
  { clave: 'resumen', dia: 7, forma: 'resumen', titulo: 'Tu primera semana', texto: 'Ya tienes una semana de hoja de caja. Revisa qué falta para completarla.', sugerencia: 'Desde aquí, conectar el correo y el sistema contable llena las filas sin que escribas nada.' },
]

export function preguntasDelDia(e: Empresa): Pregunta[] {
  return RITUAL.filter((p) => p.dia <= e.dia && !e.hechos.includes(p.clave))
}

export function marcarHecho(e0: Empresa, clave: string): Empresa {
  const e = clonar(e0)
  marcar(e, clave)
  return e
}

export function cambiarColchon(e0: Empresa, colchon: number): Empresa {
  const e = clonar(e0)
  e.hoja.colchon = colchon
  marcar(e, 'colchon')
  decir(e, 'Reishi', `Colchón actualizado a ${usd(colchon)}.`)
  return e
}

/** Días que se espera un cobro vencido antes de sacarlo de la proyección. */
export const DIAS_GRACIA = 3

export function pasarDia(e0: Empresa): Empresa {
  const e = clonar(e0)
  e.hoja.hoy = sumarDias(e.hoja.hoy, 1)
  e.dia += 1
  e.nuevas = []
  e.notas.forEach((n) => (n.nueva = false))
  for (const c of e.hoja.porCobrar) {
    if ((c.certeza === 'probable' || c.certeza === 'confirmado') && c.fechaEsperada && c.fechaEsperada < sumarDias(e.hoja.hoy, -DIAS_GRACIA)) {
      c.certeza = 'riesgo'
      c.senal = `Vencido desde el ${conDia(c.fechaEsperada)} sin pago. Fuera de la proyección hasta que haya una señal.`
      decir(e, 'Reishi', `${c.cliente} lleva más de ${DIAS_GRACIA} días sin pagar ${usd(c.monto)}. Lo saqué de la proyección para no contar con ese dinero. Si te confirma una fecha, vuelve a agregarlo.`)
    }
  }
  const nuevas = RITUAL.filter((p) => p.dia === e.dia && !e.hechos.includes(p.clave))
  const pendientesHoy = proyectar(e.hoja, [{ id: 'hoy', desde: e.hoja.hoy, hasta: e.hoja.hoy, etiqueta: '' }])[0].lineas.filter((l) => l.certeza !== 'real')
  const aviso = pendientesHoy.length ? ` Hoy vence: ${pendientesHoy.map((l) => `${l.concepto} (${usd(Math.abs(l.monto))})`).join(', ')}. Cuando lo veas en el extracto, lo concilio.` : ''
  decir(e, 'Reishi', `Buenos días. Es ${conDia(e.hoja.hoy)}, día ${e.dia} de tu hoja.${nuevas.length ? ` Hoy te pregunto por ${nuevas.map((n) => n.titulo.toLowerCase()).join(' y ')}.` : ' Hoy no tengo preguntas nuevas.'}${aviso}`)
  return e
}

// ---------- Alertas ----------

export interface Alerta {
  nivel: 'contradiccion' | 'probable' | 'confirmado'
  texto: string
}

export function alertas(e: Empresa): Alerta[] {
  const h = e.hoja
  const out: Alerta[] = []
  const periodos = semanasDesdeHoy(h.hoy, 0, 4)
  const res = proyectar(h, periodos)
  const bajo = res.find((r) => r.saldoFinal < h.colchon)
  if (bajo) out.push({ nivel: bajo.saldoFinal < 0 ? 'contradiccion' : 'probable', texto: `La semana del ${bajo.periodo.etiqueta} cierra en ${usd(bajo.saldoFinal)}, ${bajo.saldoFinal < 0 ? 'en negativo' : `por debajo de tu colchón de ${usd(h.colchon)}`}.` })
  const probables = res.flatMap((r) => r.lineas).filter((l) => l.certeza === 'probable' && l.monto > 0)
  const egresoGrande = res.flatMap((r) => r.lineas).find((l) => l.certeza !== 'real' && l.monto < 0 && -l.monto >= 0.3 * Math.max(1, saldoAl(h, h.hoy)))
  if (egresoGrande && probables.length) out.push({ nivel: 'probable', texto: `${egresoGrande.concepto} (${usd(-egresoGrande.monto)}) depende de ${probables.length} ${probables.length === 1 ? 'cobro probable' : 'cobros probables'}. ${probables.length === 1 ? 'Confírmalo' : 'Confírmalos'} antes de pagar.` })
  for (const c of h.porCobrar) if (c.fechaEsperada && c.fechaEsperada < h.hoy) out.push({ nivel: 'probable', texto: `${c.cliente} debía pagar ${usd(c.monto)} el ${conDia(c.fechaEsperada)} y no lo veo en el banco.` })
  for (const n of e.notas) {
    const vence = sumarDias(n.last_verified, n.freshness_days)
    if (vence < h.hoy && !n.ruta.startsWith('finanzas/cobro-')) out.push({ nivel: 'probable', texto: `La nota "${n.titulo}" venció el ${conDia(vence)}. Conviene verificarla.` })
  }
  const cierre = cierreDeMes(h)
  if (!out.length && h.programados.length + h.porCobrar.length > 0) out.push({ nivel: 'confirmado', texto: `Tu caja cierra el mes en ${usd(cierre.saldo)}, ${usd(cierre.saldo - h.colchon)} sobre el colchón.` })
  return out.slice(0, 5)
}

// ---------- Ejemplo ----------

/** Llena una semana de ejemplo para quien quiere ver el resultado en un clic. */
export function llenarEjemplo(e0: Empresa): Empresa {
  let e = clonar(e0)
  const h = e.hoja.hoy
  e = agregarCobro(e, { cliente: 'Cliente Norte', monto: 4800, fecha: sumarDias(h, 3), factura: 'F-201' })
  e = agregarCobro(e, { cliente: 'Comercial Sur', monto: 2600, fecha: sumarDias(h, 10), factura: 'F-205', certeza: 'confirmado' })
  e = agregarPago(e, { concepto: 'Arriendo de oficina', monto: 1800, fecha: sumarDias(h, 5), categoria: 'Arriendo y servicios', periodicidad: 'mensual' })
  e = agregarPago(e, { concepto: 'Nómina quincenal', monto: 5200, fecha: sumarDias(h, 8), categoria: 'Nómina', periodicidad: 'quincenal' })
  e = agregarPago(e, { concepto: 'Proveedor de insumos', monto: 2100, fecha: sumarDias(h, 6), categoria: 'Compras a proveedores' })
  e = importarExtracto(e, [
    { fecha: h, descripcion: 'Pago de cliente Delta', monto: 1500, categoria: 'Cobro a clientes' },
    { fecha: h, descripcion: 'Comisión bancaria', monto: -18, categoria: 'Bancarios y comisiones' },
  ])
  e.hechos = Array.from(new Set([...e.hechos, 'cobros', 'fijos', 'nomina', 'cartera', 'extracto', 'proveedores']))
  e.nuevas = [...e.hoja.porCobrar.map((x) => x.id), ...e.hoja.programados.map((x) => x.id), ...e.hoja.movimientos.map((x) => x.id)]
  decir(e, 'Reishi', 'Llené una semana de ejemplo para que veas cómo se ve la hoja con unos días de uso. Puedes borrar la empresa y empezar de cero cuando quieras.')
  return e
}

// ---------- Guardado ----------

const CLAVE = 'mycelium-finanzas-empresa-v1'

export function cargar(): Empresa | null {
  try {
    const t = localStorage.getItem(CLAVE)
    if (!t) return null
    const e = JSON.parse(t) as Empresa
    return e && e.version === 1 && e.hoja ? e : null
  } catch {
    return null
  }
}

export function guardar(e: Empresa | null) {
  try {
    if (e) localStorage.setItem(CLAVE, JSON.stringify(e))
    else localStorage.removeItem(CLAVE)
  } catch {
    /* sin almacenamiento: la sesión sigue funcionando en memoria */
  }
}
