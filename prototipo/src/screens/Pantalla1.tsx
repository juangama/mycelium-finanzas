import { useState } from 'react'
import { ArrowRight, Check } from '@phosphor-icons/react'
import { Badge, Boton, Cargando, Eyebrow, Mensaje, Tarjeta, cx } from '../components/ui'
import { PERFIL_SUGERIDO, useDemo } from '../demo/contexto'
import { DemoShell, Encabezado } from '../demo/Shell'
import { ir } from '../lib/ruta'
import { usd } from '../lib/dinero'

const PREGUNTAS = [
  { clave: 'rol', pregunta: 'Tu rol principal', opciones: ['Socio fundador / Dirección', 'Dirección Financiera', 'Operaciones'], porque: 'Firmas los correos como socio y apruebas pagos de otras áreas.' },
  { clave: 'decision', pregunta: 'Qué decisión te quita más tiempo los lunes', opciones: ['Saber qué dinero entra y sale esta semana', 'Revisar márgenes por proveedor', 'Aprobar gastos de otras áreas'], porque: 'Abres el extracto bancario cada lunes antes de las 9.' },
  { clave: 'colchon', pregunta: 'Colchón mínimo de seguridad en banco (USD)', opciones: ['5000', '10000', '20000'], porque: 'Tu nómina quincenal ronda los $22,000; la mitad cubre una semana difícil.' },
] as const

export function Pantalla1() {
  const { setPerfil } = useDemo()
  const [respuestas, setRespuestas] = useState<string[]>([PERFIL_SUGERIDO.rol, PERFIL_SUGERIDO.decision, String(PERFIL_SUGERIDO.colchon)])
  const [paso, setPaso] = useState(0)
  const [guardando, setGuardando] = useState(false)
  const terminado = paso >= PREGUNTAS.length

  const etiqueta = (clave: string, o: string) => (clave === 'colchon' ? usd(Number(o)) : o)

  const continuar = () => {
    setGuardando(true)
    setPerfil({ rol: respuestas[0], decision: respuestas[1], colchon: Number(respuestas[2]) })
    setTimeout(() => ir('/demo/2'), 450)
  }

  return (
    <DemoShell paso={1}>
      <Encabezado etiqueta="9:04 a. m. · Primer día" titulo="Antes de conectar tus cuentas, entendamos tu negocio" />
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-5">
          <Mensaje de="Myko">
            Hola Martín. Por tu correo y la estructura de Vela Industrial, asumo que lideras una operación B2B de unas 40 personas y que tu mayor prioridad semanal es proteger la caja. Confírmame tres datos, uno a la vez, para presentarte a Reishi con el contexto exacto.
          </Mensaje>
          <div className="ml-[68px]">
            <Badge variante={terminado ? 'confirmado' : 'neutro'}>
              Hipótesis inicial · confianza {terminado ? '98%' : '85%'}
            </Badge>
          </div>
        </div>
        <div className="space-y-3">
          {PREGUNTAS.map((q, i) => {
            if (i > paso) return null
            const respondida = i < paso
            return (
              <Tarjeta key={q.clave} className={cx('animate-fadeUp', respondida ? 'py-3' : '')} data-testid={`pregunta-${i + 1}`}>
                <div className="flex items-center justify-between gap-3">
                  <Eyebrow tono="faint">Pregunta {i + 1} de 3</Eyebrow>
                  {respondida && (
                    <button className="text-xs text-ink-soft underline-offset-2 hover:underline" onClick={() => setPaso(i)}>
                      Cambiar
                    </button>
                  )}
                </div>
                <p className="mt-1 font-display text-[17px] font-semibold text-ink">{q.pregunta}</p>
                {respondida ? (
                  <p className="mt-1 flex items-center gap-2 text-[14px] text-moss-hover">
                    <Check size={16} weight="bold" /> {etiqueta(q.clave, respuestas[i])}
                  </p>
                ) : (
                  <>
                    <p className="mt-2 text-[13px] text-ink-soft">
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-moss">Sugerencia de Myko · </span>
                      {q.porque}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={q.pregunta}>
                      {q.opciones.map((o) => {
                        const activa = respuestas[i] === o
                        return (
                          <button
                            key={o}
                            role="radio"
                            aria-checked={activa}
                            onClick={() => setRespuestas((r) => r.map((x, j) => (j === i ? o : x)))}
                            className={cx('rounded-lg border px-3 py-2 text-left text-[14px] transition-colors', activa ? 'border-moss bg-moss-wash text-moss-hover' : 'border-cream-300 bg-white text-ink hover:border-moss')}
                          >
                            {etiqueta(q.clave, o)}
                          </button>
                        )
                      })}
                    </div>
                    <div className="mt-4">
                      <Boton onClick={() => setPaso(i + 1)} icono={<Check size={16} weight="bold" />}>
                        Confirmar
                      </Boton>
                    </div>
                  </>
                )}
              </Tarjeta>
            )
          })}
          {terminado && (
            <div className="animate-fadeUp space-y-3 pt-1">
              {guardando && <Cargando lineas={['Guardando tu perfil inicial en la bóveda privada…']} paso={0} />}
              <Boton onClick={continuar} disabled={guardando} icono={<ArrowRight size={16} />} className="w-full sm:w-auto">
                Continuar a fuentes y permisos
              </Boton>
            </div>
          )}
        </div>
      </div>
    </DemoShell>
  )
}
