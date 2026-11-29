import { describe, expect, it } from 'vitest'
import { leerMonto, usd } from './dinero'

describe('usd', () => {
  it('formatos del SPEC', () => {
    expect(usd(28400)).toBe('$28,400')
    expect(usd(-8300)).toBe('-$8,300')
    expect(usd(14200, { signo: true })).toBe('+$14,200')
  })
  it('cero sin signo, aun con signo: true', () => {
    expect(usd(0)).toBe('$0')
    expect(usd(0, { signo: true })).toBe('$0')
  })
  it('negativo con signo: true sigue con menos', () => expect(usd(-500, { signo: true })).toBe('-$500'))
  it('sin signo no pone más', () => expect(usd(500)).toBe('$500'))
  it('millones', () => expect(usd(1234567)).toBe('$1,234,567'))
  it('decimales a dos cifras', () => {
    expect(usd(1234.5)).toBe('$1,234.50')
    expect(usd(-0.75)).toBe('-$0.75')
    expect(usd(10.456)).toBe('$10.46')
  })
  it('redondeo que deja un entero quita decimales', () => expect(usd(99.999)).toBe('$100'))
  it('error de coma flotante no muestra decimales basura', () => expect(usd(0.1 + 0.2)).toBe('$0.30'))
  // BUG: abs se redondea a 0 pero el signo se decide con el monto sin redondear: usd(-0.004) da '-$0'.
  it('negativos pequeños que redondean a cero no llevan signo', () => {
    expect(usd(-0.004)).toBe('$0') // actual: '-$0'
  })
})

describe('leerMonto', () => {
  it('casos del docstring', () => {
    expect(leerMonto('1200')).toBe(1200)
    expect(leerMonto('1,200')).toBe(1200)
    expect(leerMonto('$1.200,50')).toBe(1200.5)
    expect(leerMonto('2.5k')).toBe(2500)
    expect(leerMonto('-50')).toBe(-50)
  })
  it('formato en inglés con decimales', () => expect(leerMonto('1,200.50')).toBe(1200.5))
  it('millones con separadores', () => {
    expect(leerMonto('1,234,567')).toBe(1234567)
    expect(leerMonto('1.234.567')).toBe(1234567)
  })
  it('decimal con coma', () => expect(leerMonto('12,5')).toBe(12.5))
  it('decimal con punto', () => expect(leerMonto('12.5')).toBe(12.5))
  it('espacios, mayúsculas y USD', () => {
    expect(leerMonto('  USD 1,200 ')).toBe(1200)
    expect(leerMonto('1200 usd')).toBe(1200)
    expect(leerMonto('$ 3 400')).toBe(3400)
  })
  it('k mayúscula', () => expect(leerMonto('3K')).toBe(3000))
  it('negativo con símbolo antes', () => {
    expect(leerMonto('-$50')).toBe(-50)
    expect(leerMonto('$-50')).toBe(-50)
  })
  it('negativo con miles', () => expect(leerMonto('-1,200')).toBe(-1200))
  it('cero', () => expect(leerMonto('0')).toBe(0))
  it('vacío o inválido devuelve null', () => {
    expect(leerMonto('')).toBeNull()
    expect(leerMonto('   ')).toBeNull()
    expect(leerMonto('$')).toBeNull()
    expect(leerMonto('k')).toBeNull()
    expect(leerMonto('abc')).toBeNull()
    expect(leerMonto('12abc')).toBeNull()
    expect(leerMonto('--5')).toBeNull()
    expect(leerMonto('1e3')).toBeNull()
    expect(leerMonto('1,2,3')).toBeNull()
  })
  it('k con un decimal', () => expect(leerMonto('1.5k')).toBe(1500))
  // BUG: con sufijo k, "1.250k" se lee como miles europeos (1250) y luego x1000 = 1,250,000.
  it('k con tres decimales se lee como decimal, no como miles', () => {
    expect(leerMonto('1.250k')).toBe(1250) // actual: 1250000
  })
  // BUG: Number('2.01') * 1000 = 2009.9999999999998 (coma flotante sin redondear a centavos).
  it('k con decimales da un número exacto', () => {
    expect(leerMonto('2.01k')).toBe(2010) // actual: 2009.9999999999998
  })
})
