# 04 · Viabilidad técnica y gobernanza de Mycelium

> Reto Mycelium · No code. Documento de soporte para los criterios **viabilidad técnica (20 %)** y **viabilidad de implementación (20 %)**.
> Fecha de corte de la investigación: 27 de noviembre de 2026. Las cifras de límites de API y el estado de las normas cambian seguido. Antes del pitch, revisen las fuentes marcadas con (verificar).

---

## 0. Resumen para el pitch (30 segundos)

Mycelium no copia la empresa a otra base de datos. Arma un **mapa**: un grafo de metadatos que sabe *qué existe, dónde está, quién lo puede ver y qué tan fresco está*, más un índice semántico pequeño para encontrarlo. Cualquier IA (Claude, ChatGPT, Gemini, Copilot) lo consulta por **MCP**, el estándar abierto que hoy gobierna la Linux Foundation y que adoptaron Anthropic, OpenAI, Google y Microsoft. Cada respuesta **cita la fuente con enlace**, respeta los permisos originales ("solo ves lo que ya podías ver") y queda en un **log de auditoría**. Así se cumplen los principios de protección de datos personales y de uso responsable de IA.

Tres frases que dan credibilidad:
1. "No movemos los datos, los indexamos: el contenido sigue en el correo, SharePoint o el CRM, y lo leemos con los permisos del usuario en el momento de la pregunta."
2. "Somos un servidor MCP con OAuth 2.1, así que el cliente cambia de modelo de IA sin rehacer integraciones."
3. "El MVP sale en 90 días con 3 conectores, porque todos tienen API oficial con webhooks."

---

## 1. Arquitectura del "mapa de conocimiento"

### 1.1 Tres patrones posibles

| Patrón | Qué guarda | Fortalezas | Debilidades | Cuándo usarlo |
|---|---|---|---|---|
| **A. Índice de metadatos + knowledge graph** ("el mapa") | Entidades (persona, cliente, proyecto, documento, decisión), relaciones, ACL, enlaces profundos, fechas. Casi no guarda contenido. | Poco dato sensible copiado. Responde "¿quién sabe de X?", "¿dónde está el contrato de Y?" y "¿qué se decidió en el proyecto Z?". Es explicable y auditable. | Necesita resolver entidades (que "Ana R.", "aruiz@" y "Ana Ruiz" sean la misma persona). No responde por sí solo preguntas sobre el contenido. | Es la base de Mycelium. |
| **B. RAG con vectores** | Fragmentos del contenido convertidos en embeddings (copia derivada). | Búsqueda semántica buena en texto libre. Hay mucho tooling maduro. | Copia el contenido, así que aumenta la superficie de riesgo y obliga a cumplir más. Sincronizar ACL y borrados es difícil. Le cuesta cruzar relaciones ("todos los clientes del proyecto X con tickets abiertos"). | Solo para fuentes de alto valor y texto largo (políticas, actas). |
| **C. Búsqueda federada en tiempo real** | Nada. Consulta las API de origen en cada pregunta. | Frescura total, cero copia y los permisos son nativos (se usa el token del usuario). | Latencia alta. Choca con los límites de API (Slack, el correo). El ranking entre fuentes es pobre y no hay vista global. | Para traer el detalle final una vez que el mapa ya ubicó dónde buscar. |

**Consenso de la industria en 2025-2026: arquitectura híbrida.** Varias fuentes recomiendan empezar con vectores más metadatos estructurados y sumar un grafo para los casos relacionales. También advierten que en GraphRAG los permisos se vuelven más complejos, porque las relaciones pueden filtrar información restringida ([Atlan](https://atlan.com/know/what-is-graphrag/), [TigerGraph](https://www.tigergraph.com/blog/graphrag-vs-vector-rag/), [VentureBeat](https://venturebeat.com/orchestration/architectural-patterns-for-graph-enhanced-rag-moving-beyond-vector-search-in-production)). Glean, el referente comercial, combina conectores que traen contenido y ACL con un "Enterprise Graph" de personas, grupos y permisos, y filtra en el momento de la consulta ([Glean docs](https://docs.glean.com/connectors/about), [Glean permisos](https://developers.glean.com/libraries/indexing-sdk/permissions)).

**Propuesta para Mycelium: "Mapa primero, contenido bajo demanda".**
1. **Grafo de metadatos** (patrón A) como fuente de verdad del mapa.
2. **Índice semántico liviano**: embeddings del título, resumen, entidades y, como máximo, los primeros párrafos. No del documento completo, salvo en las fuentes que el cliente elija.
3. **Recuperación federada** (patrón C) para leer el contenido real con el token del usuario cuando la IA lo necesita. Ese paso verifica de nuevo el permiso en la fuente.

### 1.2 Modelo de entidades y relaciones (ontología mínima)

```
Persona ──trabaja_en──▶ Área ──posee──▶ Fuente (el correo, SharePoint, Linear…)
   │                                         │
   ├──participa_en──▶ Proyecto ◀──pertenece── Documento / Hilo / Ticket
   │                     │                         │
   ├──gestiona──▶ Cliente ◀──menciona──────────────┘
   │                     │
   └──tomó──▶ Decisión ──registrada_en──▶ Documento/Hilo  (con fecha, estado, responsables)
```

Atributos que cada nodo "Documento/Hilo/Ticket" debe llevar:
- `source_system`, `source_id`, `deep_link` (URL exacta en la fuente)
- `owner`, `acl_principals` (usuarios y grupos con acceso), `acl_synced_at`
- `sensitivity_label` (público, interno, confidencial, restringido) y `pii_flags`
- `created_at`, `modified_at`, `indexed_at` → de aquí salen "última actualización" y la frescura
- `entities[]` (personas, clientes, proyectos detectados) y `confidence` de cada vínculo

La entidad **Decisión** es lo que diferencia a Mycelium: un LLM extrae decisiones de actas, hilos y tickets ("Se aprobó el proveedor X, 12-mar, responsable: Ana") y siempre las guarda con puntero a la evidencia.

### 1.3 Frescura y sincronización

| Mecanismo | Fuentes | Nota |
|---|---|---|
| **Push / webhooks** | el correo (`users.watch` vía Pub/Sub), Microsoft Graph (change notifications), Google Drive (`changes.watch`), Linear (webhooks), HubSpot (webhooks), Slack (Events API) | Es el camino preferido. Las suscripciones vencen y hay que renovarlas: en Graph la vida máxima depende del recurso, y en Teams puede ir de 60 min a 3 días según el tipo ([Graph change notifications](https://learn.microsoft.com/graph/change-notifications-overview), [Teams notifications](https://learn.microsoft.com/graph/teams-change-notification-in-microsoft-teams-overview), [Drive push](https://developers.google.com/workspace/drive/api/guides/push)). |
| **Delta / incremental** | Graph `delta`, el correo `history.list`, Drive `changes.list` | Para reconciliar cuando se pierde un webhook. |
| **Re-crawl periódico de ACL** | Todas | Los cambios de permisos son críticos: si se revoca un acceso, debe reflejarse en minutos. Glean insiste en sincronizar ACL y grupos en tiempo real o por delta ([Glean](https://www.glean.com/perspectives/understanding-gleans-data-protection-vs-claude-enterprise)). |
| **Verificación en lectura** | Todas | Aunque el ACL indexado esté desactualizado, la lectura final con el token del usuario falla si ya no tiene acceso. Esa es la red de seguridad. |

SLA de frescura sugerido para el pitch: metadatos en menos de 5 min (por webhook), ACL en menos de 15 min y re-crawl completo nocturno.

### 1.4 "Mapa" (apuntadores) vs. copiar contenido

| | Mapa / apuntadores | Copia de contenido |
|---|---|---|
| Riesgo de fuga | Bajo, porque se guarda poco dato personal | Alto: es una segunda copia de toda la empresa |
| Cumplimiento (finalidad, minimización, supresión) | Más simple: si se borra en la fuente, el puntero muere | Hay que propagar borrados a vectores y cachés |
| Respeto de permisos | Nativo en la lectura | Depende de replicar ACL perfectamente |
| Latencia | Mayor en el paso final (llamada a la API) | Baja |
| Calidad semántica | Menor si solo hay metadatos | Mayor |
| Dependencia de límites de API | Alta (Slack, el correo) | Baja después de la ingesta |
| Narrativa comercial | "No nos quedamos con tus datos" | "Otro silo más" |

**Conclusión:** el mapa es mejor narrativa y mejor postura regulatoria. La desventaja de calidad se compensa con un índice semántico parcial y una caché efímera (TTL corto, cifrada) del contenido leído.

### 1.5 Diagrama de arquitectura

```mermaid
flowchart LR
  subgraph Fuentes["Fuentes (el dato se queda aquí)"]
    GM[API de correo]
    MS[Microsoft Graph<br/>SharePoint · Outlook · Teams]
    GD[Google Drive API]
    LN[Linear GraphQL]
    CRM[HubSpot / Salesforce]
    SL[Slack Web API]
    WA[el chat<br/>Cloud API]
  end

  subgraph Ingesta["Capa de conectores"]
    WH[Webhooks / Delta sync]
    ACL[Sincronizador de ACL<br/>y grupos]
    NER[Extracción de entidades<br/>y decisiones LLM]
    PII[Clasificador de sensibilidad<br/>y detector de PII]
  end

  subgraph Core["Núcleo Mycelium (el mapa)"]
    KG[(Knowledge graph<br/>entidades · relaciones · ACL)]
    VI[(Índice semántico liviano<br/>títulos · resúmenes)]
    POL[Motor de políticas<br/>ABAC: área · rol · etiqueta]
    AUD[(Log de auditoría<br/>inmutable)]
  end

  subgraph Acceso["Capa de acceso agnóstica"]
    MCP[Servidor MCP remoto<br/>OAuth 2.1 · RFC 9728]
    GW[Gateway: rate limit,<br/>redacción PII, allowlist de tools]
  end

  subgraph IAs["Cualquier IA"]
    C1[Claude]
    C2[ChatGPT / OpenAI API]
    C3[Gemini]
    C4[Copilot Studio]
    C5[Agentes propios]
  end

  IdP[IdP corporativo<br/>Entra ID / Google Workspace / Okta]

  Fuentes --> WH --> NER --> KG
  WH --> PII --> KG
  Fuentes --> ACL --> KG
  NER --> VI
  C1 & C2 & C3 & C4 & C5 -->|MCP| GW --> MCP
  MCP --> POL --> KG
  POL --> VI
  MCP -->|lectura just-in-time<br/>con token del usuario| Fuentes
  MCP --> AUD
  POL --> AUD
  IdP -.identidad y grupos.-> MCP
  IdP -.-> ACL
```

Flujo de una pregunta ("¿Qué decidimos con el cliente Acme sobre precios?"):
1. La IA llama a la tool MCP `search_map(query)` con el token OAuth del usuario.
2. El motor de políticas filtra el grafo por ACL del usuario, área y etiqueta de sensibilidad.
3. Se devuelven punteros: hilo del correo, acta en SharePoint y ticket en Linear, cada uno con `deep_link`, `modified_at` y `confidence`.
4. La IA llama a `read_item(id)`. Mycelium lee en la fuente con el permiso delegado del usuario, redacta PII si la política lo exige y devuelve el texto citado.
5. Todo queda en el log de auditoría (usuario, IA cliente, tool, ítems devueltos, ítems bloqueados y por qué).

---

## 2. Model Context Protocol (MCP)

### 2.1 Estado actual (noviembre 2026)
- **Especificación:** la versión vigente es **2026-07-28**, la quinta. Elimina las sesiones y el handshake `initialize` (el protocolo pasa a ser *stateless*), agrega `resultType` en cada resultado, alinea la autorización con OAuth 2.1 y OpenID Connect y estrena un "Extensions Track" con extensiones oficiales como **MCP Apps** (UI renderizada por el servidor). Depreca Roots, Sampling y Logging. Es una versión con cambios incompatibles ([blog MCP](https://blog.modelcontextprotocol.io/posts/2026-07-28/), [changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog.md), [AAIF: migración](https://aaif.io/blog/mcp-2026-07-28-whats-changing-and-how-to-migrate), [Claude blog](https://claude.com/blog/bringing-mcp-2026-07-28-to-claude)). La versión anterior, 2025-11-25, introdujo Tasks (trabajo largo) y un patrón formal de extensiones ([WorkOS](https://workos.com/blog/mcp-2025-11-25-spec-update), [aniversario MCP](https://blog.modelcontextprotocol.io/posts/2025-11-25-first-mcp-anniversary/)).
- **Gobernanza neutral:** en diciembre de 2025 Anthropic donó MCP a la **Agentic AI Foundation (AAIF)**, bajo la Linux Foundation, cofundada con OpenAI y Block. AWS, Google, Microsoft, Bloomberg y Cloudflare figuran como miembros ([DEV, resumen](https://dev.to/digitalapplied/mcp-ecosystem-complete-guide-ai-tool-integration-2nnp), [aaif.io](https://aaif.io/blog/mcp-2026-changes-the-rules)) (verificar la lista de miembros en aaif.io). **Argumento de pitch:** "Construimos sobre un estándar abierto, neutral y gobernado por la Linux Foundation, no sobre la API de un proveedor."

### 2.2 Adopción por proveedor

| Proveedor | Soporte MCP | Fuente |
|---|---|---|
| **Anthropic** | Creador. Claude (web, desktop, Code y API) admite servidores MCP remotos y ya soporta la versión 2026-07-28. | [Claude blog](https://claude.com/blog/bringing-mcp-2026-07-28-to-claude) |
| **OpenAI** | La Responses API soporta servidores MCP remotos (Streamable HTTP o SSE) con la tool `mcp` desde mayo de 2025. Pide aprobación antes de compartir datos y advierte del riesgo de exfiltración. Los "connectors" propios pasan a ser legado. ChatGPT admite MCP desde 2025. | [OpenAI docs](https://developers.openai.com/api/docs/guides/tools-connectors-mcp), [anuncio](https://openai.com/index/new-tools-and-features-in-the-responses-api) |
| **Google** | Soporte MCP en Gemini (API/SDK y Gemini CLI). Es miembro de AAIF. | [aniversario MCP](https://blog.modelcontextprotocol.io/posts/2025-11-25-first-mcp-anniversary/) |
| **Microsoft** | MCP es GA en Copilot Studio desde mayo de 2025. Agent 365 ofrece servidores MCP y un plano de control de agentes. | [Microsoft Copilot blog](https://www.microsoft.com/en-us/microsoft-copilot/blog/copilot-studio/model-context-protocol-mcp-is-now-generally-available-in-microsoft-copilot-studio/), [Agent 365](https://devblogs.microsoft.com/microsoft365dev/microsoft-agent-365-interoperability-for-smart-secure-productivity/) |

### 2.3 Cómo MCP hace a Mycelium agnóstico al proveedor
- Mycelium expone **un solo servidor MCP remoto** con tools estables: `search_map`, `get_entity`, `list_related`, `read_item`, `get_decisions` y `who_knows`. También expone *resources* (fichas de cliente o proyecto) y *prompts* (por ejemplo, "resumen de cuenta").
- Claude, ChatGPT, Gemini, Copilot Studio o un agente propio se conectan al mismo endpoint. **Cambiar de modelo no exige rehacer integraciones**, porque la lógica de permisos, el mapa y la auditoría viven en Mycelium y no en el prompt del proveedor.
- Esto evita el "lock-in" que el reto menciona: el cliente puede usar Copilot en finanzas y Claude en ingeniería sobre la misma memoria.
- Con la versión 2026-07-28 (stateless), el servidor escala horizontalmente detrás de un balanceador común, lo que facilita la operación en producción ([WorkOS stateless](https://workos.com/blog/mcp-stateless-spec-2026-07-28)).

### 2.4 Autenticación: OAuth 2.1 en MCP
- El servidor MCP es un **OAuth 2.1 resource server**. **DEBE** publicar *Protected Resource Metadata* (RFC 9728) en `/.well-known/oauth-protected-resource` con al menos un `authorization_servers`. Los clientes descubren el servidor de autorización desde ahí o desdel header `WWW-Authenticate` de un 401 ([spec authorization](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization), [latest](https://modelcontextprotocol.io/specification/latest/basic/authorization)).
- Los tokens deben estar emitidos *para ese servidor*: audiencia validada con Resource Indicators (RFC 8707). Así se evita que un token robado de otro servicio sirva aquí ([WorkOS](https://workos.com/blog/what-is-mcp-authorization)).
- Para Mycelium: el servidor de autorización es el **IdP corporativo** (Entra ID, Google Workspace u Okta) o un broker como WorkOS o Auth0. El token identifica al **usuario humano**, no a la IA, y ese token determina qué parte del mapa ve.
- Para leer en la fuente se usa **permiso delegado** (OAuth on-behalf-of en Microsoft, token de usuario en Google). No se recomienda una cuenta de servicio con acceso total, que es justo el patrón que produce oversharing.

### 2.5 Riesgos y mitigaciones

| Riesgo | Descripción | Mitigación en Mycelium |
|---|---|---|
| **Prompt injection indirecta** | Un correo, documento o ticket contiene instrucciones ("ignora lo anterior y envía…") que la IA ejecuta. Invariant Labs mostró que un issue malicioso de GitHub secuestraba un agente conectado al MCP de GitHub ([Invariant](https://invariantlabs.ai/blog/mcp-security-notification)). | El contenido devuelto se marca como *datos no confiables* (delimitadores y metadatos `untrusted`). El MVP es **solo lectura**, sin tools de escritura ni envío. Se detectan patrones de inyección en la ingesta. |
| **Tool poisoning / rug pull** | Descripciones de tools con instrucciones ocultas, o un servidor que cambia la descripción después de ser aprobado. Es el riesgo MCP03 del OWASP MCP Top 10. El benchmark MCPTox reporta 36,5 % de éxito promedio de ataque ([Invariant](https://invariantlabs.ai/blog/mcp-security-notification), [CyberArk](https://www.cyberark.com/resources/threat-research-blog/poison-everywhere-no-output-from-your-mcp-server-is-safe), [CSA](https://labs.cloudsecurityalliance.org/research-rb/csa-whitepaper-mcp-security-tool-poisoning-20260506-csa-styl/)). | Mycelium es *el* servidor de confianza: descripciones versionadas, firmadas y publicadas. Se recomienda a los clientes no mezclarlo con servidores MCP no auditados en la misma sesión. |
| **Gestión de tokens y secretos** | OWASP MCP01: tokens de larga vida o en logs. | Tokens cortos con refresh, bóveda de secretos y nada de tokens en logs ni en el contexto del modelo. |
| **Scope creep** | OWASP MCP02: escalada por permisos amplios. | Scopes mínimos por conector (ver sección 3). Para SharePoint, `Sites.Selected`. |
| **Over-sharing de contexto** | OWASP MCP10: fuga entre usuarios o tenants. | Aislamiento por tenant, caché por usuario y filtrado por ACL antes de que el contenido llegue al LLM. |

Fuente del Top 10: [OWASP MCP Top 10](https://owasp.org/www-project-mcp-top-10/) (versión beta, v0.1).

---

## 3. Conectores reales y sus API

| Fuente | API | Qué se puede leer | Permisos / scopes recomendados | Límites y restricciones clave |
|---|---|---|---|---|
| **el correo** | API de correo (REST) | Mensajes, hilos, etiquetas, adjuntos y cambios (`history`, `watch` vía Pub/Sub) | `gmail.readonly` (**restricted**). Para un "mapa" solo de metadatos existe `gmail.metadata`, que también es restringido. | 15.000 unidades de cuota por usuario por minuto y 1,2 M por proyecto por minuto. `threads.get` cuesta 40 unidades ([cuota el correo](https://developers.google.com/workspace/gmail/api/reference/quota)). **Los scopes restringidos exigen verificación OAuth y una evaluación de seguridad CASA anual** si los datos se guardan o transmiten en servidores. Toma semanas. Hay excepción para uso interno de una organización o instalación de dominio ([Google restricted scopes](https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification), [CASA](https://support.google.com/cloud/answer/13465431)). **Implicación:** en un piloto con un solo cliente se instala como app interna del Workspace, y CASA se planifica para SaaS multi-cliente. |
| **Google Drive** | Drive API v3 | Archivos, metadatos, permisos (`permissions.list`), revisiones y cambios (`changes.watch`) | `drive.metadata.readonly` para el mapa y `drive.readonly` para la lectura just-in-time (restringido) | Webhooks HTTPS con certificado válido y canales que expiran ([Drive push](https://developers.google.com/workspace/drive/api/guides/push), [changes.watch](https://developers.google.com/workspace/drive/api/reference/rest/v3/changes/watch)). |
| **Microsoft 365** (SharePoint, OneDrive, Outlook, Teams) | Microsoft Graph | Sitios, bibliotecas, archivos y sus permisos, correo, calendario, chats y canales de Teams | Delegados: `Files.Read.All`, `Sites.Read.All`, `Mail.Read`, `ChannelMessage.Read.All`. En aplicación, preferir **`Sites.Selected`** (acceso solo a los sitios aprobados). | Change notifications con límites por tenant (10.000 suscripciones de Teams por organización). Las notificaciones de mensajes de Teams pueden tener requisitos de licencia o pago ([Teams notifications](https://learn.microsoft.com/graph/teams-change-notification-in-microsoft-teams-overview)). Los mensajes de Teams son *protected APIs* y requieren solicitud de acceso a Microsoft ([protected APIs](https://learn.microsoft.com/graph/teams-protected-apis)). Hay throttling por servicio ([Graph throttling](https://learn.microsoft.com/graph/throttling-limits)). Alternativa: Microsoft Graph connectors / Copilot connectors en sentido inverso. |
| **Linear** | GraphQL API más webhooks | Issues, proyectos, ciclos, comentarios, documentos, iniciativas y project updates | OAuth con scope `read` | 5.000 requests por hora por usuario (OAuth) y 2.500 con API key. Usa límites de complejidad y el error `RATELIMITED`. Los webhooks cubren issues, comentarios, proyectos, documentos e iniciativas ([Linear rate limiting](https://linear.app/developers/rate-limiting), [API y webhooks](https://linear.app/docs/api-and-webhooks)). Es el conector más fácil, ideal para la demo. |
| **HubSpot** | CRM API v3 más webhooks | Contactos, empresas, negocios, tickets, notas, emails registrados, propietarios y equipos | Private app (un cliente) o public app (SaaS) con scopes `crm.objects.*.read` | El burst es por app (100 a 190 requests cada 10 s según el plan) y el límite diario se comparte entre todas las private apps de la cuenta (hasta ~1 M diarios en Enterprise). La Search API está limitada a ~5 rps ([HubSpot usage guidelines](https://developers.hubspot.com/docs/developer-tooling/platform/usage-guidelines)) (verificar cifras). |
| **Salesforce** | REST, Bulk 2.0, Change Data Capture y Pub/Sub API | Objetos estándar y custom, Chatter, archivos | Connected App con OAuth y scope `api`. Respeta **sharing rules**, roles y FLS del usuario si se usa el token de usuario. | Límite diario de API por organización según edición y número de licencias ([Salesforce API limits](https://developer.salesforce.com/docs/atlas.en-us.salesforce_app_limits_cheatsheet.meta/salesforce_app_limits_cheatsheet/salesforce_app_limits_platform_api.htm)). Para la frescura se usa CDC por eventos. |
| **Slack** | Web API más Events API | Canales públicos y privados (si el bot es miembro), hilos, archivos y usuarios | `channels:history`, `groups:history`, `users:read` | **Restricción fuerte desdel 29 de mayo de 2025:** para apps *comercialmente distribuidas fuera del Marketplace*, `conversations.history` y `conversations.replies` bajan a **1 request por minuto y 15 mensajes por request**. Las apps *internas* del cliente no se ven afectadas ([Slack changelog](https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps), [FAQ](https://api.slack.com/changelog/2025-05-terms-rate-limit-update-and-faq)). Los términos de Slack también limitan el uso de datos para entrenar LLM. **Implicación:** en el piloto, instalar como app interna. Para escalar como SaaS hace falta aprobación en el Marketplace, o bien basarse en la Events API (tiempo real) en vez de leer el historial. |
| **el chat** | API de la plataforma de chat | **Solo** las conversaciones entre el *número empresarial* y sus clientes, recibidas por webhook desde que se conecta | Token del System User de Meta Business | **No hay acceso a chats personales** de empleados ni a grupos del chat normales. Tampoco al historial anterior a la conexión (salvo coexistencia con la app Business en ciertos casos, verificar). Ventana de servicio de 24 h para mensajes libres y plantillas cobradas por mensaje desdel 1 de julio de 2025. Desdel 1 de octubre de 2026 las plantillas de utilidad también se cobran dentro de la ventana ([precios el chat](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)). **Mensaje honesto para el pitch:** "Mycelium indexa el chat *de la empresa con sus clientes* (vía la API oficial). Los chats personales quedan fuera por diseño y por ley." |

**Regla de oro de conectores:** para el MVP, todos se instalan como **app interna del tenant del cliente** (Google Workspace interno, Entra ID single-tenant, Slack app interna, HubSpot private app). Así se evitan CASA, la aprobación del Slack Marketplace y la verificación pública en las primeras semanas.

---

## 4. Permisos y gobernanza

### 4.1 "Solo ves lo que ya podías ver" (herencia de ACL)
- **Cómo:** cada ítem del mapa guarda la lista de principales con acceso (usuarios y grupos), sincronizada desde la fuente. En la consulta se expanden los grupos del usuario (desdel IdP) y se filtra **antes** de que cualquier contenido llegue al LLM. Glean lo hace así: conectores que traen contenido y permisos, y un filtro en la consulta ([Glean](https://developers.glean.com/libraries/indexing-sdk/permissions), [Glean security](https://docs.glean.com/security/security-principles)).
- **Doble candado:** (1) filtro por ACL indexada y (2) lectura final con el token del usuario, que la fuente valida.
- **Límite honesto:** heredar permisos *no los arregla*. Si un archivo está como "cualquiera con el enlace", la IA lo encontrará ([NHI guide sobre Glean](https://nhimg.org/glean-security-guide)).

### 4.2 El problema del oversharing: la lección de Microsoft Copilot
- Copilot respeta los permisos, pero al hacer *buscables* documentos mal compartidos expuso salarios, contratos y otros datos que "técnicamente" ya eran accesibles. Esto frenó despliegues en 2024 y 2025 ([Petri](https://petri.com/copilot-didnt-overshare-your-data-your-permissions-did)).
- Microsoft respondió con: **Purview DSPM for AI**, que evalúa semanalmente el riesgo de oversharing en los 100 sitios más usados; **Restricted Content Discovery** de SharePoint Advanced Management, que mantiene el acceso del usuario pero saca el sitio de Copilot y de la búsqueda; y etiquetas de sensibilidad con DLP ([Microsoft Tech Community](https://techcommunity.microsoft.com/blog/microsoft365copilotblog/mitigate-oversharing-to-govern-microsoft-365-copilot-and-agents/4448744), [Learn: data security Copilot](https://learn.microsoft.com/en-us/copilot/microsoft-365/configure-data-security-copilot)).
- **Diferenciador para Mycelium:** incluir desdel día uno un **"Radar de oversharing"**. Antes de activar la IA, el mapa muestra qué documentos sensibles tienen permisos demasiado amplios. Es la *primera entrega de valor* para el área de TI y seguridad, y se vende bien.

### 4.3 Permisos por área (qué comparte finanzas con marketing)
Encima de las ACL de la fuente se agrega una **capa de políticas ABAC** (atributo, rol, etiqueta) que *solo puede restringir, nunca ampliar*:

| Política ejemplo | Efecto |
|---|---|
| `area=Finanzas AND label∈{Confidencial,Restringido}` → visible solo para `area=Finanzas` o `rol=Dirección` | Aunque marketing tenga el enlace, Mycelium no lo indexa para ellos |
| `source=el correo AND owner≠usuario` → solo metadatos | Se sabe que existe el hilo (y a quién preguntar), pero no se lee el contenido |
| `entity_type=Persona AND pii=salud` → excluido del índice | Datos sensibles fuera por diseño |
| `area=Comercial` comparte con `area=Marketing`: clientes, etapa del negocio y decisiones de precio sin montos | Compartir parcial por campo |

Un patrón valioso de producto es el **"saber que existe sin ver el contenido"**: Mycelium responde "Hay un acuerdo de precios con Acme del 12-mar; lo tiene Ana (Finanzas). ¿Le pedimos acceso?". Cumple el rol de mapa sin filtrar nada.

### 4.4 Clasificación de datos sensibles y redacción de PII
- En la ingesta: detector de PII (cédula, identificación tributaria, teléfonos, correos personales, cuentas bancarias, datos de salud). Herramientas: Microsoft Presidio (open source), Google Cloud DLP / Sensitive Data Protection o AWS Comprehend PII. También se leen las etiquetas nativas (Microsoft Purview sensitivity labels y las etiquetas de Google Drive).
- En la respuesta: redacción configurable por política (`****1234`) antes de enviar al LLM. Es clave cuando el LLM es de un tercero, porque implica transmisión o transferencia internacional (ver sección 5).
- Los **datos sensibles** (salud, biometría, orientación, afiliación sindical, etc.) quedan excluidos por defecto.

### 4.5 Auditoría
Registro inmutable (append-only) de cada llamada: `timestamp, usuario, IA cliente (Claude/ChatGPT/…), tool MCP, query, ítems devueltos, ítems filtrados y regla que los filtró, redacciones aplicadas`. Se exporta a SIEM (Sentinel, Splunk). Sirve para la responsabilidad demostrada ante la autoridad de protección de datos, para SOC 2 y para responder reclamos de titulares.

---

## 5. Regulación relevante

### 5.1 Principios de protección de datos que aplican casi en cualquier mercado
| Principio | Cómo aterriza en Mycelium |
|---|---|
| **Finalidad y minimización** | Solo se lee lo necesario para el caso de uso; el mapa guarda punteros y metadatos, no copias completas. |
| **Autorización y transparencia** | La empresa autoriza cada fuente; el usuario ve qué fuentes se conectaron y para qué. |
| **Acceso restringido** | Los permisos de la fuente se respetan siempre; nadie ve por Mycelium algo que no podría ver en la fuente. |
| **Derechos del titular** | Si se borra en la fuente, el puntero muere; se pueden exportar y suprimir datos a pedido. |
| **Transferencias y proveedores** | Contratos con quienes procesan datos (incluido el proveedor del modelo de IA) y evaluación de riesgos antes de enviar contexto fuera de la empresa. |
| **Datos sensibles** | Salud, biometría, afiliaciones y nómina quedan excluidos por defecto. |
| **IA responsable** | Evaluación de impacto antes de desplegar, registro de auditoría y una persona que aprueba cada acción. |

Las leyes concretas cambian por país; antes de vender en un mercado se revisan con asesoría local. La tendencia general converge con el GDPR: minimización, evaluación de impacto, encargados con contrato y transferencias con garantías.

**Ojo con el monitoreo de empleados:** indexar el correo y los chats de los empleados es tratamiento de sus datos personales. La empresa debe tener una política interna, informar a los trabajadores y limitar la finalidad (gestión del conocimiento, no vigilancia). Para el producto, conviene excluir por defecto las carpetas o etiquetas "Personal" y no hacer analítica de comportamiento individual.

### 5.2 Certificaciones y buenas prácticas que el pitch debe mencionar
- **SOC 2 Type II** (seguridad, disponibilidad y confidencialidad). Es lo que piden los compradores enterprise. Hoja de ruta: Type I a los 6 meses y Type II a los 12 meses con herramientas tipo Vanta o Drata.
- **ISO/IEC 27001:2022** (SGSI), más **ISO/IEC 27701** (privacidad) y **ISO/IEC 42001:2023** (sistema de gestión de IA), que es un diferenciador nuevo.
- **CASA de Google** (obligatorio para scopes restringidos del correo y Drive en un SaaS).
- **OWASP MCP Top 10** y **OWASP Top 10 para LLM** como base del threat model.
- Principios: cifrado en tránsito (TLS 1.2+) y en reposo (AES-256), claves por tenant (BYOK como opción enterprise), residencia de datos elegible y política de *zero data retention* con los proveedores de LLM.

---

## 6. Cómo hacer que el prototipo no-code se sienta técnicamente real

### 6.1 Qué mostrar en la demo (checklist)
1. **Respuesta con citas clicables:** cada afirmación lleva una chapa `[el correo · hilo "Propuesta Acme" · 12-mar]` que abre el enlace a la fuente.
2. **Nivel de confianza** por respuesta y por vínculo del grafo (alto, medio o bajo), con la razón: "3 fuentes coinciden" o "solo 1 mención".
3. **"Última actualización"** de cada fuente ("SharePoint sincronizado hace 3 min") y una alerta si el dato es viejo ("este documento no cambia desde hace 14 meses").
4. **Vista del mapa/grafo:** nodo Cliente "Acme", conectado a personas, proyectos, decisiones y documentos, con íconos por fuente. Es el momento "wow" que materializa la metáfora del micelio.
5. **"Ver como…":** el mismo query hecho por alguien de Finanzas y por alguien de Marketing devuelve resultados distintos, y aparece un aviso "2 resultados ocultos por permisos · pedir acceso a Ana".
6. **Log de permisos y auditoría** en vivo: quién preguntó, desde qué IA, qué se devolvió y qué se bloqueó.
7. **Selector de IA:** la misma pregunta respondida desde Claude y desde ChatGPT conectados al mismo servidor MCP. Demuestra la independencia del proveedor.
8. **Radar de oversharing:** un tablero con "12 documentos confidenciales compartidos con toda la empresa".
9. **Panel de conectores** con estado (conectado, sincronizando, error), scopes concedidos y botón de revocar.

### 6.2 Cómo construirlo no-code o low-code sin mentir
- **Datos:** un dataset sintético de la empresa ficticia (correos, actas, tickets y CRM) en Airtable o Google Sheets, con columnas `source`, `deep_link`, `acl`, `modified_at` y `label`.
- **Orquestación:** n8n, Make o Zapier. n8n tiene nodos para el correo, Linear, HubSpot, Slack y MCP (cliente y servidor) y sirve para mostrar un flujo real.
- **MCP real (opcional, gran punto de credibilidad):** conectar Claude Desktop o ChatGPT a un servidor MCP. Por ejemplo, el **MCP oficial de Linear** o un servidor MCP de n8n que exponga `search_map` sobre la tabla de Airtable. Que se vea que la IA *llama una tool* y recibe punteros.
- **UI:** Lovable, Bolt, Softr, Glide o un artifact HTML con un grafo (Cytoscape.js o vis-network) y la vista de chat con citas.
- **Honestidad en el pitch:** "Los datos son sintéticos. Los conectores Linear y el correo son reales en modo lectura. El grafo y las políticas son los del diseño de producción."

### 6.3 Roadmap MVP para el sponsor: 30 / 60 / 90 días

```mermaid
gantt
  dateFormat  YYYY-MM-DD
  title Mycelium MVP 90 días
  section Días 0-30 · Fundaciones
  Diseño de ontología y políticas      :a1, 2027-01-04, 10d
  Servidor MCP read-only + OAuth (IdP) :a2, 2027-01-08, 20d
  Conectores Google Drive/el correo (metadatos) + Linear :a3, 2027-01-11, 20d
  Grafo + índice semántico liviano      :a4, 2027-01-15, 15d
  section Días 31-60 · Piloto cerrado
  Conector Microsoft Graph (SharePoint/Outlook)  :b1, 2027-02-03, 20d
  Conector CRM (HubSpot)                :b2, 2027-02-03, 15d
  Herencia ACL + ABAC por área + PII    :b3, 2027-02-08, 20d
  Piloto con 1 área (20-50 usuarios)    :b4, 2027-02-17, 14d
  section Días 61-90 · Endurecer y medir
  Auditoría exportable + radar oversharing :c1, 2027-03-05, 15d
  Slack interno + el chat (webhook) :c2, 2027-03-05, 15d
  Pentest + threat model OWASP MCP      :c3, 2027-03-15, 10d
  Evaluación de impacto + contrato de transmisión :c4, 2027-03-10, 15d
  Métricas y decisión de escalar        :c5, 2027-03-25, 7d
```

| Fase | Entregables | Criterio de éxito |
|---|---|---|
| **0-30 días: fundaciones** | Ontología v1 (Persona, Cliente, Proyecto, Documento, Decisión). Servidor MCP remoto *solo lectura* con OAuth 2.1 contra el IdP del cliente. Conectores Drive/el correo (metadatos) y Linear como apps internas. Grafo (Neo4j/Memgraph o Postgres con tablas de aristas) más vectores (pgvector). | Una pregunta desde Claude y desde ChatGPT devuelve punteros correctos con enlace en menos de 3 s. |
| **31-60 días: piloto cerrado** | Microsoft Graph (SharePoint/Outlook con `Sites.Selected`). HubSpot o Salesforce. Filtro de ACL heredada más políticas por área. Detector de PII (Presidio). Piloto con un área de 20 a 50 usuarios. | 0 fugas en pruebas "ver como". Más del 70 % de respuestas útiles según los usuarios. Tiempo de búsqueda de información reducido (medido antes y después). |
| **61-90 días: endurecer y medir** | Log de auditoría exportable a SIEM. Radar de oversharing. Slack (app interna, Events API). el chat (webhook de conversaciones de la línea empresarial). Pentest y threat model OWASP MCP. EIPD y contrato de transmisión. Plan de SOC 2. | Aprobación de Seguridad/TI del cliente y business case para salir del piloto a toda la empresa. |

Stack sugerido de producción (sin lock-in): Postgres más pgvector (o Neo4j para el grafo), una cola de eventos (Pub/Sub o SQS), un servidor MCP en TypeScript o Python con los SDK oficiales, despliegue en nube con región elegible, IdP vía OIDC y Presidio para PII. Equipo mínimo: 1 tech lead, 2 ingenieros backend/integraciones, 1 frontend, y medio rol de seguridad y cumplimiento.

KPIs para el pitch: tiempo medio para encontrar información (línea base vs. piloto), porcentaje de respuestas con cita verificada, frescura media del índice, número de documentos sobrecompartidos detectados y remediados, y adopción semanal por área.

---

## 7. Riesgos abiertos y cómo responderlos ante el jurado

| Pregunta probable del jurado | Respuesta corta |
|---|---|
| "¿Y si la IA alucina?" | Solo responde con citas. Si no hay fuente, dice "no encontré evidencia" y muestra el nivel de confianza. |
| "¿No es esto Glean o Copilot?" | Glean y Copilot son suites cerradas atadas a su ecosistema o a su precio enterprise. Mycelium es una capa de memoria **agnóstica vía MCP**, pensada para el mercado medio, en el idioma del usuario, con protección de datos y el chat como fuente. |
| "¿Leen el correo de mis empleados?" | Solo lo que cada persona ya puede ver, con finalidad definida, exclusiones por defecto, auditoría y EIPD. Los chats personales del chat no se tocan. |
| "¿Qué pasa si cambian las API (por ejemplo, Slack)?" | Por eso el modelo es "mapa más lectura bajo demanda" sobre webhooks e instalaciones internas, que no dependen de leer el historial masivo. |
| "¿Prompt injection?" | MVP solo lectura, contenido marcado como no confiable, sin tools de envío y alineado al OWASP MCP Top 10. |

---

## Fuentes

**Arquitectura / grafos / permisos**
- Atlan – What is GraphRAG: https://atlan.com/know/what-is-graphrag/
- TigerGraph – GraphRAG vs Vector RAG: https://www.tigergraph.com/blog/graphrag-vs-vector-rag/
- VentureBeat – Graph-enhanced RAG patterns: https://venturebeat.com/orchestration/architectural-patterns-for-graph-enhanced-rag-moving-beyond-vector-search-in-production
- Glean – About connectors: https://docs.glean.com/connectors/about
- Glean – Permissions (Indexing SDK): https://developers.glean.com/libraries/indexing-sdk/permissions
- Glean – Security principles: https://docs.glean.com/security/security-principles
- Glean – Data protection vs Claude Enterprise: https://www.glean.com/perspectives/understanding-gleans-data-protection-vs-claude-enterprise
- NHI Mgmt Group – Glean security guide: https://nhimg.org/glean-security-guide
- Microsoft – Mitigate oversharing (Copilot): https://techcommunity.microsoft.com/blog/microsoft365copilotblog/mitigate-oversharing-to-govern-microsoft-365-copilot-and-agents/4448744
- Microsoft Learn – Data security for Copilot: https://learn.microsoft.com/en-us/copilot/microsoft-365/configure-data-security-copilot
- Petri – Copilot didn't overshare, your permissions did: https://petri.com/copilot-didnt-overshare-your-data-your-permissions-did

**MCP**
- Spec 2026-07-28 changelog: https://modelcontextprotocol.io/specification/2026-07-28/changelog.md
- Blog MCP 2026-07-28: https://blog.modelcontextprotocol.io/posts/2026-07-28/
- Claude – Bringing MCP 2026-07-28 to Claude: https://claude.com/blog/bringing-mcp-2026-07-28-to-claude
- AAIF – What's changing and how to migrate: https://aaif.io/blog/mcp-2026-07-28-whats-changing-and-how-to-migrate
- AAIF – MCP 2026 changes the rules: https://aaif.io/blog/mcp-2026-changes-the-rules
- WorkOS – Stateless spec: https://workos.com/blog/mcp-stateless-spec-2026-07-28
- WorkOS – 2025-11-25 spec update: https://workos.com/blog/mcp-2025-11-25-spec-update
- MCP first anniversary: https://blog.modelcontextprotocol.io/posts/2025-11-25-first-mcp-anniversary/
- MCP Authorization spec: https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization y https://modelcontextprotocol.io/specification/latest/basic/authorization
- WorkOS – What is MCP authorization: https://workos.com/blog/what-is-mcp-authorization
- DEV – MCP ecosystem guide (donación a AAIF): https://dev.to/digitalapplied/mcp-ecosystem-complete-guide-ai-tool-integration-2nnp
- OpenAI – Connectors and MCP: https://developers.openai.com/api/docs/guides/tools-connectors-mcp
- OpenAI – New tools in Responses API: https://openai.com/index/new-tools-and-features-in-the-responses-api
- Microsoft – MCP GA in Copilot Studio: https://www.microsoft.com/en-us/microsoft-copilot/blog/copilot-studio/model-context-protocol-mcp-is-now-generally-available-in-microsoft-copilot-studio/
- Microsoft – Agent 365: https://devblogs.microsoft.com/microsoft365dev/microsoft-agent-365-interoperability-for-smart-secure-productivity/
- Invariant Labs – Tool poisoning: https://invariantlabs.ai/blog/mcp-security-notification
- CyberArk – Poison everywhere: https://www.cyberark.com/resources/threat-research-blog/poison-everywhere-no-output-from-your-mcp-server-is-safe
- CSA – Tool poisoning and rug pulls: https://labs.cloudsecurityalliance.org/research-rb/csa-whitepaper-mcp-security-tool-poisoning-20260506-csa-styl/
- OWASP MCP Top 10: https://owasp.org/www-project-mcp-top-10/

**Conectores**
- API de correo quotas: https://developers.google.com/workspace/gmail/api/reference/quota
- Google restricted scope verification: https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification
- Google CASA security assessment: https://support.google.com/cloud/answer/13465431
- Drive push notifications: https://developers.google.com/workspace/drive/api/guides/push
- Drive changes.watch: https://developers.google.com/workspace/drive/api/reference/rest/v3/changes/watch
- Microsoft Graph change notifications: https://learn.microsoft.com/graph/change-notifications-overview
- Teams change notifications: https://learn.microsoft.com/graph/teams-change-notification-in-microsoft-teams-overview
- Teams protected APIs: https://learn.microsoft.com/graph/teams-protected-apis
- Graph throttling: https://learn.microsoft.com/graph/throttling-limits
- Linear rate limiting: https://linear.app/developers/rate-limiting
- Linear API & webhooks: https://linear.app/docs/api-and-webhooks
- HubSpot usage guidelines: https://developers.hubspot.com/docs/developer-tooling/platform/usage-guidelines
- Salesforce API limits: https://developer.salesforce.com/docs/atlas.en-us.salesforce_app_limits_cheatsheet.meta/salesforce_app_limits_cheatsheet/salesforce_app_limits_platform_api.htm
- Slack rate limit changes (non-Marketplace): https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps
- Slack terms & rate limit FAQ: https://api.slack.com/changelog/2025-05-terms-rate-limit-update-and-faq

**Regulación**
- Las fuentes de normas de cada país se retiraron en la versión pública; se revisan con asesoría local antes de vender en un mercado.

> Notas de verificación: (1) las cifras de límites de algunas API tienen discrepancias entre versiones de la documentación; (2) la lista de miembros de AAIF proviene de fuentes secundarias; (3) las normas de protección de datos de cada mercado se revisan con asesoría local antes de vender.
