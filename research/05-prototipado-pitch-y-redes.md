# 05 · Prototipado, pitch y "Construye en Público": Reto Mycelium (30X)

> Investigado el 27 nov 2026. Entrega del reto extra: martes 1 dic 2026.
> Las cifras de precios y planes cambian a menudo, y varias fuentes no coinciden entre sí. Antes de pagar algo, revisa la página oficial de precios (están enlazadas). Si un dato viene de un blog de proveedor o no se pudo verificar, lo marco como **(no verificado)**.
> Nota: hackradar.30x.com pide iniciar sesión, así que no pude leer las bases del reto. Este informe parte del resumen del reto que nos dieron (criterios: Impacto 30 %, Innovación 20 %, Viabilidad técnica 20 %, Viabilidad de implementación 20 %, Presentación 10 %).

---

## 0. Resumen ejecutivo

| Decisión | Recomendación |
|---|---|
| Herramienta principal | **Lovable**, con el conector de IA integrado (Lovable AI con Gemini, sin API key) y Lovable Cloud. Da un link público y permite un chat real o guionizado. |
| Plan B | **Claude Artifacts** (un HTML/React con respuestas guionizadas y link para compartir) o **Figma Make** si el equipo ya trabaja en Figma. |
| Estrategia del chat | **Híbrida**: las respuestas de la demo van guionizadas y son deterministas, con un interruptor oculto "modo real" para preguntas libres del jurado. Nunca dependas del LLM en vivo para el recorrido principal. |
| Onboarding | Entrevista corta (3-5 preguntas: rol, área, herramientas, "¿qué buscaste esta semana sin encontrarlo?"). Luego conecta solo 2 fuentes, muestra el **mapa de dónde vive tu información** y lleva a la primera respuesta citada en menos de 3 minutos. |
| Pitch | 4-5 min: Problema con un dato → Persona con nombre → Demo del recorrido completo (60 % del tiempo) → Por qué ahora (MCP) → Viabilidad (piloto de 30 días) → Visión. Graba un video de respaldo. |
| Redes | Unas 9 publicaciones entre el 27 nov y el 1 dic. El eje es LinkedIn (carruseles y texto con capturas), con X para el hilo diario y Reels/TikTok para los "antes/después" de pantalla. |

---

## 1. Herramientas para el prototipo

### 1.1 Comparativa

| Herramienta | Velocidad (de idea a algo navegable) | Chat con IA: ¿guionizado o real? | Link navegable | Costo / plan gratuito | Limitaciones clave |
|---|---|---|---|---|---|
| **Lovable** | Muy alta. Se describe en lenguaje natural y genera una app React multipantalla. | **Las dos cosas.** Su conector de IA integrado llama a Gemini sin que configures cuenta ni API key (Lovable genera y gestiona `LOVABLE_API_KEY`, crea la función backend y hace *streaming*). También se pueden hardcodear respuestas. | Sí: publica en un subdominio de lovable.app. | Gratis: **5 créditos/día, máx. ~30/mes**. Pro: ~US$25/mes (100-200 créditos según la fuente). En el plan gratuito, las fuentes no coinciden sobre si los proyectos pueden ser privados. Las llamadas de IA de la app gastan créditos. | Los créditos gratuitos se acaban rápido si iteras mucho. Si el uso de IA es alto, conviene pagar Pro un mes. |
| **v0 (Vercel)** | Alta, y la mejor calidad visual de componentes. | Real con el AI SDK (requiere configurar el proveedor) o guionizado. | Sí: deploy en Vercel. | Gratis: ~US$5 en créditos/mes y **límite de 7 mensajes/día**. Plus: US$30/usuario. | Siete mensajes al día es muy poco para iterar. Compartir chats en equipo es una función de pago. Está más orientado a desarrolladores. |
| **Bolt.new** | Alta, full-stack en el navegador. | Real (necesita su propia API key) o guionizado. | Sí, con deploy (Netlify/Bolt). Hay fuentes contradictorias sobre el link público en el plan gratuito. | Gratis: **1M tokens/mes (~300K/día)**. Pro: US$25/mes. | La cifra de tokens se dispara al depurar ("token cliff"). El resultado es más técnico. |
| **Figma Make** | Media-alta, y la mejor si ya hay diseño en Figma. | Guionizado fácilmente. Para un backend real se conecta Supabase, aunque la IA a veces genera *mock code* en vez de una conexión real. | Sí: el botón **Publish** despliega la app en la infraestructura de Figma. | Starter gratis: **500 créditos IA/mes, tope de 150/día**. Pro: ~US$20/mes con 3.000 créditos. | Hay muchas quejas en el foro por los límites de créditos. Algunos usuarios reportan publicaciones "atascadas" y funciones backend que no despliegan. |
| **Framer** | Alta para sitios y landings, y baja para flujos de app. | Solo simulación visual: no es buen lugar para un chat con estado. | Sí: dominio gratis framer.website. | Gratis con 500 créditos IA (las fuentes no coinciden). Basic US$10, Pro US$30. | Está pensado para webs de marketing, no para prototipos de producto conversacional. Sirve como landing del proyecto. |
| **Claude Artifacts** | Muy alta para una sola pantalla o un flujo en un HTML/React. | **Ambos**: puedes guionizar, y las *AI-powered artifacts* llaman a Claude, con el uso cargado al plan de quien la ve. | Sí: Publish/Share con link. En el plan Free hay ambigüedad sobre el link público. | Con el plan Pro (US$20) está claro. En Free es dudoso. | Es un solo archivo, sin backend persistente sencillo. Si la artifact usa conectores, no se puede compartir con link público. |

Fuentes: [Lovable pricing](https://lovable.dev/pricing) · [Softr: Lovable pricing](https://www.softr.io/blog/lovable-pricing) · [Lovable AI docs](https://docs.lovable.dev/features/ai) · [Lovable Cloud](https://lovable.dev/blog/lovable-cloud) · [v0 pricing](https://v0.app/pricing) · [Vercel: updated v0 pricing](https://vercel.com/blog/updated-v0-pricing) · [Bolt pricing](https://www.bolt.new/pricing) · [Dupple: Bolt pricing](https://dupple.com/learn/bolt-new-pricing) · [Figma Make credit limits (foro)](https://forum.figma.com/share-your-feedback-26/figma-make-ai-credit-limits-not-feasible-51713/index3.html) · [Figma Help: backend en Make](https://help.figma.com/hc/en-us/articles/32640822050199) · [Supabase + Figma Make](https://supabase.com/blog/figma-make-support-for-supabase) · [Framer: AI credits y planes](https://www.framer.com/blog/ai-credits-simpler-plans-and-lower-prices/) · [Claude: compartir artifacts](https://support.claude.com/en/articles/9547008-share-artifacts) · [Claude: qué son las artifacts](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them) · Comparativas: [HostAdvice](https://hostadvice.com/ai-app-builders/lovable-vs-bolt-vs-vervel-v0/), [Better Stack](https://betterstack.com/community/comparisons/bolt-vs-v0-vs-lovable/), [Superframeworks](https://superframeworks.com/compare/lovable-vs-bolt-vs-v0)

### 1.2 ¿Chat guionizado o real?

El jurado valora en "Viabilidad técnica" que el prototipo sea **claro y coherente**, no que el LLM sea real. Por eso conviene una arquitectura de demo híbrida:

1. **Guion determinista para el recorrido principal.** Un JSON con `pregunta → respuesta + citas + confianza + acciones sugeridas`. El chat "escribe" con efecto de *streaming* simulado, de 1 a 2 s, para que se sienta real.
2. **Datos falsos pero verosímiles.** Una empresa ficticia (p. ej. "Andina Logística"), hilos del correo, tickets de Linear, archivos de SharePoint, oportunidades del CRM y mensajes de Slack/Teams, con nombres y fechas coherentes. Esta consistencia es lo que hace creíble el prototipo.
3. **"Modo real" opcional.** Un botón oculto que manda la pregunta libre al LLM (Lovable AI) junto con ese corpus falso como contexto. Si un jurado pregunta "¿y si le pregunto X?", se puede improvisar sin riesgo para la demo principal.
4. **Video de respaldo** grabado con el recorrido completo, por si falla el wifi o el proyector. Las guías de jueces lo repiten mucho ([Reskilll](https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/), [Devfolio](https://guide.devfolio.co/docs/guide/participating-in-hackathons/judging-1)).

### 1.3 Recomendación

- **Principal: Lovable.** Es la herramienta más "no code" de las que generan una app multipantalla real. Tiene IA integrada sin API key y link público, y el plan de equipo de US$25 se comparte entre miembros ilimitados ([HostAdvice](https://hostadvice.com/ai-app-builders/lovable-vs-bolt-vs-vervel-v0/)). Para 4 días de iteración, **conviene pagar Pro un mes**: con 5 créditos/día del plan gratuito no alcanza.
  - Truco para ahorrar créditos: escribe primero el guion y los datos falsos fuera de Lovable (en un doc o con Claude) y pégalos en un solo prompt grande. Así evitas decenas de microiteraciones.
- **Plan B: Claude Artifacts.** Sirve si Lovable se bloquea o se acaban los créditos. Un solo archivo React con el onboarding y el caso de uso guionizados, publicado con link. Es ideal también para piezas de redes (capturas, GIFs).
- **Plan C, si el equipo es de diseño:** Figma Make, o mockups en Figma con prototipo clicable. Para un chat lineal guionizado basta con los "frames" encadenados.
- **Framer** solo si quieren una landing de 1 página ("mycelium-onboarding.framer.website") que enlace al prototipo y al video.

---

## 2. Diseño UX del onboarding

### 2.1 Principios con evidencia

| Principio | Qué dice la evidencia | Aplicación a Mycelium |
|---|---|---|
| **Llegar rápido al "aha"** | El *time-to-value* es el tiempo entre el registro y el primer valor real. Cada decisión de onboarding debería acortarlo ([Appcues](https://www.appcues.com/product-adoption-academy/value-first-onboarding), [Chameleon](https://www.chameleon.io/blog/first-time-user-experience)). | El aha de Mycelium es **"me respondió con la fuente exacta algo que yo no sabía dónde estaba"**. La meta: en menos de 3 minutos. |
| **Entrevista corta** | La mayoría de las herramientas de IA hacen entre 3 y 5 preguntas. Lo más común es preguntar el caso de uso (7 de 10), el rol (6) y el propósito (5). Claude usa un signup conversacional en 6 pasos ([UserGuiding](https://userguiding.com/blog/how-top-ai-tools-onboard-new-users)). | Pregunta rol, área, herramientas que usa, y una pregunta de oro: **"¿Qué buscaste esta semana y te costó encontrar?"**. Esa respuesta se convierte en la primera consulta. |
| **No hay caja de chat vacía** | El chat en blanco es el principal punto de fallo en productos de IA. Funcionan mejor los *starter prompts* de un clic según el rol ([ParallelHQ](https://www.parallelhq.com/blog/ai-product-onboarding-ux)). Shape of AI llama a esto *Wayfinders*: Suggestions, Templates, Example gallery, Initial CTA ([shapeof.ai](https://www.shapeof.ai/)). | Ofrece 3 chips de preguntas sugeridas según el área elegida, más la pregunta que el usuario escribió en la entrevista. |
| **Guía contextual en vez de tours** | Solo 4 de 10 herramientas de IA siguen usando tooltips o checklists. Las demás enseñan con prompts de ejemplo y *empty states* con CTA ([UserGuiding](https://userguiding.com/blog/how-top-ai-tools-onboard-new-users)). Los walkthroughs contextuales casi siempre superan a un tour forzado ([Userpilot](https://userpilot.com/blog/user-onboarding-flow/)). | Nada de tour de 8 tooltips. Las pistas aparecen en el momento: "Conecté el correo. ¿Quieres ver qué encontré?". |
| **Divulgación progresiva de conexiones** | Glean recomienda arrancar con pocas fuentes de alto valor, un grupo de usuarios acotado y unos pocos casos de uso concretos ([Glean Community](https://community.glean.com/en/public/resources/how-do-successful-customers-phase-their-glean-rollout-so-it-doesnt-overwhelm-it-or-end-users-2026-04-23)). En Dust, primero se conectan las fuentes y luego se crea el agente, y las conexiones se configuran a nivel de workspace ([Dust docs](https://docs.dust.tt/docs/user-documentation/admins/quickstart)). | Pide solo 2 fuentes al inicio (las que el usuario nombró). Las demás quedan como "Mycelium detectó que tu equipo usa SharePoint: conéctalo para ver 340 documentos más". |
| **Aprender haciendo trabajo real** | En Linear, el onboarding dura cerca de 1 minuto y las tareas de aprendizaje llegan como issues reales en tu cola. La activación es resolver el primer issue ([Candu](https://www.candu.ai/blog/linear-onboarding-teardown), [Appcues](https://www.appcues.com/blog/the-10-best-user-onboarding-experiences), [Supademo](https://supademo.com/user-flow-examples/linear)). | El primer "ejercicio" es la pregunta real del usuario, no un tutorial. |
| **Datos de ejemplo mientras indexa** | Superhuman subió la activación un 17 % con un *synthetic inbox* (un buzón sintético) **(dato de un título de sesión de Amplitude, no verificado)** ([Amplitude](https://amplitude.com/events/the-onboarding-lab-series)). Notion AI avisa que la ingesta de conectores tarda hasta 36 h, y el contenido nuevo hasta 3 h ([Notion Help](https://www.notion.com/help/notion-ai-connectors)). | Mientras indexa, ofrece "**Explora con la empresa demo**" o "Ya indexé tus últimos 30 días. Lo demás llegará esta noche". Esto resuelve la objeción realista de que indexar tarda. |
| **Onboarding humano, convertido en producto** | El 65 % de los clientes de Superhuman se pasó por completo tras una sesión 1:1 de 30 min. Luego trasladaron esas lecciones a flujos self-serve ([First Round Review](https://review.firstround.com/superhuman-onboarding-playbook/), [blog Superhuman](https://blog.superhuman.com/the-fastest-way-to-inbox-zero-a-single-coaching-session/)). | El onboarding conversacional de Mycelium puede imitar a un "concierge": un agente que entrevista, configura y muestra resultados. |
| **El aha no puede depender de un evento futuro** | Una crítica de Granola: no hay checklist ni "haz esto ahora", y el usuario debe esperar a su próxima reunión para ver valor (time-to-aha 2/5) ([MeetingNotes teardown](https://meetingnotes.com/blog/granola-ai-teardown)). Lo que sí funciona: ver las notas generarse en tiempo real. | **No** dejes al usuario esperando a que indexe. Dale algo útil en el minuto 2. |
| **Permisos visibles** | Los conectores de Notion AI respetan los permisos de cada usuario: cada persona solo ve lo que ya podía ver ([Notion Help](https://www.notion.com/help/notion-ai-connectors)). | Pon un mensaje explícito en el onboarding: "Solo veo lo que tú ya puedes ver. Nada se comparte sin permiso". Es clave para el criterio de viabilidad de implementación (IT/seguridad). |

### 2.2 Flujo de onboarding propuesto (8 pantallas)

1. **Bienvenida con promesa concreta:** "Dime qué necesitas y te digo dónde está, con la fuente".
2. **Entrevista (chat, 4 preguntas):** nombre y rol → área (chips: Ventas, CS, Operaciones, Finanzas, RR. HH.) → herramientas que usa (logos clicables) → "¿Qué buscaste esta semana y te costó encontrar?".
3. **Conexión mínima:** OAuth simulado de 2 fuentes, con el mensaje de permisos. Barra de progreso del tipo "Leyendo 1.240 correos y 86 tickets…".
4. **El mapa ("Tu micelio"):** visualización tipo red de **dónde vive la información** de su área. Por ejemplo: "Los acuerdos con clientes viven 60 % en el correo, 30 % en el CRM, 10 % en Slack" y "Hay 3 versiones del contrato marco en SharePoint". Este es el **momento wow diferenciador** (Innovación): nadie más te muestra el mapa antes de responder.
5. **Primera respuesta (aha):** responde la pregunta del paso 2 con citas, confianza y acciones.
6. **Acción:** el usuario ejecuta una acción sugerida (borrador de correo, crear issue en Linear, actualizar el CRM). Ahí cierra el "resuelve algo concreto".
7. **Siguiente paso progresivo:** "Conecta SharePoint para responder también sobre contratos" y "Invita a tu equipo".
8. **Estado de "memoria":** qué aprendió Mycelium de ti (patrón *Memory* de Shape of AI), editable.

### 2.3 Patrones de UI para respuestas (citas, confianza, acciones)

**Citas**
- NN/g observa que **la gente rara vez hace clic en las citas** y que una respuesta "bien citada" puede generar sobreconfianza. Recomienda citas visualmente distintas y fáciles de ver, sin esconderlas en el texto ([NN/g: Explainable AI](https://www.nngroup.com/articles/explainable-ai/)).
- Hay dos estilos: chips de fuentes separados de la respuesta (Copilot) o etiquetas inline junto a la frase citada (Perplexity) ([NN/g](https://www.nngroup.com/articles/explainable-ai/)). **Para Mycelium conviene inline con hover:** un chip `[el correo · Carlos R. · 12 nov]` que al pasar el cursor muestra el fragmento exacto ([Lazarev](https://www.lazarev.agency/articles/ai-ux-patterns)).
- Shape of AI clasifica *Citations*, *References*, *Verification* y *Stream of Thought* como **Governors** (control humano), y *Caveat*, *Consent*, *Data ownership* y *Disclosure* como **Trust builders** ([shapeof.ai](https://www.shapeof.ai/)).
- No inventes citas: una cita falsa es peor que no mostrar ninguna ([Telerik](https://www.telerik.com/blogs/ai-ux-patterns-user-trust)). En el prototipo, cada cita debe abrir un "documento" falso coherente.

**Nivel de confianza**
- El modelo no entrega un puntaje de confianza que puedas mostrar tal cual. Es mejor una escala por respuesta según el tipo de afirmación ([Designing for Confident Wrong Answers](https://mspk.substack.com/p/designing-for-confident-wrong-answers)).
- Un estudio con 26 personas encontró que subrayados de color según qué tan bien coincide la cita con su fuente aumentaron la confianza y las verificaciones ([arXiv 2601.14611](https://arxiv.org/html/2601.14611v1)). Es un estudio pequeño, así que tómalo como indicio.
- **Propuesta:** tres niveles, explicados en lenguaje humano y no con porcentajes.
  - 🟢 **Confirmado**: 2 o más fuentes coinciden.
  - 🟡 **Probable**: hay una sola fuente, o la fuente tiene más de 90 días.
  - 🔴 **Contradictorio**: las fuentes no coinciden. Se muestran ambas y se sugiere a quién preguntar. Este caso es potente en la demo: "En el CRM dice US$40K, pero el último correo de Carlos dice US$35K".

**Acciones sugeridas**
- Al pie de cada respuesta, 2 o 3 botones contextuales: *Redactar respuesta*, *Crear issue en Linear*, *Actualizar el CRM*, *Preguntar al dueño* (persona detectada como experta).
- Patrón *Draft mode / Action plan*: antes de ejecutar, se muestra un borrador editable ([shapeof.ai](https://www.shapeof.ai/)). Así se mantiene el humano en el control.
- Agrega "**¿Quién sabe de esto?**": Mycelium mapea personas, no solo documentos. Es otra diferencia frente a un buscador.

### 2.4 Sugerencia de área y 3 casos de uso (para el pitch)

**Área recomendada: Customer Success / Cuentas clave.** El dolor es muy visible: la información del cliente vive repartida entre el correo, CRM, Linear (bugs), SharePoint (contratos) y chats. Las consecuencias se pueden medir: churn, tiempo de preparación de reuniones y onboarding de un nuevo CSM.

- **Persona:** "Laura, CSM que entró hace 2 semanas y heredó 25 cuentas".
- **Caso 1 (el de la demo):** "Mañana tengo QBR con Andina Logística. ¿Qué pasó en los últimos 3 meses?". Mycelium arma el resumen con citas (correos, tickets abiertos en Linear, renovación en el CRM, cláusula del contrato en SharePoint), marca una contradicción de precio y sugiere un borrador de agenda.
- **Caso 2:** "¿Este bug ya se lo prometimos a algún cliente?". Cruza Linear con correos y chats.
- **Caso 3:** "Heredé esta cuenta: ¿quién es quién y qué compromisos hay abiertos?". Es un handoff automático.

---

## 3. Pitch ganador de hackathon

### 3.1 Cómo evalúan los jurados

- Los jurados suelen puntuar innovación, viabilidad, impacto y presentación. Es clave **cubrir todos los criterios**, no solo uno. En Devpost se suele usar una escala de 1 a 5 ([Hackathon Starter Pack](https://udaysharmadev.github.io/Hackathon-Starter-Pack-Complete-Guide-Roadmap/11-presentation-winning/), [DEV: jacklyn](https://dev.to/jacklyn/how-to-make-your-devpost-submissions-not-suck-37i0)).
- Premian **una demo que funciona** por encima de una arquitectura elegante que nadie ve ([DEV: kurbaitaev](https://dev.to/kurbaitaev/what-judges-actually-score-notes-from-a-year-of-hackathon-judging-3p4l)). Un buen pitch puede ganarle a una idea más ambiciosa ([The Capital](https://medium.com/thecapital/how-to-win-a-hackathon-from-a-judge-mentor-and-participant-perspective-b7bfe9cd20a1)).
- **Mapa de nuestros criterios a secciones del pitch:**
  - Impacto 30 % → dato del problema y métrica de antes/después de la persona.
  - Innovación 20 % → el **mapa de dónde vive la información**, la confianza con contradicciones y el "quién sabe de esto".
  - Viabilidad técnica 20 % → un prototipo coherente de punta a punta, con datos consistentes.
  - Viabilidad de implementación 20 % → plan de piloto de 30 días, permisos, conectores estándar (MCP) y qué necesita IT.
  - Presentación 10 % → historia, ritmo y tiempo exacto.

### 3.2 Estructura recomendada (4-5 min; ajústala al tiempo oficial)

| Tiempo | Bloque | Contenido |
|---|---|---|
| 0:00-0:20 | **Gancho** | "Laura entró hace 2 semanas. Mañana tiene una reunión con su cliente más grande y la historia de esa cuenta está repartida en 5 herramientas." |
| 0:20-0:50 | **Problema + dato** | Atlassian (12.000 trabajadores del conocimiento, 2025): los equipos pierden **~25 % de su tiempo buscando respuestas** ([Atlassian State of Teams 2025](https://www.atlassian.com/blog/state-of-teams-2025)). |
| 0:50-3:20 | **Demo del recorrido** (aprox. 60 % del tiempo) | Entrevista → conexión → **mapa** → primera respuesta con citas y una contradicción → acción (borrador de agenda o issue) → "Laura llegó preparada en 4 minutos en vez de 2 horas". |
| 3:20-3:45 | **Por qué ahora** | MCP es un estándar abierto: en dic 2025 pasó a la Agentic AI Foundation (Linux Foundation), con unos 10.000 servidores públicos y 97M de descargas mensuales del SDK (mayo 2026) **(cifras de blogs, direccionales)** ([GitHub Blog](https://github.blog/open-source/mcp-joins-the-linux-foundation-what-this-means-for-developers-building-the-next-era-of-ai-tools-and-agents/), [DEV](https://dev.to/gentic_news/mcp-hits-10k-servers-97m-monthly-sdk-downloads-by-may-2026-1jbk)). Con eso, "dejar que cualquier IA consulte la memoria de la empresa" ya es implementable. |
| 3:45-4:20 | **Viabilidad de implementación** | Piloto de 30 días en un área: 2 conectores, 10 usuarios, permisos heredados. Métrica: tiempo de preparación de una reunión y tiempo de *ramp-up* de un nuevo CSM. |
| 4:20-4:45 | **Visión + cierre** | "Hoy, Customer Success. Mañana, cada área tiene su micelio y cualquier IA de la empresa responde con la fuente." Repite los 3 puntos clave. |

La estructura sigue las guías de hackathon (problema → usuario → dolor actual → solución → demo → por qué importa → próximos pasos; gancho de unos 20 s) ([Reskilll](https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/), [Salesforce Dev](https://developer.salesforce.com/blogs/2014/07/deliver-winning-pitch-hackathons), [Music Hackspace](https://musichackspace.org/blog/hackathon-presentation-tips)) y la guía de Demo Day de YC (3 o 4 "vértebras" que se recuerdan, decir qué hacen en lenguaje simple y al inicio, una idea por slide, cerrar repitiendo los puntos clave) ([YC: Guide to Demo Day Pitches](https://www.ycombinator.com/blog/guide-to-demo-day-pitches/)).

### 3.3 Errores comunes que hay que evitar

- Tardar en decir qué hace el producto, o no decirlo. Usar jerga ("RAG", "embeddings", "knowledge graph") sin traducirla ([YC](https://www.ycombinator.com/blog/guide-to-demo-day-pitches/)).
- Exagerar o inventar tracción. YC lo llama un error "fatal". Si un número es una estimación, dilo.
- Slides sobrecargadas, leer las slides o hablar sin pausas.
- Pasarse del tiempo: los jurados se desconectan ([Reskilll](https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/)). Incumplir los formatos (p. ej. un video de 15 min donde se pedían 2) hace que partes de la entrega se ignoren ([DEV: jacklyn](https://dev.to/jacklyn/how-to-make-your-devpost-submissions-not-suck-37i0)).
- Tiempos muertos en la demo (cargas, popups) ([Devfolio](https://guide.devfolio.co/docs/guide/participating-in-hackathons/judging-1)).
- Querer construir demasiado: es el error más común ([Builder's Guide](https://intercom.help/builderbase/en/articles/14836119-builder-s-guide-ch-09-scoping-your-project)). **Un solo caso de uso, impecable**, es mejor que tres a medias. Los otros dos se muestran en una slide o como pantallas estáticas.
- No preguntar al inicio cómo se presentará (proyector, conexión, tiempo) ([Microsoft: Tips for winning hackathons](https://learn.microsoft.com/en-us/archive/blogs/matt-harrington/tips-for-winning-hackathons)).

### 3.4 Preparación práctica

- **Una sola voz principal**, la mejor oradora, y otra persona maneja la demo ([YC](https://www.ycombinator.com/blog/guide-to-demo-day-pitches/), [Reskilll](https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/)).
- Ensaya al menos 5 veces con cronómetro, y una vez con alguien con perfil de jurado (producto o negocio) ([Hackathon Starter Pack](https://udaysharmadev.github.io/Hackathon-Starter-Pack-Complete-Guide-Roadmap/11-presentation-winning/)).
- Prepara respuestas a las 5 preguntas obvias: ¿en qué se diferencia de Glean/Notion AI/Copilot?, ¿privacidad y permisos?, ¿cuánto tarda en indexar?, ¿cómo se monetiza?, ¿qué pasa con información contradictoria?
- **Diferencial frente a Glean y Notion AI (para la Q&A):** ellos empiezan por la búsqueda. Mycelium empieza por **el mapa** (dónde vive la información y quién la sabe), es agnóstico de la IA que lo consulte (vía MCP) y hace visibles las contradicciones.

### 3.5 Referentes de pitch

- **Guía de Demo Day de YC (Geoff Ralston):** el marco más citado para pitches cortos ([YC](https://www.ycombinator.com/blog/guide-to-demo-day-pitches/)). Paul Graham advierte que en los Demo Day actuales casi no hay tiempo para demo, así que aquí la demo debe ser el recorrido narrado, no un tour de funciones ([PG: How to Present to Investors](https://paulgraham.com/investors.html)).
- **Kevin Hale (YC), diseño de slides:** legibilidad, simplicidad, obviedad ([YC](https://www.ycombinator.com/blog/how-to-design-a-better-pitch-deck)).
- **Superhuman:** es buen ejemplo de "historia de una persona real" como prueba de valor ([First Round Review](https://review.firstround.com/superhuman-onboarding-playbook/)).
- Notas de jurado de JetBrains 2026 (no se pudo leer el contenido por un 403): [blog.jetbrains.com](https://blog.jetbrains.com/ai/2026/06/how-to-win-a-hackathon-notes-from-the-judging-table/).

---

## 4. Construye en Público (27 nov - 1 dic 2026)

### 4.1 Principios por plataforma

- **LinkedIn (canal principal para un público B2B/empresarial):**
  - Los carruseles en documento son el formato más recomendado, con un engagement cercano al 6,6 % según varias fuentes **(cifras de proveedores)**. El algoritmo valora el *dwell time* (tiempo de permanencia) y pondera más los comentarios que las reacciones. La primera hora es decisiva, y los links externos en el post pierden alcance ([Dataslayer](https://dataslayer.ai/blog/linkedin-algorithm-february-2026-whats-working-now), [Social Media Today](https://www.socialmediatoday.com/news/report-shows-document-posts-on-linkedin-see-more-engagement/816551/), [Neal Schaffer](https://nealschaffer.com/linkedin-post/), [SocialBee](https://socialbee.com/blog/linkedin-algorithm/)).
  - Matiz: hay quien vio que un post de texto alcanzó 5 veces más que un carrusel ([DEV](https://dev.to/synergistdigitalmedia/linkedins-2026-algorithm-the-engagement-bait-era-is-finally-over-68)). Lo mejor es alternar formatos.
  - El *build in public* funciona mejor cuando conecta lo construido con un **problema de la audiencia**, no como un diario de avances ([Lilach Bullock](https://www.lilachbullock.com/linkedin-content-strategy-for-founders/), [DEV: Ruben Hassid](https://dev.to/getchime/ruben-hassids-linkedin-strategy-broken-down-14ao)).
  - Los ganchos rinden más cuando son concretos y tienen contraste ([Neal Schaffer](https://nealschaffer.com/linkedin-post/)). Pon el link al prototipo **en el primer comentario**.
- **X:** sigue siendo el hub del build-in-public tech. Funcionan los hilos con capturas, decisiones y números honestos. Los clips de pantalla superan al texto ([OpenTweet](https://opentweet.io/blog/build-in-public-twitter-guide-saas-founders), [Postory](https://postory.io/blog/build-in-public-x-playbook)). Una actualización diaria plana es "un diario que a nadie le importa": cada post necesita una lección ([Socialync](https://www.socialync.io/blog/founder-build-in-public-content-playbook-2026)).
- **Instagram/TikTok/Reels:** el gancho va en los primeros 2-3 s, con cortes cada 3-5 s y texto en pantalla para quien ve sin sonido. Se valoran más los guardados y compartidos que los likes. En un carrusel, la slide 1 es el gancho ([Later](https://later.com/blog/scroll-stopping-content/), [Hootsuite](https://blog.hootsuite.com/instagram-algorithm/), [DEV: wedgemethod](https://dev.to/wedgemethoddev/social-media-algorithm-secrets-what-actually-gets-pushed-in-2026-32p2)). Graba una vez y publica en todas partes ([Indie Hackers](https://www.indiehackers.com/post/how-are-you-building-in-public-a6dc5aea6c)).
- **Qué mostrar:** el proceso (bocetos y prompts), las **decisiones** con su porqué ("descartamos X por Y"), el **antes/después** (pantalla vacía frente a pantalla con el mapa), los errores y los aprendizajes, y la persona (Laura).
- **Ritmo:** 1-2 piezas al día durante 5 días. Planifica todo hoy, en un solo bloque ([Socialync](https://www.socialync.io/blog/founder-build-in-public-content-playbook-2026)). Comenta 15-20 min al día en posts de 30X, de otros participantes y de mentores.
- Etiqueta a 30X y usa el hashtag oficial del hackathon si existe. Revísalo en HackRadar, porque no pude acceder a las bases.

### 4.2 Calendario día a día

| Día | Plataforma | # | Pieza | Formato | Gancho / contenido |
|---|---|---|---|---|---|
| **Vie 27 nov** | LinkedIn | 1 | **"Aceptamos el reto"** | Texto + 1 imagen (captura del reto o foto del equipo) | "Tu empresa sabe más de lo que cree. El problema es que no sabe *dónde* lo sabe. Tenemos 4 días para diseñar cómo alguien conoce a Mycelium por primera vez. Lo contamos en público." Pregunta final: "¿Dónde se te pierde más información: correo, chats o carpetas?" (genera comentarios). |
| Vie 27 nov | X | 2 | Hilo de arranque | Hilo de 5 tuits | El reto en 1 frase, el área elegida y por qué, la persona (Laura), el plan de 4 días y "síguenos". |
| **Sáb 28 nov** | LinkedIn | 3 | **"Entrevistamos a 5 personas de CS"** (o hacemos una encuesta rápida) | Carrusel de 6 slides | Slide 1: "Le preguntamos a 5 CSMs dónde buscan la historia de un cliente. Nadie respondió lo mismo." Luego las citas reales, el mapa de herramientas y la conclusión que da forma al onboarding. |
| Sáb 28 nov | Reels/TikTok | 4 | **"De servilleta a pantalla"** | Video de 20-30 s | Gancho: "Así se ve un onboarding de IA en papel… y 3 horas después." Time-lapse de bocetos → prompt → primera pantalla en Lovable. |
| **Dom 29 nov** | X + LinkedIn | 5 | **"La decisión que más discutimos"** | Hilo (X) y texto con 2 capturas (LI) | "¿Empezar por un chat vacío o por un mapa? Elegimos el mapa. Por qué: la caja en blanco es el principal punto de fallo de los productos de IA." Antes/después de las dos versiones. |
| Dom 29 nov | Instagram | 6 | **"3 patrones que robamos de los mejores"** | Carrusel de 5 slides | Linear (aprender con trabajo real), Granola (ver el valor en vivo), Superhuman (concierge → producto), cada uno aplicado a Mycelium. |
| **Lun 30 nov** | LinkedIn | 7 | **"Cómo debería responder una IA que lee tu empresa"** | Carrusel de 7 slides (el post más "guardable") | Citas inline, semáforo de confianza, contradicciones visibles, acciones sugeridas y "quién sabe de esto". Gancho: "Una IA que responde sin fuente es un rumor con buena ortografía." |
| Lun 30 nov | Reels/TikTok + X | 8 | **"Le hice esta pregunta y me encontró una contradicción"** | Grabación de pantalla de 25-35 s | El momento wow: "El CRM dice US$40K. El último correo dice US$35K. Mycelium te avisa antes de tu reunión." |
| **Mar 1 dic** | LinkedIn (+ X, IG) | 9 | **"Lo construimos. Pruébalo."** | Video de 60-90 s del recorrido completo de Laura + link en el primer comentario | Gancho: "Laura entró hace 2 semanas. Mañana tiene QBR con su cliente más grande. Así lo resolvió en 4 minutos." Cierre: aprendizajes, agradecimiento a 30X y "¿qué área debería tener su micelio después?". |
| Mar 1 dic (opcional) | X | 10 | **"Lo que aprendimos en 5 días"** | Hilo de 7 tuits | Lo que funcionó, lo que descartamos, lo que haríamos distinto y el costo real de herramientas (créditos usados). Este tipo de transparencia genera confianza. |

### 4.3 Plantillas rápidas

- **Fórmula de gancho:** [situación concreta de la persona] + [tensión] + [promesa]. Ejemplo: "Heredó 25 cuentas. Cero contexto. 1 pregunta."
- **Estructura de carrusel de 6 slides:** gancho → problema → insight → solución (captura) → detalle o decisión → CTA o pregunta. Cada una de las slides 1 a 3 debería funcionar sola como gancho ([DEV: Instagram carousels](https://dev.to/wedgemethoddev/instagram-growth-strategy-2026-how-to-get-your-first-10k-followers-with-carousels-8l3)).
- **Video corto:** 0-2 s gancho con texto grande → 2-20 s pantalla en acción → 20-30 s resultado + CTA. Siempre con subtítulos.
- **Checklist por post:** ¿tiene una lección o decisión (no solo "avanzamos")? ¿hay una captura real? ¿termina con una pregunta? ¿el link está en un comentario? ¿se etiquetó a 30X?

---

## 5. Plan de trabajo sugerido (cruzado con redes)

| Día | Producto | Redes |
|---|---|---|
| Vie 27 | Elegir área y persona. Escribir el guion de datos falsos y el JSON de respuestas. Boceto de 8 pantallas. | #1, #2 |
| Sáb 28 | 3-5 mini entrevistas o encuesta. Construir el onboarding (pantallas 1-4) en Lovable. | #3, #4 |
| Dom 29 | Mapa + primera respuesta con citas y confianza. Decidir el modo híbrido. | #5, #6 |
| Lun 30 | Acción final, casos 2 y 3 (estáticos), pulido. Grabar el video de respaldo. Primer ensayo del pitch. | #7, #8 |
| Mar 1 | Ensayos cronometrados, deck final, entrega. | #9, #10 |

---

## 6. Todas las fuentes

**Herramientas**
- https://lovable.dev/pricing · https://www.softr.io/blog/lovable-pricing · https://docs.lovable.dev/features/ai · https://lovable.dev/blog/lovable-cloud
- https://v0.app/pricing · https://vercel.com/blog/updated-v0-pricing
- https://www.bolt.new/pricing · https://dupple.com/learn/bolt-new-pricing
- https://help.figma.com/hc/en-us/articles/32640822050199 · https://supabase.com/blog/figma-make-support-for-supabase · https://forum.figma.com/share-your-feedback-26/figma-make-ai-credit-limits-not-feasible-51713/index3.html · https://animaapp.com/blog/ai-design-en/figma-make/
- https://www.framer.com/blog/ai-credits-simpler-plans-and-lower-prices/ · https://dupple.com/learn/framer-pricing
- https://support.claude.com/en/articles/9547008-share-artifacts · https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them
- https://hostadvice.com/ai-app-builders/lovable-vs-bolt-vs-vervel-v0/ · https://betterstack.com/community/comparisons/bolt-vs-v0-vs-lovable/ · https://superframeworks.com/compare/lovable-vs-bolt-vs-v0

**UX y onboarding**
- https://www.shapeof.ai/
- https://userguiding.com/blog/how-top-ai-tools-onboard-new-users
- https://www.parallelhq.com/blog/ai-product-onboarding-ux
- https://www.appcues.com/product-adoption-academy/value-first-onboarding · https://www.appcues.com/blog/the-10-best-user-onboarding-experiences
- https://www.chameleon.io/blog/first-time-user-experience · https://userpilot.com/blog/user-onboarding-flow/
- https://www.candu.ai/blog/linear-onboarding-teardown · https://supademo.com/user-flow-examples/linear · https://linear.app/docs/start-guide
- https://meetingnotes.com/blog/granola-ai-teardown · https://www.granola.ai/blog/granola-free-trial-get-started
- https://review.firstround.com/superhuman-onboarding-playbook/ · https://blog.superhuman.com/the-fastest-way-to-inbox-zero-a-single-coaching-session/ · https://amplitude.com/events/the-onboarding-lab-series
- https://docs.glean.com/connectors/connectors-power-glean · https://community.glean.com/en/public/resources/how-do-successful-customers-phase-their-glean-rollout-so-it-doesnt-overwhelm-it-or-end-users-2026-04-23
- https://docs.dust.tt/docs/user-documentation/admins/quickstart
- https://www.notion.com/help/notion-ai-connectors · https://www.notion.com/help/guides/use-ai-connectors-to-access-more-of-your-teams-knowledge
- https://www.nngroup.com/articles/explainable-ai/ · https://arxiv.org/html/2601.14611v1 · https://mspk.substack.com/p/designing-for-confident-wrong-answers · https://www.telerik.com/blogs/ai-ux-patterns-user-trust · https://www.lazarev.agency/articles/ai-ux-patterns

**Pitch**
- https://www.ycombinator.com/blog/guide-to-demo-day-pitches/ · https://www.ycombinator.com/blog/how-to-design-a-better-pitch-deck · https://paulgraham.com/investors.html
- https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/ · https://developer.salesforce.com/blogs/2014/07/deliver-winning-pitch-hackathons · https://musichackspace.org/blog/hackathon-presentation-tips
- https://guide.devfolio.co/docs/guide/participating-in-hackathons/judging-1 · https://dev.to/jacklyn/how-to-make-your-devpost-submissions-not-suck-37i0 · https://dev.to/kurbaitaev/what-judges-actually-score-notes-from-a-year-of-hackathon-judging-3p4l
- https://intercom.help/builderbase/en/articles/14836119-builder-s-guide-ch-09-scoping-your-project · https://udaysharmadev.github.io/Hackathon-Starter-Pack-Complete-Guide-Roadmap/11-presentation-winning/ · https://medium.com/thecapital/how-to-win-a-hackathon-from-a-judge-mentor-and-participant-perspective-b7bfe9cd20a1 · https://learn.microsoft.com/en-us/archive/blogs/matt-harrington/tips-for-winning-hackathons
- Datos del problema y del "por qué ahora": https://www.atlassian.com/blog/state-of-teams-2025 · https://github.blog/open-source/mcp-joins-the-linux-foundation-what-this-means-for-developers-building-the-next-era-of-ai-tools-and-agents/ · https://dev.to/gentic_news/mcp-hits-10k-servers-97m-monthly-sdk-downloads-by-may-2026-1jbk · https://stacklok.com/wp-content/uploads/2026/01/State-of-MCP-in-Software-2026_FINAL.pdf

**Redes / Construye en Público**
- https://dataslayer.ai/blog/linkedin-algorithm-february-2026-whats-working-now · https://www.socialmediatoday.com/news/report-shows-document-posts-on-linkedin-see-more-engagement/816551/ · https://nealschaffer.com/linkedin-post/ · https://socialbee.com/blog/linkedin-algorithm/ · https://dev.to/synergistdigitalmedia/linkedins-2026-algorithm-the-engagement-bait-era-is-finally-over-68
- https://www.lilachbullock.com/linkedin-content-strategy-for-founders/ · https://dev.to/getchime/ruben-hassids-linkedin-strategy-broken-down-14ao
- https://opentweet.io/blog/build-in-public-twitter-guide-saas-founders · https://postory.io/blog/build-in-public-x-playbook · https://www.socialync.io/blog/founder-build-in-public-content-playbook-2026 · https://www.indiehackers.com/post/how-are-you-building-in-public-a6dc5aea6c · https://mercury.com/blog/building-in-public-pros-cons
- https://later.com/blog/scroll-stopping-content/ · https://blog.hootsuite.com/instagram-algorithm/ · https://dev.to/wedgemethoddev/social-media-algorithm-secrets-what-actually-gets-pushed-in-2026-32p2 · https://dev.to/wedgemethoddev/instagram-growth-strategy-2026-how-to-get-your-first-10k-followers-with-carousels-8l3
