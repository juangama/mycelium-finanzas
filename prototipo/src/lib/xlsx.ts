import type { Tabla } from '../engine/hoja'
import { capacidad } from '../ia/claude'

/** Genera un .xlsx con las mismas pestañas de la hoja, listo para abrir en Google Sheets o Excel. */
export async function construirXlsx(pestanas: Tabla[]): Promise<ArrayBuffer> {
  const ExcelJS = (await import('exceljs')).default
  const libro = new ExcelJS.Workbook()
  libro.creator = 'Mycelium · Reishi'
  for (const t of pestanas) {
    const hoja = libro.addWorksheet(t.nombre.slice(0, 31), { views: [{ state: 'frozen', ySplit: t.subencabezado ? 2 : 1 }] })
    hoja.columns = t.columnas.map((col, i) => ({ header: col, width: Math.max(10, Math.round(t.anchos[i] / 7)) }))
    hoja.getRow(1).font = { bold: true }
    hoja.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF6F2EB' } }
    if (t.subencabezado) hoja.addRow(t.subencabezado).font = { italic: true, color: { argb: 'FF5E5A4F' } }
    for (const fila of t.filas) {
      const r = hoja.addRow(fila.map((c) => (c.v === null ? null : typeof c.v === 'number' ? Math.round(c.v * 100) / 100 : c.v)))
      fila.forEach((c, i) => {
        const celda = r.getCell(i + 1)
        if (c.formato === 'dinero') celda.numFmt = '"$"#,##0;-"$"#,##0'
        if (c.formato === 'pct') celda.numFmt = '0%'
        const e = c.estilo ?? []
        if (e.includes('seccion') || e.includes('total') || e.includes('encabezado2')) celda.font = { bold: true }
        if (e.includes('revisar') || e.includes('riesgo')) celda.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3ECD9' } }
        if (e.includes('excluida')) celda.font = { strike: true, color: { argb: 'FF6B6456' } }
        if (c.fuente) celda.note = `Fuente: ${c.fuente}`
      })
    }
  }
  return libro.xlsx.writeBuffer() as Promise<ArrayBuffer>
}

export async function descargarXlsx(pestanas: Tabla[], nombre: string) {
  const buffer = await construirXlsx(pestanas)
  // Dentro de claude.ai la página no puede descargar sola: se lo pide al visor.
  const descargas = await capacidad('downloads')
  if (descargas) {
    await descargas.save({ filename: nombre, data: new Blob([buffer]) })
    return
  }
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
