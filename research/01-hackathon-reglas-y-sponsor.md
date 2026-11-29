# 01 · Hackathon 30X: reglas, fechas y sponsor Mycelium

Fecha de la investigación: viernes 27 de noviembre de 2026 (día del kickoff).

Leyenda:
- **[V]** = verificado en la fuente citada.
- **[C]** = dato que viene del contexto que nos dio el equipo (brief del reto). No pude verificarlo en una fuente pública.
- **[I]** = inferencia mía.

---

## 0. Hallazgo principal sobre el acceso

- **[V]** `hackradar.30x.com` es una plataforma privada. Todas sus rutas (`/`, `/retos`, `/recursos`, `/cronograma`, `/reglas`, `/faq`) redirigen con un 307 a `/login?next=...`. El acceso es con un código enviado al correo con el que te inscribiste. Fuente: https://hackradar.30x.com/login
  - Texto de la pantalla: "Toda la experiencia del hackathon, en un solo lugar." y "Escribe el correo con el que te inscribiste al evento. Te enviaremos un código para entrar".
  - Soporte de acceso: community@30x.com.
  - **No inicié sesión**, como se pidió. Por eso **no pude leer** el texto de los retos, los Recursos, la rúbrica detallada ni la sección "Reto extra: Construye en Público" dentro de HackRadar.
  - Los bundles JS públicos del login no traen el contenido de los retos.
- **[V]** `www.hackradar.30x.com` no resuelve en DNS: curl falla con el código 6.
- **[V]** La landing pública del evento es **https://hackathon.30x.com/**. Las secciones 1 a 3 salen de ahí.

---

## 1. Hechos verificados del evento (landing pública)

Fuente de toda la sección: https://hackathon.30x.com/

- **[V]** Nombre y tagline: "30X Hackathon · Construye proyectos reales". También: "Retos de empresas de verdad, resueltos en un fin de semana."
- **[V]** Fechas: "27 al 29 de noviembre". La página no da año ni zona horaria.
- **[V]** Formato: "Online. Todo el hackathon (kickoff, feedback, mentorías, subida de proyectos y ceremonia de cierre) se realiza de forma virtual." También hay hubs presenciales de coworking.
- **[V]** Costo: "No, es sin costo. El registro es obligatorio."
- **[V]** Quién participa: desarrolladores, diseñadores, líderes de producto, emprendedores de tecnología "y cualquier persona que quiera construir con inteligencia artificial".
- **[V]** Equipos: se puede participar solo, pero "te sugerimos crear equipo". Si no tienes equipo, habrá canales para conseguirlo. La landing no fija un tamaño de equipo.
- **[V]** Reglas publicadas en la FAQ:
  1. "Tu proyecto debe iniciar después del kickoff del hackathon."
  2. IA para generar código: "Totalmente. Puedes usar todas las herramientas que quieras".
  3. Open source: "Sí. El repositorio de tu proyecto debe ser público mientras se realiza la revisión de proyectos."
- **[V]** Premios: "Los anunciaremos en el kickoff del hackathon, el 27 de noviembre, junto con los retos."
- **[V]** Retos y evaluación: "Toda la información de los retos, la evaluación y el itinerario se compartirá al inicio del hackathon."
- **[V]** Propuesta de valor: hay mentores de producto e ingeniería, y "Los ganadores pasan a evaluación para que sus proyectos se implementen directamente junto a las empresas."
- **[V]** Sponsor destacado en la landing: **Belo** (belo.app). El enlace trae `utm_campaign=hackathon-ed3`, lo que indica que esta es la **3.ª edición**.
- **[V]** Aliados: Asilo Digital, JaveBlockchain, Opportuni, Next, Makers, Utel Universidad, Municipalidad de Santiago de Surco, Nxtep, **Lovable**, Cluster, Escuela de Computación UCV y Ciudadela Digital.
- **[V]** Contacto: hackathones@30x.com.
- **[V]** La landing **no menciona** a Mycelium ni "Construye en Público".

## 2. Fechas clave

| Fecha | Día | Hito | Fuente |
|---|---|---|---|
| 12 nov 2026 | jue | Inscripciones abiertas | [V] hackathon.30x.com |
| 23 al 26 nov 2026 | lun a jue | Sesiones de preparación pre hackathon | [V] hackathon.30x.com |
| 26 nov 2026 | jue | Cierre de inscripciones | [V] hackathon.30x.com |
| **27 nov 2026** | **vie** | **Kickoff**: se publican retos, premios, evaluación e itinerario | [V] hackathon.30x.com |
| **29 nov 2026** | **dom** | **Deadline para subir proyectos** (hora no publicada) | [V] hackathon.30x.com |
| 30 nov y 1 dic 2026 | lun y mar | **Demo Day frente a empresas** | [V] hackathon.30x.com |
| **1 dic 2026** | **mar** | Fin de las publicaciones del reto extra "Construye en Público" | [C] brief del equipo |
| 2 dic 2026 | mié | Anuncio de ganadores | [V] hackathon.30x.com |

- **[I]** El año 2026 se deduce del `hackathon-ed3` y de que la edición anterior fue en octubre de 2026 (ver sección 6).
- **[I]** Los días de la semana los calculé con el calendario de 2026.
- **[I]** Si el "Top 10 pasa a la final" [C] coincide con el Demo Day, los 10 finalistas se conocerían entre el 29 y el 30 de noviembre y harían el pitch en vivo el 30 de noviembre o el 1 de diciembre. Hay que confirmarlo en HackRadar.

## 3. Requisitos de entrega

**Verificado ([V], landing):**
- El proyecto debe iniciar después del kickoff.
- El repositorio debe ser público durante la revisión.
- La subida es virtual y el deadline es el 29 de noviembre.

**Del brief del reto Mycelium ([C], no verificable sin login):**
- Reto: "Mycelium · No code: Comienza con tu segundo cerebro".
- Elegir un área de empresa: ventas, finanzas, legal, marketing, operaciones o ingeniería.
- Diseñar el onboarding de Mycelium: la entrevista inicial, el mapeo de dónde vive la información y lo que el usuario ve el día 1.
- Diseñar 3 casos de uso diarios.
- Entregable: un prototipo navegable o mockups (Figma, Lovable, etc.) más un pitch.
- Criterios: Impacto 30 %, Innovación 20 %, Viabilidad técnica 20 %, Viabilidad de implementación 20 %, Presentación 10 %. El Top 10 pasa a la final.

**Lo que sugiere la edición anterior ([I], a partir de repos de equipos de octubre 2026):**
- La entrega incluía un **video pitch**. El repo OndAI enlaza "Video pitch" en `output/ondai-pitch`: https://github.com/JuanMCanchala/hackathon_30x
- Otro equipo subió un **video de 105 segundos a YouTube** (~1:45): https://github.com/Robertzu43/30x-hackathon-roberto-zuniga
- El envío tenía campos para la URL de la demo, el pitch y una descripción. Un README dice "It's in the project submission, the pitch and the submission description": https://github.com/bryan-duarte/blinka-hackathon
- En la edición anterior los proyectos se enlazaban al track en HackRadar (dionner1402/30x enlaza a hackradar.30x.com): https://github.com/dionner1402/30x
- **No pude verificar** la duración oficial del video ni si se sube a HackRadar como archivo o como enlace (YouTube o Loom).

## 4. Reto extra "Construye en Público"

- **[V]** No hay información pública sobre este reto. No aparece en hackathon.30x.com ni en ninguna búsqueda web. Está solo dentro de HackRadar, que requiere login.
- **[C]** Del brief: hay publicaciones en redes hasta el **martes 1 de diciembre de 2026**.
- **Por confirmar dentro de HackRadar:** reglas exactas, hashtags, plataformas válidas (LinkedIn, X, Instagram, TikTok), si hay que etiquetar a @30X o @Mycelium, número mínimo de posts, cómo se registra cada post en la plataforma, cómo se puntúa, si cuenta para la nota principal o es un premio aparte, y si los posts del 30 de noviembre y el 1 de diciembre cuentan aunque el proyecto ya esté entregado.
- **[V] Referencias útiles para el contenido:**
  - Las cuentas oficiales de 30X en Threads e Instagram son **@crece30x**: https://www.threads.com/@crece30x/post/Dan5l46muxF/
  - 30X difunde su contenido sobre todo en LinkedIn e Instagram. El reto "Radar de contenido" de la edición anterior giraba en torno a LinkedIn, carruseles de Instagram y Reels con "la voz de Andrés Bilbao": https://github.com/JuanMCanchala/hackathon_30x
  - Instagram de Mycelium: **no encontrado**.

## 5. Qué se sabe de Mycelium (sponsor del reto)

### 5.1 Empresa y fundadoras
- **[V]** Sitio: **https://mycelium-ai.co/**. myceliumai.co redirige con un 308 a ese dominio.
- **[V]** Fundadoras: **Adelaida Diaz-Roa** y **Nelly Ortiz**. Ellas mismas atienden las llamadas de arquitectura de los pilotos Enterprise. Fuentes: https://mycelium-ai.co/ y https://mycelium-ai.co/enterprise
- **[V]** Adelaida Diaz-Roa es Founder de Mycelium y fundadora de Latitud Angel. Fue a Shark Tank a los 18, tiene siete compañías y dos exits, y es instructora invitada en Columbia, Stern y Wharton. Fuente: https://30x.com/ai-second-brain
- **[V]** Nelly Ortiz es co-founder de MyceliumAI. Lideró estrategia digital e innovación en NTT DATA, Globant e IBM. Fuente: https://luma.com/crece30x-4o2w
- **[V]** Adelaida escribe en Substack sobre su sistema, construido con Claude Code y Obsidian, con miles de notas y años de diarios: https://adelaidadiazroa.substack.com/p/it-stopped-being-a-second-brain

### 5.2 Relación con 30X
- **[V]** 30X vendel programa **"Instala tu segundo cerebro de AI"**: 3 semanas, virtual, con Adelaida como instructora, Danny Bravo como co-creador y Nelly como mentora invitada. Promete recuperar "hasta 40 horas a la semana". La próxima edición es el 26 de enero. Fuente: https://30x.com/ai-second-brain
- **[V]** El webinar de 30X "AI Second Brain" lo dictó Nelly Ortiz y tuvo 2.617 asistentes. Frases del evento: "un sistema operativo de IA que corre sobre tu propia data" y "convierte 40 minutos de trabajo post reunión en 3". Fuente: https://luma.com/crece30x-4o2w
- **[I]** Mycelium es un aliado comercial y académico de 30X, así que el jurado probablemente conoce muy bien el producto.

### 5.3 Producto hoy
- **[V]** Propuesta: "AI teammates on one brain that knows your work". Lema: "A team, not another chatbot." También: "None of them starts from zero." y "The longer you work together, the less you explain." Fuente: https://mycelium-ai.co/
- **[V]** Acceso: "Invite only for now", con lista de espera.
- **[V]** Teammates por área. Esto cuadra directamente con las áreas del reto:

| Teammate | Área | Descripción en el sitio |
|---|---|---|
| Truffle | Ventas | "Hunts deals, tracks pipeline." |
| Spore | Marketing | "Spreads the word, on brand." |
| Reishi | Finanzas | "Watches the books." |
| Cordy | Ingeniería e IT | "Builds and ships." |
| Muscaria | Legal y Compliance | (sin descripción) |
| Celia | Chief of Staff | "Keeps the week coherent, time-boxes priorities." |
| Otros | — | Myko (Product Experience, enruta el día), Morel (Research), Mane (Data), Chanterelle (Brand), Inkcap (Writing), Enoki (Social), Shiitake (People/HR), Maitake (Coach), Amanita (Security & Governance) |

- **[V]** No hay un teammate de "Operaciones" explícito. Lo más cercano son Celia (Chief of Staff) y Mane (Data).
- **[V]** "Un día" ilustrativo del sitio:
  - 6:30: Maitake propone 3 prioridades.
  - 9:04: Truffle cierra un trato y avisa a Spore, que redacta el caso de éxito.
  - 14:15: Celia redacta 3 respuestas en tu voz como borradores del correo.
  - 22:04: Myko pregunta "How was your day?" y lo registra en el cerebro.
  - Principio de diseño: los teammates **redactan** y el humano **envía**.
- **[V]** Planes:

| Plan | Precio | Notas |
|---|---|---|
| Personal | USD 19/mes anual, 23 mensual | Usa tu plan de Claude o ChatGPT |
| Team | USD 25/usuario/mes anual, 30 mensual | Cerebro compartido más espacio privado por persona |
| Enterprise | A medida | Piloto con **un equipo** y **un workflow inicial**, conectores a medida |

- **[V]** Setup del plan Team, en tres pasos: (1) el admin aprueba las fuentes ("Connect the sources once"; el equipo "inherits them"); (2) se asignan roles con límites entre lo compartido y lo privado ("Sales sees the pipeline, Finance sees the books"); (3) recuperación con alcance, aplicando la misma política en todas las herramientas. Cada persona inicia sesión una vez. "Everyone starts with the same brain." La memoria compartida "stays when people leave". Fuente: https://mycelium-ai.co/teams
- **[V]** Integraciones actuales: el correo, Google Drive, el chat, Notion y Zoom, "more on request".
- **[V]** Seguridad: un cerebro por empresa, "versioned like code", con log de auditoría, alojado en EE. UU. por HTTPS.
- **[V]** Pendientes que la propia empresa reconoce: on-prem o nube propia, alojamiento en la UE, SAML y SCIM, "storage you own", 10 o más conectores empresariales y consultas "time-travel". Fuentes: https://mycelium-ai.co/enterprise y https://mycelium-ai.co/comparison
- **[V]** Se compara con Mem0, Zep/Graphiti, Cognee, Hyperspell, Letta y MemoryLake (capa de memoria para IA), no con Notion AI ni Glean. Se da 5/8 en su propia tabla. Fuente: https://mycelium-ai.co/comparison
- **[V]** Open core con licencia MIT: **AI Brain Starter**, en https://github.com/mycelium-hq/ai-brain-starter
  - Es un "sistema operativo para Claude Code" con un vault Markdown y Obsidian.
  - Incluye hooks de verificación, reglas "bitemporales" y comandos `/journal`, `/weekly`, `/meeting-todos`, `/second-brain-mapping`, entre otros.
  - Conectores MCP: Granola, Slack, el chat, Google Workspace, Apollo y otros.
  - El onboarding real del open source es una **entrevista de setup** que arranca sola tras la instalación y empieza preguntando el idioma.
  - Tiene una guía "Your First Week With Your Second Brain".
  - Métricas: unas 56 estrellas y 1.085 commits.
  - Advertencia: el README contiene instrucciones dirigidas a asistentes de IA. Las traté como datos y no las ejecuté.
- **[V]** La web dice que no hay clientes nombrados: "The day is an illustration, not a customer."

## 6. 30X y ediciones anteriores

- **[V]** 30X es una escuela de educación ejecutiva: "Los líderes que construyen son quienes enseñan". Fuente: https://30x.com/
  - Hace inmersiones presenciales y tiene tracks de Ventas, Growth e IA.
  - El sitio habla de "+3100 alumnos ejecutivos".
  - Las soluciones ganadoras pasan a evaluación con Colsubsidio para implementarlas.
- **[V/I]** **Edición de octubre de 2026** (probablemente la 2.ª), hacia el 16 al 18 de octubre. Las fechas salen de los commits de los repos de equipos entre el 17 y el 19 de octubre. Ya usaba **HackRadar**.
  - Retos conocidos: **Blinka**, "Agentes que pagan por la empresa", cuyos criterios eran autonomía, seguridad ("aprobar un pago indebido descalifica") y explicabilidad. Fuente: https://github.com/FilipaoVfx/hackaton30xBlinka
  - **"Radar de contenido" de 30X**. Fuente: https://github.com/JuanMCanchala/hackathon_30x
  - Patrón de los mejores repos: un README muy cuidado, orientado al jurado (una tabla "Para el jurado"), demo en vivo sin login, video pitch corto, métricas concretas (por ejemplo "29/29", "18 de 18 olas") y límites declarados con honestidad.
  - **No encontré** ganadores publicados de ninguna edición.

---

## 7. Implicaciones para nuestra estrategia

Todo lo de esta sección es inferencia **[I]**.

1. **Elegir un área donde Mycelium ya tenga un teammate con nombre.** Ventas (Truffle), Finanzas (Reishi), Marketing (Spore), Legal (Muscaria) o Ingeniería (Cordy). Así el prototipo parece una extensión natural del producto, lo que sube la viabilidad de implementación (20 %).
   - Ventas es la apuesta más segura en impacto. El sitio ya ilustra el caso "Truffle cierra un trato y avisa a Spore", y el dolor post-reunión de 40 minutos es el caso estrella del marketing de 30X y Mycelium.
   - Legal (Muscaria) aparece sin descripción. Es una oportunidad de innovación porque es territorio poco explorado, pero tiene más riesgo de viabilidad.
   - Operaciones no tiene teammate propio. Proponerlo puede contar como innovación, pero exige más justificación.
2. **Respetar los principios del producto:**
   - Los teammates "draft, you send": siempre debe haber un humano en el loop.
   - Un solo cerebro compartido con espacio privado por persona.
   - Roles que limitan lo que cada uno ve.
   - Cada escritura queda en un log de auditoría.
   - El admin conecta las fuentes una vez.
   - Integraciones reales de hoy: el correo, Drive, el chat, Notion y Zoom. Usarlas en el mapeo de fuentes del onboarding nos da viabilidad técnica creíble.
   - Lo que pidamos fuera de esas integraciones (CRM tipo HubSpot o Salesforce, ERP, Slack) debemos marcarlo como "conector a pedido" o "roadmap".
3. **Construir el onboarding sobre lo que ya existe y mejorarlo.** Mycelium ya hace una entrevista de setup (en el open source) y el setup Team de 3 pasos. Nuestra innovación puede estar en:
   - una entrevista por rol, de unos 10 minutos;
   - un **mapa visual de "dónde vive la información"**, con fuentes, permisos y huecos;
   - un **día 1 con valor inmediato**: un primer brief generado con datos reales y sin explicar nada.
   - El enfoque Enterprise de "un equipo, un workflow" es literalmente el formato del reto. Conviene enmarcar la propuesta como "el piloto de Mycelium para el equipo X".
4. **Impacto (30 %): cuantificar.** Horas ahorradas por semana con supuestos explícitos (el estilo de 30X: "40 min → 3 min", "10 a 40 horas por semana"), los costos según el plan Team (USD 25 a 30 por usuario al mes) y el ROI por equipo.
5. **Presentación y forma de entrega:**
   - Seguir el patrón de los mejores repos de octubre: demo navegable sin login, video pitch corto (unos 2 minutos o menos, hasta confirmar), un README o página "Para el jurado" con métricas y límites declarados.
   - Aunque el reto es no-code, el FAQ exige repositorio público. Hay que preparar un repo público con el prototipo exportado (Lovable sincroniza con GitHub), capturas y el guion del pitch.
6. **Lovable es aliado oficial del evento.** Usarlo para el prototipo es coherente y puede traer créditos o visibilidad. Hay que confirmarlo en Recursos.
7. **Construye en Público:**
   - Calendario de 3 a 5 posts entre el viernes 27 de noviembre y el martes 1 de diciembre: kickoff y área elegida; entrevista y mapa de información; día 1; los 3 casos; demo y aprendizajes.
   - Publicar sobre todo en LinkedIn, que es el canal de 30X, y etiquetar a 30X, Mycelium y a Adelaida y Nelly si las reglas lo permiten.
   - El proyecto debe iniciar después del kickoff, así que nada de lo publicado debe mostrar trabajo hecho antes del 27 de noviembre.
8. **Tiempo:** hoy es el kickoff y el deadline es el domingo 29 de noviembre. Quedan unas 48 a 60 horas. Conviene congelar el alcance el viernes en la noche.

## 8. Vacíos y cosas por confirmar (en HackRadar, con login, o escribiendo a hackathones@30x.com)

1. Texto literal del reto Mycelium y de los retos 1, 2 y 3. Qué sponsors hay en esta edición, además de Belo.
2. **Hora exacta y zona horaria del deadline** del 29 de noviembre.
3. Formato de entrega en HackRadar: qué campos tiene (URL del prototipo, repo, video, deck), si el video se sube como archivo o como enlace, la **duración máxima del pitch**, si se pide deck en PDF y el idioma.
4. Si los retos no-code también exigen repositorio público, o si basta un enlace de Figma o Lovable.
5. Cómo funciona el "Top 10 pasa a la final": quién elige, cuándo se notifica, y si el Demo Day del 30 de noviembre y el 1 de diciembre es la final en vivo, con su duración y su formato de Q&A.
6. Jurados (nombres; ¿Adelaida y Nelly?) y premios, que se anuncian en el kickoff.
7. **Reglas exactas de "Construye en Público":** hashtags, plataformas, etiquetas obligatorias, número de posts, cómo se registran, cómo se puntúa, si es un premio aparte o suma a la nota, y la hora de corte del 1 de diciembre.
8. Contenido de la sección **Recursos**: si Mycelium ofrece acceso a su producto, cuentas de prueba, créditos de Lovable o Figma, o un brand kit.
9. Tamaño de equipo permitido. La landing no lo fija; en Colsubsidio era de 3 a 5.
10. Si Mycelium dará datos o un "cerebro demo" para el prototipo, o si podemos usar AI Brain Starter, que es open source.
