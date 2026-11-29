# Tablero de tareas

Entrega: **dom 29 nov 2026**. Estados: Pendiente · En curso · En revisión · Hecho · Bloqueada.
Reglas de trabajo en `AGENTS.md`. Roles (28 nov): Juan = Product Lead y aprueba; Gemini = estrategia y SPEC (por chat); Claude = construcción del prototipo. El SPEC aprobado está en `SPEC.md`.

## Decisiones abiertas (solo Juan decide)

| # | Decisión | Estado | Bloquea |
| --- | --- | --- | --- |
| D1 | ¿Finanzas o Ventas? | Cerrada: Finanzas (caja y cobranza) | Todo lo demás |
| D2 | Idioma del prototipo y del pitch | Cerrada: 100 % español | C2, C3, G3 |
| D3 | Tipo de empresa ficticia | Cerrada: Vela Industrial, empaques técnicos B2B | C1 |
| D4 | Idea central de innovación (una sola) | Cerrada: "Reishi recuerda el dinero que nadie anotó" | C2, G3 |
| D5 | Alcance: 3 casos construidos o 1 completo + 2 estáticos | Cerrada: onboarding + 2 casos + caso 3 ligero, más modo MVP | C3 |
| D6 | ¿Vista "ver como vendedor"? | Cerrada: simulador de permisos por rol | C2 |

## Juan

| # | Tarea | Para cuándo | Estado |
| --- | --- | --- | --- |
| J1 | Cerrar D1–D6 | Vie 27 nov | Pendiente |
| J2 | Entrar a HackRadar y copiar las bases a `docs/bases-hackradar.md` (hora de entrega, campos, formato del pitch) | Vie 27 nov | Pendiente |
| J3 | Dar acceso a Gemini al repositorio | Vie 27 nov | Pendiente |
| J4 | Cuenta Lovable Pro (si D5 lo pide) | Sáb 28 nov | Pendiente |
| J5 | Grabar el pitch | Sáb 28 nov noche | Pendiente |
| J6 | Publicar los posts de Construye en Público | 27 nov – 1 dic | Pendiente |
| J7 | Hacer público el repo y entregar en HackRadar | Dom 29 nov | Pendiente |

## Claude

| # | Tarea | Depende de | Estado |
| --- | --- | --- | --- |
| C1 | Empresa ficticia y datos simulados en `data/` (clientes, facturas, banco, conversaciones, 2 contradicciones sembradas) | D1, D3 | Pendiente |
| C2 | Guion de pantallas: onboarding y casos de uso, en `prototipo/guion.md` | D1, D2, D4, D6 | Pendiente |
| C3 | Construir el prototipo navegable en `prototipo/` (demo guiada + modo MVP con hoja de caja) | SPEC.md | En revisión (falta publicar en Vercel: J7) |
| C4 | README pensado para el jurado | C3 | Hecho (`prototipo/README.md`) |
| C5 | Mantener sincronizado el documento de claude.ai | — | Continua |
| C6 | Subir extracto bancario en PDF o CSV (lector en el navegador, sin servidor) | Aprobado por Juan, 29 nov | En revisión |

## Gemini

| # | Tarea | Depende de | Estado |
| --- | --- | --- | --- |
| G1 | Verificar con búsqueda cada cifra del pitch (sección "Cifras para el pitch" de la línea base); dejar fuente o marcar "por verificar" en `research/06-verificacion-cifras.md` | — | Pendiente |
| G2 | Revisión crítica de la línea base como si fuera jurado: puntos débiles por criterio, en `research/07-revision-jurado.md` | — | Pendiente |
| G3 | Guion del pitch de 3–5 min y deck, en `pitch/` | C2, D2, D4 | Pendiente |
| G4 | Posts e imágenes de Construye en Público en `pitch/redes/` | D1 | Pendiente |
| G5 | Revisar los PR de Claude | — | Continua |

G1 y G2 se pueden empezar ya, sin esperar decisiones.
