# Instrucciones para agentes (Claude, Gemini y cualquier otro)

Este archivo es la fuente común de contexto. `CLAUDE.md` y `GEMINI.md` solo lo importan. Si cambias una regla, cámbiala aquí.

## El proyecto

- **Qué es:** propuesta para el **Reto Mycelium (no code)** del hackathon de 30X, 3.ª edición. Proyecto personal de Juan Gama.
- **Entrega:** domingo **29 nov 2026**. Demo Day 30 nov–1 dic. Ganadores 2 dic.
- **Qué hay que entregar:** área elegida, onboarding (entrevista, mapeo de fuentes, día 1), 3 casos de uso diarios, prototipo navegable (onboarding + al menos un caso) y pitch. Detalle en `docs/linea-base.md`, sección "Qué pide el reto".
- **Sponsor:** Mycelium ("AI teammates on one brain"). Su teammate de finanzas se llama Reishi.

## Reglas de contenido (no negociables)

1. **Encuadre global.** Mycelium está en inglés, cobra en USD y aloja en EE. UU. Ninguna pantalla, texto ni dato nombra un país, una ley local o un software regional. Usa categorías: "sistema contable", "correo", "chat", "CRM".
2. **Nada de empresas reales.** No mencionar empresas, clientes, software ni correos reales del autor o de terceros. Este proyecto no tiene relación con ninguna empresa real.
3. **Empresa y datos ficticios.** Todos los clientes, facturas, montos y conversaciones del prototipo son inventados.
4. **Cifras con fuente.** Toda cifra del pitch lleva su fuente en `docs/linea-base.md`. Si no se puede verificar, se marca "por verificar" y no entra al pitch.
5. **Idioma:** español, también en el prototipo y el pitch.

## Dónde está cada cosa

| Ruta | Qué es |
| --- | --- |
| `docs/linea-base.md` | Línea base del reto. **Fuente de verdad.** |
| `research/01–05` | Informes de investigación de respaldo, depurados para el encuadre global. Si chocan con la línea base o el SPEC, mandan estos. |
| `TAREAS.md` | Tablero: quién hace qué, estado y decisiones abiertas. |
| `SPEC.md` | Especificación del producto y del prototipo. |
| `prototipo/` | Código del prototipo (Vite + React). Los datos ficticios viven en `prototipo/src/demo/`. |
| `pitch/` | Guion del video y material de redes. |

La línea base también existe como documento en claude.ai (https://claude.ai/artifact/SrYUBTHUnfMrurjuiPwy5v), pero **el repositorio manda**. Si editas `docs/linea-base.md`, Claude sincroniza el documento.

## Cómo trabajamos sin pisarnos

1. **Antes de empezar,** toma la tarea en `TAREAS.md`: pon tu nombre en "Quién" y cambia el estado a "En curso". Haz commit de eso solo.
2. **Una rama por tarea:** `claude/<tarea>`, `gemini/<tarea>` o `juan/<tarea>`. Nunca trabajes directo en `main`.
3. **Abre un pull request** hacia `main` al terminar. En la descripción: qué cambió, qué falta y qué decisiones tomaste.
4. **Revisión cruzada:** lo que hace Claude lo revisa Gemini y al revés. **Juan aprueba y hace el merge.** Ningún agente hace merge solo.
5. **No edites archivos de otra tarea en curso.** Si necesitas cambiar algo ajeno, déjalo como comentario en su PR.
6. **Antes de empezar cada sesión,** haz `git pull` en `main` y lee `TAREAS.md`.
7. **Decisiones:** solo Juan cierra las decisiones abiertas. Un agente puede recomendar, no decidir.
8. **Commits** cortos y en español, con el agente como coautor si aplica.
