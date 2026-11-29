/** "$28,400", "-$8,300". Sin decimales cuando el monto es entero. */
export function usd(monto: number, opciones: { signo?: boolean } = {}): string {
  const redondeado = Math.round(monto * 100) / 100
  const abs = Math.abs(redondeado)
  const entero = Number.isInteger(abs)
  const texto = abs.toLocaleString('en-US', {
    minimumFractionDigits: entero ? 0 : 2,
    maximumFractionDigits: 2,
  })
  if (redondeado < 0) return `-$${texto}`
  if (opciones.signo && redondeado > 0) return `+$${texto}`
  return `$${texto}`
}

/** Lee montos escritos por una persona: "1200", "1,200", "$1.200,50", "2.5k". */
export function leerMonto(texto: string): number | null {
  let t = texto.trim().toLowerCase().replace(/usd|\$|\s/g, '')
  if (!t) return null
  let mult = 1
  if (t.endsWith('k')) {
    mult = 1000
    t = t.slice(0, -1)
  }
  const neg = t.startsWith('-')
  if (neg) t = t.slice(1)
  if (mult === 1000 && /^\d+([.,]\d+)?$/.test(t)) t = t.replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(t)) t = t.replace(/,/g, '')
  else if (/^\d+,\d{1,2}$/.test(t)) t = t.replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(t)) return null
  const n = Math.round(Number(t) * mult * 100) / 100
  return neg ? -n : n
}
