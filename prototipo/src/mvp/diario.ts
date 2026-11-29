// El diario: la persona cuenta qué pasó con la plata (voz o texto) y Reishi lo vuelve filas de la hoja.
import { CATEGORIAS_BASE, lineasPendientes, ocurrencias, proyectar, saldoAl, semanasDesdeHoy } from '../engine/caja'
import { usd } from '../lib/dinero'
import { aDiaHabil, conDia, corta, sumarDias } from '../lib/fechas'
import { CATEGORIAS_GASTO, equivalenteMensual, leerMontoHablado } from './historia'
import { agregarCobro, agregarNota, agregarPago, clonar, decir, interpretarFrase, registrarMovimiento, slug, type Empresa } from './logica'

export type Accion =
  | { tipo: 'movimiento'; descripcion: string; monto: number; fecha: string; categoria: string }
  | { tipo: 'cobro'; cliente: string; monto: number; fecha: string }
  | { tipo: 'pago'; concepto: string; monto: number; fecha: string; categoria: string; periodicidad?: 'mensual' | 'quincenal' | 'semanal' }
  | { tipo: 'saldo'; saldo: number }
  | { tipo: 'nota'; texto: string }

export function describirAccion(a: Accion): string {
  switch (a.tipo) {
    case 'movimiento':
      return `${a.monto > 0 ? 'Entró' : 'Salió'} ${usd(Math.abs(a.monto))} · ${a.descripcion} · ${conDia(a.fecha)}`
    case 'cobro':
      return `Cobro esperado de ${usd(a.monto)} · ${a.cliente} · ${conDia(a.fecha)}`
    case 'pago': {
      const rep = a.periodicidad === 'mensual' ? ' · cada mes' : a.periodicidad === 'quincenal' ? ' · cada 15 días' : a.periodicidad === 'semanal' ? ' · cada semana' : ''
      return `Pago por hacer de ${usd(a.monto)} · ${a.concepto} · ${conDia(a.fecha)}${rep}`
    }
    case 'saldo':
      return `Saldo real en el banco hoy: ${usd(a.saldo)}`
    case 'nota':
      return `Nota: ${a.texto}`
  }
}

export function contextoEmpresa(e: Empresa): string {
  const h = e.hoja
  const pend = lineasPendientes(h, sumarDias(h.hoy, 30)).slice(0, 25)
  return [
    `Empresa: ${h.empresa}${e.giro ? ` (${e.giro})` : ''}. Hoy: ${h.hoy}. Saldo en banco hoy: ${saldoAl(h, sumarDias(h.hoy, 1))} USD.`,
    `Clientes e ingresos conocidos: ${[...new Set([...h.programados.filter((p) => p.tipo === 'Ingreso').map((p) => p.concepto), ...h.porCobrar.map((c) => c.cliente)])].join(', ') || 'ninguno'}.`,
    `Pagos conocidos: ${[...new Set(h.programados.filter((p) => p.tipo === 'Egreso').map((p) => p.concepto))].join(', ') || 'ninguno'}.`,
    `Próximos 30 días: ${pend.map((l) => `${l.fecha} ${l.concepto} ${l.monto}`).join('; ') || 'nada programado'}.`,
  ].join('\n')
}

export function promptDiario(texto: string, e: Empresa): string {
  return `Eres Reishi, el compañero de finanzas de Mycelium. La dueña o dueño de una pyme te cuenta, con sus palabras (a veces dictado por voz), qué pasó hoy con la plata. Conviértelo en acciones para su hoja de caja en USD.

${contextoEmpresa(e)}

Tipos de acción:
- "movimiento": dinero que YA entró o salió del banco. monto positivo si entró, negativo si salió. Usa el nombre exacto del cliente o pago conocido si coincide.
- "cobro": dinero que alguien le va a pagar (aún no entra). fecha esperada.
- "pago": algo que va a pagar (aún no sale). periodicidad "mensual", "quincenal" o "semanal" solo si dice que se repite.
- "saldo": si dice cuánto tiene hoy en el banco.
- "nota": algo útil para el negocio que no es dinero (un cliente que se retrasa, una idea, un riesgo).
Fechas en AAAA-MM-DD; si no dice fecha, para movimiento usa hoy. Categorías de egreso: ${CATEGORIAS_GASTO.join(', ')}. Para ingresos usa "Cobro a clientes" u "Otros ingresos". No inventes montos.

Responde solo con JSON: {"acciones": [{"tipo": ..., ...campos}], "respuesta": "una o dos frases cálidas en segunda persona, sin signos de exclamación, sobre lo que anotaste o lo que conviene vigilar"}
Campos: movimiento {descripcion, monto, fecha, categoria}; cobro {cliente, monto, fecha}; pago {concepto, monto, fecha, categoria, periodicidad?}; saldo {saldo}; nota {texto}.

Lo que cuenta hoy:
"""
${texto.slice(0, 6000)}
"""`
}

const CATS = CATEGORIAS_BASE.map((c) => c.nombre)

export function normalizarAcciones(raw: unknown, hoy: string): { acciones: Accion[]; respuesta: string } {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const lista = (Array.isArray(r.acciones) ? r.acciones : []).slice(0, 20) as Record<string, unknown>[]
  const n = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' ? leerMontoHablado(v.replace('-', '')) : null)
  const t = (v: unknown, max = 80) => (typeof v === 'string' ? v.replace(/[!¡—]/g, '').trim().slice(0, max) : '')
  const f = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : hoy)
  const cat = (v: unknown, def: string) => (CATS.includes(String(v)) ? String(v) : def)
  const acciones: Accion[] = []
  for (const a of lista) {
    const monto = n(a.monto)
    switch (a.tipo) {
      case 'movimiento':
        if (monto) {
          const signo = typeof a.monto === 'number' ? Math.sign(a.monto) : String(a.monto).trim().startsWith('-') ? -1 : 1
          const m = Math.abs(monto) * (signo || 1)
          acciones.push({ tipo: 'movimiento', descripcion: t(a.descripcion) || 'Movimiento', monto: m, fecha: f(a.fecha) > hoy ? hoy : f(a.fecha), categoria: cat(a.categoria, m > 0 ? 'Cobro a clientes' : 'Otros egresos') })
        }
        break
      case 'cobro':
        if (monto) acciones.push({ tipo: 'cobro', cliente: t(a.cliente) || 'Cliente', monto: Math.abs(monto), fecha: f(a.fecha) })
        break
      case 'pago':
        if (monto) {
          const per = ['mensual', 'quincenal', 'semanal'].includes(String(a.periodicidad)) ? (a.periodicidad as 'mensual') : undefined
          acciones.push({ tipo: 'pago', concepto: t(a.concepto) || 'Pago', monto: Math.abs(monto), fecha: f(a.fecha), categoria: cat(a.categoria, 'Otros egresos'), periodicidad: per })
        }
        break
      case 'saldo':
        if (monto !== null) acciones.push({ tipo: 'saldo', saldo: monto })
        break
      case 'nota':
        if (t(a.texto, 280)) acciones.push({ tipo: 'nota', texto: t(a.texto, 280) })
        break
    }
  }
  return { acciones, respuesta: t(r.respuesta, 400) }
}

/** Respaldo sin IA: cada oración pasa por la frase rápida; lo que no es dinero queda como nota. */
export function interpretarDiarioReglas(texto: string, hoy: string): { acciones: Accion[]; respuesta: string } {
  const acciones: Accion[] = []
  const oraciones = texto
    .replace(/\s+/g, ' ')
    .split(/(?<=[.;!?])\s+|\n+|,\s*(?=(?:y\s+)?(?:pagu[eé]|pag[eé]|cobr[eé]|me pag|nos pag|compr[eé]|gast[eé]|entr[oó]|sali[oó]|recib[ií]|tengo|tenemos|[A-ZÁÉÍÓÚÑ]))|\s+y\s+(?=[A-ZÁÉÍÓÚÑ]|(?:me|nos)\s|pagu|pag[eé]|cobr|compr|gast|tengo|tenemos)/)
    .map((x) => x.trim().replace(/^y\s+/i, ''))
    .filter(Boolean)
  for (const cruda of oraciones) {
    const o = cruda.replace(/[.;]+$/, '')
    const saldo = o.match(/(?:tengo|tenemos|hay|qued[oó]|quedan?)\s+(?:en el banco|en la cuenta)?[^\d]{0,15}(\d[\d.,]*\s*(?:k|mil)?)[^.]{0,20}(?:en el banco|en la cuenta)?/i)
    if (saldo && /banco|cuenta|saldo/i.test(o)) {
      const v = leerMontoHablado(saldo[1].trim().replace(/[.,]+$/, ''))
      if (v !== null) {
        acciones.push({ tipo: 'saldo', saldo: v })
        continue
      }
    }
    // "Hotel Brisa me pagó 12 mil" → reordenar para la frase rápida
    const reordenada = o.replace(/^(.{2,40}?)\s+(me|nos)\s+(pag[oó]|transfiri[oó]|consign[oó]|debe|deben)\s+(.+)$/i, (_x, quien: string, _p: string, verbo: string, resto: string) => `${/debe/i.test(verbo) ? 'me deben' : 'me pagaron'} ${resto} ${quien}`)
    const i = interpretarFrase(reordenada.replace(/[.;]+$/, ''), hoy)
    if (i) {
      if (i.real) acciones.push({ tipo: 'movimiento', descripcion: i.concepto, monto: i.tipo === 'cobro' ? i.monto : -i.monto, fecha: i.fecha, categoria: i.tipo === 'cobro' ? 'Cobro a clientes' : i.categoria })
      else if (i.tipo === 'cobro' && !i.periodicidad) acciones.push({ tipo: 'cobro', cliente: i.concepto, monto: i.monto, fecha: i.fecha })
      else acciones.push({ tipo: 'pago', concepto: i.concepto, monto: i.monto, fecha: i.fecha, categoria: i.categoria, periodicidad: i.periodicidad })
      continue
    }
    if (o.length > 8) acciones.push({ tipo: 'nota', texto: o.replace(/[.;]+$/, '') })
  }
  return { acciones, respuesta: acciones.length ? '' : 'No encontré montos en lo que contaste. Prueba con algo como «hoy me pagó Hotel Brisa 12 mil y pagué la luz, 180».' }
}

export function aplicarAcciones(e0: Empresa, acciones: Accion[], respuesta?: string): Empresa {
  let e = clonar(e0)
  const nuevas: string[] = []
  for (const a of acciones) {
    const antes = new Set([...e.hoja.movimientos.map((x) => x.id), ...e.hoja.programados.map((x) => x.id), ...e.hoja.porCobrar.map((x) => x.id)])
    switch (a.tipo) {
      case 'movimiento':
        e = registrarMovimiento(e, { fecha: a.fecha, descripcion: a.descripcion, monto: a.monto, categoria: a.categoria })
        break
      case 'cobro':
        e = agregarCobro(e, { cliente: a.cliente, monto: a.monto, fecha: a.fecha })
        break
      case 'pago':
        e = agregarPago(e, { concepto: a.concepto, monto: a.monto, fecha: a.fecha, categoria: a.categoria, periodicidad: a.periodicidad })
        break
      case 'saldo': {
        const actual = saldoAl(e.hoja, sumarDias(e.hoja.hoy, 1))
        const dif = Math.round((a.saldo - actual) * 100) / 100
        if (Math.abs(dif) >= 1) {
          e = registrarMovimiento(e, { fecha: e.hoja.hoy, descripcion: 'Ajuste para cuadrar con el banco', monto: dif, categoria: dif > 0 ? 'Otros ingresos' : 'Otros egresos', silencioso: true })
          decir(e, 'Reishi', `Tu banco dice ${usd(a.saldo)} y la hoja decía ${usd(actual)}. Agregué un ajuste de ${usd(dif, { signo: true })} para que cuadren. Si me cuentas de dónde salió la diferencia, lo clasifico mejor.`)
        } else decir(e, 'Reishi', `Tu saldo de ${usd(a.saldo)} cuadra con la hoja.`)
        break
      }
      case 'nota':
        e = clonar(e)
        agregarNota(e, { ruta: `diario/${e.hoja.hoy}-${slug(a.texto)}.md`, titulo: a.texto.slice(0, 60), claim: a.texto, fuente: 'Manual', confianza: 0.8, vigencia: 30 })
        decir(e, 'Reishi', `Lo guardé en tu bóveda: ${a.texto}`)
        break
    }
    for (const id of [...e.hoja.movimientos.map((x) => x.id), ...e.hoja.programados.map((x) => x.id), ...e.hoja.porCobrar.map((x) => x.id)]) if (!antes.has(id)) nuevas.push(id)
  }
  e.nuevas = nuevas
  if (respuesta) decir(e, 'Reishi', respuesta)
  return e
}

// ---------- Preguntas de un toque ----------

export interface PreguntaRapida {
  id: string
  texto: string
  si: string
  no: string
  accionSi: Accion
}

/** Lo que vencía hasta hoy y no se ha visto en el banco: se pregunta con un sí o un no. */
export function preguntasDeHoy(e: Empresa): PreguntaRapida[] {
  const h = e.hoja
  const items: { id: string; concepto: string; monto: number; categoria: string; estimado: boolean; fecha: string }[] = []
  for (const p of h.programados) {
    if (p.pagado) continue
    const estimado = !!p.nota?.startsWith('Estimado')
    const signo = p.tipo === 'Ingreso' ? 1 : -1
    if (p.periodicidad) {
      const desde = sumarDias(h.hoy, -7) < e.creada ? e.creada : sumarDias(h.hoy, -7)
      for (const f of ocurrencias(p, desde, h.hoy)) if (!p.pagadas?.includes(f)) items.push({ id: `prog:${p.id}@${f}`, concepto: p.concepto, monto: signo * p.monto, categoria: p.categoria, estimado, fecha: f })
    } else if (p.certeza !== 'riesgo' && p.certeza !== 'excluido' && aDiaHabil(p.vence) <= h.hoy) items.push({ id: `prog:${p.id}`, concepto: p.concepto, monto: signo * p.monto, categoria: p.categoria, estimado, fecha: p.vence })
  }
  for (const c of h.porCobrar)
    if ((c.certeza === 'probable' || c.certeza === 'confirmado') && c.fechaEsperada && c.fechaEsperada <= h.hoy) items.push({ id: `cob:${c.id}`, concepto: c.cliente, monto: c.monto, categoria: 'Cobro a clientes', estimado: false, fecha: c.fechaEsperada })
  return items
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .slice(0, 3)
    .map((l) => {
      const entra = l.monto > 0
      const cuando = l.fecha === h.hoy ? 'hoy' : `el ${conDia(l.fecha)}`
      return {
        id: l.id,
        texto: entra ? `¿Te pagó ${l.concepto}? Esperaba ${l.estimado ? 'unos ' : ''}${usd(l.monto)} ${cuando}.` : `¿Pagaste ${l.concepto}? Tocaba ${l.estimado ? 'unos ' : ''}${usd(-l.monto)} ${cuando}.`,
        si: entra ? 'Sí, entró' : 'Sí, lo pagué',
        no: 'Todavía no',
        accionSi: { tipo: 'movimiento', descripcion: l.concepto, monto: l.monto, fecha: h.hoy, categoria: l.categoria },
      }
    })
}

// ---------- Ideas claras ----------

export interface Idea {
  nivel: 'confirmado' | 'probable' | 'contradiccion'
  titulo: string
  detalle: string
}

export function ideasClaras(e: Empresa): Idea[] {
  const h = e.hoja
  const periodos = semanasDesdeHoy(h.hoy, 0, 7)
  const res = proyectar(h, periodos)
  if (!res.length) return []
  const ideas: Idea[] = []
  const hoy = saldoAl(h, sumarDias(h.hoy, 1))
  const fin = res[res.length - 1]
  const minimo = res.reduce((a, b) => (b.saldoFinal < a.saldoFinal ? b : a))
  const delta = fin.saldoFinal - hoy
  ideas.push({
    nivel: delta >= 0 ? 'confirmado' : 'probable',
    titulo: delta >= 0 ? `Vas hacia arriba: ${usd(fin.saldoFinal)} en 8 semanas` : `Vas hacia abajo: ${usd(fin.saldoFinal)} en 8 semanas`,
    detalle: `Hoy tienes ${usd(hoy)}. Si todo sigue como me contaste, en 8 semanas ${delta >= 0 ? 'ganarías' : 'perderías'} ${usd(Math.abs(delta))} de caja.`,
  })
  if (minimo.saldoFinal < h.colchon)
    ideas.push({
      nivel: minimo.saldoFinal < 0 ? 'contradiccion' : 'probable',
      titulo: `La semana del ${corta(minimo.periodo.desde)} es la más apretada`,
      detalle: `Cerraría en ${usd(minimo.saldoFinal)}, ${minimo.saldoFinal < 0 ? 'en negativo' : `por debajo de tu colchón de ${usd(h.colchon)}`}. Lo que más sale esa semana: ${minimo.lineas.filter((l) => l.monto < 0).sort((a, b) => a.monto - b.monto).slice(0, 2).map((l) => `${l.concepto} (${usd(-l.monto)})`).join(' y ') || 'nada grande'}.`,
    })
  const ingresos = h.programados.filter((p) => p.tipo === 'Ingreso' && p.periodicidad)
  const totalIng = ingresos.reduce((s, p) => s + equivalenteMensual(p.monto, p.periodicidad!), 0)
  const top = ingresos.filter((p) => p.concepto !== 'Otras ventas').sort((a, b) => equivalenteMensual(b.monto, b.periodicidad!) - equivalenteMensual(a.monto, a.periodicidad!))[0]
  if (top && totalIng > 0) {
    const pct = Math.round((equivalenteMensual(top.monto, top.periodicidad!) / totalIng) * 100)
    if (pct >= 30) ideas.push({ nivel: 'probable', titulo: `${top.concepto} es el ${pct}% de lo que te entra`, detalle: `Si ${top.concepto} se atrasa, lo sientes en toda la caja. Vale la pena cuidar esa relación y no depender solo de ese cliente.` })
  }
  const egresos = h.programados.filter((p) => p.tipo === 'Egreso' && p.periodicidad)
  const totalEgr = egresos.reduce((s, p) => s + equivalenteMensual(p.monto, p.periodicidad!), 0)
  if (totalIng > 0 && totalEgr > 0) {
    const margen = totalIng - totalEgr
    ideas.push({
      nivel: margen >= 0 ? 'confirmado' : 'contradiccion',
      titulo: margen >= 0 ? `Te quedan unos ${usd(Math.round(margen / 100) * 100)} al mes` : `Gastas unos ${usd(Math.round(-margen / 100) * 100)} más de lo que entra al mes`,
      detalle: `Entran cerca de ${usd(Math.round(totalIng / 100) * 100)} y salen unos ${usd(Math.round(totalEgr / 100) * 100)} en gastos fijos. ${margen >= 0 ? 'Ese margen es el que paga imprevistos y crecimiento.' : 'Sin cambios, la caja se va a ir agotando.'}`,
    })
  }
  const lineas = res.flatMap((r) => r.lineas)
  const reales = lineas.filter((l) => l.certeza === 'real').length
  const estimadas = lineas.filter((l) => l.certeza !== 'real').length
  if (estimadas) ideas.push({ nivel: 'probable', titulo: reales ? `${reales} ${reales === 1 ? 'movimiento real afina' : 'movimientos reales afinan'} tu proyección` : 'Tu proyección todavía es un estimado', detalle: `Cada vez que me cuentas qué entró o salió, cambio un estimado por un dato real. ${reales ? 'Ya voy aprendiendo cómo se mueve tu caja.' : 'Cuéntame mañana qué pasó con el dinero.'}` })
  return ideas.slice(0, 5)
}

export function promptPregunta(pregunta: string, e: Empresa): string {
  const h = e.hoja
  const res = proyectar(h, semanasDesdeHoy(h.hoy, 0, 7))
  const tabla = res.map((r) => `${r.periodo.desde}: inicia ${Math.round(r.saldoInicial)}, entra ${Math.round(r.ingresos)}, sale ${Math.round(r.egresos)}, cierra ${Math.round(r.saldoFinal)} | ${r.lineas.map((l) => `${l.concepto} ${Math.round(l.monto)}${l.certeza === 'real' ? ' (real)' : l.certeza === 'probable' ? ' (estimado)' : ''}`).join('; ')}`).join('\n')
  return `Eres Reishi, el compañero de finanzas de Mycelium. Responde la pregunta de la dueña o dueño de la pyme usando solo estos datos de su hoja de caja (USD). Sé concreto, cálido y breve (máximo 5 frases), en segunda persona, sin signos de exclamación y sin rayas largas. Cita las cifras. No des asesoría financiera ni legal: muestra opciones y sus números. Si los datos no alcanzan, dilo y sugiere qué contarte.

${contextoEmpresa(e)}
Colchón mínimo: ${h.colchon} USD.
Proyección de 8 semanas:
${tabla}

Pregunta: ${pregunta.slice(0, 1000)}`
}

/** "Todavía no": se corre unos días; un estimado periódico deja esa fecha y queda un pendiente puntual. */
export function posponer(e0: Empresa, idPregunta: string, dias = 3): Empresa {
  const e = clonar(e0)
  const h = e.hoja
  const nueva = sumarDias(h.hoy, dias)
  const [clase, resto] = idPregunta.split(':')
  if (clase === 'cob') {
    const pc = h.porCobrar.find((c) => c.id === resto)
    if (pc) {
      pc.fechaEsperada = nueva
      decir(e, 'Reishi', `Entendido. Espero a ${pc.cliente} hasta el ${conDia(nueva)}. Si no llega, lo saco de la proyección.`)
    }
    return e
  }
  const [id, fecha] = (resto ?? '').split('@')
  const p = h.programados.find((x) => x.id === id)
  if (!p) return e
  if (p.periodicidad && fecha) {
    p.pagadas = [...(p.pagadas ?? []), fecha]
    e.secuencia += 1
    h.programados.push({ ...p, id: `${p.id}-p${e.secuencia}`, vence: nueva, periodicidad: undefined, pagadas: undefined, nota: `Pospuesto desde el ${conDia(fecha)}` })
  } else p.vence = nueva
  decir(e, 'Reishi', p.tipo === 'Ingreso' ? `Entendido. Corro ${p.concepto} al ${conDia(nueva)}.` : `Entendido. Dejo ${p.concepto} pendiente para el ${conDia(nueva)}.`)
  return e
}
