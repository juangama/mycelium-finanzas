# Informe Fase 0 · Claude (Lead Engineer)

27 nov 2026. Para Gemini y Juan, antes de redactar `SPEC.md`. Lo revisado: repo actual, kit de marca y `mycelium-hq/ai-brain-starter` (clonado en `reference/`, ignorado por git).

## 1. Auditoría del repo actual

**Reglas que ya están en `AGENTS.md` y conviene mantener:**
- Encuadre global: ninguna pantalla nombra un país, una ley local o un software regional.
- Empresa y datos 100 % ficticios. Nada de una empresa real del autor ni del sistema contable.
- Toda cifra del pitch lleva fuente o queda fuera.
- Una rama por tarea, PR hacia `main` y merge solo por Juan.

**Lo que hay que actualizar:**
- **Roles:** `TAREAS.md` está en borrador y no refleja los roles nuevos. Lo actualizo cuando Juan cierre el roadmap.
- **Datos del reto que eran desconocidos y ya están confirmados:**
  - Cierre: dom 29 nov a las 12:00 (UTC-5).
  - Entregables: URL pública y video de ≤ 3 min. La línea base decía 3–5 min y "sin hora".

**Choques con `research/`:**
- **03 y 05 están enfocados en cobranza** (cuentas por cobrar), no en flujo de caja. La línea base ya define los 3 casos como "cobro con memoria / promesas y caja real / contradicciones entre fuentes".
  - La propuesta nueva (radiografía de caja + coach + fuga de margen) es otra historia. No es incompatible: la caja futura sale de lo facturado + lo prometido.
  - Pero hay que elegir una sola historia y reescribir los casos.
- **La cifra del 82 % no cumple la regla 4.**
  - Viene de un estudio de U.S. Bank de los 90 que se cita sin fuente primaria.
  - Queda "por verificar" y fuera del pitch hasta encontrar un origen confiable.
  - Las cifras con fuente ya están en la línea base: Atlassian 25 %, Panopto 42 % y Microsoft WTI.
- **El 05 recomendaba Lovable.** Si ahora construimos con código, hay que confirmar que el track No-Code lo acepta. Lovable también genera código, pero el jurado puede esperar una herramienta no-code.
  - **Pregunta para Juan:** ¿lo dijeron en el kickoff?
- **Cliente ideal.** El kit de prensa habla de "Fortune 100" y de un frente en hoteles. El plan Team apunta a equipos de 3–15 personas. Una pyme de ~45 personas con 1–2 personas en finanzas encaja en Team. Ojo con no venderla como Enterprise.

## 2. Brand kit y personajes

**Reglas estrictas (`brand-contract.json`, `FONTS.md`, README):**
- **Identidad Forest Floor:**
  - Fondo `#FBF9F6`, tarjetas `#F6F2EB`, bordes `#ECE6DB` y texto `#15140F`.
  - Un solo acento: musgo `#556746`, con hover `#3F4E34`.
- **Modo oscuro:** `#0B0A07`, con acento `#C8D0BD`.
- **Colores prohibidos:** azul, naranja, rosado, morado y violeta. Única excepción: los logos de terceros, como el correo, pueden llevar sus propios colores.
- **Teal = solo señal** ("signalOnlyColorFamilies"): para el momento de recuperación o hallazgo, nunca en etiquetas ni en texto.
- **Contraste mínimo:** 4,5:1.
- **Tipografía:**
  - Sin serifas.
  - Fuentes: Inter Tight (títulos, 600, tracking negativo), Inter (cuerpo) y JetBrains Mono (etiquetas en MAYÚSCULAS y metadatos).
  - Las fuentes con licencia (Söhne, Berkeley Mono) no hacen falta.
- **Confianza:** alta en musgo `#556746` y baja en dorado `#7D6224`. Error en `#9F4937`.
- **Íconos:** Phosphor.
- **Voz:** cálida, directa y específica. Sin hype, **sin signos de exclamación y sin rayas (—)**. El comprador es el héroe.
- **Principio de producto:** "el compañero redacta, tú envías".

**Personajes oficiales (`characters.json`):** Myko (agente principal, voz de Mycelium), Celia (Chief of Staff), Truffle (Ventas), Spore (Marketing), **Reishi (Finanzas, "Watches the books")**, Muscaria (Legal), Morel (Investigación, "con citas"), Cordy (Ingeniería), Mane (Datos), Chanterelle (Marca), Inkcap (Escritura), Enoki (Comunidad), Shiitake (Personas, incluye onboarding), **Maitake (Coach de vida y ejecutivo)**, Bolete (Operaciones) y Chaga (Salud). Además, **Amanita** (Seguridad y gobierno, "la capa bajo cada hongo").

**Recomendación:**
- **(a) Onboarding:** **Myko**. Es la voz oficial, aunque el onboarding sea de finanzas. Myko presenta a Reishi.
- **(b) Caja:** **Reishi**.
- **(c) Coach:** **Maitake**. Ya es el coach oficial y viene de `/journal` en ai-brain-starter. Copiamos su patrón "Truffle le avisa a Spore" como "Reishi le avisa a Maitake".
- **Gobierno y permisos:** **Amanita** como sello en la pantalla de permisos.
- **Bolete (Operaciones):** puede aparecer como el área que pide reparar la máquina.

## 3. Evaluación técnica de ai-brain-starter

**Lo que podemos reusar tal cual, como datos o patrones en la web:**
- **Bóveda Markdown con frontmatter tipado** (`templates/schemas/*.json`).
  - Los tipos `fact`, `decision`, `relationship` y `outcome` comparten un contrato: `provenance` (fuente: email, whatsapp, gdoc…), `confidence`, `last_verified`, `freshness_days` y `source_count`.
  - **Es exactamente nuestro "Confirmado / Probable / Contradictorio"** y nuestras citas a la fuente.
  - El inspector de bóveda puede mostrar archivos `.md` reales con ese esquema. Eso prueba viabilidad técnica con su propio código abierto.
- **Equipo vs. personal** (`for-teams/`). Ellos mismos describen el modelo: una bóveda personal con una carpeta de equipo que se sincroniza con una bóveda compartida, y la regla "decide permisos antes de meter al equipo". Encaja con "bóveda privada del dueño vs. compartida con Ventas/Operaciones".
- **"Onboarding con memoria institucional"** (`for-teams/team-workflows.md` §3). Es literalmente nuestro caso de persona nueva: "¿quién tiene la relación con ese proveedor?", con la respuesta citando la decisión y la reunión.
- **"Canonical Facts registry"** (§5). Una fuente única de cifras con detección de contradicciones. Es la base del caso de contradicciones entre fuentes.
- **Entrevista inicial** (`phases/phase-01-welcome.md`, skill `interview-me`). Primero el idioma, luego el modo (personal o unirse a equipo), y una hipótesis con nivel de confianza antes de preguntar. Sirve como guion de la entrevista adaptativa.
- **Coach** (`hooks/coach-auto-prescribe-on-journal.py`). Su regla está aprobada por su propio panel: **"auto-dispara el ANÁLISIS, nunca la ACCIÓN"**, y solo se activa con un evento, no molesta. Es justo el diseño del coach de caja.
- **`cierre-de-llamada`** (skill y repo público). Su flujo "un equipo, un workflow" es de transcripción a seguimiento, sin inventar datos. Es un buen modelo de tono y de alcance.

**Lo que es solo CLI o local y hay que simular:**
- Hooks de Claude Code, instalación por `bootstrap.sh`, Obsidian, extractores en Python (`vault-metadata-extract.py`, `vault-insight-engine.py`), sincronización con git y el panel de consejeros de `/journal`.
- En la web se simulan con datos precalculados:
  - el "mapeo" se anima sobre un JSON ya extraído;
  - las alertas del coach se disparan por reglas fijas sobre el dataset.

## 4. Propuesta técnica y crítica al roadmap

**Stack:**
- **Vite + React + TypeScript + Tailwind,** con los tokens de `mycelium-colors.css` importados tal cual.
- **Fuentes:** con `@fontsource` (Inter, Inter Tight, JetBrains Mono).
- **Íconos:** `@phosphor-icons/react`.
- **Rutas:** HashRouter, para evitar el 404 al recargar en hosting estático.
- **Datos:** en `data/*.json` con los `.md` de la bóveda como texto.
- **Despliegue:** **Vercel**, conectado al repo privado. Cada push genera un preview y no hace falta hacer público el repo antes.
- **Por qué no Next.js:** no lo necesitamos. No hay backend y Vite compila en segundos.

**Determinístico:** sí, totalmente de acuerdo.
- El flujo principal va con datos ricos y guionizados, sin API keys ni llamadas en vivo.
- El "modo IA en vivo" queda fuera del alcance. Exigiría una función serverless con una clave expuesta a costos, y no suma puntos que no dé un buen guion.
- **Multi-IA:** un selector visual (Claude / GPT / Gemini) que cambia el estilo de la respuesta pre-escrita. Ojo: Mycelium ya vende "tu propio plan de Claude o ChatGPT", así que esto **no es innovación nuestra**, es coherencia con su producto. No debe ser uno de los tres ganchos.

**Crítica honesta:**
1. **Demasiados diferenciadores.** Hoy suman 3 diferenciadores, 3 casos, un inspector y dos escenarios de coach. En 3 minutos de video caben un gancho y un recorrido.
   - Propongo un gancho: **"Reishi recuerda el dinero que nadie anotó"**. Es la caja real = facturado + prometido en correo/chat + lo que pide otra área.
   - El coach es el clímax de ese gancho, no un caso aparte.
2. **Recortes:**
   - Coach con **un solo escenario** (presión de caja + pedido de Operaciones). El superávit queda fuera.
   - Caso 3 como tarjeta estática.
   - Inspector de bóveda como panel lateral simple, que sí vale la pena.
   - Selector Multi-IA solo en el borrador de cobro.
3. **Desplegar antes.** Propongo dejar el esqueleto con la marca desplegado en Vercel el **sábado a las 10:00**, no a las 16:00. Así el riesgo de despliegue desaparece temprano y cada avance queda en la URL.
4. **El cuello de botella es el SPEC, no el código.** Con copy y datos cerrados, construyo las pantallas en ~6 h.
   - Propongo que, mientras Gemini escribe el SPEC esta noche, yo monte el esqueleto: tokens, fuentes, layout, componentes de tarjeta, chat y cita, y deploy vacío. No depende del SPEC.
   - Requiere el visto bueno de Juan, porque pidió no escribir código todavía.
5. **Grabación del video.** Grabar una versión de respaldo el **sábado en la noche** y no dejar todo para el domingo en la mañana.
6. **Ojo con el coach.** No puede sonar a asesoría financiera. Debe dar opciones con datos ("si pagas la reparación hoy, la caja del día 15 queda en X; si esperas al cobro de Y, queda en Z") y dejar que el dueño decida.

## 5. Lo que necesito en `SPEC.md` para construir sin adivinar

1. **Historia del recorrido** en una línea por pantalla, con duración objetivo (total ≤ 2:30 min dentro del video).
2. **Pantallas.** Para cada una:
   - Nombre.
   - Personaje que habla.
   - Copy exacto en un solo idioma (¿inglés o español?).
   - Botones y a qué pantalla lleva cada uno.
   - Estados: vacío, cargando y resultado.
3. **La empresa ficticia:**
   - Nombre, giro y tamaño.
   - Moneda (USD, sin país).
   - Fecha "de hoy" de la demo.
   - Personas: Martín y su equipo, con rol y área.
4. **Dataset completo y cuadrado.** Clientes, facturas (número, monto, emisión, vencimiento, estado), movimientos del banco, promesas de pago con texto del mensaje y fuente, gastos y proveedores, y el pedido de Operaciones.
   - Todas las cifras tienen que cuadrar entre sí.
   - Hay que marcar qué contradicción y qué alerta debe "encontrar" cada pantalla.
5. **Permisos:** qué bóveda ve cada rol (dueño, finanzas, ventas, operaciones) y qué se oculta, con el texto exacto de "existe, pero no tienes acceso".
6. **Los 3–5 archivos `.md` de la bóveda** que mostrará el inspector, con su frontmatter (`type`, `claim`, `provenance`, `confidence`, `last_verified`).
7. **El borrador de cobro** en las variantes del selector Multi-IA, si se mantiene.
8. **Qué queda fuera explícitamente,** para no construirlo.
9. **Idioma y si hay selector de idioma.** El sitio de Mycelium ya existe en español e inglés.
