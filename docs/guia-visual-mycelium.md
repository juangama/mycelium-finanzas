# Guía visual de Mycelium (para construir el demo)

Revisado el 27 nov 2026 en mycelium-ai.co, el kit de prensa público (`/es/press`) y la referencia de marca (`/press/brand-reference.html`). Todo lo de aquí es público y el kit dice que es para "prensa, partners y prospectos".

## La regla de oro

**Forest Floor es la identidad:** superficies crema cálidas, acento musgo profundo y tipografía editorial calmada. Es la identidad de la app de escritorio (Mycelium Studio), de `app.mycelium-ai.co/try` y de "cualquier superficie nueva de Mycelium". Nuestro demo va en Forest Floor.

- **Referentes que ellas mismas citan:** Granola, Reflect, Cron, Things 3, Pitch, Muse.
- **Lo que evitan:** el look de Linear, de Notion recargado y de Stripe corporativo.
- **Paleta:** una sola familia verde sobre neutros cálidos. **Nunca naranja, morado ni azul frío.**
- **Personalidad:** "Inteligente, calmado, preciso. Premium sin ser frío. Vivo."

## Tres modos

| Modo | Para qué | Fondo | Acento |
| --- | --- | --- | --- |
| **Forest Floor** (identidad) | App, demo, cualquier pantalla de producto | `#FBF9F6` | `#556746` musgo |
| **Parchment** (slides) | Deck del pitch, one-pagers, impresos | `#F1EEE0` | `#15B89A` teal, tinta `#15293B` |
| **Bioluminescent** (señal) | Solo un momento puntual: el "momento mágico" de recuperación o el hero de la demo de IA | `#06090A` | `#5EEAD4` bio teal |

**Para nosotros:** las pantallas del prototipo van en Forest Floor y el deck del pitch en Parchment. El modo Bioluminescent sirve para un único destello: cuando Reishi encuentra la contradicción entre fuentes.

## Colores (Forest Floor)

| Token | Hex | Uso |
| --- | --- | --- |
| cream-50 | `#FBF9F6` | Fondo de página |
| cream-100 | `#F6F2EB` | Tarjetas |
| cream-200 | `#ECE6DB` | Bordes finos |
| cream-300 | `#D9D1C2` | Borde fuerte |
| cream-900 | `#15140F` | Títulos y texto principal |
| cream-600 | `#5E5A4F` | Texto secundario |
| ink-faint | `#6B6456` | Metadatos |
| moss-600 | `#556746` | Botones y enlaces (acento) |
| moss-700 | `#3F4E34` | Hover y presionado |
| moss-100 | `#E3E6DD` | Fondo de selección |
| moss-300 | `#A8B59A` | Acento decorativo |
| gold | `#7D6224` | Confianza baja y advertencia |
| danger | `#9F4937` | Error |
| teal (firma) | `#0A6E5A` claro / `#5EEAD4` oscuro | Solo momentos de recuperación o señal |

**Modo oscuro ("sotobosque cálido"):** fondo `#0B0A07`, superficie `#15140F`, borde `#26241F`, texto `#FBF9F6` y acento `#C8D0BD` (moss-200).

**Estados de confianza:** tienen su propio color.
- Alta: `#556746`.
- Baja: `#7D6224`.

Esto encaja directo con nuestros niveles Confirmado, Probable y Contradictorio.

## Tipografía

- **Fuentes de producción (con licencia):** Söhne Halbfett para títulos, Söhne para el cuerpo y Berkeley Mono para etiquetas.
- **Fuentes que usan en el sitio (gratis, de Google Fonts):** **Inter Tight** para títulos, **Inter** para el cuerpo y **JetBrains Mono** para etiquetas. Son las que usaremos nosotros.
- **Jerarquía:** etiqueta superior (mono, en MAYÚSCULAS y espaciada) → título (display) → cuerpo → metadatos (mono).
- **Títulos:** peso 600–640 y letter-spacing negativo (unos -0,04em). En el sitio, el h1 mide ~57px y el h2 ~41px.
- **Cuerpo:** 16–17px con interlineado de 1,55. En la app: título 22px, cuerpo 13px y chat 14px.
- **Etiquetas superiores:** van en musgo por defecto. El teal solo se usa en momentos de recuperación, nunca en etiquetas comunes.
- **Sin serifas.**

## Forma y movimiento

- **Botones:** radio de 7–8px.
  - Primario: fondo musgo y texto crema.
  - Secundario: transparente con borde crema-300.
- **Tarjetas:** fondo crema-100, borde fino crema-200 y radio ~10px. Casi sin sombra.
- **Espaciado:** escala de 4px (0,25 / 0,5 / 0,75 / 1 / 1,5 / 2 / 3 / 4rem).
- **Duraciones:** 100 / 150 / 250 / 400 / 600 ms. El movimiento es calmado.
- **Íconos:** Phosphor, curados a 40. Ya incluyen íconos de memoria, bandeja, confianza alta y baja, y conectores (el correo, Drive, el chat, Slack, Notion, GitHub). También hay badges de modelo: Claude, OpenAI, **Gemini**, Llama y local.
- **Fondo de red:** en el sitio, el hero lleva líneas finas con nodos, como un micelio, sobre la crema.

## Patrones de interfaz del sitio que conviene copiar

1. **Etiqueta de hora en mono** ("6:30 A. M. · DESPERTAR") y un título corto. El sitio cuenta "un día con tu equipo", y nuestro recorrido de onboarding puede contarse igual.
2. **Tarjeta de compañero:** el nombre en mono (MAITAKE), el mensaje en primera persona y opciones como casillas o chips, con un botón musgo de acción ("Fijar mi día").
3. **"Puesto de Truffle · Ventas":** tarjetas por compañero con su estado ("Borradores esperando tu visto bueno").
4. **Borradores:** una lista de asuntos con la etiqueta mono "borrador" a la derecha y el botón "Dejar en borradores del correo". El principio de la marca es que **el compañero redacta y el humano envía**.
5. **El diario de la noche** va en modo oscuro: "¿Cómo estuvo tu día?".
6. **Seguridad en cuatro tarjetas:** aislamiento, auditoría, roles y alojamiento.

## Personajes

- **Estilo:** figuras 3D "pop-figure", con forma de hongo, en crema y musgo y algún accesorio teal.
- **Myko:** agente principal y voz de la marca.
- **Reishi (Finanzas):** "Cuida los libros". Tiene render descargable.
- **Otros que nos sirven:** Truffle (ventas), Celia (jefa de gabinete), Amanita (seguridad y gobierno, "la capa bajo cada hongo"), Mane (datos) y Muscaria (legal).
- **Tamaño de la colonia:** 17 especialistas más Myko. También hay stickers con frases en español.

## Voz (del README del kit)

- **Tono:** cálido y directo, específico antes que abstracto. El comprador es el héroe.
- **Prohibido en textos externos:** el hype, los signos de exclamación, las rayas (—) y el tono de influencer.
- **Colores prohibidos en `brand-contract.json`:** azul, naranja, rosado, morado y violeta.

## Kit descargado en el repo

Está en `assets/mycelium-brand-kit/`, descargado el 27 nov 2026:
- `logo/`: símbolos y logos en SVG y PNG.
- `characters/`: 17 renders y `characters.json` con nombres y descripciones.
- `color/`: `mycelium-colors.css` para importar directo y `mycelium-colors.json`.
- `brand-contract.json`: reglas de marca legibles por máquina.
- `brand-reference.html`, `FONTS.md` y `stickers/`.

Las fotos de las fundadoras (`people/`) no se subieron: no las necesitamos y el repo va a ser público.

## Recursos descargables (kit oficial)

| Recurso | URL |
| --- | --- |
| Kit completo (.zip, 6,8 MB) | https://mycelium-ai.co/press/mycelium-brand-kit.zip |
| Tokens de color (CSS) | https://mycelium-ai.co/press/brand/color/mycelium-colors.css |
| Guía de fuentes | https://mycelium-ai.co/press/brand/FONTS.md |
| Símbolo musgo (SVG) | https://mycelium-ai.co/press/brand/logo/mycelium-mark-moss.svg |
| Símbolo para fondo oscuro (SVG) | https://mycelium-ai.co/press/brand/logo/mycelium-mark-moss-light.svg |
| Logo + texto (SVG) | https://mycelium-ai.co/press/brand/logo/mycelium-lockup-light.svg |
| Ícono de app (SVG / PNG 1024) | https://mycelium-ai.co/press/brand/logo/mycelium-app-icon.svg |
| Render de Reishi | https://mycelium-ai.co/press/brand/characters/mycelium-reishi.jpg |
| Otros personajes | `https://mycelium-ai.co/press/brand/characters/mycelium-<nombre>.jpg` |
| Referencia visual completa | https://mycelium-ai.co/press/brand-reference.html |

**Reglas del logo:**
- **El símbolo:** un nodo central con cinco aristas.
- **Color:** musgo en claro y moss-300 en oscuro. Nunca otros colores.
- **Tamaño y espacio:** mínimo 24px en pantalla, con un margen libre de al menos un nodo exterior.
- **Prohibido:** estirarlo, rotarlo o agregarle efectos.
- **Teal:** solo en "momentos de señal".

## Datos nuevos que cambian la línea base

- **El sitio ya está en español** (`/es`), además de inglés. Atienden los dos mercados.
- **El kit de prensa dice:** fundada en 2026, ICP "Fortune 100 con despliegues multi-agente de IA" y un "track del ICP de hoteles".
- **Myko es ahora el agente principal** y la colonia creció: aparecen Maitake, Mane, Morel, Bolete (operaciones) y otros.
- **Tienen otro repo público:** `mycelium-hq/cierre-de-llamada`, un plugin que convierte una llamada comercial en seguimiento para el CRM. Es el mismo estilo de flujo "un equipo, un workflow".
- **La app real** (`app.mycelium-ai.co/try`) pide iniciar sesión, así que no pudimos ver sus pantallas por dentro.
