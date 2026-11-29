# Línea base · Reto Mycelium

Versión del repositorio (28 nov 2026). Resume lo que pide el reto, cómo lo cubre la propuesta y las cifras que se pueden usar en el pitch. El detalle del producto está en [`../SPEC.md`](../SPEC.md).

Encuadre: diseñamos para el mercado de Mycelium (producto en inglés, precios en USD, alojado en EE. UU.), no para una empresa en particular. Ningún texto nombra un país, una ley local, un software regional ni una empresa real. Todos los datos del prototipo son ficticios.

## Qué pide el reto y cómo lo cubrimos

| Entregable | Qué debe contener | Obligatorio | Dónde está en la propuesta |
| --- | --- | --- | --- |
| Elección de área | Una de seis: ventas, finanzas, legal, marketing, operaciones o ingeniería | Sí | **Finanzas**: caja y cobranza (SPEC §2 y §3) |
| Onboarding: entrevista inicial | Cómo Mycelium entiende quién es la persona y qué necesita | Sí | Pantalla 1 (hipótesis y tres preguntas) y "Cuéntame tu empresa" por voz (SPEC §4 y §7b) |
| Onboarding: mapeo de fuentes | Cómo se descubre dónde vive la información del área | Sí | Pantalla 2: arranque desde el saldo de hoy y fuentes conectadas (SPEC §4) |
| Onboarding: día 1 | Qué ve la persona el primer día para entender el valor | Sí | Pantalla 3: hoja de caja, pregunta a la hoja y tres hallazgos (SPEC §4) |
| 3 casos de uso diarios | Preguntas reales a la memoria de la empresa y qué hace Mycelium con cada respuesta | Sí | Caso 1 cobro con memoria, Caso 2 coach de caja, Caso 3 desvío de contrato; más el diario "Cuéntame tu día" |
| Prototipo navegable o mockups | El onboarding y al menos un caso de uso | Sí | `prototipo/`: demo guiada + modo Cuéntame tu empresa |
| Pitch | El recorrido de una persona real desde que entra hasta que resuelve algo concreto | Sí | Video de máximo 3 minutos (pendiente de grabar) |
| Gobernanza entre áreas | Qué información ve cada área | Sugerido | Pantalla 2: simulador de permisos por rol con Amanita |
| Construye en Público | Publicaciones en redes | Reto extra | Pendiente |

## Criterios de evaluación

- **Impacto (30 %):** resolver el problema del sponsor (información regada y gente interrumpiendo a otros) con un ahorro medible para alguien concreto. En la propuesta: el dinero que nadie anotó (un cobro de $14,200 trabado por un documento que ya existía).
- **Innovación (20 %):** ir más allá de un chat que busca documentos: recordar, cruzar fuentes, avisar y redactar. En la propuesta: contradicciones entre fuentes, hoja de caja que se arma sola y onboarding por voz.
- **Viabilidad técnica (20 %):** que el flujo cierre de punta a punta y lo mostrado sea posible. En la propuesta: motor de caja con pruebas automáticas y notas con el formato público de Mycelium.
- **Viabilidad de implementación (20 %):** construir sobre lo que Mycelium ya tiene (Reishi, Amanita, Bolete, Maitake, plan Team, bóveda tipada).
- **Presentación (10 %):** problema, solución y para quién, claros.
- **Lo que no piden:** una app funcional, un modelo de negocio completo ni una marca nueva.

## Hechos del hackathon

- Entrega: domingo 29 de noviembre de 2026 a las 12:00 (UTC-5). Demo Day: 30 de noviembre y 1 de diciembre. Ganadores: 2 de diciembre.
- Entregables confirmados: demo en URL pública y video pitch de máximo 3 minutos.
- El repositorio debe ser público durante la revisión.
- Se puede usar cualquier IA.

## Cifras para el pitch (solo estas, con su fuente)

| Cifra | Fuente |
| --- | --- |
| El 70 % de las empresas que cerraron se quedaron sin dinero (frase del video, decisión de Juan del 29 nov). El estudio mide startups con capital de riesgo que cerraron desde 2023 (431 analizadas, varias causas por empresa); «antes de quedarse sin clientes» es interpretación nuestra | CB Insights, *The top reasons startups fail* (actualización 2026) |
| Más del 25 % de la semana laboral se va buscando información, y el 72 % tiene que preguntarle a alguien | Atlassian, *State of Teams* 2025 |
| El 42 % del conocimiento institucional lo tiene una sola persona | Panopto, *Workplace Knowledge and Productivity Report* |
| Una interrupción cada 2 minutos en la jornada | Microsoft, *Work Trend Index* 2025 |
| 23 minutos para retomar una tarea después de una interrupción | Gloria Mark, Universidad de California, Irvine |
| Reemplazar a un empleado cuesta entre 0,5 y 2 veces su salario anual | Gallup |

Cualquier otra cifra se marca "por verificar" y no entra al pitch.

## Decisiones cerradas (Juan, 28 nov)

Finanzas como área; prototipo y pitch 100 % en español; empresa ficticia Vela Industrial; gancho "Reishi recuerda el dinero que nadie anotó"; onboarding + dos casos completos + un caso ligero; simulador de permisos por rol; onboarding por historia con voz; camino de 6 niveles hacia el centro de decisiones.
