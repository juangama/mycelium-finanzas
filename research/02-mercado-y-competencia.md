# 02 · Mercado y competencia: Reto Mycelium (No code)

> Investigación hecha en noviembre de 2026 con fuentes web de 2025 y 2026. Los precios son aproximados: varios proveedores no publican lista y algunas cifras vienen de agregadores o de blogs de competidores (lo marco como **[est.]**). Antes de llevar una cifra al pitch, revisar la fuente original.

---

## 0. Resumen ejecutivo

- **El mercado se consolidó en 2025.** Las grandes plataformas ya incluyen búsqueda empresarial con IA en el plan que el cliente ya paga: Microsoft 365 Copilot, Gemini Enterprise (antes Agentspace), Atlassian Rovo, Notion AI, Slack Enterprise+ y ChatGPT "company knowledge". Hubo además adquisiciones grandes: ServiceNow compró Moveworks, Workday compró Sana (US$1.100 M) y también Pipedream.
- **Todos le dicen al cliente lo mismo:** "conecte sus apps y nuestra IA responde". Casi todos indexan o copian el contenido, y cada uno amarra al cliente a su propia IA o a su propia suite.
- **El dolor está bien documentado.** Cerca del 25% de la semana laboral se va en buscar información (Atlassian 2025, 12.000 trabajadores). El 42% del conocimiento institucional lo tiene una sola persona (Panopto). La rotación de personal hace que ese conocimiento se pierda (cifras por verificar).
- **Hueco para Mycelium:**
  1. Un **mapa** neutral y explicable de "qué dato vive dónde, quién es su dueño y qué tan fresco está", en lugar de otro índice.
  2. Ser **agnóstico de IA** vía MCP: el mapa se consulta desde Claude, ChatGPT, Gemini o Copilot.
  3. Un **onboarding conversacional** que construye el mapa en minutos y entrega un primer reporte útil el día uno, apuntado a pymes y medianas empresas. A ese segmento no lo atienden bien las plataformas que exigen un mínimo de puestos alto o una limpieza previa de permisos.

---

## 1. Competidores y análogos

### 1.1 Tabla comparativa

| Producto | Propuesta de valor | Onboarding / time-to-value | Permisos | Precio aprox. | Debilidades clave |
|---|---|---|---|---|---|
| **Glean** | "Work AI": búsqueda, asistente y agentes sobre un Knowledge Graph de contenido, personas y actividad | Implementación guiada por ventas. El admin conecta más de 100 conectores y espera el crawl inicial más la indexación, que según sus docs depende del volumen. La IA "aprende" la empresa con el tiempo | Copia el mapa de permisos de cada fuente (ACL sync). Si los permisos de API quedan mal, el crawl falla | **[est.]** US$50-75/usuario/mes, mínimo de unos 100 puestos, contrato anual. FlexCredits para IA avanzada | Caro y lento para pymes. Copia todo el contenido. TCO de US$350-600 K/año en empresas medianas [est.]. |
| **Microsoft 365 Copilot** | IA dentro de Word, Excel, Outlook y Teams, anclada en Microsoft Graph y Work IQ. Datos externos vía Copilot connectors | Rápido si todo vive en M365. Lento por gobernanza: según una encuesta de Gartner (jun-2025, 132 líderes TI), cerca del 40% retrasó el despliegue 3 meses o más por miedo al *oversharing* | Hereda los permisos de M365. El riesgo es que expone lo que ya estaba mal compartido: ~16% de los datos críticos están sobrecompartidos (Concentric) | US$30/usuario/mes (Enterprise). Copilot Business US$21, hoy en promoción a US$18 (10-300 puestos) | Amarrado al ecosistema Microsoft. Débil con el correo, Linear o CRMs que no son de Microsoft. Hay que sanear SharePoint antes |
| **Gemini Enterprise** (antes Google Agentspace) | "Front door" de IA de Google: chat, búsqueda, agentes no-code y conectores (Workspace, M365, SharePoint, Salesforce, SAP, Atlassian…) | Lanzado el 9-oct-2025. Activación desde la consola de Google Cloud; los conectores los configura el admin | Respeta las ACL de origen (federado o indexado según el conector) | Business desde US$21. Standard/Plus desde US$30/puesto/mes. AWS lanzó un rival a US$20 | Amarrado a Gemini y Google Cloud. La configuración es de perfil TI, no de usuario de negocio |
| **ChatGPT company knowledge** (OpenAI) | ChatGPT busca en Slack, SharePoint, Google Drive, GitHub, HubSpot… y cita las fuentes | Lanzado en oct-2025 para Business, Enterprise y Edu. El admin habilita los conectores y cada usuario autoriza los suyos (OAuth). Valor en minutos | "Solo ve lo que el usuario ya puede ver". El admin define permisos por grupo | Incluido en ChatGPT Business o Enterprise (≈US$25-30/usuario/mes en Business) | Amarrado a OpenAI. Sin mapa ni catálogo visible: es una caja negra de recuperación |
| **Atlassian Rovo** | Búsqueda, chat y agentes sobre el Teamwork Graph (Jira, Confluence y más de 50 conectores). Ofrece Rovo MCP Server | Incluido sin costo extra en los planes Cloud Standard, Premium y Enterprise desde 2025. Valor inmediato para quien ya usa Jira o Confluence | Respeta los permisos de Atlassian y de las fuentes conectadas | Créditos incluidos (25/70/150 por usuario/mes según plan). Facturación por uso desdel 3-dic-2026. Las llamadas al Teamwork Graph vía MCP consumen créditos | Centrado en equipos técnicos y de producto. Fuera de Atlassian, la cobertura es menos profunda |
| **Notion AI** (Enterprise Search, AI Connectors) | Agente, notas de reunión con IA y Enterprise Search sobre Notion más Slack, Google Drive, GitHub, Jira, SharePoint… | Incluido en Business (US$20/usuario/mes) y Enterprise desde mayo-ago 2025. Conectar Slack o Drive toma minutos | Respeta los permisos de las apps conectadas | US$20/usuario/mes (Business). Ya no se vende como add-on | Valioso sobre todo si Notion es el "hogar" del conocimiento. Pocos conectores de CRM o ERP |
| **Slack AI** | Búsqueda con IA, recaps y resúmenes. La búsqueda empresarial (Drive, Salesforce, etc.) quedó en Enterprise+ | IA incluida en los planes pagos desde ago-2025. Valor inmediato dentro de Slack | Respeta los permisos de Slack y de las fuentes | Business+ subió a US$15/usuario/mes. Enterprise search solo en Enterprise+ | La búsqueda cross-app solo está en el plan más caro. Céntrico en Slack |
| **Dust.tt** | Plataforma para crear agentes propios sobre los datos de la empresa. Multi-modelo (Claude, GPT, Gemini, Mistral). Soporta MCP | Self-serve: crear workspace, conectar Notion, Slack o Drive y armar un agente con plantilla. Valor en horas | "Spaces" con control de acceso definido por el admin, no siempre espejo de la fuente | Pro ≈€29/usuario/mes. Desde 2026 hay planes por créditos (Pro/Max) y Enterprise a medida **[est.]** | Pide pensar como "constructor de agentes". Copia datos a sus *data sources*. Las llamadas MCP consumen créditos |
| **Guru** | Wiki verificada con "cards" y ciclos de verificación, más AI answers en Slack o el navegador | Importa la wiki existente y asigna expertos verificadores. El valor depende de curar el contenido | Por colecciones y grupos de Guru | **[est.]** ~US$25/puesto/mes con créditos de IA; Enterprise a cotizar | Exige mantener el contenido curado. No es un "mapa" de las fuentes vivas |
| **Moveworks** (ServiceNow) | Asistente de IA para soporte de empleados (TI, RR. HH.) con búsqueda empresarial y Reasoning Engine | Proyecto empresarial de varias semanas. ServiceNow cerró la compra el 15-dic-2025 | Integrado con IAM y ITSM | Enterprise, a cotizar | Ahora amarrado al ecosistema ServiceNow. Pensado para grandes empresas |
| **Sana** (Workday) | Agentes y búsqueda empresarial más aprendizaje (LMS) | Comprada por Workday (~US$1.100 M, cierre nov-2025) | Integrado con Workday | Enterprise | Se vuelve parte de la suite Workday y pierde neutralidad |
| **Hebbia** | "Matrix": análisis masivo de documentos en forma de tabla (finanzas, legal, banca de inversión). Ofrece API y MCP | Enterprise. Alto valor por analista, despliegue a la medida | Por proyecto y data room | No publica precios; contratos de alto valor | Nicho financiero y legal. No es memoria transversal de la empresa |
| **Credal** | Capa segura para conectar datos con LLMs: espejo de permisos en tiempo real, redacción de PII, auditoría y agentes | Enterprise, conducido por ventas | Espeja permisos de las fuentes y redacta PII antes de enviar al LLM | A cotizar (hay listados de ~US$500/mes, sin verificar) | Muy orientado a seguridad y TI. Poca experiencia para el usuario de negocio |
| **Onyx** (antes Danswer) | Búsqueda y chat empresarial open source (MIT). Self-host o cloud. Más de 40 conectores. Cualquier LLM | Self-host con Docker (horas o días) o cloud en minutos | Sincroniza permisos (en la edición Enterprise) | Community gratis. Cloud US$20/usuario/mes (anual) o US$25 (mensual). Enterprise a cotizar | Self-host exige DevOps y GPU o nube. La experiencia es de búsqueda, no de mapa |
| **Mem 2.0** | Notas personales con IA ("segundo cerebro" individual) y agentic chat | Relanzado en oct-2025. Consumer o prosumer, valor en minutos | Individual | Pro ~US$12/mes | Personal, no empresarial: no conecta CRM, Linear ni SharePoint |
| **Capas MCP / integración: Pipedream** (Workday), **Composio**, **Merge Agent Handler** | "Tuberías" para que cualquier agente use más de 3.000 APIs (Pipedream) vía MCP y tool calls, con autenticación gestionada | Pensadas para desarrolladores: SDK, claves de API y configuración de herramientas | Auth por usuario (OAuth). La gobernanza la monta quien integra | Composio tiene plan gratis y planes de uso. Merge Agent Handler: Free con 2.000 créditos/mes, Pro ~US$1.000/mes **[est.]** | No son producto final: no saben qué significa el dato para el negocio. No hay mapa ni capa semántica, y un no-coder no puede usarlas |
| **Servidores MCP oficiales** (Atlassian Rovo MCP, Notion, Linear, HubSpot, GitHub, Google, Microsoft…) | Cada SaaS expone sus datos a cualquier IA compatible con MCP | Se instalan app por app en Claude, ChatGPT o Cursor | OAuth por usuario | Mayormente gratis (algunos cobran por créditos, como Rovo) | Fragmentados: N servidores sin un índice común. La IA no sabe a cuál preguntarle ni qué fuente es la "verdad". Escaneos independientes encontraron que muchos servidores públicos tienen riesgos y que pocos usan OAuth por defecto |

### 1.2 Lectura del mapa competitivo

1. **Suites que regalan IA** (Microsoft, Google, Atlassian, Notion, Slack, OpenAI). Compiten por ser la "puerta de entrada al trabajo". Su incentivo es encerrar al cliente: los datos de la competencia se conectan peor.
2. **Buscadores empresariales independientes** (Glean, Onyx, Credal, Dust). Son neutrales frente a las suites, pero **copian e indexan todo**, lo que los hace caros, lentos de desplegar y les obliga a sincronizar permisos. Glean es el líder y tiene precio y proceso de gran empresa.
3. **Verticales o adquiridos** (Moveworks→ServiceNow, Sana→Workday, Hebbia en finanzas). La consolidación muestra que "la memoria de la empresa" es un activo estratégico, y también que los independientes terminan dentro de una suite.
4. **Infraestructura MCP** (Pipedream→Workday, Composio, Merge, servidores oficiales). Resuelven la conexión, no el significado. MCP se volvió estándar: Anthropic lo donó en dic-2025 a la Agentic AI Foundation (Linux Foundation), cofundada con OpenAI y Block y apoyada por Google, Microsoft y AWS. Hay más de 10.000 servidores públicos.

---

## 2. Qué diferencia a Mycelium

### 2.1 "Mapa" en vez de "copia"
- **Los demás:** crawl, copia, indexación y vectores. Eso implica semanas de sincronización, costo de almacenamiento y cómputo, riesgo de datos desactualizados y la obligación de replicar permisos.
- **Mycelium:** un **índice de ubicación y significado**. Guarda qué dato existe, en qué sistema está, quién es su dueño, qué tan fresco está y cómo se relaciona con otros datos, y consulta la fuente **en vivo** cuando hace falta. Ventajas:
  - Menos datos sensibles replicados y una conversación más fácil con TI y con las normas de protección de datos personales.
  - Permisos aplicados **en la fuente** en el momento de la consulta.
  - El mapa es **visible y editable** por el negocio. Es lo contrario de la caja negra de un RAG.
- **Análogo conceptual:** un catálogo de datos (Atlan, Collibra) aplicado al conocimiento operativo y no solo a tablas de datos, y hecho para no-coders.

### 2.2 Agnóstico de IA (MCP)
- Las suites venden "nuestra IA sobre tus datos". Mycelium vende "**tus datos, mapeados, para cualquier IA**". Un mismo servidor MCP de Mycelium se usa desde Claude, ChatGPT, Gemini, Copilot Studio o Cursor.
- Esto protege al cliente del cambio constante de proveedor de modelo y de los precios por créditos (Rovo, Dust, Glean FlexCredits).
- Frente a tener N servidores MCP sueltos, Mycelium es **un solo servidor MCP que enruta**: le dice a la IA a qué fuente preguntar y cuál es la fuente de verdad.

### 2.3 Espacios en blanco que nadie resuelve bien
Ver la sección 5.

---

## 3. Datos duros del problema

### 3.1 Tiempo perdido buscando información

| Cifra | Fuente (año) | URL |
|---|---|---|
| Los equipos gastan **más del 25% de la semana laboral buscando información**. El **72%** dice que a menudo la única forma de obtener lo que necesita es preguntarle a alguien o agendar una reunión. Muestra: 12.000 trabajadores y 200 ejecutivos | Atlassian, *State of Teams 2025* | https://www.atlassian.com/blog/state-of-teams-2025 |
| Regionales del mismo estudio: Australia 23,5% (~10 h/semana), Reino Unido ~9 h/semana, India más de 17 h/semana | Atlassian 2025, en cobertura de prensa | https://itbrief.com.au/story/australian-workers-waste-time-searching-for-information · https://www.itpro.com/business/business-strategy/digital-hide-and-seek-workers-are-wasting-hundreds-of-hours-a-year-sourcing-the-information-they-need-to-carry-out-their-role |
| **19%** del tiempo laboral se va en buscar y reunir información. Es la cifra defendible de McKinsey; la de "1,8 h/día" es una derivación muy repetida pero dudosa | McKinsey Global Institute, *The social economy* (2012) | https://www.mckinsey.com/industries/technology-media-and-telecommunications/our-insights/the-social-economy |
| Empleados: **al menos 2 h/día (25% de la semana)** buscando documentos, información o personas | Glean y Harris Poll (2022, 1.043 trabajadores de EE. UU.) | https://www.glean.com/press/hybrid-workplace-habits-hangups-report-frustrated-employees-spend-a-quarter-of-workweek-searching-for-information-needed-to-do-their-jobs |
| La IA ahorra ~11 h/semana, pero ~6,5 h se pierden en "trabajo de mantenimiento" (cambiar de herramienta, rehacer, verificar). Solo el **13%** dice que la IA mejoró significativamente el desempeño de su empresa. **El problema es la falta de contexto** | Glean, *Work AI Index* (2026, 6.000 trabajadores) | https://www.glean.com/press/workers-say-ai-saves-11-hours-a-week-over-one-quarter-of-the-workweek-but-lack-of-context-is-eating-the-gains-new-report-finds |
| **5,3 h/semana** perdidas esperando información de colegas o recreando conocimiento existente. El **42%** del conocimiento institucional es exclusivo de un individuo. Costo modelado: US$47 M/año para una gran empresa (US$4,5 M de ellos por onboarding ineficiente) | Panopto y YouGov (2018) | https://www.hrdive.com/news/inefficient-knowledge-sharing-costs-large-us-businesses-47m-a-year/527892/ |

### 3.2 Interrupciones

| Cifra | Fuente | URL |
|---|---|---|
| Una interrupción (reunión, email o chat) **cada 2 minutos** en horas núcleo. El 20% más contactado recibe ~275 al día | Microsoft *Work Trend Index 2025* ("Infinite workday") | https://www.microsoft.com/en-us/worklab/work-trend-index/breaking-down-infinite-workday |
| Retomar una tarea interrumpida toma en promedio **23 min 15 s** (el paper CHI 2005 reporta ~25 min) | Gloria Mark (UC Irvine), entrevista con Gallup | https://news.gallup.com/businessjournal/23146/too-many-interruptions-work.aspx |

> Uso en el pitch: cada pregunta de "¿dónde está X?" hecha por Slack interrumpe a **dos** personas. El 72% de Atlassian lo convierte en un patrón sistemático.

### 3.3 Onboarding de empleados nuevos y rotación

| Cifra | Fuente | URL |
|---|---|---|
| Reemplazar a un empleado cuesta **entre 0,5 y 2 veces su salario anual** (estimación conservadora) | Gallup | https://www.gallup.com/workplace/247391/fixable-problem-costs-businesses-trillion.aspx |
| El costo de reemplazar a un empleado incluye selección, vacancia y curva de aprendizaje; varía mucho por mercado | Por verificar | |
| Un empleado nuevo tarda **~6-8 meses** en llegar a productividad plena (rango por rol: 1-3 meses en roles de entrada, 6-12 en roles técnicos) | Benchmarks de RR. HH. (AIHR, Trainual); son estimaciones de proveedores | https://www.aihr.com/hr-glossary/time-to-productivity/ |
| La rotación de personal es alta en pymes y la mayoría de las empresas **no mide** su costo | Por verificar | |
| La rotación es mayor entre los menores de 30 años | Por verificar | |

### 3.4 Adopción de IA (contexto de mercado)

| Cifra | Fuente | URL |
|---|---|---|
| La mayoría de los trabajadores ya usa IA en el trabajo, pero pocas empresas logran transformar su negocio con ella | Por verificar | |
| Dos tercios de los profesionales usan IA a diario | Google Workspace (por verificar en la fuente original) | |
| Pocas compañías obtienen beneficios concretos de su inversión en IA | Por verificar | |
| Servicio al cliente suele ser el área líder en adopción de IA | Por verificar | |

> **Insight:** hay "IA en la base, no en la empresa". La gente ya usa ChatGPT, Gemini o Claude por su cuenta, pero sin contexto de la compañía. Mycelium no le pide al usuario cambiar de IA: le da contexto a la que ya usa.

### 3.5 Riesgo y gobernanza (objeción típica de TI)
- Cerca del 40% de las organizaciones retrasó Copilot 3 meses o más por *oversharing* (Gartner, jun-2025, según cobertura secundaria): https://www.comparethecloud.net/articles/stop-microsoft-copilot-surfacing-confidential-data-wrong-people-365-tenant
- El 53% no tiene visibilidad completa de a qué acceden sus agentes de Copilot (ShareGate): https://sharegate.com/state-of-microsoft-365/chap-1
- Microsoft: guía para mitigar el oversharing antes de desplegar: https://techcommunity.microsoft.com/blog/microsoft365copilotblog/mitigate-oversharing-to-govern-microsoft-365-copilot-and-agents/4448744

---

## 4. Patrones de onboarding de IA con "aha moment" rápido

| Patrón | Ejemplos reales | Qué copiar para Mycelium |
|---|---|---|
| **Entrevista conversacional como primera pantalla.** En vez de un formulario, la IA pregunta "¿qué haces?, ¿qué te frena?" | Miro y Notion pasaron a onboarding con IA conversacional; Relay.app personaliza los flujos sugeridos con el perfil de LinkedIn ([Productled](https://productled.com/blog/ai-onboarding), [Pendo](https://www.pendo.io/pendo-blog/how-ai-is-revolutionizing-user-onboarding/)) | Una entrevista de 3-5 preguntas ("¿qué área?, ¿qué reporte te piden cada semana?, ¿dónde vive esa info?") que **dibuja el primer mapa** mientras el usuario habla |
| **Primer resultado generado antes de configurar todo.** Prompt, artefacto y luego refinar | Gamma (prompt → deck), Lovable (prompt → app) y Canva, cuyo aha es terminar el primer diseño ([Appcues](https://www.appcues.com/blog/aha-moment-examples)) | Con 1-2 fuentes conectadas, generar **automáticamente el "primer reporte"** del área (p. ej. "Estado semanal de clientes") en menos de 5 minutos |
| **Valor en 60 segundos**, con un umbral explícito de time-to-value | "60 segundos al valor o menos" es la vara que se plantea para productos de IA ([Productled](https://productled.com/blog/ai-onboarding)) | Medir el "tiempo al primer dato encontrado" y mostrarlo ("Te ahorré 14 min") |
| **Conectar con 1 clic (OAuth) y valor parcial inmediato**, sin esperar a indexar todo | ChatGPT company knowledge (el usuario autoriza Slack o Drive y ya pregunta); Notion AI Connectors | Como Mycelium no copia, puede mostrar el mapa **mientras** escanea metadatos: "Encontré 3 carpetas de 'Propuestas' en SharePoint y 2 pipelines en HubSpot" |
| **Respuestas con citas y procedencia visible** | ChatGPT company knowledge y Glean citan las fuentes | Cada respuesta muestra "de dónde salió" en el mapa: la confianza es parte del aha |
| **Plantillas por rol o área** | Dust (agentes con plantilla), Gemini Enterprise (galería de agentes), Notion (templates) | Kits por área: Comercial, Operaciones, RR. HH., Finanzas. Cada uno trae 3 preguntas y 1 reporte |
| **Datos de ejemplo cuando no hay datos reales** (sandbox) | Muchos SaaS de BI (Metabase, Looker Studio) usan datasets de muestra | Modo demo con una empresa ficticia para el pitch del hackathon, sin depender de credenciales reales |
| **Loop social: invitar a quien sabe** | Guru (expertos verificadores), Slack | Cuando el mapa tiene un "hueco" ("nadie sabe dónde está el contrato marco"), sugerir invitar al dueño del dato: crece el mapa y la red |

Benchmark de activación: la mediana de activación en SaaS y herramientas de IA es ~37% (Userpilot 2025, citado en [Productled](https://productled.com/blog/ai-onboarding)). Un onboarding que entregue un reporte en el minuto 5 apunta a superar esa mediana.

---

## 5. Espacios en blanco / oportunidades de diferenciación

1. **Un mapa visible, explicable y editable por el negocio.** Todos esconden su índice o grafo (Glean Knowledge Graph, Teamwork Graph, Work IQ). Nadie le muestra al gerente de área un mapa de "dónde está cada cosa, quién es su dueño y qué tan fresca está" que pueda corregir sin TI. El mapa en sí es el producto y el entregable del onboarding.
2. **Neutralidad real de IA y de suite.** Las suites encierran y los independientes terminan comprados (Moveworks, Sana, Pipedream). La promesa de "no quedar amarrado" tiene más valor que nunca, y MCP como estándar de la Linux Foundation la hace creíble.
3. **Un orquestador por encima de N servidores MCP.** Hoy hay un MCP por app sin índice común: la IA no sabe a cuál consultar ni cuál es la fuente de verdad cuando HubSpot y una hoja de Excel dicen cosas distintas. Mycelium puede ser el **router semántico** que resuelve eso.
4. **Time-to-value en minutos para pymes y medianas empresas.** Las plataformas grandes exigen un mínimo de puestos, procesos de venta o un admin técnico. Hay espacio para un onboarding self-serve, en el idioma del usuario, que en 10 minutos produzca el mapa y un primer reporte.
5. **Conocimiento tácito y "quién sabe qué".** El 42% del conocimiento vive en cabezas (Panopto) y el 72% recurre a preguntarle a alguien (Atlassian). La mayoría indexa documentos; pocos mapean **personas como fuente**. Una entrevista conversacional puede capturar ese conocimiento ("la tarifa especial de Cliente X la sabe Marta").
6. **Continuidad ante la rotación.** "Cuando alguien se va, su mapa se queda" es un caso de uso emocional y medible que los competidores no venden explícitamente.
7. **Frescura y conflicto de fuentes.** Los RAG devuelven el documento más parecido, no el más vigente. Marcar en el mapa la fuente oficial, la última actualización y las fuentes en conflicto es un diferenciador concreto.
8. **Gobernanza ligera para no-TI.** Credal hace gobernanza pesada para TI. Falta algo simple como "este dato es sensible, no lo compartas con la IA externa", que el dueño de área pueda marcar.
9. **Costo predecible.** El mercado migra a créditos (Rovo desde dic-2026, Dust, Glean FlexCredits), y eso genera ansiedad. Un precio plano por área o empresa es un diferenciador comercial.

---

## 6. Implicaciones para nuestro prototipo

1. **El aha moment es "ver mi mapa" y luego "recibir mi primer reporte".** Diseñar el onboarding para que en menos de 5 minutos:
   - (a) una entrevista conversacional de 3-5 preguntas identifique el área, sus reportes recurrentes y dónde cree el usuario que vive la info;
   - (b) se conecten 1-2 fuentes con OAuth simulado (el correo, CRM);
   - (c) aparezca el mapa (nodos de fuentes, datos y dueños) construyéndose en vivo;
   - (d) se genere un primer reporte con citas a cada nodo del mapa.
2. **Mostrar "de dónde salió" en todo momento.** Cada cifra del reporte enlaza a su nodo del mapa (fuente, dueño, fecha). Es el contraste visual con la caja negra de Copilot o Glean.
3. **Escenificar la agnosticidad.** En la demo, hacer la misma pregunta desde dos IAs distintas (p. ej. Claude y ChatGPT) sobre el mismo mapa vía MCP, con el mensaje "cambias de IA, tu memoria se queda".
4. **Elegir un área con dolor medible y alta rotación.** Buenas candidatas son Comercial/Ventas (CRM, correo y propuestas en carpetas compartidas; reportes semanales de pipeline; alta rotación de vendedores) y Operaciones/Servicio al cliente (área líder en adopción de IA). Los 3 casos de uso deberían ser:
   - **(i) Reporte o dashboard instantáneo**, por ejemplo el pipeline semanal.
   - **(ii) Onboarding del empleado nuevo**: "pregúntale al mapa" en lugar de interrumpir a un colega.
   - **(iii) Continuidad cuando alguien se va**: el mapa conserva fuentes, contactos y acuerdos.
5. **Cuantificar en pantalla.** Usar las cifras citables:
   - 25% de la semana buscando información (Atlassian 2025);
   - 23 minutos para retomar una tarea tras una interrupción (Gloria Mark);
   - la rotación de personal (cifra por verificar);
   - reemplazo de 30-50% del salario (Semana 2026).

   Con eso, la calculadora del pitch queda así: horas recuperadas × costo por hora × número de personas del área.
6. **Responder la objeción de TI antes de que la hagan.** "No copiamos tus datos: guardamos el mapa y consultamos en vivo con tus permisos." Incluir un toggle de "dato sensible: no exponer" administrado por el dueño del área.
7. **Usar datos de ejemplo.** Montar una empresa ficticia (p. ej. una distribuidora con CRM, correo, carpeta compartida y gestor de tareas) para que la demo no dependa de credenciales reales y el aha ocurra en vivo.
8. **No competir en "búsqueda".** Glean, Copilot y ChatGPT ya la resuelven. El posicionamiento es "**el mapa y la memoria que cualquier IA puede usar**", y el entregable visible del onboarding es el mapa.

---

## 7. Fuentes principales (competidores)

- Glean pricing (estimaciones): https://www.eesel.ai/blog/glean-pricing · https://docs.glean.com/glean-enterprise-flex-pricing · conectores y permisos: https://docs.glean.com/connectors/about · https://docs.glean.com/get-started/setup/connect-data-sources
- Microsoft 365 Copilot pricing: https://www.microsoft.com/en-us/microsoft-365-copilot/pricing · https://www.microsoft.com/en-us/copilot/pricing/business
- Gemini Enterprise: https://cloud.google.com/gemini-enterprise · https://techcrunch.com/2025/10/09/google-ramps-up-its-ai-in-the-workplace-ambitions-with-gemini-enterprise/ · https://futurumgroup.com/insights/can-google-gemini-enterprise-unlock-the-front-door-for-business-ai/
- ChatGPT company knowledge: https://openai.com/index/introducing-company-knowledge
- Atlassian Rovo: https://www.atlassian.com/licensing/rovo · https://www.atlassian.com/blog/announcements/team25-rovo-for-all
- Notion AI for Work: https://www.notion.com/blog/notion-ai-for-work · https://www.notion.com/product/ai
- Slack pricing 2025: https://slack.com/blog/news/june-2025-pricing-and-packaging-announcement · https://slack.com/help/articles/39264531104275
- Dust: https://docs.dust.tt/docs/user-documentation/getting-started/faq/general-questions/what-are-the-pricing-plans-for-dust.md · https://www.usagepricing.com/blueprint/dust
- Guru: https://www.eesel.ai/blog/guru-pricing
- Onyx: https://www.onyx.app/pricing
- Credal: https://www.credal.ai/pricing · https://techcrunch.com/2023/10/26/credal-aims-to-connect-company-data-to-llms-securely/
- Mem 2.0: https://get.mem.ai/blog/mem-2-dot-0
- Hebbia: https://www.eesel.ai/blog/hebbia-ai-pricing
- ServiceNow y Moveworks: https://newsroom.servicenow.com/press-releases/details/2025/ServiceNow-completes-acquisition-of-Moveworks/default.aspx
- Workday y Sana: https://www.nasdaq.com/press-release/workday-completes-acquisition-sana-2025-11-04
- Workday y Pipedream: https://www.nasdaq.com/press-release/workday-signs-definitive-agreement-acquire-pipedream-2025-11-19
- Merge Agent Handler: https://www.merge.dev/pricing/agent-handler · Composio (comparativa de Merge): https://www.merge.dev/blog/composio-pricing
- MCP y Agentic AI Foundation: https://anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation · https://en.wikipedia.org/wiki/Model_Context_Protocol
