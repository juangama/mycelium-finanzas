// Genera un extracto bancario ficticio en PDF y en CSV, los sube en "Cuéntame tu empresa" y muestra lo que la app leyó. Uso: node e2e/extracto-pdf.cjs (con la app en BASE, por defecto http://localhost:4173/).
const { chromium } = require('playwright')
const fs = require('fs')
const S = process.argv[2] || require('os').tmpdir()
const BASE = process.env.BASE || 'http://localhost:4173/'
;(async () => {
  const b = await chromium.launch()
  // 1. Un extracto bancario ficticio en PDF, generado como lo imprimiría un banco
  const g = await b.newPage()
  await g.setContent(`<html><body style="font-family:Arial;font-size:11px;padding:30px">
  <h2>BANCO EJEMPLO</h2><p>Extracto de cuenta corriente · Panadería La Espiga · Período: diciembre 2026</p>
  <table style="width:100%;border-collapse:collapse"><thead><tr><th align=left>Fecha</th><th align=left>Descripción</th><th align=right>Valor</th><th align=right>Saldo</th></tr></thead><tbody>
  <tr><td>04/12/2026</td><td>SALDO ANTERIOR</td><td></td><td align=right>9.500,00</td></tr>
  <tr><td>05/12/2026</td><td>PAGO HOTEL BRISA FACTURA 1042</td><td align=right>11.400,00</td><td align=right>20.900,00</td></tr>
  <tr><td>05/12/2026</td><td>ARRIENDO LOCAL DICIEMBRE</td><td align=right>3.200,00</td><td align=right>17.700,00</td></tr>
  <tr><td>05/12/2026</td><td>COMISION MANEJO CUENTA</td><td align=right>18,00</td><td align=right>17.682,00</td></tr>
  <tr><td>05/12/2026</td><td>TRANSFERENCIA CAFE CENTRAL</td><td align=right>950,00</td><td align=right>18.632,00</td></tr>
  </tbody></table><p>Página 1 de 1</p></body></html>`)
  await g.pdf({ path: `${S}/extracto-ficticio.pdf`, format: 'A4' })
  fs.writeFileSync(`${S}/extracto-ficticio.csv`, 'Fecha;Descripción;Débito;Crédito\n05/12/2026;Pago Hotel Brisa;;11400\n05/12/2026;Arriendo local;3200;\n')

  const p = await b.newPage({ viewport: { width: 1366, height: 900 } })
  const errores = []
  p.on('pageerror', (e) => errores.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errores.push(m.text()))
  await p.goto(BASE + '#/empresa')
  await p.evaluate(() => localStorage.clear())
  await p.reload()
  await p.click('text=Usar una historia de ejemplo')
  await p.click('text=Armar mi flujo de caja')
  await p.waitForTimeout(300)
  await p.click('text=Crear mi flujo de caja')
  await p.waitForTimeout(300)
  for (let i = 0; i < 7; i++) { await p.click('[data-testid=pasar-dia]'); await p.waitForTimeout(80) }
  console.log('día:', await p.textContent('[data-testid=dia-actual]'))
  await p.click('text=Modo detallado')
  await p.locator('button:has-text("Extracto")').last().click()
  // PDF
  await p.setInputFiles('[data-testid=subir-extracto] >> nth=-1', `${S}/extracto-ficticio.pdf`)
  await p.waitForSelector('[data-testid=aviso-archivo]', { timeout: 20000 })
  console.log('aviso PDF:', await p.textContent('[data-testid=aviso-archivo]'))
  console.log('texto leído:\n' + (await p.locator('[data-testid=extracto]').last().inputValue()))
  await p.locator('button:has-text("Registrar")').last().click()
  await p.waitForTimeout(400)
  console.log('chat:', (await p.locator('[data-testid=chat] li').allTextContents()).slice(0, 4).join(' | '))
  await p.screenshot({ path: `${S}/pdf-cargado.png`, fullPage: false })
  // CSV
  await p.click('text=Modo detallado')
  await p.click('text=Modo detallado')
  await p.locator('button:has-text("Extracto")').last().click()
  await p.setInputFiles('[data-testid=subir-extracto] >> nth=-1', `${S}/extracto-ficticio.csv`)
  await p.waitForSelector('[data-testid=aviso-archivo]')
  console.log('aviso CSV:', await p.textContent('[data-testid=aviso-archivo]'))
  console.log('errores:', errores)
  await b.close()
})()
