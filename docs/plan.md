# Plan de Trabajo y Organización · Feria Andina

## 1. Equipo y Roles

Este proyecto fue desarrollado para la entrega final de **Alkemy** bajo **modalidad individual**, asumiendo una única persona la totalidad de los roles operativos del ciclo de ingeniería asistida por IA:

| Integrante | Usuario GitHub | Roles asumidos en el proyecto | Responsabilidades ejecutadas |
| :--- | :--- | :--- | :--- |
| **Luis Emanuel León** | `LuisLeon06` | Product Owner / Analista Funcional, Desarrollador Full-Stack, QA / Revisor de IA y Documentación | Relevamiento del brief, dirección de prompts, revisión crítica de salidas de IA, validación funcional, pruebas y entrega final. |

> **Nota histórica transparente:** Durante la actividad sincrónica de práctica de la Clase 2 (27/11/2026) se interactuó puntualmente sobre un repositorio de práctica de aula; sin embargo, el desarrollo integral, consolidación técnica y entrega final de este proyecto se realiza de forma individual por **Luis Emanuel León**.

---

## 2. Acuerdos de Trabajo (Desarrollo Individual Asistido por IA)

1. **Regla de oro humano-IA (*Encadenar, revisar, avanzar*):** ninguna salida generada por el agente se da por cerrada sin validar tipado (`npm run lint`), pruebas automatizadas (`npm test`) y compilación (`npm run build`).
2. **Tipado estricto y dominio en español:** cumplimiento permanente de `AGENTS.md` (`strict: true`, cero `any`, vocabulario de cooperativas en español).
3. **Protección de secretos:** prohibición estricta de versionar o exponer archivos `.env`; solo se documenta `.env.example`.
4. **Commits semánticos:** historial limpio con *Conventional Commits* (`feat:`, `fix:`, `docs:`, `test:`, `ci:`).
5. **Trazabilidad:** todo ajuste detectado sobre propuestas de la IA queda asentado en `docs/bitacora.md`.

---

## 3. Historias de Usuario y Backlog Priorizado

| ID | Prioridad | Requerimiento | Historia de Usuario | Estimación (Puntos) | Estado | Responsable |
| :--- | :---: | :---: | :--- | :---: | :---: | :--- |
| **HU-01** | Alta (P0) | **RF1** | Como usuario (cooperativa o comprador), quiero iniciar sesión de forma simple para acceder únicamente a las funciones permitidas para mi rol. | 5 | Completado | Luis Emanuel León |
| **HU-02** | Alta (P0) | **RF2** | Como coordinadora de una cooperativa, quiero publicar, editar y eliminar mis productos indicando precio y stock disponible para mantener mi catálogo al día. | 5 | Completado | Luis Emanuel León |
| **HU-03** | Alta (P0) | **RF3** | Como comprador, quiero explorar el catálogo y armar un pedido para una cooperativa sabiendo en el acto si falta stock, para que mi pedido no se pierda. | 8 | Completado | Luis Emanuel León |
| **HU-04** | Alta (P0) | **RF4** | Como cooperativa, quiero ver únicamente mis pedidos recibidos y avanzar su estado en orden (`recibido → preparado → entregado`) sin saltos inválidos. | 5 | Completado | Luis Emanuel León |
| **HU-05** | Media (P1) | **RF5** | Como cooperativa, quiero consultar un panel con ventas por producto y ventas por mes con datos reales y exclusivos de mi organización para saber qué se vende más. | 5 | Completado | Luis Emanuel León |
| **HU-06** | Alta (P0) | **Seguridad / QA** | Como responsable técnico, quiero contar con aislamiento entre cooperativas, contraseñas hasheadas, tests automatizados y pipeline de CI para asegurar calidad en `main`. | 8 | Completado | Luis Emanuel León |
| **HU-07** | Media (P1) | **Docs / Entrega** | Como evaluador/desarrollador, quiero disponer de `README.md`, `openapi.yaml`, bitácora de IA, medición de impacto, biblioteca de skills e informe PDF final. | 5 | Completado | Luis Emanuel León |

---

## 4. Organización por Iteraciones (Sprints)

| Iteración | Fecha | Foco principal | Entregables logrados |
| :--- | :---: | :--- | :--- |
| **Iteración 1 · Prototipo UI** | 25/11/2026 | Catálogo visual y carrito en estado | Identidad visual andina, grilla de productos, filtro por categoría, carrito interactivo y validación estricta de TypeScript. |
| **Iteración 2 · Modelo y Contrato** | 27/11/2026 | Análisis del Brief de Rosa y diseño de API | Esquema relacional de 4 tablas, contrato REST de endpoints, códigos de error (`409` por falta de stock) y `AGENTS.md`. |
| **Iteración 3 · Cierre Full-Stack, QA y Entrega** | 04/12/2026 | Backend PostgreSQL, RF1–RF5, Seguridad, Tests, CI y Documentación | API Express + PostgreSQL, login con `scrypt`, ABM de productos, flujo `recibido → preparado → entregado`, panel de ventas SQL, suite Vitest/Supertest/RTL, GitHub Actions, OpenAPI, skills y PDF final. |

---

## 5. Matriz de Riesgos y Soluciones Aplicadas

| Riesgo identificado | Impacto | Probabilidad | Solución implementada |
| :--- | :---: | :---: | :--- |
| **Sobreventa de stock ante pedidos mayores al disponible** | Alto | Media | Validación en UI + transacción SQL (`BEGIN/COMMIT/ROLLBACK`) con `UPDATE ... WHERE stock_disponible >= $1` y respuesta `409 STOCK_INSUFICIENTE`. |
| **Fuga o modificación de datos entre cooperativas distintas** | Crítico | Media | El servidor obtiene `cooperativaId` exclusivamente del token firmado (`req.usuario.cooperativaId`) y verifica pertenencia antes de cada `PUT`, `DELETE`, `PATCH` o consulta de ventas (`403`). |
| **Fallo de `npm ci` en CI/CD por conflicto de peer dependencies** | Alto | Alta | Detectado en auditoría (`vite@^8.3.0` vs `esbuild@^0.25.0`) y resuelto actualizando `esbuild` a `^0.27.2`. |
| **Dificultad para ejecutar pruebas sin un servidor PostgreSQL local preconfigurado** | Medio | Media | Arquitectura dual: driver `pg` real cuando existe `DATABASE_URL` (incluyendo contenedor `postgres:16` en GitHub Actions) y motor compatible `pg-mem` con el mismo SQL parametrizado para tests locales inmediatos. |
| **Desalineación entre código real y documentacióngenerada por IA** | Medio | Media | Auditoría cruzada entre rutas de `server/app.ts`, `docs/openapi.yaml`, scripts de `package.json` y suite de tests ejecutada antes de cerrar la entrega. |
