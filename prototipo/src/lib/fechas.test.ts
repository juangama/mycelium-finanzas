import { describe, expect, it } from 'vitest'
import {
  aDiaHabil,
  aFecha,
  aIso,
  conDia,
  corta,
  diaSemana,
  diasEntre,
  enRango,
  finDeMes,
  hoyIso,
  larga,
  lunesDe,
  mesLargo,
  numerica,
  sumarDias,
} from './fechas'

describe('aFecha / aIso', () => {
  it('ida y vuelta sin mover el día (UTC)', () => {
    for (const iso of ['2026-01-01', '2026-02-28', '2028-02-29', '2026-12-31', '2026-11-16']) {
      expect(aIso(aFecha(iso))).toBe(iso)
    }
  })
  it('aFecha queda a medianoche UTC', () => {
    const f = aFecha('2026-11-16')
    expect(f.getUTCHours()).toBe(0)
    expect(f.getUTCDate()).toBe(16)
    expect(f.getUTCMonth()).toBe(10)
  })
})

describe('sumarDias', () => {
  it('cruza fin de mes', () => expect(sumarDias('2026-11-30', 1)).toBe('2026-12-01'))
  it('cruza fin de año', () => expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01'))
  it('hacia atrás cruza año', () => expect(sumarDias('2027-01-01', -1)).toBe('2026-12-31'))
  it('febrero no bisiesto', () => expect(sumarDias('2026-02-28', 1)).toBe('2026-03-01'))
  it('febrero bisiesto', () => expect(sumarDias('2028-02-28', 1)).toBe('2028-02-29'))
  it('cero días no cambia', () => expect(sumarDias('2026-11-16', 0)).toBe('2026-11-16'))
  it('muchos días', () => expect(sumarDias('2026-01-01', 365)).toBe('2027-01-01'))
})

describe('diaSemana', () => {
  it('16 nov 2026 es lunes', () => expect(diaSemana('2026-11-16')).toBe(1))
  it('22 nov 2026 es domingo', () => expect(diaSemana('2026-11-22')).toBe(0))
  it('21 nov 2026 es sábado', () => expect(diaSemana('2026-11-21')).toBe(6))
})

describe('aDiaHabil', () => {
  it('sábado pasa al lunes', () => expect(aDiaHabil('2026-11-21')).toBe('2026-11-23'))
  it('domingo pasa al lunes', () => expect(aDiaHabil('2026-11-22')).toBe('2026-11-23'))
  it('día hábil no cambia', () => {
    for (const iso of ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20']) expect(aDiaHabil(iso)).toBe(iso)
  })
  it('sábado de fin de mes pasa al mes siguiente', () => expect(aDiaHabil('2026-10-31')).toBe('2026-11-02'))
  it('domingo de fin de año pasa al año siguiente', () => expect(aDiaHabil('2028-12-31')).toBe('2029-01-01'))
  it('siempre devuelve lunes a viernes', () => {
    let iso = '2026-01-01'
    for (let i = 0; i < 400; i++) {
      const d = diaSemana(aDiaHabil(iso))
      expect(d).toBeGreaterThanOrEqual(1)
      expect(d).toBeLessThanOrEqual(5)
      iso = sumarDias(iso, 1)
    }
  })
})

describe('diasEntre', () => {
  it('días de vencida de NortePack', () => expect(diasEntre('2026-10-31', '2026-11-16')).toBe(16))
  it('negativo si hasta es anterior', () => expect(diasEntre('2026-11-16', '2026-11-10')).toBe(-6))
  it('mismo día es 0', () => expect(diasEntre('2026-11-16', '2026-11-16')).toBe(0))
  it('año completo', () => expect(diasEntre('2026-01-01', '2027-01-01')).toBe(365))
  it('año bisiesto', () => expect(diasEntre('2028-01-01', '2029-01-01')).toBe(366))
})

describe('lunesDe', () => {
  it('lunes devuelve el mismo día', () => expect(lunesDe('2026-11-16')).toBe('2026-11-16'))
  it('domingo devuelve el lunes anterior', () => expect(lunesDe('2026-11-22')).toBe('2026-11-16'))
  it('miércoles', () => expect(lunesDe('2026-11-18')).toBe('2026-11-16'))
  it('cruza mes', () => expect(lunesDe('2026-12-02')).toBe('2026-11-30'))
  it('cruza año', () => expect(lunesDe('2027-01-01')).toBe('2026-12-28'))
  it('siempre es lunes y a menos de 7 días', () => {
    let iso = '2026-11-01'
    for (let i = 0; i < 30; i++) {
      const l = lunesDe(iso)
      expect(diaSemana(l)).toBe(1)
      expect(diasEntre(l, iso)).toBeGreaterThanOrEqual(0)
      expect(diasEntre(l, iso)).toBeLessThan(7)
      iso = sumarDias(iso, 1)
    }
  })
})

describe('finDeMes', () => {
  it('noviembre', () => expect(finDeMes('2026-11-16')).toBe('2026-11-30'))
  it('diciembre', () => expect(finDeMes('2026-12-01')).toBe('2026-12-31'))
  it('febrero no bisiesto', () => expect(finDeMes('2026-02-10')).toBe('2026-02-28'))
  it('febrero bisiesto', () => expect(finDeMes('2028-02-10')).toBe('2028-02-29'))
  it('el último día devuelve el mismo', () => expect(finDeMes('2026-01-31')).toBe('2026-01-31'))
})

describe('formatos en español', () => {
  it('corta con día a dos dígitos', () => {
    expect(corta('2026-11-16')).toBe('16 nov')
    expect(corta('2026-11-06')).toBe('06 nov')
    expect(corta('2026-01-01')).toBe('01 ene')
    expect(corta('2026-12-31')).toBe('31 dic')
  })
  it('conDia', () => {
    expect(conDia('2026-11-19')).toBe('jue 19 nov')
    expect(conDia('2026-11-21')).toBe('sáb 21 nov')
    expect(conDia('2026-11-18')).toBe('mié 18 nov')
  })
  it('larga', () => {
    expect(larga('2026-11-19')).toBe('jueves 19 de noviembre')
    expect(larga('2026-11-16')).toBe('lunes 16 de noviembre')
    expect(larga('2026-11-22')).toBe('domingo 22 de noviembre')
  })
  it('numerica', () => {
    expect(numerica('2026-11-16')).toBe('16/11/2026')
    expect(numerica('2027-01-05')).toBe('05/01/2027')
  })
  it('mesLargo', () => {
    expect(mesLargo('2026-11-16')).toBe('noviembre 2026')
    expect(mesLargo('2027-09-01')).toBe('septiembre 2027')
  })
})

describe('enRango', () => {
  it('incluye los extremos', () => {
    expect(enRango('2026-11-16', '2026-11-16', '2026-11-22')).toBe(true)
    expect(enRango('2026-11-22', '2026-11-16', '2026-11-22')).toBe(true)
  })
  it('excluye fuera', () => {
    expect(enRango('2026-11-15', '2026-11-16', '2026-11-22')).toBe(false)
    expect(enRango('2026-11-23', '2026-11-16', '2026-11-22')).toBe(false)
  })
  it('compara bien entre años', () => expect(enRango('2027-01-02', '2026-12-28', '2027-01-03')).toBe(true))
})

describe('hoyIso', () => {
  it('formato AAAA-MM-DD válido', () => {
    const h = hoyIso()
    expect(h).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(aIso(aFecha(h))).toBe(h)
  })
})
