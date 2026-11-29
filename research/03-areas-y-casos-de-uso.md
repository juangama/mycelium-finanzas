# 03 · Áreas y casos de uso: qué área elegir para el Reto Mycelium

*Investigación hecha el 27-nov-2026 y depurada el 28-nov-2026 para el encuadre global del proyecto: sin países, leyes locales, software regional ni empresas reales. Enfoque: pymes y empresas medianas. Las cifras de mercado se retiraron; donde hace falta una, se marca "por verificar".*

---

## 0. Resumen ejecutivo

- **Área recomendada: Finanzas, con el foco en cartera y cobranza (order-to-cash).** Es la "memoria del dinero": une lo que dice el sistema contable con lo que se prometió por correo y chat ("le pago el viernes") y con lo que ventas pactó en el CRM. En una pyme es el dolor con el costo más visible, porque se mide en dinero y en días de caja.
- **Segunda opción: Legal y contratos** ("¿cuál es la última versión firmada, quién la aprobó y qué nos obliga?"). Es una idea del propio sponsor, tiene una demo muy clara y casi ningún equipo la va a elegir.
- **Por qué no Ventas:** es la opción obvia y la mayoría de equipos irá ahí. La propuesta de finanzas *absorbe* la idea del sponsor sobre ventas ("¿qué clientes no han respondido en dos semanas?") y la vuelve más valiosa: "¿qué clientes **con facturas vencidas** no han respondido en dos semanas?". Eso mismo crea un handoff entre ventas y finanzas, que nadie más va a mostrar.
- **Lo que gana jurados:** detectar contradicciones entre fuentes ("el CRM dice *pagado*, el sistema contable dice *pendiente*, y en el chat el cliente prometió pagar el 15"), tener memoria de compromisos y entregar borradores de cobro respetuosos en tono, horario y canal.

---

## 1. Contexto transversal: el dolor de "no encuentro la información"

| Dato | Fuente |
|---|---|
| Los trabajadores del conocimiento gastan ~25% de la semana (≈9–10 h) buscando información. 73% dice tener dificultades para encontrar lo que necesita (encuesta de Atlassian a 12.000 personas, 2025) | [IT Brief / Atlassian](https://itbrief.com.au/story/australian-workers-waste-time-searching-for-information) |
| 5,3 h/semana perdidas esperando información de colegas o recreando conocimiento existente. 42% del conocimiento institucional es exclusivo de una persona | [Panopto / HR Dive](https://www.hrdive.com/news/inefficient-knowledge-sharing-costs-large-us-businesses-47m-a-year/527892/) |
| La búsqueda empresarial interna acierta al primer intento solo ~10% de las veces (muestra pequeña, informe de proveedor) | [Slite 2026](https://slite.com/learn/enterprise-search-survey-findings) |
| El tiempo mediano hasta que una persona nueva es productiva es ~65 días (cifra secundaria) | [Libertify](https://www.libertify.com/?p=23021), [Click Boarding](https://www.clickboarding.com/business-efficiency/18-jaw-dropping-onboarding-stats-you-need-to-know/) |
| En muchas pymes el chat es el sistema "real" de trabajo: buena parte de la coordinación diaria pasa por mensajería y no por apps corporativas, y ahí también circulan datos sensibles | Por verificar |
| Una parte grande de las pymes no usa CRM, mientras crece el uso de herramientas de IA | Por verificar |
| El software contable en la nube es común en pymes; casi todos los proveedores exponen API o exportes | Por verificar |

**Implicación para el pitch:** en una pyme el CRM muchas veces no existe o está desactualizado. La verdad está repartida entre el sistema contable, el correo y el chat. Una "memoria" que solo lea el CRM se queda corta, y ese es el argumento para conectar varias fuentes.

---

## 2. Análisis de las 6 áreas

Escala de "demostrable no-code": 1 (difícil) a 5 (trivial con datos simulados, Google Sheets/Drive, el correo y un LLM con conectores/MCP).

### 2.1 Ventas
- **Dónde vive la información:** el chat (canal dominante), el correo, un CRM (a menudo en versión gratuita), hojas de cálculo como "CRM real", cotizaciones en PDF en una carpeta compartida y el sistema contable para saber si el cliente pagó.
- **5 preguntas de alto valor:**
  1. "¿Qué clientes no han respondido en dos semanas y qué les ofrecimos la última vez?"
  2. "Prepárame la reunión con Constructora X: últimas conversaciones, cotizaciones abiertas, quejas y quién es el decisor."
  3. "¿Qué oportunidades llevan más de 30 días en la misma etapa?"
  4. "¿Qué descuentos le hemos dado a este cliente en el último año y quién los aprobó?"
  5. "¿Qué clientes compraban cada mes y dejaron de comprar?"
- **Frecuencia y costo:** diario. Según Salesforce, los vendedores dedican solo ~40% de la semana a vender. El otro 60% va en tareas administrativas, preparación y búsqueda ([State of Sales 2026](https://www.salesforce.com/en-us/wp-content/uploads/sites/4/documents/reports/sales/salesforce-state-of-sales-report-2026.pdf)).
- **Riesgos:** datos personales de contactos (protección de datos personales). Comisiones y márgenes visibles entre vendedores. Conversaciones personales mezcladas con las de trabajo en el chat.
- **Demostrable:** 5. **Diferenciación:** baja. Es la opción obvia, y los CRM con IA ya prometen esto.

### 2.2 Finanzas (cartera, cobranza, tesorería, cierre)
- **Dónde vive la información:** el sistema contable (facturas, CxC, CxP). Portal de facturación electrónica la autoridad tributaria (acuses, aceptación). Extractos bancarios (el banco, el banco) en Excel. el correo (soportes de pago, glosas). el chat ("ya le transferí", "le pago el viernes"). Hojas de flujo de caja en Excel. CRM (condiciones pactadas por el vendedor).
- **5 preguntas de alto valor:**
  1. "¿Qué clientes tienen facturas vencidas de más de 30 días y cuándo fue el último contacto con cada uno?"
  2. "¿Qué nos prometió pagar Ferretería Y y por qué canal? ¿Cumplió?"
  3. "¿Cuánta plata entra realmente esta semana y la próxima, según promesas de pago y no solo según vencimientos?"
  4. "¿Qué pagos recibidos en el banco no hemos cruzado con ninguna factura?"
  5. "¿Qué facturas fueron rechazadas o tienen reclamos (la autoridad tributaria) y quién las está gestionando?"
- **Frecuencia y costo:** diario (cobranza) y mensual (cierre). Los plazos de pago a pymes suelen alargarse más de lo pactado, y el cierre contable y la conciliación de caja consumen días de trabajo cada mes (cifras por verificar antes de usarlas en el pitch).
- **Riesgos:** son datos muy sensibles. Nómina y salarios deben quedar **excluidos** por defecto. Saldos bancarios solo para el rol de tesorería. Datos de deudores que son personas naturales (protección de datos personales). La cobranza tiene reglas de horario, canal y frecuencia que el compañero debe respetar.
- **Demostrable:** 4–5. Un Excel o Sheet de cartera exportado del sistema contable, más el correo con hilos de cobro y un export del chat en .txt. el sistema contable tienen API pública para llevarlo a producción.
- **Diferenciación:** alta. Pocos equipos irán a finanzas, y aquí el valor se mide en dinero.

### 2.3 Legal (contratos, cumplimiento, sociedades)
- **Dónde vive la información:** SharePoint, OneDrive o Drive con carpetas como "Contrato_v7_FINAL_def2.docx". Correo con redlines. DocuSign o firma en PDF escaneado. el chat para aprobaciones informales ("dale, apruébalo"). Abogado externo. Libros de actas.
- **5 preguntas de alto valor:**
  1. "¿Cuál es la última versión del contrato con Proveedor Z, está firmada y quién la aprobó?"
  2. "¿Qué contratos vencen o se renuevan automáticamente en los próximos 60 días?"
  3. "¿En qué contratos aceptamos penalidades por demora o cláusulas de exclusividad?"
  4. "¿Qué cambió entre la v5 y la v6, y quién pidió ese cambio?"
  5. "¿Qué pólizas o garantías exige este contrato y están vigentes?"
- **Frecuencia y costo:** semanal (68% de los profesionales de contratos busca contratos firmados al menos una vez por semana, y encontrar una cláusula toma más de 2 h de media). 46% alguna vez no ha podido encontrar un contrato ([DocuSign](https://www.docusign.com/white-papers/contract-analysis-trends-smarter-search), [CLOC](https://cloc.org/?p=5035)). La mala gestión de contratos hace perder ~9% del valor anual ([WorldCC 2025](https://info.worldcc.com/contract-management-aug-2025)). Solo 7% de los departamentos legales encuentra fácil acceder a los datos de sus contratos ([Gartner](https://www.gartner.com/en/newsroom/press-releases/2025-10-01-gartner-survey-shows-ai-and-contract-analytics-ar-urgent-priorities-for-general-counsel)).
- **Riesgos:** confidencialidad y privilegio abogado-cliente. Contratos laborales con datos personales. Litigios activos. Necesita permisos por documento y no solo por carpeta.
- **Demostrable:** 5 (carpeta de Drive o SharePoint con versiones y un hilo de correo de aprobación).
- **Diferenciación:** media-alta. Está entre las ideas del sponsor, pero pocos equipos lo eligen porque "suena aburrido". En una pyme legal suele ser una sola persona o un externo, así que el volumen diario es menor.

### 2.4 Marketing
- **Dónde vive la información:** Drive o Canva (piezas), Meta Business Suite y Google Ads (métricas), Instagram y TikTok, el chat con agencias, Sheets de calendario, HubSpot Marketing.
- **5 preguntas:** "¿Cuál es la versión aprobada del logo o del brochure?", "¿Qué campaña trajo más leads que terminaron pagando?", "¿Quién aprobó este copy?", "¿Qué dijimos la última vez sobre el producto X?", "¿Cuánto llevamos gastado este mes por canal frente al presupuesto?"
- **Frecuencia y costo:** semanal. 68% de los equipos dedica más de 3 h/semana a buscar activos ([Canto 2025](https://www.canto.com/blog/content-chaos-poll/)). 85% reporta aprobaciones retrasadas ([StreamWork 2025](https://images.g2crowd.com/uploads/attachment/file/1607345/StreamWork-Approval-Survey-Findings-2025-_1_.pdf)).
- **Riesgos:** bajos. Hay que cuidar las bases de datos de leads (consentimiento).
- **Demostrable:** 4. **Impacto:** medio. Es difícil atribuirle dinero directo.

### 2.5 Operaciones (compras, inventario, logística, servicio)
- **Dónde vive la información:** ERP o software contable (inventario, órdenes de compra), Excel, el chat con proveedores y transportadores, correo con órdenes de compra de clientes, sistemas de PQR, formatos de calidad o SST en papel o Drive.
- **5 preguntas:** "¿En qué va el pedido de la OC 4521 y quién lo despachó?", "¿Qué proveedores nos incumplieron en el último trimestre?", "¿Qué referencias se agotan antes del próximo pedido?", "¿Qué PQR siguen abiertas más de 5 días?", "¿Cuál es el procedimiento real (no el del manual) para un despacho a obra?"
- **Frecuencia y costo:** diario y alto, pero muy distinto en cada empresa. El conocimiento tácito se pierde con la rotación ([Gartner, abstract](https://www.gartner.com/en/documents/6970766)).
- **Riesgos:** medios (datos de proveedores, precios de compra).
- **Demostrable:** 3. Depende de datos de inventario realistas, y la demo cuesta "venderla" en 3 minutos.

### 2.6 Ingeniería y producto
- **Dónde vive la información:** Linear/Jira, GitHub/GitLab, Slack, Notion/Confluence, Figma, Sentry.
- **5 preguntas:** "¿En qué va el proyecto X y con quién hablo?", "¿Por qué decidimos usar Postgres y no Mongo?", "¿Quién sabe del módulo de pagos?", "¿Qué bugs reportados por clientes siguen abiertos?", "¿Qué se rompió en el último despliegue?"
- **Frecuencia y costo:** diario. 61% de los desarrolladores pasa más de 30 min/día buscando respuestas, y 30% sufre silos de conocimiento 10 o más veces por semana ([Stack Overflow 2024](https://stackoverflow.co/teams/resources/your-developers-deserve-better-insights-from-the-2024-developer-survey/)).
- **Riesgos:** bajos-medios (secretos en código, roadmap).
- **Demostrable:** 5, porque los gestores de tareas y repositorios de código tienen API. **Diferenciación:** baja. Ya hay varias herramientas que cubren este mercado, y en las pymes ingeniería es un área minoritaria.

---

## 3. Matriz de puntuación

Escala 1–5 por criterio. Ponderación: Impacto 30%, Innovación 20%, Viabilidad técnica 20%, Viabilidad de implementación 20%, Presentación 10%.

| Área | Impacto (30) | Innovación (20) | V. técnica (20) | V. implementación (20) | Presentación (10) | **Total /5** |
|---|---|---|---|---|---|---|
| **Finanzas (cartera y cobranza)** | 5 | 4 | 4 | 4 | 5 | **4,40** |
| Ventas | 4 | 2 | 5 | 5 | 4 | 4,00 |
| **Legal (contratos)** | 4 | 4 | 4 | 4 | 4 | **4,00** |
| Marketing | 3 | 3 | 4 | 4 | 4 | 3,50 |
| Ingeniería | 3 | 2 | 5 | 4 | 3 | 3,40 |
| Operaciones | 4 | 3 | 3 | 3 | 3 | 3,30 |

**Justificación:**
- **Finanzas, impacto 5:** el beneficio es caja (días de cartera, DSO), se mide en dinero y le duele al gerente o dueño, que es quien compra. **Innovación 4:** cruza fuentes estructuradas (ERP) y no estructuradas (el chat, correo) y detecta contradicciones. Ningún "chat con tus documentos" hace eso. **Técnica 4:** necesita unir facturas con conversaciones por identificación tributaria o razón social. Es fácil con datos simulados y más difícil con datos reales sucios. **Implementación 4:** solo lectura más borradores. Mycelium no mueve dinero y la API del sistema contable existe. Pierde un punto por la sensibilidad de los datos. **Presentación 5:** el "antes y después" con dinero es muy fácil de contar.
- **Ventas:** técnica e implementación perfectas, pero innovación 2. Será el área de la mayoría de equipos, y el jurado verá 5 demos de "clientes que no responden".
- **Legal:** demo excelente y alineada con el sponsor (versión más aprobación). Impacto 4 por el 9% de fuga de valor, pero la frecuencia diaria en pymes es menor.
- **Desempate Ventas–Legal (4,00):** gana **Legal** como segunda opción por diferenciación. Además, Legal y Finanzas comparten la narrativa de "memoria de compromisos" (lo que prometimos, lo que nos prometieron, quién lo aprobó), así que la segunda opción refuerza a la primera.

---

## 4. Propuesta para Finanzas: "Mycelium Cartera, la memoria del dinero"

### 4.1 Onboarding (de 0 a valor en 15 minutos)
1. **Elegir el rol** (Gerente, Tesorería, Analista de cartera, Vendedor). El rol define qué ve cada persona, lo que también cubre la idea del sponsor sobre gobernanza.
2. **Conectar 3 fuentes mínimas:** software contable (el sistema contable por API, o un Excel de cartera exportado), correo (el correo) y, de forma opcional, el export del chat o la API. El CRM queda como fuente opcional.
3. **Mapa de la memoria** en la primera pantalla: "Encontré 214 facturas abiertas, 1.830 correos con clientes y 3 grupos del chat de cobro. 61 clientes están identificados por identificación tributaria en 2 o más fuentes."
4. **Reglas de gobernanza por defecto (visibles y editables):** nómina excluida, saldos bancarios solo para tesorería y gerencia, el vendedor solo ve la cartera de *sus* clientes, nada se envía sin aprobación humana y queda bitácora de cada consulta.
5. **Primera pregunta sugerida, ya respondida:** "¿Qué clientes con facturas vencidas no han respondido en 14 días?" Así el usuario ve valor antes de escribir nada.
6. **Alerta diaria opcional:** "Resumen de cartera a las 8:00 a.m. por correo o el chat".

### 4.2 Caso estrella 1: "Cobranza con memoria" (diario)
- **Persona:** Analista de cartera o auxiliar contable (en una pyme suele ser la misma persona que factura).
- **Disparador:** lunes a primera hora, o cuando una factura pasa a 30, 45 o 60 días de vencida.
- **Preguntas:**
  1. "¿Qué clientes tienen facturas vencidas de más de 30 días y no han respondido en dos semanas?"
  2. "¿Qué le dijimos a Constructora Andina la última vez y qué nos respondió?"
  3. "¿Quién es la persona que paga en ese cliente (tesorería), no el comprador?"
  4. "Prepárame los recordatorios de hoy, ordenados por monto y antigüedad."
- **Fuentes:** el sistema contable (facturas, vencimientos, abonos), el correo (hilos con el cliente, soportes), el chat (último mensaje y promesas), CRM (vendedor responsable, condiciones pactadas).
- **Entrega:** una tabla priorizada (cliente, monto, días vencido, último contacto, canal, promesa vigente), con **citas** a cada correo o mensaje. Además, **borradores** personalizados por cliente con el tono de la relación ("Hola Mónica, como hablamos el 3 de nov…"). Los borradores respetan horario y canal, y avisan cuando el deudor es una persona natural.
- **Acción siguiente:** con un clic se crea el borrador en el correo o se copia el texto para el chat. Si el cliente lleva más de 60 días, se crea una tarea para que el vendedor llame, que es el handoff hacia ventas.
- **Métrica de valor:** pasar de 2–3 h diarias armando la lista y revisando hilos a 15 min. Meta en producción: −10 días de DSO y % de facturas cobradas antes de 45 días.

### 4.3 Caso estrella 2: "Promesas de pago y flujo de caja real" (semanal)
- **Persona:** Gerente general o dueño, y tesorería.
- **Disparador:** viernes al planear pagos a proveedores y nómina, o cuando una promesa vence sin que llegue el pago.
- **Preguntas:**
  1. "¿Cuánta plata entra la próxima semana si los clientes cumplen lo que prometieron?"
  2. "¿Quién prometió pagar esta semana y no ha pagado?"
  3. "¿Qué clientes han incumplido más de dos promesas este año?"
  4. "Si Ferretería Y no paga, ¿me alcanza para la nómina del 30?" (cruce con CxP, sin mostrar salarios individuales).
- **Fuentes:** el chat y correo (Mycelium extrae las promesas: fecha, monto, quién lo dijo), el sistema contable (CxC y CxP), extracto bancario en Excel (pagos recibidos).
- **Entrega:** un **dashboard** de caja proyectada con dos curvas, "según vencimientos" y "según promesas", más el semáforo de confiabilidad de cada cliente. Cada promesa aparece **citada** (captura del mensaje con fecha). Hay una **alerta proactiva** cuando una promesa vence: "Hoy vencía la promesa de $18,5 M de Cliente X (el chat 12-nov). No se ve en el banco. ¿Envío recordatorio?"
- **Acción siguiente:** borrador de recordatorio, propuesta de reprogramar pagos a proveedores y sugerencia de factoring en la autoridad tributaria para facturas aceptadas.
- **Métrica de valor:** % de error de la proyección de caja frente a lo real, horas del gerente en "¿cómo vamos de plata?" (de 3 h/semana a 20 min) y promesas incumplidas detectadas el mismo día.

### 4.4 Caso estrella 3: "Conciliación y contradicciones" (cierre y diario)
- **Persona:** Contador o analista contable (muchas veces externo) y gerente.
- **Disparador:** cierre de mes, o cuando aparece una consignación sin identificar.
- **Preguntas:**
  1. "¿Qué pagos del extracto del banco no he cruzado con ninguna factura?"
  2. "Este pago de $4,230 sin referencia, ¿de quién puede ser?" (Mycelium busca soportes en correo o el chat con monto y fecha parecidos).
  3. "¿Dónde no coinciden el CRM, el sistema contable y lo que dijo el cliente?"
  4. "¿Qué facturas tienen reclamo o rechazo en la autoridad tributaria y quién las está atendiendo?"
- **Fuentes:** extracto bancario, el sistema contable, correo (comprobantes PDF), el chat ("ya le transferí, adjunto soporte"), CRM y estado la autoridad tributaria.
- **Entrega:** una **tabla de conciliación sugerida** con nivel de confianza y citas al soporte, más un **reporte de contradicciones**: "CRM: ganado y pagado. el sistema contable: factura FE-1023 pendiente. Cliente por correo (20-nov): 'pagamos la mitad, la otra mitad cuando entreguen'. → Abono parcial no registrado y entrega pendiente (operaciones)."
- **Acción siguiente:** propuesta de asiento o recibo de caja para que el contador apruebe (Mycelium no lo registra solo) y aviso a ventas u operaciones.
- **Métrica de valor:** horas de conciliación al mes (base: 20–50 h según Ledge), días de cierre y número de partidas sin identificar al cierre.

---

## 5. Propuesta para Legal (segunda opción): "Mycelium Contratos, la memoria de lo que firmamos"

**Onboarding:** conectar SharePoint, Drive o OneDrive (carpeta de contratos), correo y la herramienta de firma. Mycelium agrupa automáticamente las versiones de un mismo contrato y marca la "versión firmada" frente a los "borradores". Permisos por documento, con los litigios y los contratos laborales restringidos.

### Caso 1: "¿Cuál es la buena?" (versión y aprobación)
- **Persona:** abogado interno, gerente o comprador. **Disparador:** antes de una reunión o renovación, o durante un reclamo.
- **Preguntas:** "¿Cuál es la última versión del contrato con Proveedor Z y está firmada?", "¿Quién aprobó la cláusula de penalidad y cuándo?", "¿Qué cambió entre la v5 y la v6?", "¿Esta versión es la misma que firmó el cliente?"
- **Fuentes:** SharePoint o Drive (historial de versiones), correo (redlines, "aprobado"), el chat (aprobaciones informales), DocuSign o PDF firmado.
- **Entrega:** respuesta con **cita** a la versión, **cadena de aprobación** (quién, cuándo, por qué canal) y comparación de cambios. Si la versión firmada no coincide con la última versión en la carpeta, Mycelium muestra una alerta de contradicción.
- **Acción siguiente:** enlace al documento correcto y borrador de correo pidiendo la firma faltante. **Métrica:** de ~45 min por búsqueda ([CLOC](https://cloc.org/?p=5035)) a menos de 1 min, y 0 contratos firmados con una versión equivocada.

### Caso 2: "Radar de vencimientos y obligaciones"
- **Persona:** gerente o legal. **Disparador:** alerta proactiva a 90, 60 y 30 días.
- **Preguntas:** "¿Qué contratos se renuevan automáticamente este trimestre?", "¿Qué pólizas exige el contrato con Ecopetrol-proveedor y están vigentes?", "¿Qué obligaciones nuestras vencen este mes?"
- **Entrega:** un **dashboard** o calendario de obligaciones con citas a la cláusula, más una alerta y un borrador de notificación de no-renovación. **Métrica:** renovaciones no deseadas evitadas y fuga de valor recuperada (referencia de WorldCC: ~9%).

### Caso 3: "Handoff contrato → operación y finanzas"
- **Persona:** jefe de operaciones o cartera. **Disparador:** se firma un contrato nuevo.
- **Preguntas:** "¿Qué le prometimos a este cliente en el contrato (SLA, plazos de pago, penalidades)?", "¿El plazo de pago pactado es razonable frente a lo que pagamos a proveedores?", "¿Qué tiene que saber operaciones antes del primer despacho?"
- **Entrega:** una **ficha de traspaso** de una página con citas a las cláusulas, que se envía a operaciones y a cartera. **Métrica:** incumplimientos de SLA y penalidades pagadas.

---

## 6. Ideas no obvias e innovadoras (para sumar puntos de innovación)

1. **Memoria de compromisos (promise ledger):** Mycelium extrae de correo y el chat cada "le pago el viernes", "le despachamos el lunes" o "le dejamos el 5% de descuento" y lo guarda como un objeto con fecha, monto, quién y fuente. Después detecta solo cuando se cumple o se incumple. Es el corazón del caso de finanzas.
2. **Detector de contradicciones entre fuentes:** CRM frente a ERP frente a conversación. Es la diferencia entre *buscar* y *recordar*: un buscador encuentra documentos, una memoria nota que no cuadran.
3. **"Quién sabe qué" (mapa de expertos):** "¿Quién maneja la relación con Cliente X?" se responde por actividad real (quién escribe, quién responde rápido) y no por organigrama. Sirve para la idea del sponsor "¿con quién hablo?".
4. **Memoria de decisiones:** cada excepción (plazo extendido, descuento, castigo de cartera) queda con su porqué y quién la aprobó. Luego se puede preguntar "¿por qué a este cliente le damos 90 días?".
5. **Handoffs entre áreas:** venta cerrada → ficha para cartera (condiciones pactadas) → operaciones (qué se prometió). Mycelium arma automáticamente el paquete de traspaso.
6. **Gobernanza visible como feature:** "Mycelium respondió con 3 fuentes; ocultó 1 que no puedes ver (nómina)". Las respuestas avisan que existe información a la que el usuario no tiene acceso, sin revelarla. Esto atiendel riesgo de oversharing documentado en Copilot y Glean: los permisos solos no bastan porque la IA combina fragmentos ([dope.security](https://dope.security/post/glean-ai-search-oversharing-governance), [Microsoft Tech Community](https://techcommunity.microsoft.com/blog/microsoft365copilotblog/mitigate-oversharing-to-govern-microsoft-365-copilot-and-agents/4448744)).
7. **Cobranza responsable incorporada:** borradores de cobro que respetan horario, canal y frecuencia, y alertas cuando una factura supera el plazo pactado. Conecta con el principio de Mycelium: el compañero redacta, tú envías.
8. **El chat como fuente de primera clase:** en muchas pymes las decisiones se toman en el chat. Mostrar a Mycelium leyendo una conversación exportada y citando el mensaje exacto es un momento "wow".
9. **Onboarding de la persona nueva en finanzas:** "Soy la nueva analista de cartera: ¿qué clientes son delicados, qué acuerdos especiales hay y a quién llamo en cada uno?". Une la idea del sponsor sobre onboarding con el área elegida.

---

## 7. Recomendación para la demo (3 minutos)

1. **Gancho (20 s):** "En una pyme, la verdad sobre la plata está en tres lugares que no se hablan: el sistema contable, el correo y el chat del equipo."
2. **Onboarding (30 s):** conectar las fuentes, ver el mapa de memoria y las reglas de gobernanza.
3. **Caso 1 (60 s):** "¿Qué clientes con facturas vencidas no han respondido en dos semanas?" → tabla con citas → borrador de cobro.
4. **Caso 2/3 (50 s):** alerta de promesa incumplida y contradicción entre CRM, el sistema contable y el chat.
5. **Gobernanza (20 s):** el vendedor hace la misma pregunta y solo ve sus clientes. La nómina aparece como "oculta".
6. **Cierre (20 s):** métricas (−10 días de DSO, de 3 h a 15 min diarios) y ruta a producción (API del sistema contable, el correo, API de chat, solo lectura más borradores).

**Datos simulados sugeridos:** un Sheet de cartera con 30 clientes y identificación tributaria, un Sheet de extracto bancario, 15 hilos de correo y 3 exports del chat .txt con promesas de pago, incluidas 2 contradicciones sembradas a propósito.
