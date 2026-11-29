// Construye las pestañas de la Hoja de caja como tablas puras (se usan en pantalla y en el .xlsx).
import { diasEntre, finDeMes, numerica, sumarDias } from '../lib/fechas'
import { usd } from '../lib/dinero'
import { cierreDeMes, lineasPendientes, ocurrencias, proyectar, saldoAl, saldoCuenta, totalPorCobrar } from './caja'
import type { HojaDeCaja, Periodo } from './types'

export type EstiloCelda = 'seccion' | 'total' | 'calculo' | 'revisar' | 'nueva' | 'excluida' | 'resaltada' | 'encabezado2' | 'riesgo' | 'positivo' | 'negativo' | 'texto-largo'

export interface Celda {
  v: string | number | null
  formato?: 'dinero' | 'texto' | 'pct'
  estilo?: EstiloCelda[]
  /** Se muestra en la barra de fórmula: de dónde salió el dato. */
  fuente?: string
}

export interface Tabla {
  nombre: string
  columnas: string[]
  anchos: number[]
  subencabezado?: string[]
  filas: Celda[][]
  /** Ids de fila (para resaltar y para animar filas nuevas). */
  idsFila?: (string | undefined)[]
}

const c = (v: Celda['v'], extra: Partial<Celda> = {}): Celda => ({ v, ...extra })
const d = (v: number | null, extra: Partial<Celda> = {}): Celda => ({ v: v === 0 ? 0 : v, formato: 'dinero', ...extra })

export interface Cobertura {
  porcentaje: number
  items: { clave: string; texto: string; hecho: boolean; siguiente: string }[]
}

export function cobertura(hoja: HojaDeCaja): Cobertura {
  const egresos = hoja.programados.filter((p) => p.tipo === 'Egreso')
  const items = [
    { clave: 'cuentas', texto: 'Cuentas con saldo de hoy', hecho: hoja.cuentas.length > 0, siguiente: 'Escribe el saldo de hoy de tu cuenta principal.' },
    { clave: 'cobros', texto: 'Cobros que esperas', hecho: hoja.porCobrar.length > 0 || hoja.programados.some((p) => p.tipo === 'Ingreso'), siguiente: 'Cuéntame qué dinero esperas recibir este mes.' },
    { clave: 'fijos', texto: 'Pagos fijos del mes', hecho: egresos.some((p) => p.periodicidad && p.categoria !== 'Nómina'), siguiente: 'Anota tus pagos fijos: arriendo, servicios, cuotas.' },
    { clave: 'nomina', texto: 'Nómina', hecho: egresos.some((p) => p.categoria === 'Nómina') || hoja.movimientos.some((m) => m.categoria === 'Nómina'), siguiente: 'Dime cuánto pagas de nómina y en qué fechas.' },
    { clave: 'cartera', texto: 'Facturas por cobrar', hecho: hoja.porCobrar.length > 0, siguiente: 'Agrega las facturas que tus clientes te deben.' },
    { clave: 'extracto', texto: 'Extracto bancario reciente', hecho: hoja.movimientos.some((m) => m.fuente === 'Extracto bancario' && diasEntre(m.fecha, hoja.hoy) <= 15), siguiente: 'Pega tu extracto de los últimos días.' },
    { clave: 'proveedores', texto: 'Facturas de proveedores', hecho: egresos.some((p) => p.categoria === 'Compras a proveedores'), siguiente: 'Agrega lo que debes a tus proveedores.' },
  ]
  const hechos = items.filter((i) => i.hecho).length
  return { porcentaje: Math.round((hechos / items.length) * 100), items }
}

export interface OpcionesHoja {
  periodos: Periodo[]
  /** Ids de filas recién agregadas (se marcan en teal). */
  nuevas?: string[]
}

export function construirPestanas(hoja: HojaDeCaja, op: OpcionesHoja): Tabla[] {
  return [tablero(hoja), proyeccionSemanal(hoja, op), movimientos(hoja, op), programados(hoja, op), porCobrar(hoja, op), cuentas(hoja), categorias(hoja), comoUsar()]
}

export function tablero(hoja: HojaDeCaja): Tabla {
  const inicioMes = hoja.hoy.slice(0, 8) + '01'
  const finMes = finDeMes(hoja.hoy)
  const movMes = hoja.movimientos.filter((m) => m.fecha >= inicioMes && m.fecha <= hoja.hoy && m.tipo !== 'Transferencia')
  const ingresos = movMes.reduce((s, m) => s + m.entrada, 0)
  const egresos = movMes.reduce((s, m) => s + m.salida, 0)
  const saldo = saldoAl(hoja, sumarDias(hoja.hoy, 1))
  const cierre = cierreDeMes(hoja)
  const cartera = totalPorCobrar(hoja)
  const dias = new Set(movMes.map((m) => m.fecha)).size
  const cob = cobertura(hoja)
  const pendientes = lineasPendientes(hoja, finMes)
  const calc = { estilo: ['calculo'] as EstiloCelda[], fuente: 'Cálculo de la hoja' }
  const filas: Celda[][] = [
    [c('Hoy'), c(numerica(hoja.hoy), calc)],
    [c('Saldo total en cuentas'), d(saldo, { fuente: 'Cuentas + Movimientos' })],
    [c('Ingresos del mes (registrados)'), d(ingresos, calc)],
    [c('Egresos del mes (registrados)'), d(egresos, calc)],
    [c('Flujo neto del mes'), d(ingresos - egresos, calc)],
    [c(`Cierre proyectado (${numerica(finMes)})`), d(cierre.saldo, { ...calc, estilo: cierre.saldo < hoja.colchon ? ['calculo', 'revisar'] : ['calculo'] })],
    [c('Colchón mínimo'), d(hoja.colchon, { fuente: 'Definido por el dueño' })],
    [c('Diferencia contra el colchón'), d(cierre.saldo - hoja.colchon, { ...calc, estilo: cierre.saldo - hoja.colchon < 0 ? ['calculo', 'negativo'] : ['calculo', 'positivo'] })],
    [c('Por cobrar (total)'), d(cartera.total, calc)],
    [c('Por cobrar vencido'), d(cartera.vencido, calc)],
    [c('Días con registro en el mes'), c(dias, calc)],
    [c('Cobertura de la hoja'), c(cob.porcentaje / 100, { ...calc, formato: 'pct' })],
    [c(null), c(null)],
    [c('Egresos del mes por categoría', { estilo: ['seccion'] }), c(null, { estilo: ['seccion'] })],
  ]
  const porCat: Record<string, { ejecutado: number; programado: number }> = {}
  for (const m of movMes) if (m.salida > 0) (porCat[m.categoria] ??= { ejecutado: 0, programado: 0 }).ejecutado += m.salida
  for (const l of pendientes) if (l.monto < 0) (porCat[l.categoria] ??= { ejecutado: 0, programado: 0 }).programado += -l.monto
  const t: Tabla = { nombre: 'Tablero', columnas: ['Indicador', 'Valor', 'Ejecutado', 'Programado', 'Total del mes'], anchos: [300, 150, 130, 130, 140], filas: [] }
  t.filas = filas.map((f) => [...f, c(null), c(null), c(null)])
  t.filas.push([c('Categoría', { estilo: ['encabezado2'] }), c('Presupuesto', { estilo: ['encabezado2'] }), c('Ejecutado', { estilo: ['encabezado2'] }), c('Programado', { estilo: ['encabezado2'] }), c('Total del mes', { estilo: ['encabezado2'] })])
  for (const cat of hoja.categorias.filter((x) => x.tipo === 'Egreso')) {
    const v = porCat[cat.nombre]
    if (!v && !cat.presupuestoMensual) continue
    const total = (v?.ejecutado ?? 0) + (v?.programado ?? 0)
    t.filas.push([c(cat.nombre), d(cat.presupuestoMensual ?? null), d(v?.ejecutado ?? 0, calc), d(v?.programado ?? 0, calc), d(total, { ...calc, estilo: cat.presupuestoMensual && total > cat.presupuestoMensual ? ['calculo', 'revisar'] : ['calculo'] })])
  }
  return t
}

export function proyeccionSemanal(hoja: HojaDeCaja, op: OpcionesHoja): Tabla {
  const res = proyectar(hoja, op.periodos)
  const ultimo = op.periodos[op.periodos.length - 1]?.hasta ?? hoja.hoy
  const fueraDeProyeccion = lineasPendientes(hoja, ultimo, ['riesgo', 'excluido'])
  const n = op.periodos.length
  const vacias = () => Array.from({ length: n }, () => c(null))
  const filas: Celda[][] = []
  const ids: (string | undefined)[] = []
  const nuevas = new Set(op.nuevas ?? [])

  filas.push([c('Saldo inicial', { estilo: ['total'] }), ...res.map((r) => d(r.saldoInicial, { estilo: ['total', 'calculo'], fuente: 'Saldo final de la semana anterior' }))])
  ids.push('saldo-inicial')

  for (const tipo of ['Ingreso', 'Egreso'] as const) {
    filas.push([c(tipo === 'Ingreso' ? 'INGRESOS' : 'EGRESOS', { estilo: ['seccion'] }), ...vacias().map((x) => ({ ...x, estilo: ['seccion'] as EstiloCelda[] }))])
    ids.push(undefined)
    const claves = new Map<string, { concepto: string; categoria: string; fuente: string; id: string; certeza: string }>()
    res.forEach((r) =>
      r.lineas.filter((l) => (tipo === 'Ingreso' ? l.monto > 0 : l.monto < 0)).forEach((l) => {
        const k = `${l.concepto}|${l.categoria}`
        if (!claves.has(k)) claves.set(k, { concepto: l.concepto, categoria: l.categoria, fuente: l.fuente, id: l.id.split('#')[0], certeza: l.certeza })
      }),
    )
    for (const [k, info] of claves) {
      const celdas = res.map((r) => {
        const suma = r.lineas.filter((l) => `${l.concepto}|${l.categoria}` === k).reduce((s, l) => s + l.monto, 0)
        const probable = r.lineas.some((l) => `${l.concepto}|${l.categoria}` === k && l.certeza === 'probable')
        return suma === 0 ? c(null) : d(suma, { fuente: `${info.fuente} · ${info.categoria}${probable ? ' · probable' : ''}`, estilo: probable ? ['riesgo'] : [] })
      })
      const estilo: EstiloCelda[] = nuevas.has(info.id) ? ['nueva'] : []
      filas.push([c(info.concepto, { fuente: `${info.fuente} · ${info.categoria}`, estilo }), ...celdas.map((x) => ({ ...x, estilo: [...(x.estilo ?? []), ...estilo] }))])
      ids.push(info.id)
    }
    for (const l of fueraDeProyeccion.filter((x) => (tipo === 'Ingreso' ? x.monto > 0 : x.monto < 0))) {
      {
        const celdas = op.periodos.map((p) =>
          l.fecha >= p.desde && l.fecha <= p.hasta ? c(l.certeza === 'riesgo' ? `En riesgo: ${usd(Math.abs(l.monto))}` : 'Excluida', { estilo: ['excluida'], fuente: `${l.fuente} · no entra en la proyección` }) : c(null, { estilo: ['excluida'] }),
        )
        if (l.certeza === 'excluido') celdas[celdas.length - 1] = c('Excluida: sin señal', { estilo: ['excluida'], fuente: `${l.fuente} · no entra en la proyección` })
        filas.push([c(l.concepto, { estilo: ['excluida'], fuente: l.certeza === 'riesgo' ? 'Trabada: no entra en la proyección' : 'Sin señal: no entra en la proyección' }), ...celdas])
        ids.push(l.id)
      }
    }
    if (tipo === 'Ingreso') {
      // Facturas excluidas sin fecha esperada (por ejemplo, sin respuesta del cliente).
      for (const pc of hoja.porCobrar.filter((x) => x.certeza === 'excluido' && !x.fechaEsperada)) {
        const celdas = op.periodos.map(() => c(null, { estilo: ['excluida'] }))
        celdas[celdas.length - 1] = c('Excluida: sin señal', { estilo: ['excluida'], fuente: pc.senal })
        filas.push([c(pc.factura ? `${pc.cliente} · ${pc.factura}` : pc.cliente, { estilo: ['excluida'], fuente: pc.senal }), ...celdas])
        ids.push(pc.id)
      }
    }
    filas.push([
      c(tipo === 'Ingreso' ? 'Total ingresos' : 'Total egresos', { estilo: ['total'] }),
      ...res.map((r) => d(tipo === 'Ingreso' ? r.ingresos : -r.egresos, { estilo: ['total', 'calculo'], fuente: 'Suma de la sección' })),
    ])
    ids.push(tipo === 'Ingreso' ? 'total-ingresos' : 'total-egresos')
  }
  filas.push([
    c('Saldo final', { estilo: ['total'] }),
    ...res.map((r) => d(r.saldoFinal, { estilo: ['total', 'calculo', ...(r.saldoFinal < hoja.colchon ? (['revisar'] as EstiloCelda[]) : [])], fuente: 'Saldo inicial + ingresos - egresos' })),
  ])
  ids.push('saldo-final')
  return {
    nombre: 'Proyección semanal',
    columnas: ['Concepto', ...op.periodos.map((p) => p.etiqueta)],
    subencabezado: ['', ...res.map((r) => r.estado)],
    anchos: [320, ...op.periodos.map(() => 140)],
    filas,
    idsFila: ids,
  }
}

export function movimientos(hoja: HojaDeCaja, op: OpcionesHoja): Tabla {
  const nuevas = new Set(op.nuevas ?? [])
  const lista = [...hoja.movimientos].sort((a, b) => a.fecha.localeCompare(b.fecha))
  return {
    nombre: 'Movimientos',
    columnas: ['Fecha', 'Cuenta', 'Tipo', 'Categoría', 'Descripción', 'Área', 'Entrada', 'Salida', 'Fuente'],
    anchos: [100, 190, 100, 180, 280, 110, 110, 110, 140],
    filas: lista.map((m) => {
      const e: EstiloCelda[] = nuevas.has(m.id) ? ['nueva'] : []
      const cuenta = hoja.cuentas.find((x) => x.id === m.cuentaId)?.nombre ?? m.cuentaId
      return [c(numerica(m.fecha), { estilo: e }), c(cuenta, { estilo: e }), c(m.tipo, { estilo: e }), c(m.categoria, { estilo: e }), c(m.descripcion, { estilo: e, fuente: m.fuente }), c(m.area, { estilo: e }), d(m.entrada || null, { estilo: e, fuente: m.fuente }), d(m.salida || null, { estilo: e, fuente: m.fuente }), c(m.fuente, { estilo: e })]
    }),
    idsFila: lista.map((m) => m.id),
  }
}

const NOMBRE_CERTEZA = { confirmado: 'Confirmado', probable: 'Probable', riesgo: 'En riesgo', excluido: 'Excluido' }

export function programados(hoja: HojaDeCaja, op: OpcionesHoja): Tabla {
  const nuevas = new Set(op.nuevas ?? [])
  const lista = [...hoja.programados].sort((a, b) => a.vence.localeCompare(b.vence))
  return {
    nombre: 'Pagos programados',
    columnas: ['Vence', 'Ref.', 'Concepto', 'Categoría', 'Área', 'Tipo', 'Monto', 'Repite', 'Estado', 'Fuente', 'Nota'],
    anchos: [100, 90, 260, 180, 110, 90, 110, 90, 110, 140, 280],
    filas: lista.map((p) => {
      const e: EstiloCelda[] = nuevas.has(p.id) ? ['nueva'] : []
      const proxima = p.periodicidad ? ocurrencias(p, hoja.hoy, sumarDias(hoja.hoy, 400)).find((f) => !p.pagadas?.includes(f)) : undefined
      const ultimoPago = p.pagadas?.length ? [...p.pagadas].sort().pop() : undefined
      return [
        c(numerica(proxima ?? p.vence), { estilo: e, fuente: proxima ? 'Próxima fecha del pago periódico' : undefined }),
        c(p.ref ?? '', { estilo: e }),
        c(p.concepto, { estilo: e, fuente: p.fuente }),
        c(p.categoria, { estilo: e }),
        c(p.area, { estilo: e }),
        c(p.tipo, { estilo: e }),
        d(p.monto, { estilo: e, fuente: p.fuente }),
        c(p.periodicidad === 'mensual' ? 'Cada mes' : p.periodicidad === 'quincenal' ? 'Cada 15 días' : p.periodicidad === 'semanal' ? 'Cada semana' : '', { estilo: e }),
        c(p.pagado ? 'Pagado' : ultimoPago ? `Último pago ${numerica(ultimoPago)}` : NOMBRE_CERTEZA[p.certeza], { estilo: [...e, ...(p.certeza === 'probable' ? (['riesgo'] as EstiloCelda[]) : [])] }),
        c(p.fuente, { estilo: e }),
        c(p.alerta ?? p.nota ?? '', { estilo: [...e, ...(p.alerta ? (['revisar'] as EstiloCelda[]) : [])], fuente: p.alerta ? 'Hallazgo de Reishi' : undefined }),
      ]
    }),
    idsFila: lista.map((p) => p.id),
  }
}

export function porCobrar(hoja: HojaDeCaja, op: OpcionesHoja): Tabla {
  const nuevas = new Set(op.nuevas ?? [])
  return {
    nombre: 'Por cobrar',
    columnas: ['Factura', 'Cliente', 'Monto', 'Emisión', 'Vence', 'Días vencida', 'Estado contable', 'Señal de Reishi', 'Fecha esperada', 'Entra en proyección', 'Fuente'],
    anchos: [100, 170, 110, 100, 100, 100, 150, 360, 120, 140, 140],
    filas: hoja.porCobrar.map((x) => {
      const e: EstiloCelda[] = nuevas.has(x.id) ? ['nueva'] : []
      const dias = Math.max(0, diasEntre(x.vence, hoja.hoy))
      const entra = x.certeza === 'confirmado' || x.certeza === 'probable'
      const estiloSenal: EstiloCelda[] = x.certeza === 'riesgo' ? ['revisar'] : x.certeza === 'excluido' ? ['excluida'] : []
      return [
        c(x.factura, { estilo: e }),
        c(x.cliente, { estilo: e }),
        d(x.monto, { estilo: e, fuente: 'Sistema contable' }),
        c(numerica(x.emision), { estilo: e }),
        c(numerica(x.vence), { estilo: e }),
        c(dias || '', { estilo: [...e, 'calculo'] }),
        c(x.estadoContable, { estilo: e, fuente: 'Sistema contable' }),
        c(x.senal, { estilo: [...e, ...estiloSenal, 'texto-largo'], fuente: x.fuente }),
        c(x.fechaEsperada ? numerica(x.fechaEsperada) : '', { estilo: e }),
        c(entra ? (x.certeza === 'probable' ? 'Sí, probable' : 'Sí') : 'No', { estilo: [...e, ...(entra ? [] : (['excluida'] as EstiloCelda[]))] }),
        c(x.fuente, { estilo: e }),
      ]
    }),
    idsFila: hoja.porCobrar.map((x) => x.id),
  }
}

export function cuentas(hoja: HojaDeCaja): Tabla {
  return {
    nombre: 'Cuentas',
    columnas: ['Cuenta', 'Tipo', 'Saldo inicial', 'Fecha del saldo', 'Entradas', 'Salidas', 'Saldo actual'],
    anchos: [240, 120, 130, 130, 120, 120, 130],
    filas: hoja.cuentas.map((x) => {
      const s = saldoCuenta(hoja, x.id)
      return [c(x.nombre), c(x.tipo), d(x.saldoInicial, { fuente: 'Extracto bancario' }), c(numerica(x.fechaSaldoInicial)), d(s.entradas, { estilo: ['calculo'] }), d(s.salidas, { estilo: ['calculo'] }), d(s.saldo, { estilo: ['calculo', 'total'] })]
    }),
  }
}

export function categorias(hoja: HojaDeCaja): Tabla {
  return {
    nombre: 'Categorías',
    columnas: ['Categoría', 'Tipo', 'Presupuesto mensual'],
    anchos: [260, 110, 170],
    filas: hoja.categorias.map((x) => [c(x.nombre), c(x.tipo), d(x.presupuestoMensual ?? null)]),
  }
}

export function comoUsar(): Tabla {
  const t = [
    'Cómo funciona esta hoja de caja',
    '',
    'Arranca con el saldo de hoy. No necesitas cargar meses de historial: cada día Reishi agrega lo que llega por correo, chat, facturas y extractos.',
    'Movimientos: una fila por cada entrada o salida real de dinero. El valor va en Entrada o en Salida, nunca en las dos.',
    'Pagos programados: todo pago o cobro con fecha conocida. Si vence sábado o domingo, se corre al lunes. Los pagos que se repiten generan su próxima fecha solos.',
    'Por cobrar: las facturas de tus clientes con la señal que encontró Reishi. Solo entra en la proyección lo confirmado o probable.',
    'Proyección semanal: las semanas cerradas muestran lo real; la semana en curso y las futuras suman lo programado. El saldo final de una semana es el inicial de la siguiente.',
    'Tablero: saldo de hoy, cierre proyectado del mes, colchón y egresos por categoría.',
    '',
    'Colores',
    'Texto normal: dato que entró de una fuente. Selecciona la celda para ver de dónde salió.',
    'Texto gris: cálculo de la hoja.',
    'Fondo dorado: celda por revisar o monto probable.',
    'Marca teal: fila recién agregada por Reishi.',
    'Texto tachado: dinero que no entra en la proyección (en riesgo o sin señal).',
  ]
  return { nombre: 'Cómo usar', columnas: ['Guía'], anchos: [900], filas: t.map((x, i) => [c(x, { estilo: i === 0 || x === 'Colores' ? ['seccion'] : [] })]) }
}
