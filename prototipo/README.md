# Mycelium para Finanzas · prototipo

**Reishi recuerda el dinero que nadie anotó.** Propuesta para el Reto Mycelium del hackathon de 30X: un compañero de finanzas que arma la hoja de caja de una pyme a partir de lo que ya circula en el sistema contable, el correo, el chat del equipo y una carpeta compartida, cita de dónde sale cada número y avisa cuando dos fuentes se contradicen.

Todo es ficticio: empresas, personas, facturas y montos. No hay backend ni llamadas a modelos en vivo; lo que creas en el modo MVP se guarda solo en tu navegador.

## Dos formas de probarlo

| Entrada | Qué muestra | Tiempo |
| --- | --- | --- |
| **Demo guiada** (`#/demo/1`) | Vela Industrial, lunes 16 nov, 9:04 a. m. Onboarding en tres pasos (entrevista, fuentes y permisos, briefing del día 1), un cobro de $14,200 trabado por un PDF olvidado y una decisión de planta vista desde la caja. | 2 a 3 min |
| **Crea tu empresa** (`#/empresa`) | Tu propia empresa ficticia. Empiezas con el saldo de hoy, sin historial. Reishi te hace una o dos preguntas al día, aceptas frases como `cobro 1200 Acme 3 dic`, pegas un extracto y la hoja se arma fila por fila. El botón *Pasar al día siguiente* simula la semana. | 5 min |

## Lo que lo hace distinto

- **Hoja de caja con memoria.** La hoja tiene la estructura de un flujo de caja real (Tablero, Proyección semanal, Movimientos, Pagos programados, Por cobrar, Cuentas, Categorías). Al hacer clic en una celda, la barra de fórmula muestra **de qué fuente salió el dato**. Se descarga como `.xlsx` para abrirla en Google Sheets o Excel.
- **Contradicciones entre fuentes.** El sistema contable dice "Vencida"; el chat dice que falta un documento; el documento ya está en la carpeta compartida. Reishi lo cruza y redacta el cobro.
- **El compañero redacta, tú envías.** Ningún agente envía nada: deja borradores.
- **Lo probable no es caja.** Un cobro en trámite se proyecta en dorado como *probable* hasta que el dinero entra.
- **Bóveda con el formato real de Mycelium.** Las notas siguen los esquemas públicos de `ai-brain-starter` (`type`, `claim`, `provenance`, `confidence`, `last_verified`, `freshness_days`, `source_count`). Las decisiones se guardan con el resultado en blanco para revisarlas después.
- **Permisos antes que equipo.** Amanita muestra qué ve cada rol y qué responde cuando alguien pide un dato fuera de su alcance.

## Correr en local

```bash
cd prototipo
npm ci
npm run dev        # http://localhost:5173
npm test           # pruebas del motor de caja, la hoja, la bóveda y el modo MVP
npm run build      # genera dist/ (sitio estático)
```

## Publicar

El repositorio incluye `vercel.json` en la raíz. En Vercel: *Add New Project*, importar el repositorio y desplegar sin cambiar nada. Cualquier hosting estático sirve: basta con publicar `prototipo/dist`.

## Estructura

| Ruta | Qué es |
| --- | --- |
| `src/engine/caja.ts` | Motor de proyección: saldos, pagos periódicos con corrimiento a día hábil, certezas (confirmado, probable, en riesgo, excluido). |
| `src/engine/hoja.ts` | Construye las pestañas de la hoja (las mismas tablas alimentan la pantalla y el `.xlsx`). |
| `src/engine/boveda.ts` | Notas tipadas y su Markdown con frontmatter. |
| `src/demo/` | Dataset de Vela Industrial y estado de la demo guiada. |
| `src/mvp/` | Modo Cuéntame tu empresa: historia por voz, diario, extractos en PDF, CSV o texto pegado, conciliación, ideas claras y camino de 6 niveles. |
| `src/screens/` | Pantallas de la demo. |

La especificación completa está en [`../SPEC.md`](../SPEC.md).
