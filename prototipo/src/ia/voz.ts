import { useCallback, useEffect, useRef, useState } from 'react'
import { capacidad, type Dictado } from './claude'

// Voz a texto: el dictado de claude.ai cuando es un artefacto; si no, el reconocimiento del navegador (Chrome).

type Reconocedor = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error: string }) => void) | null
}

function constructorNavegador(): (new () => Reconocedor) | null {
  const w = window as unknown as { SpeechRecognition?: new () => Reconocedor; webkitSpeechRecognition?: new () => Reconocedor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export interface Voz {
  disponible: boolean
  escuchando: boolean
  parcial: string
  error: string
  alternar: () => void
}

/** `alFinal` recibe cada frase ya asentada para agregarla al texto. */
export function useVoz(alFinal: (texto: string) => void): Voz {
  const [dictado, setDictado] = useState<Dictado | null>(null)
  const [revisado, setRevisado] = useState(false)
  const [escuchando, setEscuchando] = useState(false)
  const [parcial, setParcial] = useState('')
  const [error, setError] = useState('')
  const rec = useRef<Reconocedor | null>(null)
  const final = useRef(alFinal)
  final.current = alFinal

  useEffect(() => {
    let vivo = true
    capacidad('dictation').then((d) => {
      if (!vivo) return
      setDictado(d)
      setRevisado(true)
    })
    return () => {
      vivo = false
    }
  }, [])

  useEffect(() => {
    if (!dictado) return
    const a = dictado.onPartial(({ text }) => setParcial(text))
    const b = dictado.onFinal(({ text }) => final.current(text))
    const c = dictado.onState(({ state, reason }) => {
      setEscuchando(state !== 'idle')
      if (state === 'idle') {
        setParcial('')
        if (reason === 'not_granted') setError('No tengo permiso para usar el micrófono. Puedes escribir tu historia.')
        else if (reason === 'unavailable') setError('El dictado no está disponible aquí. Puedes escribir tu historia.')
        else if (reason === 'upstream_error') setError('El micrófono falló. Intenta de nuevo o escribe.')
      }
    })
    return () => {
      a()
      b()
      c()
    }
  }, [dictado])

  const Navegador = typeof window !== 'undefined' ? constructorNavegador() : null
  const disponible = !!dictado || (revisado && !!Navegador)

  const alternar = useCallback(() => {
    setError('')
    if (dictado) {
      // start() debe llamarse en el mismo clic, sin await antes.
      if (dictado.active()) dictado.stop().catch(() => undefined)
      else
        dictado.start().catch((e: { code?: string }) => {
          if (e?.code === 'not_granted') setError('No tengo permiso para usar el micrófono. Puedes escribir tu historia.')
          else if (e?.code === 'unavailable') setError('El dictado no está disponible aquí. Puedes escribir tu historia.')
          else if (e?.code && e.code !== 'stopped' && e.code !== 'dismissed') setError('No pude empezar a escuchar. Intenta de nuevo.')
        })
      return
    }
    if (!Navegador) return
    if (rec.current) {
      rec.current.stop()
      return
    }
    const r = new Navegador()
    r.lang = 'es'
    r.continuous = true
    r.interimResults = true
    r.onresult = (e) => {
      let provisional = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) final.current(' ' + res[0].transcript.trim())
        else provisional += res[0].transcript
      }
      setParcial(provisional)
    }
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setError('No tengo permiso para usar el micrófono. Puedes escribir tu historia.')
      else if (e.error !== 'no-speech' && e.error !== 'aborted') setError('El micrófono falló. Intenta de nuevo o escribe.')
    }
    r.onend = () => {
      rec.current = null
      setEscuchando(false)
      setParcial('')
    }
    rec.current = r
    try {
      r.start()
      setEscuchando(true)
    } catch {
      rec.current = null
      setError('No pude empezar a escuchar. Intenta de nuevo.')
    }
  }, [dictado, Navegador])

  useEffect(() => () => rec.current?.stop(), [])

  return { disponible, escuchando, parcial, error, alternar }
}
