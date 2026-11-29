import { useState } from 'react'
import { ArrowRight, Bank, ChatsCircle, CheckCircle, Copy, EnvelopeSimple, FilePdf, FolderSimple, Receipt } from '@phosphor-icons/react'
import { Badge, Boton, Eyebrow, Mensaje, SignalDot, Tarjeta, cx } from '../components/ui'
import { useDemo } from '../demo/contexto'
import { DemoShell, Encabezado } from '../demo/Shell'
import { ir } from '../lib/ruta'

const LINEA = [
  { fecha: '01 oct', fuente: 'Sistema contable', icono: Receipt, texto: 'Emisión FAC-1042 por $14,200. Vence el 31 oct. Estado actual: Vencida (sin notas).' },
  { fecha: '05 nov', fuente: 'Correo (Clara)', icono: EnvelopeSimple, texto: 'Laura Gómez respondió: "Programamos pago para el 10 de noviembre".' },
  { fecha: '12 nov', fuente: 'Chat del equipo (Diego)', icono: ChatsCircle, texto: 'Laura le escribió a Diego: "No hemos liberado el pago porque nos falta la nota de entrega firmada del lote 4B".', contradiccion: true },
  { fecha: '14 nov', fuente: 'Carpeta compartida', icono: FolderSimple, texto: 'Archivo localizado: Nota-Entrega-Lote-4B.pdf, firmado por bodega.' },
]

export const BORRADORES = {
  Claude: {
    tono: 'Directo',
    texto: 'Hola Laura. Te comparto adjunta la nota de entrega firmada del lote 4B que quedaba pendiente para liberar la factura FAC-1042 por $14,200 (vencida el 31 de octubre). Quedo atento a tu confirmación de fecha de pago para esta semana. Un saludo, Martín.',
  },
  ChatGPT: {
    tono: 'Estructurado',
    texto: 'Hola Laura, espero que estés bien. Para cerrar la factura FAC-1042 te dejo todo en un solo correo:\n1. Adjunto la nota de entrega firmada del lote 4B.\n2. Monto pendiente: $14,200, vencido el 31 de octubre.\n¿Nos confirmas si entra en el lote de pagos del jueves 19 de noviembre? Saludos, Martín.',
  },
}

export function Pantalla4() {
  const { estado, set } = useDemo()
  const [modelo, setModelo] = useState<keyof typeof BORRADORES>('Claude')
  const [texto, setTexto] = useState<Record<string, string>>({ Claude: BORRADORES.Claude.texto, ChatGPT: BORRADORES.ChatGPT.texto })
  const [copiado, setCopiado] = useState(false)
  const listo = estado.borradorNortePack

  return (
    <DemoShell paso={4}>
      <Encabezado etiqueta="9:09 a. m. · Caso 1 · Cobro con memoria" titulo="NortePack · Factura FAC-1042 ($14,200)" />
      <Mensaje de="Reishi" className="mb-6 max-w-4xl">
        Antes de escribirle a Laura, junté toda la historia real de esta factura. No hace falta interrumpir a Diego ni buscar el PDF a mano.
      </Mensaje>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <Tarjeta>
          <Eyebrow tono="faint">Memoria reconciliada · 4 fuentes</Eyebrow>
          <ol className="relative mt-4 space-y-5 border-l border-cream-300 pl-6">
            {LINEA.map((l) => (
              <li key={l.fecha} className="relative">
                <span className={cx('absolute -left-[35px] top-0 flex h-6 w-6 items-center justify-center rounded-full border bg-cream-50', l.contradiccion ? 'border-teal-signal animate-signal' : 'border-cream-300')}>
                  <l.icono size={13} className={l.contradiccion ? 'text-teal-text' : 'text-moss'} />
                </span>
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">
                  {l.fecha} · {l.fuente}
                </p>
                <p className="mt-1 text-[14px] leading-relaxed text-ink">{l.texto}</p>
                {l.contradiccion && (
                  <Badge variante="contradiccion" className="mt-2">
                    Contradice la promesa del 05 nov
                  </Badge>
                )}
              </li>
            ))}
          </ol>
        </Tarjeta>

        <Tarjeta className="bg-white">
          <p className="text-[13px] font-medium text-moss-hover">El compañero redacta, tú envías.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Eyebrow tono="faint">Memoria de Mycelium · redactar con:</Eyebrow>
            {(Object.keys(BORRADORES) as (keyof typeof BORRADORES)[]).map((m) => (
              <button key={m} disabled={listo} onClick={() => setModelo(m)} aria-pressed={modelo === m} className={cx('rounded-full border px-3 py-1 text-[13px]', modelo === m ? 'border-moss bg-moss text-cream-50' : 'border-cream-300 text-ink-soft hover:border-moss')}>
                {m} <span className="opacity-75">· {BORRADORES[m].tono}</span>
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[12px] text-ink-faint">La memoria y las citas viven en Mycelium. Puedes usar tu propio plan de Claude o ChatGPT sin perder el contexto.</p>
          <div className="mt-4 space-y-1.5 rounded-lg border border-cream-200 bg-cream-50 p-3 text-[13px]">
            <p>
              <span className="text-ink-faint">Para: </span>laura.gomez@nortepack.com
            </p>
            <p>
              <span className="text-ink-faint">Asunto: </span>Nota de entrega lote 4B y factura FAC-1042
            </p>
            <p className="flex items-center gap-2">
              <span className="text-ink-faint">Adjunto: </span>
              <FilePdf size={16} className="text-danger" /> Nota-Entrega-Lote-4B.pdf <CheckCircle size={16} weight="fill" className="text-moss" />
              <span className="text-[11.5px] text-moss">verificado</span>
            </p>
          </div>
          <label className="mt-3 block">
            <span className="sr-only">Texto del borrador</span>
            <textarea
              value={texto[modelo]}
              disabled={listo}
              onChange={(e) => setTexto((t) => ({ ...t, [modelo]: e.target.value }))}
              rows={7}
              data-testid="borrador"
              className="w-full resize-y rounded-lg border border-cream-300 bg-white p-3 text-[14.5px] leading-relaxed text-ink focus:border-moss focus:outline-none disabled:bg-cream-50"
            />
          </label>
          {!listo ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <Boton onClick={() => set({ borradorNortePack: true })} icono={<EnvelopeSimple size={16} />}>
                Guardar en mis borradores
              </Boton>
              <Boton
                variante="secundario"
                icono={<Copy size={16} />}
                onClick={() => {
                  navigator.clipboard?.writeText(texto[modelo]).catch(() => undefined)
                  setCopiado(true)
                }}
              >
                {copiado ? 'Texto copiado' : 'Copiar texto'}
              </Boton>
            </div>
          ) : (
            <div className="mt-4 space-y-3 animate-fadeUp" data-testid="cobro-listo">
              <p className="flex gap-2 rounded-lg bg-moss-wash p-3 text-[14px] text-moss-hover">
                <CheckCircle size={18} weight="fill" className="mt-0.5 shrink-0" />
                Borrador listo en tu correo con Nota-Entrega-Lote-4B.pdf adjunto. Cuando lo envíes, Reishi le hace seguimiento. Tu hoja marca +$14,200 como probable para esta semana.
              </p>
              <p className="flex gap-2 rounded-lg border border-teal-signal bg-teal-wash/60 p-3 text-[14px] text-ink">
                <SignalDot className="mt-1.5 shrink-0" />
                <span>
                  <span className="font-medium text-teal-text">Reishi le avisó a Maitake:</span> con NortePack en trámite, ya puedes decidir cuándo aprobar la reparación de Operaciones.
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                <Boton onClick={() => ir('/demo/5')} icono={<ArrowRight size={16} />}>
                  Ir al análisis con Maitake
                </Boton>
                <Boton variante="secundario" onClick={() => ir('/demo/hoja')} icono={<Bank size={16} />}>
                  Ver la hoja actualizada
                </Boton>
              </div>
            </div>
          )}
        </Tarjeta>
      </div>
    </DemoShell>
  )
}
