# Bitácora de Uso de Inteligencia Artificial · Feria Andina

Registro retrospectivo y verificable de las interacciones con **Antigravity** (y, en la etapa final, con **Devin**) durante la construcción de **Feria Andina**, reconstruido a partir del código fuente real, marcas de tiempo de archivos, commits históricos y registros de sesión.

> **Criterio metodológico de transparencia:** Cada entrada distingue explícitamente si proviene de **evidencia directa verificable** (timestamps de sesión y commits de Git) o si algún dato requiere confirmación humana. No se inventan fechas, prompts ni verificaciones.

---

## 1. Decisiones Registradas con Evidencia Documental

### Entrada 1 · Prototipo inicial de catálogo y carrito en memoria
- **Fecha verificada:** `2026-11-25` (19:21 a 19:42 ART — evidencia en timestamps de `src/assets/images/*_1795645349*.jpg` y archivos iniciales en `src/`).
- **Quién participó:** Luis Emanuel León.
- **Herramienta utilizada:** Antigravity.
- **Prompt utilizado (documentado en sesión):**
  > *"Agrega un carrito, Guarda en el estado los productos elegidos y suma un boton Agregar a cada producto del catalogo. Al terminar propone el mensaje del commit. Codigo simple, interfaz linda, comienza"* (acompañado de las restricciones iniciales de Feria Andina: TypeScript estricto sin `any`, nombres en español, no agregar dependencias sin avisar y no leer `.env`).
- **Qué propuso la IA:** Creó la interfaz editorial andina (`App.tsx`, `TarjetaProducto.tsx`, `PanelCarrito.tsx`), tipos en español (`dominio.ts`), cinco imágenes generadas para productos regionales y un store basado en `useReducer` (`carritoStore.tsx`) para no instalar paquetes nuevos sin permiso.
- **Decisión:** **Ajustado** tras revisión de ejecución local.
- **Motivo del ajuste:** Al intentar correr el proyecto localmente se detectaron dos problemas del template base exportado de AI Studio: `tsconfig.json` no tenía `"strict": true` explícito y `package.json` traía un conflicto `ERESOLVE` entre `vite@^8.3.0` y `esbuild@^0.25.0`.
- **Cómo se verificó:** Se activó `"strict": true` en `tsconfig.json`, se ejecutó `npm run lint` (`tsc --noEmit`) con código de salida `0` y se levantó Vite en `http://localhost:3000/`.

---

### Entrada 2 · Modelado de datos SQL a partir del Brief de Rosa
- **Fecha verificada:** `2026-11-27` (19:36 a 19:50 ART — commit `b93a06f`).
- **Quién participó:** Luis Emanuel León.
- **Herramienta utilizada:** Antigravity.
- **Prompt / contexto utilizado (reconstruido de evidencia en `cadena.md`):** Solicitud de analizar el Brief de Rosa Vilte (*Cooperativa Manos de la Quebrada*) y crear el Paso 1 (Modelo de datos: `cooperativas`, `productos`, `pedidos`, `items_pedido`) en Markdown respetando `AGENTS.md` y excluyendo pagos y envíos.
- **Qué propuso la IA:** Esquema PostgreSQL con `NUMERIC(12,2)` para precios, `CHECK (stock_disponible >= 0)`, `precio_unitario` histórico congelado en `items_pedido` y clave foránea compuesta para asegurar una única cooperativa por pedido.
- **Decisión:** **Aceptado** en su etapa de diseño inicial, y **extendido posteriormente el `2026-12-04`** para cubrir los 5 requerimientos finales.
- **Motivo:** En la Clase 2 solo se contemplaban estados `pendiente` y `preparado` sin usuarios autenticados; para la entrega final se incorporó la tabla `usuarios` (con `password_hash` y rol) y la secuencia completa `recibido → preparado → entregado` (RF4).
- **Cómo se verificó:** Revisión contra las preguntas de control del curso y pruebas de integración SQL sobre `server/db/conexion.ts`.

---

### Entrada 3 · Diseño y corrección del Contrato de API REST
- **Fecha verificada:** `2026-11-27` (19:48 a 19:54 ART — commits `147243c` y `19409f1`).
- **Quién participó:** Luis Emanuel León (solicitando explícitamente a la IA actuar también con rol de revisor crítico).
- **Herramienta utilizada:** Antigravity.
- **Prompt utilizado (documentado en sesión):**
  > *"Revisa todo, argumentame el por que esta bien, quiero que funciones como revisor a la vez"*
- **Qué propuso la IA:** En la primera iteración (`147243c`), la IA había propuesto rutas anidadas `POST /api/cooperativas/:cooperativaId/pedidos`. Al ejecutar la revisión cruzada contra la tabla de pasos, detectó que el endpoint requerido era plano (`POST /pedidos` / `/api/pedidos` enviando `cooperativaId` en el `body`) y propuso los códigos `409 Conflict` para falta de stock y `422` para producto de otra cooperativa.
- **Decisión:** **Ajustado** (`fix(contrato)` en commit `19409f1`).
- **Motivo:** Evitar arrastrar una firma de URL incompatible hacia la implementación del backend y los tests de integración.
- **Cómo se verificó:** Revisión de consistencia entre contrato, implementación en `server/app.ts` y especificación `docs/openapi.yaml`.

---

### Entrada 4 · Auditoría integral e implementación de los 5 Requerimientos Funcionales (RF1–RF5)
- **Fecha verificada:** `2026-12-04` (a partir de las 19:03 ART).
- **Quién participó:** Luis Emanuel León.
- **Herramienta utilizada:** Antigravity.
- **Prompt utilizado (documentado en sesión):** Misión de entrega final dividida en 13 etapas: auditar primero todo el proyecto sin borrar lo existente, consultar permisos y datos faltantes, e implementar RF1 (login y roles), RF2 (ABM de productos y stock), RF3 (pedidos con manejo de `409`), RF4 (`recibido → preparado → entregado` aislado por cooperativa), RF5 (panel de ventas por producto y mes), seguridad, tests, CI y documentación.
- **Qué propuso la IA:**
  1. Actualizar `esbuild` a `^0.27.2` en `package.json` para destrabar `npm install` / `npm ci` limpio.
  2. Construir `server/` en Express + PostgreSQL (`pg` + `pg-mem`), hash `scrypt` nativo en `node:crypto` y tokens HMAC-SHA256 sin dependencias innecesarias.
  3. Corregir en `carritoStore.tsx` el bug del prototipo inicial que permitía mezclar productos de distintas cooperativas en el mismo carrito.
  4. Conectar el frontend existente a la API real agregando `ModalLogin.tsx`, `PanelCooperativa.tsx` (ABM, estados y panel de ventas) y navegación móvil responsive.
- **Decisión:** **Aceptado con corrección de tipado durante verificación**.
- **Motivo de la corrección interna:**
  1. Al correr `npm run lint` (`tsc --noEmit`), el compilador detectó `TS2339: Property 'mensaje' does not exist on type 'ErrorHttpDominio' / 'ErrorClienteApi'` porque `Error` nativo de JavaScript expone `.message` en inglés y faltaba declarar `public readonly mensaje: string;`.
  2. Al correr `npm test` por primera vez (15/18 verdes, 3 fallos), Supertest detectó un error `500` en `POST /api/pedidos` porque `SET stock_disponible = stock_disponible - $1` reutilizaba `$1` en una resta aritmética cuyo tipo `pg-mem` no infería y además `obtenerPedidoPorId` se llamaba antes de liberar el cliente transaccional. Se refactorizó a control optimista explícito (`SET stock_disponible = $1 WHERE id = $2 AND stock_disponible = $3`) liberando el cliente en `finally` antes de leer el pedido hidratado.
- **Cómo se verificó:** Re-ejecución limpia de `npm run lint`, `npm test` (unitarios, integración y recorrido punta a punta) y `npm run build`.

### Entrada 5 · Pantalla en blanco en desarrollo y adaptación a celulares
- **Fecha verificada:** `2026-12-04` (entre las 22:45 y las 23:45 ART).
- **Quién participó:** Luis Emanuel León.
- **Herramienta utilizada:** Devin (Cognition AI).
- **Prompt utilizado:** "solucioname eso, no quiero ningun aviso, quiero que compile 100%" (pantalla en blanco en `localhost:3000`) y luego "no es 100% adaptable con telefonos celulares".
- **Qué propuso la IA:**
  1. Revisar el perfil real de Chrome antes de tocar código: encontró un *Service Worker* de otro proyecto PWA (`dev-sw.js` + Workbox) registrado en `localhost:3000` que servía su HTML cacheado, por eso los intentos anteriores (IPv6, `translate="no"`, aviso ante Live Server, `ErrorBoundary`) no resolvían el problema.
  2. Responder desde `vite.config.ts` a esas rutas con un Service Worker que borra sus cachés y se desinstala (commit `936c33f`) y enviar `Clear-Site-Data: "cache"` al servir el HTML en desarrollo (commit `5e62db7`).
  3. Auditar la interfaz a 320, 360, 375, 414 y 768 px con un navegador automatizado y corregir lo detectado: métricas que invadían la columna vecina, un botón fuera de pantalla a 320 px, tablas con desplazamiento horizontal y el modal de login sin scroll (commits `4bc74b2` y `af3ad6d`).
- **Decisión:** **Aceptado**.
- **Cómo se verificó:** reproducción del Service Worker en un Chrome de prueba (pantalla en blanco sin el fix, app renderizada con el fix), auditoría sin desbordamientos en todos los anchos, `npm run lint`, `npm test` (19/19) y `npm run build`.

---

### Entrada 6 · Propuestas de la IA descartadas durante el desarrollo y la revisión
- **Fecha verificada:** `2026-12-04` a `2026-12-18` (evidencia en `server/seguridad/cripto.ts`, `web/src/catalogo/`, `docs/bitacora-m3.md` y `docs/bitacora-m4.md`).
- **Quién participó:** Luis Emanuel León.
- **Herramienta utilizada:** Antigravity.
- **Qué propuso la IA y se descartó:**
  1. **Agregar dependencias externas de autenticación (`bcryptjs` / `jsonwebtoken`) y pasarela de pago/envíos:** **Descartado** porque `AGENTS.md` restringe sumar dependencias sin necesidad (se resolvió con `node:crypto` nativo: `scryptSync` + `timingSafeEqual` + HMAC-SHA256) y el Brief de Rosa excluye pagos y envíos del MVP.
  2. **Guardar el listado compartido del catálogo en `useState` local con estilos inline en `web/src/catalogo/`:** **Descartado** porque incumplía la arquitectura acordada en el Módulo 3 (estado compartido en Redux Toolkit con `createAsyncThunk`, hooks tipados y estilos encapsulados en CSS Modules).
  3. **Reemplazar el bucle `for..of` por `.reduce` y mover `ItemCarrito` a un archivo `types.ts` separado en `calcularTotal.ts` (sugerencia de code review del Módulo 4):** **Descartado** por no aportar mejora real de rendimiento ni legibilidad y sumar indirección innecesaria.
- **Decisión:** **Descartado**.
- **Cómo se verificó:** Revisión contra `AGENTS.md`, pruebas unitarias y de integración (`npm run check`, 46/46 tests en verde) y registro de veredictos en `docs/bitacora-m3.md` y `docs/bitacora-m4.md`.

---

## 2. Resumen de Limitaciones y Errores Encontrados en el Código Generado por IA

| Momento | Problema originado en generación con IA | Impacto si no se revisaba | Cómo se resolvió |
| :--- | :--- | :--- | :--- |
| **25/11/2026** | El prototipo inicial del carrito permitía sumar productos de varias cooperativas en un mismo pedido. | Violaba la regla de negocio central del Brief de Rosa (*un pedido = una sola cooperativa*). | Bloqueo en `carritoReducer` con alerta inmediata + validación `422` en `POST /api/pedidos`. |
| **25/11/2026** | El template inicial de AI Studio traía `esbuild@^0.25.0` incompatible con `vite@^8.3.0` y carecía de `"strict": true`. | `npm ci` fallaba en cualquier entorno limpio o pipeline de GitHub Actions. | Activación de `"strict": true` y actualización de `esbuild` a `^0.27.2`. |
| **27/11/2026** | Rutas excesivamente anidadas (`/cooperativas/:id/pedidos`) cuando el prompt no fijó convención de URLs. | Desajuste entre documentación previa y endpoints esperados. | Unificación a rutas planas REST (`/api/productos`, `/api/pedidos`, `/api/ventas/resumen`). |
| **04/12/2026** | Clases `ErrorHttpDominio` y `ErrorClienteApi` pasaban `mensaje` a `super(mensaje)` sin declarar la propiedad pública `.mensaje`. | Error de compilación TypeScript en 7 puntos del proyecto. | Declaración explícita de `public readonly mensaje: string` verificada con `tsc --noEmit`. |
| **04/12/2026** | El primer workflow de GitHub Actions (Run `#47440613813`) falló en Ubuntu al usar `npm ci` sobre Node 22 con un `package-lock.json` generado en Windows (`win32-x64`). | El pipeline remoto cortaba en el paso de instalación sin llegar a correr tests. | Ajuste en `.github/workflows/ci.yml` a Node 24 y resolución limpia de binarios Linux (commit `7cfe6fb`), verificado en verde en Run `#47440954280`. |
| **04/12/2026** | Los primeros arreglos de la pantalla en blanco atacaban síntomas (IPv6, traductor, Live Server) y no la causa real. | La app seguía en blanco en el navegador del autor aunque compilaba sin errores. | Diagnóstico del Service Worker ajeno en el perfil de Chrome y limpieza automática desde `vite.config.ts` (commits `936c33f` y `5e62db7`). |
| **04/12/2026** | La interfaz se declaraba responsive pero no se había auditado en anchos de celular reales. | Textos encimados y tablas con scroll horizontal en teléfonos. | Auditoría a 320–768 px y tablas convertidas en tarjetas en pantallas angostas (commits `4bc74b2` y `af3ad6d`). |
