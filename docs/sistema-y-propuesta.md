# Mycelium para Finanzas: el sistema y la propuesta

**Reto Mycelium (no code) · Hackathon 30X, 3.ª edición · Entrega: domingo 29 nov 2026, 12:00 (UTC-5)**

Documento para revisión cruzada (Claude, Gemini y Juan). Explica qué presentamos, qué problema resolvemos, cómo funciona el sistema por dentro y por qué vale la pena implementarlo. Al final hay una lista de lo que debe confirmar cada revisor.

Fuentes de verdad en el repositorio: `SPEC.md` (producto y prototipo), `docs/linea-base.md` (qué pide el reto y cifras con fuente) y `prototipo/` (código). Si este documento choca con ellos, mandan ellos.

---

## 1. Resumen en 30 segundos

- **Propósito.** Que el dueño de una pyme sepa, cada lunes, cuánto dinero tendrá de verdad y qué decisión tomar, sin perseguir a nadie ni cargar meses de historial.
- **Problema.** El dinero de una empresa vive repartido entre el sistema contable, el correo, el chat del equipo y una carpeta compartida. Lo que una fuente sabe, las otras no. Así se pierden cobros, se aprueban gastos sin caja y la información depende de quien la recuerde.
- **Solución.** Reishi, el compañero de finanzas de Mycelium, arma una **hoja de caja con memoria**: proyecta semana a semana, cita de dónde sale cada número, detecta cuando dos fuentes se contradicen y redacta la acción para que la persona solo apruebe. Empieza con algo tan simple como contar la empresa por voz.
- **Por qué vale la pena.** La caja es el punto donde se cruzan todas las áreas, así que es la mejor puerta de entrada para que Mycelium se vuelva el centro de operaciones y decisiones de la empresa. Se construye sobre lo que Mycelium ya tiene (Reishi, Amanita, Bolete, Maitake, el plan Team y su bóveda de notas tipadas) y sigue sus propios principios.
- **Gancho del pitch:** *"Reishi recuerda el dinero que nadie anotó."*

---

## 2. El problema que resolvemos

### 2.1 El problema del sponsor
Mycelium planteó el problema de la información regada y la gente interrumpiendo a otros para encontrarla. En finanzas ese problema tiene un costo directo y visible: **dinero**.

### 2.2 Cómo se ve en una pyme real (ejemplo de la demo)
Martín dirige una empresa B2B de 42 personas. Cada lunes revisa la caja. Su sistema contable dice que el cliente NortePack debe $14,200 y que la factura está "vencida, sin notas". Lo que el sistema no sabe:

- Por **correo**, la cliente prometió pagar el 10 de noviembre.
- Dos días después, por **chat**, le escribió al vendedor que no pagaría porque le faltaba la nota de entrega firmada del lote 4B.
- La nota de entrega **ya estaba** en la carpeta compartida, firmada por bodega.

Nadie conectó las tres cosas. Hay $14,200 trabados por un PDF que ya existía. Mientras tanto, planta pide $6,800 para reparar una máquina y Martín está a punto de aprobarlo sin saber que, si lo paga hoy, la caja cierra el mes por debajo de su colchón antes de la nómina.

### 2.3 Cifras que respaldan el problema (solo estas entran al pitch)
| Cifra | Fuente |
| --- | --- |
| Más del 25 % de la semana laboral se va buscando información, y el 72 % tiene que preguntarle a alguien | Atlassian, *State of Teams* 2025 |
| El 42 % del conocimiento institucional lo tiene una sola persona | Panopto |
| Una interrupción cada 2 minutos en la jornada | Microsoft, *Work Trend Index* 2025 |
| 23 minutos para retomar una tarea después de una interrupción | Gloria Mark, UC Irvine |
| Reemplazar a un empleado cuesta entre 0,5 y 2 veces su salario anual | Gallup |

Cualquier otra cifra se marca "por verificar" y no se dice en el pitch.

---

## 3. Nuestra propuesta: Reishi para Finanzas

### 3.1 Qué es
Una extensión del producto Mycelium para el área de **Finanzas**, enfocada en **caja y cobranza**. No es un producto nuevo ni una marca nueva: usa los compañeros oficiales de Mycelium con sus roles.

| Compañero | Rol en la propuesta |
| --- | --- |
| **Myko** | Guía el onboarding: hipótesis y tres preguntas |
| **Amanita** | Permisos: qué ve cada área antes de invitar al equipo |
| **Reishi** | Finanzas: hoja de caja, contradicciones, borradores de cobro, diario |
| **Bolete** | Operaciones: trae el pedido de planta como gasto por decidir |
| **Maitake** | Coach ejecutivo: compara escenarios sin decidir por la persona |

### 3.2 Principios de Mycelium que respetamos (tomados de su repositorio público `ai-brain-starter`)
1. **La verdad vive en la bóveda, no en la memoria del modelo.** Toda afirmación cita su fuente, su confianza y hasta cuándo es vigente.
2. **El compañero redacta, tú envías.** Ningún agente envía nada; deja borradores.
3. **Decide los permisos antes de meter al equipo.**
4. **Auto-dispara el análisis, nunca la acción.**
5. **Toda decisión se guarda con el resultado en blanco** y se revisa después para aprender.
6. **Entrevista con hipótesis:** primero lo que el sistema cree, con su nivel de confianza; luego una pregunta a la vez, con respuesta sugerida.

### 3.3 Las tres ideas que nos diferencian
1. **Contradicciones entre fuentes.** Un buscador encuentra documentos; una memoria nota que no coinciden.
2. **Lo probable no es caja.** Un cobro en trámite se muestra como probable (dorado) hasta que el dinero entra. Nunca se cuenta un correo enviado como plata en el banco.
3. **Fricción cero.** No se pide historial. La hoja nace con el saldo de hoy y una historia contada por voz, y se completa sola con el uso diario.

---

## 4. Por qué Finanzas y por qué la caja

| Criterio | Por qué Finanzas gana |
| --- | --- |
| Impacto | El valor se mide en dinero y días de caja; le duele al dueño, que es quien compra |
| Innovación | Cruza fuentes estructuradas (sistema contable, banco) y no estructuradas (correo, chat) |
| Diferenciación | La mayoría de equipos elegirá ventas; finanzas es menos obvia |
| Encaje con Mycelium | Reishi ya existe ("watches the books") |
| Puerta de entrada | La caja es donde todas las áreas se cruzan: ventas trae ingresos, operaciones trae gastos, personas trae nómina |

---

## 5. Qué presentamos: la demo guiada

**Empresa ficticia:** Vela Industrial, empaques técnicos B2B, 42 personas (4 usan Mycelium, plan Team). **Momento:** lunes 16 de noviembre de 2026, 9:04 a. m. **Colchón mínimo de caja:** $10,000. Todo es inventado.

Personas: Martín Soler (dueño, protagonista), Clara Méndez (finanzas), Diego Paredes (ventas), Sofía Ríos (planta).

La demo tiene 5 pantallas, una barra de pasos para saltar entre ellas, la **hoja de caja** y la **bóveda** disponibles en todo momento.

### Pantalla 1 · Entrevista inicial (onboarding 1/3)
- Myko plantea su **hipótesis** ("lideras una operación B2B de unas 40 personas y tu prioridad es proteger la caja") con **confianza 85 %**.
- Tres preguntas **una a la vez**, cada una con la respuesta sugerida ya marcada: rol, qué decisión le quita más tiempo los lunes y colchón mínimo ($10,000).
- Al terminar, la confianza sube a **98 %** y el perfil se guarda en la bóveda privada.

### Pantalla 2 · Fuentes y permisos (onboarding 2/3)
- **Arranque sin historial:** desde el saldo de hoy ($28,400) o con fuentes activas.
- **Cinco fuentes** con interruptor: sistema contable, extracto bancario (sin claves bancarias), correo, chat del equipo y carpeta compartida.
- **Amanita y el simulador de permisos:** se elige un rol y se hace una pregunta de prueba. Martín ve todo; Clara no ve retiros de socios; Diego (ventas) no ve saldos ni márgenes; Sofía (operaciones) no ve la proyección de caja. Cada uno recibe un mensaje exacto de acceso negado que explica que el dato existe pero su rol no lo ve.
- Al construir la hoja aparece la señal: "Detectadas 3 señales que no estaban en el sistema contable".

### Pantalla 3 · Briefing del día 1 (onboarding 3/3)
- **4 indicadores:** saldo hoy **$28,400**, pagos programados en 15 días **$38,400** (incluye nómina de $22,000), ingresos en riesgo **$14,200**, cierre proyectado al 30 nov **$10,100** ("al límite del colchón").
- **Hoja de caja resumida** de dos semanas, con lo tachado que no entra en la proyección (NortePack en riesgo, Distribuidora Cima sin señal).
- **"Pregúntale a tu hoja":** "¿Qué pagos tenemos programados para la siguiente semana?" resalta 3 filas y responde $31,000 con su fuente.
- **Tres hallazgos:**
  1. *Contradicción entre fuentes:* NortePack debe $14,200 por un documento olvidado.
  2. *Alerta de operaciones (Bolete):* planta pide $6,800; si se paga hoy sin esperar a NortePack, la caja cierra el mes en $3,300.
  3. *Desvío de contrato (caso 3, ligero):* Resinas del Norte facturó $7,400 cuando el contrato fija $6,200 (+$1,200).
- Un contador de **dinero encontrado**: $14,200 trabados + $1,200 de sobreprecio.

### Pantalla 4 · Caso 1: cobro con memoria
- **Línea de tiempo con fuente:** 01 oct sistema contable (emisión) · 05 nov correo (promesa de pago) · 12 nov chat (la contradicción, con señal teal) · 14 nov carpeta compartida (el PDF existe).
- **Borrador listo** para Laura de NortePack, con la nota de entrega adjunta y verificada. Selector **Claude / ChatGPT**: la memoria vive en Mycelium y se puede usar el plan de IA propio sin perder contexto (cambia el tono: directo o estructurado).
- Botón **"Guardar en mis borradores"** (nunca "enviar"). Resultado: la hoja marca +$14,200 como **probable** y Reishi le avisa a Maitake.
- De vuelta en la Pantalla 3: "$14,200 en trámite" y cierre **$24,300 probable**, con una línea que explica qué movió el número.

### Pantalla 5 · Caso 2 (clímax): coach de caja
- Bolete trae el pedido de planta. Maitake, activado por el evento de caja, dice: "No voy a decidir por ti, pero aquí tienes los dos caminos con tus números exactos".
- **Escenario A · pagar hoy, sin esperar a NortePack:** cierre semana 1 $25,800; cierre 30 nov **$3,300**, $6,700 bajo el colchón; si Grupo Almena se atrasa, **-$8,300** y no alcanza la nómina.
- **Escenario B · pagar el jueves 19 cuando NortePack confirme:** cierre semana 1 $40,000; cierre 30 nov **$17,500**, $7,500 sobre el colchón; **$18,700** si se corrige el sobreprecio de Resinas. Máquina reparada el viernes 20.
- **Regla aprendida:** compuertas de 72 horas, con la orden de trabajo autorizada y el pago condicionado a la confirmación escrita del cobro.
- Al guardar: la bóveda pasa de **4 a 5 notas**; la nueva decisión queda con el **resultado en blanco** y Maitake lo pedirá el jueves 19. La hoja agrega la Selladora L2 por -$6,800.

### Hoja de caja y bóveda (siempre disponibles)
- **Hoja de caja** con aspecto de hoja de cálculo y 8 pestañas: Tablero, Proyección semanal, Movimientos, Pagos programados, Por cobrar, Cuentas, Categorías y Cómo usar. Al tocar una celda, la **barra de fórmula muestra de qué fuente salió el dato**. Se descarga como **.xlsx** para abrirla en Google Sheets o Excel.
- **Bóveda** con vista legible y **Markdown crudo** en el formato real de notas de Mycelium (`type`, `claim`, `provenance`, `confidence`, `last_verified`, `freshness_days`, `source_count`). Las notas muestran quién puede verlas.

### Las cifras de la demo cuadran al dólar
| Estado | Cierre 22 nov | Cierre 30 nov |
| --- | --- | --- |
| Base | $32,600 | $10,100 |
| Tras guardar el cobro a NortePack | $46,800 | $24,300 (probable) |
| Escenario A | $25,800 | $3,300 (-$8,300 si Almena se atrasa) |
| Escenario B | $40,000 | $17,500 ($18,700 con Resinas corregido) |

Ninguna cifra está escrita a mano en las pantallas: todas las calcula el motor de caja a partir de los datos de la empresa, y una prueba automática verifica cada una.

---

## 6. Qué presentamos: "Cuéntame tu empresa" (el MVP)

Es el modo donde cualquier persona, un jurado por ejemplo, prueba el producto con su propia empresa ficticia.

1. **Cuéntame tu historia.** Un campo grande con el botón **"Contarlo con mi voz"**. La persona habla un par de minutos sobre qué hace la empresa, cuánto vende, sus clientes y cómo pagan, sus gastos fijos, cuánto tiene en el banco y quién le debe. Nada es obligatorio. Hay una historia de ejemplo de un clic.
2. **Esto entendí.** Reishi muestra lo que extrajo (empresa, saldo, ingresos por cliente con frecuencia y plazo, gastos con día y categoría, facturas por cobrar y deudas) y lo que le falta saber. Se puede corregir un monto o quitar un ítem.
3. **Flujo de caja proyectado.** Cada cliente y gasto recurrente se proyecta como estimado; lo vendido sin cliente asignado va como "Otras ventas" semanales. El colchón se sugiere a partir de la nómina.
4. **Cuéntame tu día.** Por voz o texto: "hoy me pagó Café Central 950, pagué la luz 180 y tengo en el banco 10.300". Reishi propone qué anotar y la persona confirma. Lo real reemplaza al estimado aunque el monto difiera. Si el saldo no cuadra con el banco, agrega un ajuste y lo explica.
5. **Un toque y listo.** Lo que debía pasar y no se ha visto en el banco se pregunta con "Sí, entró" o "Todavía no". Un cobro con más de 3 días de atraso sale de la proyección.
6. **Ideas claras.** Hacia dónde va la caja en 8 semanas, la semana más apretada, cuánto depende el negocio de un solo cliente, cuánto queda al mes y cuánto de la proyección ya es real.
7. **Pregúntale a Reishi** (dentro de claude.ai): preguntas libres como "¿puedo contratar a alguien más?", respondidas con los números de la hoja y sin dar asesoría financiera.
8. **Modo detallado** (plegado): formularios, pegar extracto bancario y frase rápida para quien quiere control fino.
9. **Pasar al día siguiente:** como un jurado no tiene una semana, un botón simula el paso de los días.

Lo creado se guarda en el navegador de la persona; nada sale de ahí.

---

## 7. Hacia dónde va: el centro de operaciones y decisiones

El cliente siempre sabe en qué punto del camino va. La tarjeta **"Tu camino"** del tablero muestra el porcentaje recorrido, el nivel actual, el siguiente paso concreto y lo que gana al darlo. Reishi avisa cada vez que sube de nivel.

| Nivel | Cuándo | Qué hace la persona | Qué gana |
| --- | --- | --- | --- |
| 1. Te escucho | Día 1 | Cuenta su empresa por voz | Flujo de caja proyectado en minutos |
| 2. Tu caja real | Semana 1 | Dos minutos al día | Lo estimado se vuelve real |
| 3. Tu banco conciliado | Semanas 2 a 4 | Reenvía el extracto | Conciliación sin teclear |
| 4. Tus fuentes conectadas | Mes 2 | Conecta correo, sistema contable, chat y carpeta | Reishi encuentra el dinero que nadie anotó |
| 5. Tu equipo en el mismo cerebro | Mes 3 | Invita áreas con permisos | Cada área con su contexto, nadie ve los saldos |
| 6. Tu centro de decisiones | Mes 6 | Decide con escenarios | Memoria de qué funcionó, cierre de mes, paquete para crédito |

La pantalla **"Hacia dónde va"** (para el cierre del pitch) muestra esta escalera, el mapa **"un solo cerebro"** (Reishi en el centro con Truffle de ventas, Bolete de operaciones, Shiitake de personas, Muscaria de legal, Celia de jefa de gabinete y Amanita de permisos) y los **rituales**: cada día, cada lunes, cada viernes y cada mes.

Mensaje: **empieza con tu voz y termina siendo el centro de operaciones de tu empresa.**

---

## 8. Cómo funciona por dentro

### 8.1 Arquitectura
Aplicación web estática (Vite + React + TypeScript + Tailwind), sin backend ni claves. Se publica en dos lugares:

| Dónde | Para qué | Voz | Interpretación de historias y del diario |
| --- | --- | --- | --- |
| **Vercel** (URL pública) | El jurado, sin cuenta | Micrófono del navegador (Chrome) | Reglas deterministas |
| **Artefacto de claude.ai** | Demo en vivo de Juan | Dictado de claude.ai | Claude, con la cuenta de quien lo usa |

Si Claude no está disponible o el usuario no da permiso, la app usa las reglas sin romperse.

### 8.2 Motor de caja
- **Saldos:** cuentas con saldo inicial y fecha; movimientos reales hasta hoy.
- **Proyección encadenada por semanas:** el saldo final de una semana es el inicial de la siguiente. Semanas cerradas muestran lo real; la semana en curso y las futuras suman lo programado.
- **Certeza de cada flujo futuro:** confirmado, probable, en riesgo o excluido. Solo confirmado y probable entran en la proyección.
- **Pagos periódicos** (mensual, quincenal, semanal) que conservan el día del mes; si caen sábado o domingo se corren al lunes.
- **Conciliación:** un movimiento real marca como pagado el programado que coincide por monto o, para estimados, por nombre y fecha cercana, para no contar nada dos veces.

### 8.3 Hoja de caja
Las 8 pestañas se construyen como tablas puras; las mismas tablas alimentan la pantalla y el archivo .xlsx. Cada celda conserva su fuente. Convención de color sin azules: texto normal para datos de una fuente, gris para cálculos, dorado para lo probable o por revisar, teal breve para lo recién agregado y tachado para lo que no entra en la proyección.

### 8.4 Bóveda
Notas tipadas con el esquema público de Mycelium. La etiqueta legible (Contradicción, Probable, Confirmado) la calcula la app y no se escribe en el Markdown. `freshness_days` es la vigencia (una promesa de pago dura 7 días; un contrato, 14; una decisión, 30). Cada nota guarda qué áreas pueden verla.

### 8.5 Inteligencia artificial
- **Historia:** se le pide a Claude un JSON con empresa, saldo, ingresos, gastos, deudas, faltantes y resumen; la app valida y limpia cada campo antes de usarlo.
- **Diario:** Claude devuelve acciones (movimiento, cobro, pago, saldo, nota) con el contexto de la empresa; la persona confirma antes de guardar.
- **Respaldo sin IA:** reglas que entienden montos hablados ("38 mil", "9.500", "2.5k"), fechas ("20 de diciembre", "el viernes", "fin de mes"), frecuencias y verbos en pasado (pagué, cobré) como movimientos reales.

### 8.6 Datos
Todo es ficticio: Vela Industrial y su equipo, clientes (NortePack, Grupo Almena, Soluciones Boreal, Distribuidora Cima), proveedores y montos; y la Panadería La Espiga de la historia de ejemplo. Moneda USD. Ningún país, ley local ni software regional.

---

## 9. Cómo responde a los criterios del jurado

| Criterio | Peso | Cómo lo cumplimos |
| --- | --- | --- |
| Impacto | 30 % | Un caso concreto con dinero: $14,200 destrabados en minutos y una decisión de $6,800 que evita quedar bajo el colchón antes de la nómina |
| Innovación | 20 % | Contradicciones entre fuentes, "lo probable no es caja", hoja que se arma sola y onboarding por voz; va mucho más allá de un chat que busca documentos |
| Viabilidad técnica | 20 % | Flujo de punta a punta, motor con 319 pruebas automáticas, recorrido con 65 verificaciones, formato real de notas de Mycelium |
| Viabilidad de implementación | 20 % | Se construye sobre Reishi, Amanita, Bolete, Maitake, el plan Team y la bóveda que Mycelium ya tiene; respeta sus principios |
| Presentación | 10 % | Una historia (Martín un lunes), un gancho y una visión clara en 3 minutos |

## 10. Cómo cubre cada entregable del reto

| Entregable | Dónde |
| --- | --- |
| Elección de área | Finanzas: caja y cobranza |
| Onboarding: entrevista inicial | Pantalla 1 y "Cuéntame tu empresa" |
| Onboarding: mapeo de fuentes | Pantalla 2 |
| Onboarding: día 1 | Pantalla 3 |
| 3 casos de uso diarios | Cobro con memoria, coach de caja, desvío de contrato; más el diario |
| Prototipo navegable | Demo guiada + modo empresa + visión |
| Pitch | Video de 2:45 (guion en la sección 11) |
| Gobernanza entre áreas (sugerido) | Simulador de permisos con Amanita |
| Construye en Público (extra) | Pendiente |

---

## 11. Guion del video (2:45, ajustado con la revisión de Gemini)

El límite es 3 minutos. Apuntamos a **2:45** para dejar 15 segundos de margen al hablar y hacer clic. Tres momentos visuales suben puntaje en viabilidad técnica e innovación: la descarga del .xlsx, el selector Claude / ChatGPT y la bóveda pasando de 4 a 5 notas.

| Tiempo | Pantalla | Qué se muestra | Qué se dice |
| --- | --- | --- | --- |
| 0:00–0:20 | Inicio | El gancho en pantalla | "La verdad sobre el dinero de una empresa vive en lugares que no se hablan: el sistema contable, el correo, el chat. Más del 25 % de la semana se va buscando información. Reishi recuerda el dinero que nadie anotó." |
| 0:20–0:35 | Pantalla 1 | Confianza 85 % → tres clics → 98 % | "Myko no interroga: plantea una hipótesis y confirma tres datos." |
| 0:35–0:50 | Pantalla 2 | Pestaña Diego (Ventas) → pregunta de prueba → acceso negado | "Arrancamos desde el saldo de hoy, sin historial. Y antes de invitar al equipo, Amanita decide quién ve qué: ventas no ve los saldos." |
| 0:50–1:20 | Pantalla 3 | Indicadores → pregunta de la siguiente semana ($31,000) → "Abrir hoja completa" → "Descargar .xlsx" (2 s) → volver | "La hoja de caja se arma sola y se descarga para abrirla en tu hoja de cálculo. El mes cierra al límite, en $10,100, y Reishi encontró tres cosas que el sistema contable no tenía." |
| 1:20–1:48 | Pantalla 4 | Línea de tiempo → clic en ChatGPT y de vuelta en Claude → "Guardar en mis borradores" | "NortePack prometió pagar por correo, pero por chat dijo que le faltaba un documento que ya estaba en la carpeta. La memoria vive en Mycelium: puedes redactar con Claude o con ChatGPT sin perder el contexto. Reishi redacta, tú envías. El cierre sube a $24,300, probable hasta que el dinero entre." |
| 1:48–2:15 | Pantalla 5 | Escenarios → "Guardar decisión" → "Inspeccionar la nueva nota" (3 s con la bóveda abierta) | "Planta pide $6,800. Maitake no decide por ti: pagar hoy te deja en $3,300; esperar al jueves, en $17,500. La decisión queda en la bóveda, en el formato de Mycelium, con el resultado en blanco para revisarlo después." |
| 2:15–2:30 | Cuéntame tu empresa | "Usar una historia de ejemplo" → "Armar mi flujo de caja" | "La demo guiada muestra el potencial con fuentes conectadas. En este modo, cualquiera prueba hoy el motor real con su propia empresa, contándola por voz en dos minutos." |
| 2:30–2:45 | Hacia dónde va | La escalera y el mapa | "Empiezas en el nivel 1 contando tu empresa y llegas al nivel 6, con toda la colonia de Mycelium en un solo cerebro. Empieza con tu voz y termina siendo el cerebro financiero de tu empresa." |

Notas para grabar:
- No leer los 6 niveles uno por uno: basta el arco del 1 al 6.
- Grabar desde la URL pública de Vercel, en ventana de incógnito y a 1280 px o más de ancho.
- Antes de grabar, pulsar "Ver la demo guiada" en el inicio para reiniciar el estado.

## 12. Qué es real y qué es simulado (para no prometer de más)

| Real en el prototipo | Simulado o futuro |
| --- | --- |
| Motor de caja, proyección, conciliación, alertas e ideas | Conexión con correo, sistema contable, chat y banco (en la demo los datos están precargados; en el modo empresa se cuentan o se pegan) |
| Hoja de caja y descarga .xlsx | Crear el archivo directamente en la cuenta de Google del usuario |
| Interpretación con Claude dentro de claude.ai | IA en la versión pública de Vercel (usa reglas) |
| Voz (dictado de claude.ai o micrófono de Chrome) | Voz en Safari o Firefox |
| Permisos por rol como simulador | Usuarios, login y equipo compartido reales |
| Niveles 4 y 5 del camino con botones de prueba | Conexión real de fuentes e invitación de áreas |

---

## 13. Calidad y verificación

- **319 pruebas automáticas** del motor de caja, la hoja, la bóveda, la historia, el diario y el camino: todas pasan.
- **Recorrido en navegador con 65 verificaciones** (`prototipo/e2e/recorrido.cjs`): cifras de todas las pantallas, permisos, borradores, bóveda, descarga .xlsx, historia de ejemplo, diario, persistencia, visión, responsive en 390 y 1024 px, cero errores de consola y reglas de contenido (sin "!", sin rayas largas, sin países ni software regional). Resultado el 28 nov: **65/65**.
- Iteraciones previas con un agente de pruebas y un agente de QA corrigieron 19 bugs del motor y unos 25 problemas de uso.
- Repositorio depurado: sin empresas reales, países, leyes locales, software regional ni informes con datos reales.

---

## 14. Preguntas probables del jurado y respuestas

1. **"¿No es esto otro chat que busca documentos?"** No. Recuerda compromisos, cruza fuentes, detecta contradicciones, proyecta y redacta la acción. Un buscador encuentra el PDF; Reishi nota que el cliente no paga porque falta ese PDF.
2. **"¿Y si la IA se equivoca con el dinero?"** Nada se envía ni se paga solo. Lo dudoso se muestra como probable y cada cifra cita su fuente. La persona aprueba.
3. **"¿Por qué alguien cargaría sus datos?"** No hay que cargarlos: se cuenta la empresa por voz en dos minutos y la hoja mejora con el uso diario. Conectar fuentes es un nivel posterior, cuando ya hay valor.
4. **"¿Quién ve los saldos?"** Solo quien el dueño autorice. Amanita aplica los permisos antes de invitar al equipo; ventas ve sus cobros, no la caja.
5. **"¿Por qué Mycelium y no otra herramienta?"** Porque usa su cerebro compartido: la caja se alimenta de ventas, operaciones y personas, y las decisiones quedan en la misma memoria.
6. **"¿Es viable implementarlo?"** Usa compañeros, bóveda y principios que Mycelium ya tiene; el siguiente paso es un piloto de solo lectura con correo, chat y un exporte del sistema contable.

---

## 15. Pendientes para la entrega

Congelamiento de funciones (acordado con Gemini): no se agregan pantallas ni funciones; solo se corrigen bugs que bloqueen.

1. URL pública en Vercel (Juan).
2. Repositorio público: repositorio nuevo con un solo commit limpio a partir del código depurado (recomendación de Claude y Gemini). Juan crea el repositorio vacío y Claude sube el contenido.
3. Grabar el video de 2:45 con el guion de la sección 11 (Juan).
4. Llenar el formulario de HackRadar (Juan).
5. Pull request a `main` con el resumen de verificación (Claude abre, Juan aprueba).
6. Probar la voz con Claude en el artefacto (Juan).
7. Publicaciones de Construye en Público (opcional).

### Verificación en 5 clics después del despliegue
Abrir la URL de Vercel en una ventana de incógnito, primero en el computador y luego en el celular:

1. **Inicio → "Ver la demo guiada"**: deben verse los personajes y el logo, sin imágenes rotas.
2. **Pantalla 3**: los indicadores dicen $28,400 · $38,400 · $14,200 · $10,100.
3. **"Abrir hoja completa" → "Descargar .xlsx"**: el archivo baja y abre en la hoja de cálculo.
4. **Pantalla 5 → "Guardar decisión y tarea en la bóveda"**: el botón de la bóveda pasa de (4) a (5).
5. **Inicio → "Contar mi empresa" → "Usar una historia de ejemplo" → "Armar mi flujo de caja" → "Crear mi flujo de caja"**: aparece el tablero de Panadería La Espiga con su hoja y "Tu camino".

Si cualquiera falla, se le pasa a Claude la ruta y lo que se vio.

## 16. Qué debe confirmar cada revisor

Por favor respondan cada punto con "de acuerdo" o con el cambio concreto que proponen.

1. **Propósito:** ¿se entiende en una frase qué resolvemos y para quién?
2. **Problema:** ¿el caso de NortePack muestra un dolor real y fácil de entender?
3. **Solución:** ¿queda claro por qué esto es más que un chat o un buscador?
4. **Valor:** ¿se entiende por qué vale la pena implementarlo y por qué Mycelium es el lugar natural?
5. **Coherencia con Mycelium:** ¿usamos bien sus compañeros, su lenguaje y sus principios?
6. **Cifras:** ¿todas las cifras del pitch tienen fuente y las de la demo son coherentes entre pantallas?
7. **Visión:** ¿la escalera de 6 niveles deja claro hacia dónde va el sistema?
8. **Honestidad:** ¿algo del pitch promete más de lo que el prototipo muestra (sección 12)?
9. **Reglas:** ¿aparece algún país, ley local, software regional, empresa real, signo de exclamación o raya larga?
10. **Guion:** ¿cabe en 3 minutos y termina con un cierre memorable?
