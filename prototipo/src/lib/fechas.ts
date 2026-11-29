const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

/** Fecha ISO a Date en UTC, para que el huso horario del navegador no mueva el día. */
export function aFecha(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, d))
}

export function aIso(f: Date): string {
  return f.toISOString().slice(0, 10)
}

export function sumarDias(iso: string, dias: number): string {
  const f = aFecha(iso)
  f.setUTCDate(f.getUTCDate() + dias)
  return aIso(f)
}

export function diaSemana(iso: string): number {
  return aFecha(iso).getUTCDay()
}

/** Si cae sábado o domingo, se corre al lunes (regla de la hoja de Pagos programados). */
export function aDiaHabil(iso: string): string {
  const d = diaSemana(iso)
  if (d === 6) return sumarDias(iso, 2)
  if (d === 0) return sumarDias(iso, 1)
  return iso
}

export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aFecha(hasta).getTime() - aFecha(desde).getTime()) / 86400000)
}

export function lunesDe(iso: string): string {
  const d = diaSemana(iso)
  return sumarDias(iso, d === 0 ? -6 : 1 - d)
}

export function finDeMes(iso: string): string {
  const f = aFecha(iso)
  return aIso(new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth() + 1, 0)))
}

/** "16 nov" */
export function corta(iso: string): string {
  const f = aFecha(iso)
  return `${String(f.getUTCDate()).padStart(2, '0')} ${MESES[f.getUTCMonth()]}`
}

/** "jue 19 nov" */
export function conDia(iso: string): string {
  const f = aFecha(iso)
  return `${DIAS[f.getUTCDay()]} ${f.getUTCDate()} ${MESES[f.getUTCMonth()]}`
}

/** "jueves 19 de noviembre" */
export function larga(iso: string): string {
  const f = aFecha(iso)
  return `${DIAS_LARGOS[f.getUTCDay()]} ${f.getUTCDate()} de ${MESES_LARGOS[f.getUTCMonth()]}`
}

/** "16/11/2026" */
export function numerica(iso: string): string {
  const f = aFecha(iso)
  return `${String(f.getUTCDate()).padStart(2, '0')}/${String(f.getUTCMonth() + 1).padStart(2, '0')}/${f.getUTCFullYear()}`
}

export function mesLargo(iso: string): string {
  const f = aFecha(iso)
  return `${MESES_LARGOS[f.getUTCMonth()]} ${f.getUTCFullYear()}`
}

export function enRango(iso: string, desde: string, hasta: string): boolean {
  return iso >= desde && iso <= hasta
}

export function hoyIso(): string {
  const f = new Date()
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
}
