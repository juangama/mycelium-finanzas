// Subir el extracto bancario en PDF o CSV. Todo ocurre en el navegador: el archivo nunca sale del equipo.
import { leerMonto } from '../lib/dinero'
import { categorizar, leerExtracto, leerFecha, type FilaExtracto } from './logica'

export interface LecturaExtracto {
  filas: FilaExtracto[]
  /** Líneas con fecha pero sin un monto reconocible. */
  ignoradas: number
  /** Movimientos cuyo signo (entró o salió) se dedujo por palabras clave: conviene revisarlos. */
  dudosos: number
}

// ---------- Texto libre (lo que sale de un PDF) ----------

const FECHA_INICIO = /^(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?|\d{1,2}\s+(?:de\s+)?[a-záéíóú]{3,}\.?(?:\s+(?:de\s+)?\d{4})?)\s+(.*)$/i
const FECHA_SUELTA = /^(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?)\s+/
const CON_DECIMALES = /^\(?[-+]?\$?\s?\d{1,3}(?:[.,\s]\d{3})*[.,]\d{2}\)?(?:-|\s?(?:cr|db|dr))?$|^\(?[-+]?\$?\d+[.,]\d{2}\)?(?:-|\s?(?:cr|db|dr))?$/i
const ENTERO = /^[-+]?\$?\d{1,3}(?:[.,]\d{3})+$|^[-+]?\$?\d+$/
const PALABRAS_ENTRADA = /abono|consignaci|dep[oó]sito|recibid|pago de cliente|pago cliente|cr[eé]dito a cuenta|ingreso|recaudo|devoluci|reembolso|intereses? ganad|nota cr[eé]dito|transferencia de\b/i

interface Monto {
  valor: number
  /** +1 o -1 si el texto lo dice (signo, paréntesis, CR/DB); 0 si no. */
  signo: number
}

function leerToken(t: string): Monto | null {
  let s = t.trim().toLowerCase()
  let signo = 0
  if (/^\(.*\)$/.test(s)) {
    signo = -1
    s = s.slice(1, -1)
  }
  if (/(cr)$/.test(s)) {
    signo = 1
    s = s.replace(/\s?cr$/, '')
  } else if (/(db|dr)$/.test(s)) {
    signo = -1
    s = s.replace(/\s?(db|dr)$/, '')
  } else if (s.endsWith('-')) {
    signo = -1
    s = s.slice(0, -1)
  }
  if (s.startsWith('-')) signo = -1
  if (s.startsWith('+')) signo = 1
  s = s.replace(/^[-+]/, '').replace(/\$/g, '').replace(/\s/g, '')
  const v = leerMonto(s)
  return v === null ? null : { valor: Math.abs(v), signo }
}

interface Candidata {
  fecha: string
  descripcion: string
  montos: Monto[]
  /** Línea de saldo (saldo anterior, saldo final): no es un movimiento, pero sirve de referencia. */
  soloSaldo?: boolean
}

const LINEA_SALDO = /^(saldo (anterior|inicial|final|al corte|disponible)|total(es)?\b|nuevo saldo)/i

/** Una línea de un extracto en texto libre: fecha al inicio, descripción, montos al final. */
export function leerLineaLibre(linea: string, hoy: string): Candidata | null {
  const l = linea.replace(/\s+/g, ' ').trim()
  const m = l.match(FECHA_INICIO)
  if (!m) return null
  const fecha = leerFecha(m[1], hoy)
  if (!fecha) return null
  let resto = m[2].replace(FECHA_SUELTA, '') // fecha valor, si viene una segunda
  // Junta "1.200,00 CR" y "$ 1.200" en un solo token.
  resto = resto.replace(/(\d)\s+(cr|db|dr)\b/gi, '$1$2').replace(/\$\s+(\d)/g, '$$$1')
  const tokens = resto.split(' ')
  const montos: Monto[] = []
  const decimales = tokens.some((t) => CON_DECIMALES.test(t))
  while (tokens.length > 1) {
    const t = tokens[tokens.length - 1]
    const valido = decimales ? CON_DECIMALES.test(t) : ENTERO.test(t) && montos.length === 0
    if (!valido) break
    const v = leerToken(t)
    if (!v) break
    montos.unshift(v)
    tokens.pop()
  }
  const descripcion = tokens.join(' ').replace(/[;|]+/g, ',').trim()
  if (!montos.length || !descripcion) return { fecha, descripcion, montos: [] }
  return { fecha, descripcion, montos, soloSaldo: LINEA_SALDO.test(descripcion) }
}

/** Lee texto de un extracto: primero como tabla (CSV, punto y coma, tabulado); si no, como texto libre de PDF. */
export function leerTextoExtracto(texto: string, hoy: string): LecturaExtracto {
  const tabla = leerExtracto(texto, hoy)
  const lineas = texto.split(/\r?\n/).filter((l) => l.trim())
  const conFecha = lineas.filter((l) => FECHA_INICIO.test(l.trim())).length
  // Si la lectura como tabla reconoce casi todo, es una tabla.
  if (tabla.filas.length && tabla.filas.length >= conFecha * 0.8) return { ...tabla, dudosos: 0 }

  const cands: Candidata[] = []
  let ignoradas = 0
  for (const l of lineas) {
    const c = leerLineaLibre(l, hoy)
    if (!c) continue
    if (!c.montos.length) ignoradas++
    else cands.push(c)
  }
  if (!cands.some((c) => !c.soloSaldo)) return { filas: [], ignoradas, dudosos: 0 }

  // Con columna de saldo (2 o más montos), el signo sale de cómo cambia el saldo.
  const ascendente = cands[0].fecha <= cands[cands.length - 1].fecha
  const saldo = (c: Candidata) => (c.soloSaldo || c.montos.length >= 2 ? c.montos[c.montos.length - 1].valor : null)
  let dudosos = 0
  const filas: FilaExtracto[] = cands.flatMap((c, i) => {
    if (c.soloSaldo) return []
    const mov = c.montos.length === 3 && c.montos[0].valor === 0 ? c.montos[1] : c.montos[0]
    let signo = c.montos.length === 3 && c.montos[0].valor === 0 ? 1 : mov.signo
    if (!signo) {
      const vecino = ascendente ? cands[i - 1] : cands[i + 1]
      const s1 = saldo(c)
      const s0 = vecino ? saldo(vecino) : null
      if (s1 !== null && s0 !== null && Math.abs(Math.abs(s1 - s0) - mov.valor) < 0.01) signo = s1 > s0 ? 1 : -1
    }
    if (!signo) {
      signo = PALABRAS_ENTRADA.test(c.descripcion) ? 1 : -1
      dudosos++
    }
    const monto = signo * mov.valor
    return [{ fecha: c.fecha, descripcion: c.descripcion, monto, categoria: categorizar(c.descripcion, monto > 0) }]
  })
  return { filas: filas.filter((f) => f.monto !== 0), ignoradas, dudosos }
}

/** Las filas leídas como texto editable, en el formato que el campo Extracto entiende. */
export function filasComoTexto(filas: FilaExtracto[]): string {
  return filas.map((f) => `${f.fecha}; ${f.descripcion.replace(/;/g, ',')}; ${Math.round(f.monto * 100) / 100}`).join('\n')
}

// ---------- PDF: texto por línea según la posición en la página ----------

export interface ItemTexto {
  str: string
  x: number
  y: number
  ancho: number
}

/** Agrupa los trozos de texto de una página en líneas (misma altura) y los ordena de izquierda a derecha. */
export function lineasDesdeItems(items: ItemTexto[], tolerancia = 3): string[] {
  const visibles = items.filter((i) => i.str.trim())
  visibles.sort((a, b) => b.y - a.y || a.x - b.x)
  const grupos: ItemTexto[][] = []
  for (const it of visibles) {
    const g = grupos.find((x) => Math.abs(x[0].y - it.y) <= tolerancia)
    if (g) g.push(it)
    else grupos.push([it])
  }
  grupos.sort((a, b) => b[0].y - a[0].y)
  return grupos.map((g) => {
    g.sort((a, b) => a.x - b.x)
    let linea = ''
    let fin = -Infinity
    for (const it of g) {
      const hueco = it.x - fin
      linea += linea && hueco > 1 ? ' ' : ''
      linea += it.str
      fin = it.x + it.ancho
    }
    return linea.replace(/\s+/g, ' ').trim()
  })
}

async function textoDePdf(datos: ArrayBuffer): Promise<string> {
  const pdfjs = await import('pdfjs-dist')
  const Trabajador = (await import('pdfjs-dist/build/pdf.worker.min.mjs?worker&inline')).default
  if (!pdfjs.GlobalWorkerOptions.workerPort) pdfjs.GlobalWorkerOptions.workerPort = new Trabajador()
  const doc = await pdfjs.getDocument({ data: new Uint8Array(datos), isEvalSupported: false }).promise
  const lineas: string[] = []
  for (let n = 1; n <= Math.min(doc.numPages, 30); n++) {
    const pagina = await doc.getPage(n)
    const contenido = await pagina.getTextContent()
    const items: ItemTexto[] = []
    for (const it of contenido.items) {
      if (!('str' in it)) continue
      items.push({ str: it.str, x: it.transform[4], y: it.transform[5], ancho: it.width })
    }
    lineas.push(...lineasDesdeItems(items))
  }
  await doc.destroy()
  return lineas.join('\n')
}

function textoDeCsv(datos: ArrayBuffer): string {
  const utf8 = new TextDecoder('utf-8').decode(datos)
  // Muchos bancos exportan en Windows-1252: si aparecen caracteres rotos, se relee así.
  return utf8.includes('�') ? new TextDecoder('windows-1252').decode(datos) : utf8
}

export interface ResultadoArchivo extends LecturaExtracto {
  nombre: string
  tipo: 'pdf' | 'csv'
  /** El PDF no trae texto (escaneado o imagen). */
  sinTexto: boolean
}

export async function leerArchivoExtracto(archivo: File, hoy: string): Promise<ResultadoArchivo> {
  const datos = await archivo.arrayBuffer()
  const esPdf = archivo.type === 'application/pdf' || /\.pdf$/i.test(archivo.name)
  const texto = esPdf ? await textoDePdf(datos) : textoDeCsv(datos)
  const lectura = leerTextoExtracto(texto, hoy)
  return { ...lectura, nombre: archivo.name, tipo: esPdf ? 'pdf' : 'csv', sinTexto: esPdf && texto.replace(/\s/g, '').length < 20 }
}

