# SPEC · Mycelium para Finanzas (Reto Mycelium · Hackathon 30X)

**Fuente única de verdad del producto.** Versión 2 (28 nov 2026): SPEC de Gemini + los 14 cambios aprobados por Juan + el módulo **Hoja de caja** + el **modo Crea tu empresa**. El registro de cambios está al final.

Construcción: Vite + React + TypeScript + Tailwind, tokens oficiales de `assets/mycelium-brand-kit/`, fuentes Inter Tight, Inter y JetBrains Mono, íconos Phosphor. Sin backend. Código en `prototipo/`.

La app tiene dos entradas:

1. **Demo guiada · Vela Industrial.** El recorrido de 2:30 para el video y el Demo Day (secciones 1 a 5).
2. **Crea tu empresa.** Un MVP donde cualquiera (un jurado, por ejemplo) arranca su propia empresa ficticia y ve cómo su flujo de caja se arma día a día (sección 7).

Las dos comparten el mismo motor: la **Hoja de caja** (sección 6) y la **bóveda** (sección 5).

---

## 0. Reglas innegociables

- **Idioma:** 100 % español. Sin selector de idioma.
- **Dispositivo:** desktop primero (1280 px o más, para grabar el video), con vista limpia en iPad horizontal y móvil.
- **Encuadre global:** prohibido nombrar países, leyes locales o software regional. Solo categorías: `Sistema contable`, `Extracto bancario`, `Correo`, `Chat del equipo`, `Carpeta compartida`, `CRM`. Moneda: `USD`.
- **Paleta Forest Floor (brand-contract.json):** fondo `#FBF9F6`, tarjetas `#F6F2EB`, bordes `#ECE6DB`, texto `#15140F`, texto secundario `#5E5A4F`. Acento único musgo `#556746` (hover `#3F4E34`, suave `#E3E6DD`). Estados: confirmado `#556746`, probable `#7D6224`, contradicción `#9F4937`. Contraste mínimo 4,5:1.
- **Teal solo para señal:** recuperación de memoria, hallazgo nuevo o vínculo entre fuentes (`#5EEAD4` decorativo, `#0A6E5A` si es texto). Nunca en texto de cuerpo ni etiquetas fijas.
- **Prohibido** azul, naranja, rosado, morado o violeta.
- **Voz:** cálida, directa y específica. El comprador es el héroe. Cero hype, **cero signos de exclamación** y **cero rayas largas** en toda la interfaz.
- **Cómo trabaja Mycelium (según su repositorio público `ai-brain-starter`):**
  - La verdad vive en la bóveda, no en la memoria del modelo. Toda afirmación cita su fuente.
  - El compañero redacta, tú envías. **El agente deja borradores y nunca envía**, ni siquiera con permiso.
  - Decide los permisos antes de meter al equipo.
  - Auto-dispara el análisis, nunca la acción.
  - Toda decisión se guarda con el resultado en blanco y se revisa después.
  - Entrevista: primero una hipótesis con su nivel de confianza, luego una pregunta a la vez, cada una con una respuesta sugerida.
- **Gancho:** "Reishi recuerda el dinero que nadie anotó."
- **Flujo determinístico:** datos precargados y cuadrados. Sin API keys ni llamadas en vivo.

---

## 1. Recorrido de la demo guiada (2:30 dentro del video de 3:00)

Barra superior con los 5 pasos (clicables para QA y Demo Day), botón **Hoja de caja** y botón **Ver bóveda**.

1. **Entrevista inicial (Onboarding 1/3)** · `0:25` · Myko plantea su hipótesis y confirma tres datos, uno a la vez.
2. **Fuentes y permisos (Onboarding 2/3)** · `0:25` · Se arranca desde el saldo de hoy, sin historial. Amanita define qué ve cada área.
3. **Briefing Día 1 · Hoja de caja (Onboarding 3/3)** · `0:30` · Reishi muestra la hoja que se armó sola, responde qué se paga la próxima semana y revela 3 hallazgos.
4. **Caso 1 · Cobro con memoria** · `0:35` · Contradicción de NortePack, nota de entrega encontrada, borrador del cobro.
5. **Caso 2 (clímax) · Coach de caja** · `0:35` · Bolete trae el pedido de planta, Maitake compara dos caminos y la decisión queda en la bóveda.

---

## 2. Empresa ficticia y equipo

- **Empresa:** Vela Industrial. Fabricación y distribución B2B de empaques técnicos. 42 personas; 4 usan Mycelium (encaja en el plan Team).
- **Moneda:** USD. **Momento de la demo:** lunes 16 de noviembre de 2026, 9:04 a. m.
- **Colchón mínimo de caja:** $10,000.

| Nombre | Rol | Área | En la demo |
| --- | --- | --- | --- |
| Martín Soler | Socio fundador y Director General | Dirección | Protagonista. Revisa la caja cada lunes. |
| Clara Méndez | Coordinadora Financiera | Finanzas | Registra facturas y recibe promesas por correo. |
| Diego Paredes | Líder Comercial | Ventas | Habla con clientes por chat; no avisó de un documento pendiente. |
| Sofía Ríos | Jefa de Planta | Operaciones | Pidió por correo reparar una máquina esta semana. |

Personajes oficiales (imágenes en `assets/mycelium-brand-kit/characters/`): **Myko** (guía), **Amanita** (seguridad y gobierno), **Reishi** (finanzas), **Bolete** (operaciones), **Maitake** (coach ejecutivo, sin dar asesoría financiera).

---

## 3. Dataset (cuadrado al dólar; no alterar montos)

### 3.1 Cuenta y extracto

- Cuenta: `Cuenta corriente principal` (extracto bancario en PDF o CSV, sin claves bancarias).
- Saldo al 05 nov: `$31,900`. Movimientos: 06 nov Industrias Faro `+$9,800` · 09 nov Polímeros Alfa `-$8,200` · 11 nov Empaques Delta `+$6,400` · 13 nov Cargas laborales `-$11,500`.
- **Saldo hoy, 16 nov: `$28,400`.**

### 3.2 Por cobrar (cartera `$39,200` · vencido `$30,700`)

| Factura | Cliente | Contacto | Monto | Emisión | Vence | Sistema contable | Lo que encuentra Reishi |
| --- | --- | --- | --- | --- | --- | --- | --- |
| FAC-1042 | NortePack | Laura Gómez (Compras) | $14,200 | 01 oct | 31 oct (16 días vencida) | Vencida, sin notas | **Contradicción.** Correo 05 nov: pagaría el 10 nov. Chat con Diego 12 nov: "No hemos liberado el pago porque nos falta la nota de entrega firmada del lote 4B". El PDF `Nota-Entrega-Lote-4B.pdf` ya está en Carpeta compartida desde el 14 nov. |
| FAC-1049 | Grupo Almena | Roberto Silva (Tesorería) | $11,600 | 12 oct | 11 nov (5 días vencida) | Vencida | **Probable.** Correo a Clara 13 nov: "Ya quedó programada en el lote de pagos del jueves 19 de noviembre". |
| FAC-1055 | Soluciones Boreal | Ana Ruiz (Finanzas) | $8,500 | 26 oct | 25 nov | Vigente | **Confirmado por historial:** paga el día exacto hace 6 meses. |
| FAC-1038 | Distribuidora Cima | Carlos Vera (Gerencia) | $4,900 | 25 sep | 25 oct (22 días vencida) | Vencida | **Sin señal:** dos correos sin respuesta desde el 02 nov. Excluida de la proyección. |

### 3.3 Pagos programados, 16 al 30 nov (total `$38,400`)

| Ref. | Categoría | Concepto | Monto | Fecha de pago | Periodo | Alerta |
| --- | --- | --- | --- | --- | --- | --- |
| PRV-408 | Compras a proveedores | Resinas del Norte (20 ton de resina) | $7,400 | vie 20 nov | Semana 1 | **Caso 3:** el contrato fija $6,200 hasta diciembre. Sobreprecio de $1,200 (+19,4 %). |
| OP-210 | Arriendo y servicios | Arriendo y servicios de planta | $6,500 | mié 25 nov | Semana 2 | Pago mensual. |
| PRV-412 | Transporte y fletes | Logística Vía Sur (fletes) | $2,500 | vie 27 nov | Semana 2 | Factura validada. |
| NOM-11B | Nómina | Nómina quincenal (42 personas) | $22,000 | lun 30 nov | Semana 2 | Crítico e inamovible. |

Periodos de la demo: **Semana 1 = 16 al 22 nov · Semana 2 = 23 al 30 nov** (la última semana del mes se extiende hasta el cierre del mes).

### 3.4 Pedido de Operaciones

Correo de Sofía Ríos, viernes 13 nov, 4:40 p. m., con `Cotizacion-Selladora-L2.pdf`: "Martín, la Selladora Térmica L2 ya perdió calibración dos veces esta semana. El técnico puede cambiar el módulo esta semana por $6,800 con pago contra entrega del repuesto. Si esperamos a diciembre corremos riesgo de parar la línea." **Monto: $6,800.**

### 3.5 Proyección (la calcula el motor; estas cifras son la prueba)

| Estado | Cierre semana 1 (22 nov) | Cierre semana 2 (30 nov) |
| --- | --- | --- |
| **Base** (sin reparación; NortePack en riesgo) | `28,400 + 11,600 - 7,400` = **$32,600** | `32,600 + 8,500 - 31,000` = **$10,100** |
| **Tras Pantalla 4** (NortePack probable, sin reparación) | `28,400 + 11,600 + 14,200 - 7,400` = **$46,800** | `46,800 + 8,500 - 31,000` = **$24,300** |
| **Escenario A** · pagar hoy, sin esperar a que NortePack confirme | `28,400 - 6,800 + 11,600 - 7,400` = **$25,800** | **$3,300** ($6,700 bajo el colchón; si Almena se atrasa, **-$8,300**) |
| **Escenario B** · pagar el jueves 19 cuando NortePack confirme | `28,400 + 11,600 + 14,200 - 6,800 - 7,400` = **$40,000** | **$17,500** ($7,500 sobre el colchón; **$18,700** si se corrige Resinas) |

Los $14,200 de NortePack se muestran siempre como **probables** (dorado) hasta que el dinero entra. Un borrador guardado no es dinero en el banco.

---

## 4. Pantallas de la demo

### Encabezado fijo

- Izquierda: lockup de Mycelium (`mycelium-lockup-light.svg`, la versión para fondo claro según el README del kit) + etiqueta mono `VELA INDUSTRIAL · FINANZAS`.
- Centro: pasos `1. Entrevista` · `2. Permisos` · `3. Día 1` · `4. Cobro` · `5. Coach`.
- Derecha: `Hoja de caja` y `Ver bóveda (4)`, que pasa a `(5)` al guardar la decisión.

### Pantalla 1 · Entrevista inicial

- Etiqueta: `9:04 A. M. · PRIMER DÍA` · Título: `Antes de conectar tus cuentas, entendamos tu negocio` · Personaje: Myko.
- Mensaje: "Hola Martín. Por tu correo y la estructura de Vela Industrial, asumo que lideras una operación B2B de unas 40 personas y que tu mayor prioridad semanal es proteger la caja. Confírmame tres datos, uno a la vez, para presentarte a Reishi con el contexto exacto."
- Insignia: `HIPÓTESIS INICIAL · CONFIANZA 85%`.
- **Tres preguntas en secuencia**, cada una con la respuesta sugerida ya marcada (`SUGERENCIA DE MYKO`). Al confirmar una, aparece la siguiente y la anterior queda como resumen:
  1. Tu rol principal: **Socio fundador / Dirección** · Dirección Financiera · Operaciones.
  2. Qué decisión te quita más tiempo los lunes: **Saber qué dinero entra y sale esta semana** · Revisar márgenes por proveedor · Aprobar gastos de otras áreas.
  3. Colchón mínimo en banco: $5,000 · **$10,000** · $20,000.
- Al terminar, la confianza sube a `CONFIANZA 98%`. Carga de 400 ms: `Guardando tu perfil inicial en la bóveda privada…`
- Botón: `Continuar a fuentes y permisos`.

### Pantalla 2 · Fuentes y permisos

- Etiqueta: `9:05 A. M. · FUENTES Y GOBIERNO` · Título: `Dónde vive tu caja y quién puede verla`.
- Myko: "No necesitas subir meses de historial para empezar. Tu hoja de caja arranca con el saldo de hoy y se completa sola a medida que llegan correos, facturas y extractos."
- **Modo de arranque:** `Arrancar desde hoy hacia adelante` (nota: "Sin historial obligatorio. Reishi arranca desde tu saldo de hoy, $28,400, y llena cada fila con los ingresos, costos y pagos que vayan entrando.") · **`Arrancar con saldo de hoy y fuentes activas`** (preseleccionada).
- **Fuentes** (toggle, `Conectado`): Sistema contable · Extracto bancario (PDF o CSV, sin claves bancarias) · Correo · Chat del equipo · Carpeta compartida.
- **Amanita:** "Soy Amanita. Antes de invitar a tu equipo, separamos tu bóveda privada de la bóveda compartida. Cada área recibe el contexto que necesita para trabajar, nunca tus saldos ni tu nómina."
- **Simulador por rol** (pestañas Martín, Clara, Diego, Sofía) con qué ve, qué queda oculto y una pregunta de prueba que muestra el mensaje de acceso negado:

| Rol | Ve | Oculto | Respuesta a un dato oculto |
| --- | --- | --- | --- |
| Martín (Dueño) | Todo: saldo, hoja de caja, nómina, cartera, promesas, contratos, márgenes y pedidos de otras áreas. | Nada. | `Acceso completo habilitado en bóveda privada.` |
| Clara (Finanzas) | Cartera, facturas de proveedores, promesas, hoja operativa y vencimientos. | Retiros de socios y notas privadas del dueño. | `Este registro existe en la bóveda privada de Dirección, pero tu rol no tiene acceso. Puedes solicitar autorización a Martín.` |
| Diego (Ventas) | Estado de pago de sus clientes y documentos faltantes. | Saldo, nómina, costos de proveedores y márgenes. | `Este dato financiero existe en la bóveda de Finanzas, pero tu rol de Ventas no tiene acceso. Reishi solo comparte alertas de cobro de tus cuentas.` |
| Sofía (Operaciones) | Estado de sus solicitudes y fechas aprobadas de compra. | Saldos, cartera, nómina y precios de venta. | `La proyección de caja existe en la bóveda privada de Finanzas, pero tu rol de Operaciones no tiene acceso. Recibirás respuesta cuando Dirección defina fecha.` |

- Carga de 1,2 s con pulso teal: `Construyendo tu hoja de caja desde el saldo de hoy ($28,400)…` → `Cruzando facturas, correos y chat del equipo…` → `Detectadas 3 señales que no estaban en el sistema contable.`
- Botón: `Construir mi hoja de caja`.

### Pantalla 3 · Briefing Día 1

- Etiqueta: `9:07 A. M. · BRIEFING DÍA 1` · Título: `Reishi recuerda el dinero que nadie anotó` · Personaje: Reishi.
- Mensaje: "Hola Martín, soy Reishi y cuido los libros. Sin pedirte meses de historial, armé tu hoja de caja desde el saldo de hoy ($28,400) con tus ingresos proyectados, costos y pagos programados. De esta hoja nacen tus alertas y tus respuestas."
- **4 indicadores:**
  1. `SALDO HOY (16 NOV)` **$28,400** · `Extracto bancario de hoy`.
  2. `PAGOS PROGRAMADOS (15 DÍAS)` **$38,400** · `Incluye nómina $22,000 el 30 nov`.
  3. `INGRESOS EN RIESGO` **$14,200** · `NortePack trabada por un documento`. Tras la Pantalla 4: **`$14,200 en trámite`** · `Borrador listo, falta confirmación` (dorado).
  4. `CIERRE PROYECTADO (30 NOV)` **$10,100** · `Al límite del colchón de $10,000` (dorado). Pasa a **$24,300 probable** tras la Pantalla 4 y a **$17,500 probable** tras la Pantalla 5.
- **Vista resumida de la hoja** (componente de la sección 6, pestaña Proyección semanal) con botón `Abrir hoja completa`.
- **Pregunta rápida:** `PREGÚNTALE A TU HOJA:` chip `¿Qué pagos tenemos programados para la siguiente semana?` Resalta las 3 filas de la semana 2 y responde: "Para la próxima semana (23 al 30 de noviembre) tienes 3 pagos programados por $31,000: arriendo y servicios el 25 nov ($6,500), Logística Vía Sur el 27 nov ($2,500) y nómina quincenal el 30 nov ($22,000). Fuente: hoja de caja, pestaña Pagos programados."
- Fila gris: `Distribuidora Cima · FAC-1038 · Excluida de la proyección: sin respuesta desde el 02 nov` (no suma ni resta).
- **Tres hallazgos:**
  1. `CONTRADICCIÓN ENTRE FUENTES` (rojo) + pulso teal `3 fuentes cruzadas` · **NortePack debe $14,200 desde hace 16 días por un documento olvidado** · "El sistema contable solo dice Vencida. En el chat de Ventas, la cliente avisó que espera la nota de entrega del lote 4B, y el PDF ya está en Carpeta compartida." · Botón `Resolver cobro con Reishi`.
  2. `ALERTA DE OPERACIONES · BOLETE` (dorado) · **Planta pidió reparar la Selladora L2 esta semana por $6,800** · "Sofía envió la cotización el viernes por correo. Si la pagas hoy sin esperar a que NortePack confirme, tu caja cierra noviembre en $3,300, por debajo del colchón." · Botón `Analizar decisión con Maitake`.
  3. `DESVÍO DE CONTRATO · CASO 3` (dorado) · **Resinas del Norte facturó $1,200 por encima del contrato** · "La factura PRV-408 llegó por $7,400 (se paga el 20 nov), pero el contrato vigente en Carpeta compartida fija $6,200 hasta diciembre (+19,4 %)." · Toggle `Marcar factura en revisión` → `En revisión con Clara · Ahorro potencial $1,200`.

### Pantalla 4 · Caso 1 · Cobro con memoria

- Etiqueta: `9:09 A. M. · CASO 1 · COBRO CON MEMORIA` · Título: `NortePack · Factura FAC-1042 ($14,200)` · Reishi: "Antes de escribirle a Laura, junté toda la historia real de esta factura. No hace falta interrumpir a Diego ni buscar el PDF a mano."
- **Línea de tiempo con fuente:** `01 OCT · SISTEMA CONTABLE` emisión, vence 31 oct, `Vencida (sin notas)` · `05 NOV · CORREO (CLARA)` "Programamos pago para el 10 de noviembre" · `12 NOV · CHAT DEL EQUIPO (DIEGO)` **contradicción** (pulso teal): "No hemos liberado el pago porque nos falta la nota de entrega firmada del lote 4B" · `14 NOV · CARPETA COMPARTIDA` `Nota-Entrega-Lote-4B.pdf` firmado por bodega.
- **Borrador** ("El compañero redacta, tú envías"):
  - `MEMORIA DE MYCELIUM · REDACTAR CON:` chips **Claude** (activo) · **ChatGPT**. Subtexto: `La memoria y las citas viven en Mycelium. Puedes usar tu propio plan de Claude o ChatGPT sin perder el contexto.`
  - Tonos (no imitan marcas): con Claude, **directo**; con ChatGPT, **estructurado**.
    - Directo: "Hola Laura. Te comparto adjunta la nota de entrega firmada del lote 4B que quedaba pendiente para liberar la factura FAC-1042 por $14,200 (vencida el 31 de octubre). Quedo atento a tu confirmación de fecha de pago para esta semana. Un saludo, Martín."
    - Estructurado: "Hola Laura, espero que estés bien. Para cerrar la factura FAC-1042 te dejo todo en un solo correo: 1. Adjunto la nota de entrega firmada del lote 4B. 2. Monto pendiente: $14,200, vencido el 31 de octubre. ¿Nos confirmas si entra en el lote de pagos del jueves 19 de noviembre? Saludos, Martín."
  - Para `laura.gomez@nortepack.com` · Asunto `Nota de entrega lote 4B y factura FAC-1042` · Adjunto verificado `Nota-Entrega-Lote-4B.pdf`.
- Botones: **`Guardar en mis borradores`** · `Copiar texto`.
- Resultado: `Borrador listo en tu correo con Nota-Entrega-Lote-4B.pdf adjunto. Cuando lo envíes, Reishi le hace seguimiento. Tu hoja marca +$14,200 como probable para esta semana.` La nota de NortePack en la bóveda pasa de **Contradicción** a **Probable**.
- Relevo (pulso teal): `Reishi le avisó a Maitake: con NortePack en trámite, ya puedes decidir cuándo aprobar la reparación de Operaciones.` Botón: `Ir al análisis con Maitake`.

### Pantalla 5 · Caso 2 · Coach de caja

- Etiqueta: `9:11 A. M. · CASO 2 · COACH ESTRATÉGICO` · Título: `Una decisión de planta vista desde tu caja`.
- `BOLETE · OPERACIONES`: "Sofía reportó que la Selladora Térmica L2 requiere cambio de módulo esta semana por $6,800 contra entrega. Sin el ajuste, existe riesgo de parada antes de fin de mes."
- `MAITAKE · COACH EJECUTIVO · ACTIVADO POR EVENTO DE CAJA`: "Reishi me compartió tu hoja de caja al 30 de noviembre junto con el pedido de planta. No voy a decidir por ti, pero aquí tienes los dos caminos con tus números exactos para que elijas con calma."
- **Escenario A · Pagar hoy, sin esperar a que NortePack confirme:** cierre 22 nov `$25,800` · cierre 30 nov **`$3,300`** (`$6,700 bajo tu colchón`) · "Si Grupo Almena se atrasa más del 30 nov, la caja cae a -$8,300 y no cubre la nómina." · Planta: "Máquina reparada el martes 17 nov."
- **Escenario B · Pagar cuando NortePack confirme (jueves 19 nov)** (borde musgo): cierre 22 nov `$40,000` · cierre 30 nov **`$17,500`** (`$7,500 sobre tu colchón`) · "Nómina de $22,000 cubierta aunque un cliente se retrase." · Planta: "Máquina reparada el viernes 20 nov, 3 días de espera gestionables."
- `APRENDIZAJE APLICADO · REGLA DE CAJA`: "Una regla práctica que usan muchas empresas B2B es no aprobar un gasto urgente antes de confirmar el ingreso que lo financia. Para tu empresa: compuertas de 72 horas, con la orden de trabajo autorizada y el pago condicionado a la confirmación escrita del cobro."
- Tarea con casilla: `Guardar la regla de compuerta y crear un recordatorio el jueves 19 nov: confirmar el ingreso de NortePack ($14,200) y liberar el pago de la Selladora L2 ($6,800) a Sofía.`
- Botones: `Guardar decisión y tarea en la bóveda` · `Volver al Día 1`.
- Resultado (pulso teal): `Decisión registrada en tu bóveda. El resultado queda en blanco y Maitake te lo pedirá el jueves 19 de noviembre.` `Ver bóveda (5)`. Botón `Inspeccionar la nueva nota`. La hoja agrega la fila `Selladora Térmica L2 · Operaciones · jue 19 nov · -$6,800`.

---

## 5. Inspector de bóveda (panel lateral)

Sigue el formato de notas tipadas de `ai-brain-starter` (`templates/schemas/`). Dos vistas: **legible** (etiquetas Contradicción, Probable, Confirmado, calculadas por la app) y **Markdown crudo** (solo campos reales del formato; `status` no es un campo).

- `provenance`: lista de objetos `{source_type, source_id, captured_at}`. Tipos del formato: `email`, `manual`. Extensiones genéricas para este prototipo (sin nombrar software): `accounting_system`, `bank_statement`, `team_chat`, `shared_folder`.
- `freshness_days`: cuántos días dura vigente la nota antes de pedir verificación. Promesa de pago 7 · factura y contrato 14 · pedido de planta 7 · decisión 30.
- Una nota vence cuando `last_verified + freshness_days` es anterior a hoy.

| # | Archivo | type | Etiqueta | claim | provenance | confidence | last_verified | freshness_days |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `finanzas/nortepack-fac-1042.md` | fact | Contradicción → Probable (tras P4) | Factura FAC-1042 de NortePack ($14,200) retenida por falta de la nota de entrega firmada del lote 4B, aunque el archivo ya existe en Carpeta compartida. | accounting_system, email, team_chat, shared_folder | 0.94 | 2026-11-16 | 14 |
| 2 | `finanzas/almena-promesa-pago.md` | fact | Probable | Grupo Almena confirmó por correo que FAC-1049 ($11,600) entra en el lote de pagos del jueves 19 de noviembre. | email, accounting_system | 0.82 | 2026-11-13 | 7 |
| 3 | `finanzas/resinas-sobreprecio-contrato.md` | fact | Contradicción | PRV-408 de Resinas del Norte llegó en $7,400 frente a los $6,200 del contrato vigente hasta diciembre (+$1,200). | accounting_system, shared_folder | 0.96 | 2026-11-16 | 14 |
| 4 | `operaciones/selladora-l2-reparacion.md` | relationship (`source_entity: Selladora Térmica L2`, `target_entity: Caja de noviembre`, `relationship_kind: depends_on`) | Confirmado | Sofía Ríos solicitó cambiar el módulo de la Selladora Térmica L2 por $6,800 contra entrega para evitar una parada de planta. | email | 0.98 | 2026-11-13 | 7 |
| 5 | `decisiones/2026-11-16-compuerta-selladora-l2.md` (al guardar) | decision (`decision_date: 2026-11-16`, `stakes: high`, `speed: deliberate`, `outcome:` vacío) | Confirmado + `NUEVA` | Martín eligió pagar la Selladora L2 ($6,800) el jueves 19 nov, cuando NortePack confirme ($14,200), para cerrar noviembre en $17,500, $7,500 sobre el colchón mínimo. | manual (Martín), claude-session (Maitake) | 1.00 | 2026-11-16 | 30 |

La nota 5 muestra: `Resultado: se completa el jueves 19 nov`.

---

## 6. Hoja de caja (módulo central)

Una hoja de cálculo dentro de la app, con aspecto de Google Sheets (cuadrícula, pestañas abajo, fila de encabezado fija, barra de fórmula con la **fuente** de la celda seleccionada). Se puede **descargar como .xlsx** para abrirla en Google Sheets o Excel. La estructura es la de un flujo de caja real de pyme, adaptado a empresa:

| Pestaña | Columnas | Qué hace |
| --- | --- | --- |
| **Tablero** | Indicador · Valor | Saldo total en cuentas, ingresos y egresos del mes, flujo neto, cierre proyectado, colchón, días con registro, cobertura de la hoja, egresos por categoría (presupuesto, ejecutado, disponible, % usado). |
| **Proyección semanal** | Concepto · una columna por semana (`Real` las cerradas, `En curso`, `Proyectado` las futuras) | Filas por categoría agrupadas en INGRESOS y EGRESOS, totales, saldo inicial y saldo de cierre por semana. Semanas cerradas: lo ejecutado. Semana en curso y futuras: ejecutado más lo programado. |
| **Movimientos** | Fecha · Cuenta · Tipo (Ingreso, Egreso, Transferencia) · Categoría · Descripción · Área · Entrada · Salida · Fuente | El libro diario. Una fila por cada entrada o salida real. Entrada o Salida, nunca las dos. |
| **Pagos programados** | Vence · Concepto · Categoría · Área · Tipo · Monto · Fecha de pago · Estado · Fuente | Todo pago o cobro con fecha conocida. Si vence sábado o domingo, se corre al lunes. Los periódicos generan su próxima fecha. |
| **Por cobrar** | Factura · Cliente · Monto · Emisión · Vence · Días vencida · Estado contable · Señal de Reishi · Fecha esperada · Entra en proyección | La cartera con la memoria que encontró Reishi. Solo entra en la proyección lo confirmado o probable. |
| **Cuentas** | Cuenta · Tipo · Saldo inicial · Entradas · Salidas · Saldo actual | Saldos calculados. |
| **Categorías** | Categoría · Tipo · Presupuesto mensual | Ingresos: Cobro a clientes, Anticipos de clientes, Préstamos recibidos, Otros ingresos. Egresos: Compras a proveedores, Nómina, Arriendo y servicios, Transporte y fletes, Impuestos y retenciones, Pago de préstamos, Bancarios y comisiones, Honorarios y servicios, Mantenimiento y reparaciones, Retiros del socio, Otros egresos. |
| **Cómo usar** | Texto | Reglas de la hoja en lenguaje simple. |

**Convención de colores (sin azul):** texto normal = dato capturado de una fuente; texto gris = cálculo; fondo dorado suave = celda por revisar; marca teal breve = fila recién agregada por Reishi. Cada fila capturada lleva su **fuente** (Extracto bancario, Correo, Sistema contable, Chat del equipo, Carpeta compartida, Manual).

**Cobertura de la hoja:** indicador de 0 a 100 % de qué tan completa está la foto de caja (cuentas con saldo, cobros esperados, pagos fijos, nómina, cartera, extracto reciente, proveedores). Le dice al usuario qué falta, una cosa a la vez.

---

## 7. Modo Crea tu empresa (MVP)

**Idea:** nadie se sienta horas a cargar su información financiera. El flujo de caja se arma **desde el día en que creas tu usuario**, con dos minutos al día: Reishi pregunta por ingresos y gastos, el usuario responde, sube un extracto un día, una factura otro, y la hoja va cobrando sentido en unos días. Con el tiempo, el usuario entiende cómo conectar más fuentes.

1. **Crear empresa:** nombre, a qué se dedica, colchón mínimo y una cuenta con su saldo de hoy. La hoja nace con una sola fila: el saldo.
2. **Ritual diario de Reishi** (una a tres preguntas por día, cada una con sugerencia, como hace Mycelium):
   - Día 1: saldo y cuentas · ¿esperas algún cobro esta semana?
   - Día 2: pagos fijos del mes (arriendo, nómina, servicios) → Pagos programados periódicos.
   - Día 3: facturas por cobrar → Por cobrar.
   - Día 4: pega tu extracto (CSV o texto copiado del banco) → Movimientos categorizados por reglas.
   - Día 5: facturas de proveedores por pagar.
   - Día 6: revisa tu proyección y define tu colchón.
   - Día 7: resumen de la semana y qué falta para la cobertura completa.
3. **Captura sin fricción:** formularios cortos y una frase rápida (`cobro 1200 Acme 3 dic`, `pago arriendo 2500 cada mes el 5`) que la app interpreta con reglas, sin IA en vivo, y siempre muestra lo que entendió antes de guardar.
4. **Reloj simulado:** como un jurado no tiene una semana, el botón `Pasar al día siguiente` avanza el calendario y trae la siguiente pregunta. También `Llenar con un ejemplo` para ver una semana completa en un clic.
5. **Bóveda viva:** cada dato capturado crea su nota con `provenance` `manual` o `bank_statement`, confianza y vigencia.
6. **Alertas deterministas:** cierre proyectado bajo el colchón, pago grande sin ingreso confirmado, factura vencida sin señal, nota vencida.
7. **Guardado local** en el navegador, `Descargar hoja (.xlsx)` y `Borrar mi empresa`.

Fuera de alcance del MVP: crear el archivo directamente en la cuenta de Google del usuario (requiere OAuth), conexiones bancarias reales e IA en vivo.

---

## 7b. Rediseño (28 nov, pedido por Juan): fricción cero por historia

El modo Crea tu empresa pasa a ser **Cuéntame tu empresa**:

1. **Historia.** Un campo grande con micrófono: la persona cuenta su negocio por voz o texto (qué hace, cuánto vende, clientes y cómo pagan, gastos fijos, saldo, deudas). Nada es obligatorio.
2. **Esto entendí.** Reishi muestra lo que extrajo (empresa, saldo, ingresos, gastos, lo que le deben y lo que debe) y lo que le falta saber, sin bloquear. Se puede corregir un monto o quitar un ítem.
3. **Flujo proyectado.** Cada cliente y gasto recurrente se proyecta como estimado (dorado, "probable"); las ventas que no se asignaron a un cliente van como "Otras ventas" semanales.
4. **Cuéntame tu día.** Diario por voz o texto: Reishi lo convierte en movimientos reales, cobros, pagos, ajuste de saldo o notas, y la persona confirma antes de guardar. Un pago real de un cliente estimado reemplaza el estimado aunque el monto difiera.
5. **Un toque y listo.** Lo que debía pasar y no se ha visto en el banco se pregunta con "Sí, entró" o "Todavía no".
6. **Ideas claras.** Tendencia a 8 semanas, semana más apretada, dependencia de un cliente, margen mensual y cuánto de la proyección ya es real.
7. **Subir el extracto en PDF o CSV.** El archivo se lee en el navegador (no se envía a ningún lado): se reconstruyen las líneas del PDF, se toma la fecha del inicio y los montos del final, y si hay columna de saldo el signo sale de cómo cambia el saldo. Lo leído aparece como texto editable con vista previa y nada se registra sin confirmar. Un PDF escaneado (imagen) se avisa y se pide el CSV.
8. **Pregúntale a Reishi** (solo en claude.ai) y **modo detallado** (formularios, extractos y frase rápida) para quien quiere control fino.

Dentro de claude.ai (artefacto) se usa Claude para interpretar la historia y el diario, el dictado de claude.ai para la voz y su capacidad de descargas para el .xlsx. Fuera de claude.ai (Vercel) la voz usa el reconocimiento del navegador (Chrome) y la interpretación usa reglas.

## 7c. Hacia dónde va (28 nov, pedido por Juan)

El cliente siempre sabe en qué punto del camino va y hacia dónde se dirige el sistema: de contar su empresa por voz a tener a Reishi como centro de operaciones y decisiones.

- **Tu camino** (tarjeta en el tablero): porcentaje del camino, nivel actual de 6, siguiente paso concreto y lo que gana al completarlo. Reishi avisa en el chat cada vez que sube de nivel.
- **Los 6 niveles**: 1 Te escucho (día 1, historia por voz) · 2 Tu caja real (semana 1, 5 días contando el día) · 3 Tu banco conciliado (semanas 2 a 4, extracto) · 4 Tus fuentes conectadas (mes 2, correo, sistema contable, chat, carpeta) · 5 Tu equipo en el mismo cerebro (mes 3, áreas con permisos) · 6 Tu centro de decisiones (mes 6, escenarios y memoria de decisiones). En el prototipo, conectar fuentes e invitar áreas es simulado.
- **Pantalla Hacia dónde va** (`#/vision`), para los últimos 30 segundos del pitch: la escalera de 6 niveles, el mapa "un solo cerebro" (Reishi en el centro con Truffle, Bolete, Shiitake, Muscaria, Celia y Amanita) y los rituales diario, semanal y mensual. Se llega desde Inicio, desde el tablero y al final de la Pantalla 5.

## 8. Fuera de alcance

Autenticación y base de datos remota; Open Banking, OAuth con correo o chat, llamadas a modelos en vivo; segundo escenario del coach (excedente de caja); flujo completo del Caso 3 (queda como tarjeta con toggle); modo oscuro; edición libre de celdas en la demo guiada (en el MVP se edita por formularios).

---

## 9. Plan de recorte (si a las 6 a. m. del domingo no voy al día)

En este orden, avisando a Juan antes: (a) simulador de permisos → tabla fija; (b) quitar selector de modelo; (c) quitar vista Markdown crudo. El modo Crea tu empresa se entrega en la versión que esté estable; la demo guiada tiene prioridad.

---

## Registro de cambios sobre el SPEC de Gemini

1. Escenario B: pago jueves 19, reparación viernes 20 (el 20 de noviembre de 2026 es viernes).
2. Nota 5: "$17,500, $7,500 sobre el colchón".
3. NortePack como probable tras el borrador; indicador "$14,200 en trámite".
4. Escenarios renombrados: A "sin esperar a que NortePack confirme" (Almena también es probable, así que "solo lo confirmado" no era exacto), B "cuando NortePack confirme".
5. "Guardar en mis borradores" en lugar de enviar.
6. Selector de modelo: solo Claude y ChatGPT, con dos tonos.
7. Distribuidora Cima como fila excluida.
8. Frase de Maitake sin afirmación sin fuente.
9. `provenance` como objetos con tipos del formato.
10. `freshness_days` como vigencia.
11. `status` fuera del Markdown crudo.
12. Nota 5 con `decision_date`, `stakes` y `outcome` vacío; NortePack pasa a Probable tras P4.
13. Entrevista: una pregunta a la vez con sugerencia.
14. Plan de recorte aprobado.
15. Nuevo: módulo Hoja de caja (sección 6) y modo Crea tu empresa (sección 7), pedidos por Juan.
16. Fechas de pago movidas a días hábiles para respetar la regla de fin de semana de la hoja: Resinas del 22 nov (domingo) al vie 20 nov, Logística del 28 nov (sábado) al vie 27 nov. Ninguna cifra cambia.
