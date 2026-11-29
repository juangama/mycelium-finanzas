import { useMemo, useState, type ReactNode } from 'react'
import { Boton, cx } from '../components/ui'
import { CATEGORIAS_BASE } from '../engine/caja'
import { leerMonto, usd } from '../lib/dinero'
import { conDia, sumarDias } from '../lib/fechas'
import { filasComoTexto, leerArchivoExtracto, leerTextoExtracto } from './extracto'
import {
  agregarCobro,
  agregarCuenta,
  agregarPago,
  cambiarColchon,
  importarExtracto,
  marcarHecho,
  type Empresa,
  type FormaPregunta,
} from './logica'

export function Campo({ etiqueta, children, ayuda }: { etiqueta: string; children: ReactNode; ayuda?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12.5px] font-medium text-ink-soft">{etiqueta}</span>
      {children}
      {ayuda && <span className="mt-1 block text-[11.5px] text-ink-faint">{ayuda}</span>}
    </label>
  )
}

export const claseInput = 'w-full rounded-lg border border-cream-300 bg-white px-3 py-2 text-[14px] text-ink placeholder:text-ink-faint focus:border-moss focus:outline-none'

function Monto({ valor, onCambio, etiqueta = 'Monto (USD)' }: { valor: string; onCambio: (v: string) => void; etiqueta?: string }) {
  const n = leerMonto(valor)
  return (
    <Campo etiqueta={etiqueta} ayuda={valor && n === null ? 'Escribe solo el número, por ejemplo 2500' : n ? usd(n) : undefined}>
      <input inputMode="decimal" className={claseInput} value={valor} onChange={(e) => onCambio(e.target.value)} placeholder="2500" />
    </Campo>
  )
}

function Fecha({ valor, onCambio, etiqueta = 'Fecha' }: { valor: string; onCambio: (v: string) => void; etiqueta?: string }) {
  return (
    <Campo etiqueta={etiqueta} ayuda={valor ? conDia(valor) : undefined}>
      <input type="date" className={claseInput} value={valor} onChange={(e) => onCambio(e.target.value)} />
    </Campo>
  )
}

export function FormularioPorForma({ forma, empresa, onCambio }: { forma: FormaPregunta; empresa: Empresa; onCambio: (e: Empresa) => void }) {
  const hoy = empresa.hoja.hoy
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [monto, setMonto] = useState('')
  const [fecha, setFecha] = useState(forma === 'nomina' ? sumarDias(hoy, 7) : forma === 'pagoFijo' ? sumarDias(hoy, 5) : sumarDias(hoy, 7))
  const [categoria, setCategoria] = useState(forma === 'pagoFijo' ? 'Arriendo y servicios' : 'Compras a proveedores')
  const [repite, setRepite] = useState<'' | 'mensual' | 'quincenal' | 'semanal'>(forma === 'pagoFijo' ? 'mensual' : forma === 'nomina' ? 'quincenal' : '')
  const [texto, setTexto] = useState('')
  const [cuentaId, setCuentaId] = useState(empresa.hoja.cuentas[0]?.id ?? '')
  const n = leerMonto(monto)
  const extracto = useMemo(() => (forma === 'extracto' ? leerTextoExtracto(texto, hoy) : null), [forma, texto, hoy])
  const [avisoArchivo, setAvisoArchivo] = useState<{ texto: string; tono: 'ok' | 'alerta' } | null>(null)
  const [leyendo, setLeyendo] = useState(false)
  const subirArchivo = async (archivo: File | undefined) => {
    if (!archivo) return
    setLeyendo(true)
    setAvisoArchivo(null)
    try {
      const r = await leerArchivoExtracto(archivo, hoy)
      if (r.sinTexto) setAvisoArchivo({ tono: 'alerta', texto: `${r.nombre} parece un PDF escaneado o una imagen: no trae texto que pueda leer. Descárgalo de tu banca en línea como PDF con texto o como CSV, o copia y pega las filas.` })
      else if (!r.filas.length) setAvisoArchivo({ tono: 'alerta', texto: `No encontré movimientos en ${r.nombre}. Cada movimiento debe empezar con su fecha y terminar con su monto. Prueba con el CSV o pega las filas.` })
      else {
        setTexto(filasComoTexto(r.filas))
        setAvisoArchivo({
          tono: r.dudosos ? 'alerta' : 'ok',
          texto: `Leí ${r.filas.length} movimientos de ${r.nombre}.${r.dudosos ? ` En ${r.dudosos} no supe con certeza si el dinero entró o salió: revisa el signo (+ entra, − sale) antes de registrar.` : ''} Puedes corregir cualquier línea abajo.`,
        })
      }
    } catch {
      setAvisoArchivo({ tono: 'alerta', texto: 'No pude abrir el archivo. Si es un PDF con contraseña, quítasela o descárgalo en CSV.' })
    } finally {
      setLeyendo(false)
    }
  }

  const limpiar = () => {
    setA('')
    setB('')
    setMonto('')
  }

  if (forma === 'cuenta') {
    return (
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(ev) => {
          ev.preventDefault()
          if (n === null || !a.trim()) return
          onCambio(agregarCuenta(empresa, a, n))
          limpiar()
        }}
      >
        <Campo etiqueta="Nombre de la cuenta">
          <input className={claseInput} value={a} onChange={(e) => setA(e.target.value)} placeholder="Cuenta de ahorros" />
        </Campo>
        <Monto valor={monto} onCambio={setMonto} etiqueta="Saldo de hoy (USD)" />
        <div className="sm:col-span-2">
          <Boton type="submit" disabled={n === null || !a.trim()}>
            Agregar cuenta
          </Boton>
        </div>
      </form>
    )
  }

  if (forma === 'cobro' || forma === 'porCobrar') {
    return (
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(ev) => {
          ev.preventDefault()
          if (!n || n <= 0 || !a.trim()) return
          let e = agregarCobro(empresa, { cliente: a, monto: n, fecha, factura: forma === 'porCobrar' ? b || undefined : undefined })
          if (forma === 'porCobrar') e = marcarHecho(e, 'cartera')
          onCambio(e)
          limpiar()
        }}
      >
        <Campo etiqueta="Cliente">
          <input className={claseInput} value={a} onChange={(e) => setA(e.target.value)} placeholder="Nombre del cliente" />
        </Campo>
        {forma === 'porCobrar' && (
          <Campo etiqueta="Factura (opcional)">
            <input className={claseInput} value={b} onChange={(e) => setB(e.target.value)} placeholder="F-1001" />
          </Campo>
        )}
        <Monto valor={monto} onCambio={setMonto} />
        <Fecha valor={fecha} onCambio={setFecha} etiqueta="Cuándo esperas el pago" />
        <div className="sm:col-span-2">
          <Boton type="submit" disabled={!n || n <= 0 || !a.trim()}>
            Agregar a la hoja
          </Boton>
        </div>
      </form>
    )
  }

  if (forma === 'pagoFijo' || forma === 'proveedor' || forma === 'nomina') {
    const concepto = forma === 'nomina' ? a || 'Nómina' : a
    const listo = !!n && n > 0 && (forma === 'nomina' || !!a.trim())
    return (
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(ev) => {
          ev.preventDefault()
          if (!listo) return
          onCambio(agregarPago(empresa, { concepto, monto: n!, fecha, categoria: forma === 'nomina' ? 'Nómina' : categoria, periodicidad: repite || undefined }))
          limpiar()
        }}
      >
        {forma !== 'nomina' && (
          <Campo etiqueta={forma === 'proveedor' ? 'Proveedor' : 'Concepto'}>
            <input className={claseInput} value={a} onChange={(e) => setA(e.target.value)} placeholder={forma === 'proveedor' ? 'Nombre del proveedor' : 'Arriendo de oficina'} />
          </Campo>
        )}
        <Monto valor={monto} onCambio={setMonto} etiqueta={forma === 'nomina' ? 'Monto por pago (USD)' : 'Monto (USD)'} />
        <Fecha valor={fecha} onCambio={setFecha} etiqueta={forma === 'proveedor' ? 'Fecha de pago' : 'Próximo pago'} />
        {forma === 'pagoFijo' && (
          <Campo etiqueta="Categoría">
            <select className={claseInput} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              {CATEGORIAS_BASE.filter((c) => c.tipo === 'Egreso').map((c) => (
                <option key={c.nombre}>{c.nombre}</option>
              ))}
            </select>
          </Campo>
        )}
        {forma !== 'proveedor' && (
          <Campo etiqueta="Se repite">
            <select className={claseInput} value={repite} onChange={(e) => setRepite(e.target.value as typeof repite)}>
              <option value="mensual">Cada mes</option>
              <option value="quincenal">Cada 15 días</option>
              <option value="semanal">Cada semana</option>
              <option value="">Una sola vez</option>
            </select>
          </Campo>
        )}
        <div className="sm:col-span-2">
          <Boton type="submit" disabled={!listo}>
            Agregar a la hoja
          </Boton>
        </div>
      </form>
    )
  }

  if (forma === 'extracto') {
    const filas = extracto?.filas ?? []
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className={cx('inline-flex cursor-pointer items-center gap-2 rounded-lg border border-moss bg-moss px-3 py-2 text-[13.5px] font-medium text-cream-50 hover:bg-moss-hover', leyendo && 'pointer-events-none opacity-60')}>
            <input type="file" accept=".pdf,.csv,.txt,application/pdf,text/csv" className="sr-only" data-testid="subir-extracto" onChange={(e) => { subirArchivo(e.target.files?.[0]); e.target.value = '' }} />
            {leyendo ? 'Leyendo el archivo…' : 'Subir extracto (PDF o CSV)'}
          </label>
          <span className="text-[12px] text-ink-faint">Se lee en tu navegador; el archivo no se envía a ningún lado.</span>
        </div>
        {avisoArchivo && <p data-testid="aviso-archivo" className={cx('rounded-md p-2 text-[13px]', avisoArchivo.tono === 'ok' ? 'bg-moss-wash text-moss-hover' : 'bg-gold-wash text-gold')}>{avisoArchivo.texto}</p>}
        <Campo etiqueta="O pega aquí las filas del extracto" ayuda="Una fila por línea: fecha, descripción, monto. También sirve el formato con débito y crédito, o el texto copiado de un PDF.">
          <textarea
            className={cx(claseInput, 'h-32 font-mono text-[12.5px]')}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={`${hoy}, Pago cliente Delta, 1500\n${hoy}, Comisión bancaria, -18`}
            data-testid="extracto"
          />
        </Campo>
        {empresa.hoja.cuentas.length > 1 && (
          <Campo etiqueta="Cuenta del extracto">
            <select className={claseInput} value={cuentaId} onChange={(e) => setCuentaId(e.target.value)}>
              {empresa.hoja.cuentas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </Campo>
        )}
        {texto && (
          <div className="rounded-lg border border-cream-200 bg-white text-[12.5px]">
            {filas.length === 0 ? (
              <p className="p-3 text-ink-soft">No reconozco filas todavía. Revisa que cada línea empiece con la fecha.</p>
            ) : (
              <table className="w-full">
                <tbody>
                  {filas.slice(0, 8).map((f, i) => (
                    <tr key={i} className="border-b border-cream-200 last:border-0">
                      <td className="px-2 py-1.5 text-ink-faint">{conDia(f.fecha)}</td>
                      <td className="px-2 py-1.5 text-ink">{f.descripcion}</td>
                      <td className="px-2 py-1.5 text-ink-soft">{f.categoria}</td>
                      <td className={cx('px-2 py-1.5 text-right tabular-nums', f.monto < 0 ? 'text-danger' : 'text-moss-hover')}>{usd(f.monto, { signo: true })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(extracto?.ignoradas ?? 0) > 0 && <p className="border-t border-cream-200 px-3 py-2 text-ink-faint">{extracto!.ignoradas} {extracto!.ignoradas === 1 ? 'línea no se reconoció' : 'líneas no se reconocieron'} (encabezados o filas incompletas).</p>}
          </div>
        )}
        <Boton
          disabled={!filas.length}
          onClick={() => {
            onCambio(importarExtracto(empresa, filas, cuentaId))
            setTexto('')
          }}
        >
          Registrar {filas.length || ''} movimientos
        </Boton>
      </div>
    )
  }

  if (forma === 'colchon') {
    return (
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(ev) => {
          ev.preventDefault()
          onCambio(cambiarColchon(empresa, n && n > 0 ? n : empresa.hoja.colchon))
        }}
      >
        <div className="w-48">
          <Monto valor={monto} onCambio={setMonto} etiqueta={`Colchón (hoy ${usd(empresa.hoja.colchon)})`} />
        </div>
        <Boton type="submit">{n && n > 0 ? 'Actualizar colchón' : 'Mantener colchón'}</Boton>
      </form>
    )
  }

  return (
    <Boton variante="secundario" onClick={() => onCambio(marcarHecho(empresa, 'resumen'))}>
      Entendido
    </Boton>
  )
}
