# Feria Andina · Plataforma Cooperativa de Catálogo, Pedidos y Ventas

Aplicación web full-stack desarrollada para que las cooperativas de productores y artesanos de la **Quebrada de Humahuaca y la Puna** publiquen su catálogo con control de stock en tiempo real, reciban pedidos sin mezclar organizaciones, gestionen la preparación de entregas y consulten sus métricas reales de ventas.

---

## Índice Rápido de Entregas (Alkemy)

| Entrega / Módulo | Archivos y enlaces directos para corrección |
| :--- | :--- |
| **Módulo 1 · Repo IA y Comparativa (`calcularTotal`)** | [`AGENTS.md`](./AGENTS.md) · [`.github/copilot-instructions.md`](./.github/copilot-instructions.md) · [`web/src/carrito/calcularTotal.ts`](./web/src/carrito/calcularTotal.ts) · [`docs/comparativa-m1.md`](./docs/comparativa-m1.md) · Ramas `feat/m1-copilot` y `feat/m1-antigravity` |
| **Módulo 2 · Skills v1 y Cadena API Pedidos** | [`.agents/skills/nuevo-endpoint/`](./.agents/skills/nuevo-endpoint/SKILL.md) · [`.agents/skills/debug-error/`](./.agents/skills/debug-error/SKILL.md) · [`.agents/skills/refactor-seguro/`](./.agents/skills/refactor-seguro/SKILL.md) · [`docs/api-pedidos.md`](./docs/api-pedidos.md) · [`docs/bitacora-m2.md`](./docs/bitacora-m2.md) |
| **Módulo 3 · Catálogo (`GET /productos` + Redux)** | [`server/app.ts`](./server/app.ts) (`GET /productos`) · [`web/src/store/catalogoSlice.ts`](./web/src/store/catalogoSlice.ts) · [`web/src/catalogo/Catalogo.tsx`](./web/src/catalogo/Catalogo.tsx) · [`web/src/catalogo/TarjetaProducto.tsx`](./web/src/catalogo/TarjetaProducto.tsx) · [`docs/bitacora-m3.md`](./docs/bitacora-m3.md) |
| **Módulo 4 · Calidad antes del deploy** | [`tests/unit/casosBordeM4.test.ts`](./tests/unit/casosBordeM4.test.ts) · [`tests/integration/pedidosM4.test.ts`](./tests/integration/pedidosM4.test.ts) · [`tests/integration/seguridadM4.test.ts`](./tests/integration/seguridadM4.test.ts) · [`server/middlewares/rateLimitLogin.ts`](./server/middlewares/rateLimitLogin.ts) · [`docs/bitacora-m4.md`](./docs/bitacora-m4.md) |
| **Módulo 5 · CI, Changelog y Automatizaciones** | [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) · [`CHANGELOG.md`](./CHANGELOG.md) · [`.agents/commands/describir-pr.md`](./.agents/commands/describir-pr.md) · [`docs/openapi.yaml`](./docs/openapi.yaml) · [`docs/bitacora-m5.md`](./docs/bitacora-m5.md) |
| **Clase 2 · Modelo SQL y Contrato API** | [`docs/historico-clase-2/paso-1-modelo-datos.md`](./docs/historico-clase-2/paso-1-modelo-datos.md) · [`docs/historico-clase-2/paso-2-contrato-api.md`](./docs/historico-clase-2/paso-2-contrato-api.md) · [`docs/historico-clase-2/cadena.md`](./docs/historico-clase-2/cadena.md) |
| **Módulo 7 · Backlog Scrum / Kanban** | [Tablero en GitHub Projects](https://github.com/users/LuisLeon06/projects/1) · [Issues `#1`–`#13`](https://github.com/LuisLeon06/feria-andina/issues) |
| **Módulo 8 · Pitch y Plan de Aprendizaje** | [`docs/pitch-modulo-8.md`](./docs/pitch-modulo-8.md) · [`docs/plan-alex.md`](./docs/plan-alex.md) |
| **Módulo 10/11 · Toolkit de Empleabilidad** | [Caso de Estudio (abajo)](#caso-de-estudio--portfolio) · [`docs/entrega/CV_Luis_Emanuel_Leon.pdf`](./docs/entrega/CV_Luis_Emanuel_Leon.pdf) · [`docs/entrega/kit_empleabilidad.md`](./docs/entrega/kit_empleabilidad.md) |
| **Entrega Final MVP (RF1–RF5, Tests, CI y PDF)** | [`docs/entrega/ENTREGA_FINAL_FERIA_ANDINA.pdf`](./docs/entrega/ENTREGA_FINAL_FERIA_ANDINA.pdf) · [`docs/openapi.yaml`](./docs/openapi.yaml) · [`docs/bitacora.md`](./docs/bitacora.md) · [`docs/impacto.md`](./docs/impacto.md) · [`docs/cheatsheet.md`](./docs/cheatsheet.md) · [`.agents/skills/`](./.agents/skills/) |

---

## Caso de Estudio · Portfolio

### El problema
Las cooperativas artesanales y agroecológicas de la Quebrada y la Puna (como *Manos de la Quebrada* en Tilcara) venden habitualmente en ferias presenciales y por WhatsApp sin control centralizado de inventario. Como consecuencia, los pedidos se pierden entre chats, se venden piezas ya agotadas y las coordinadoras no cuentan con datos claros sobre qué productos ni qué meses generan más ventas.

### Mi rol
**Luis Emanuel León** — **Desarrollador Full-Stack** responsable de punta a punta del diseño de la base de datos relacional, la API REST en Node.js + Express + PostgreSQL, la interfaz responsive en React 19 + TypeScript estricto, la estrategia de seguridad y pruebas automatizadas, la configuración de CI en GitHub Actions y la documentación técnica (más la organización del backlog Scrum en GitHub Projects).

### Decisión técnica clave
Para cumplir con dos reglas críticas del negocio —*cada cooperativa administra únicamente lo suyo* y *si alguien pide más stock del disponible debe enterarse en el momento*— sin incorporar librerías externas innecesarias:
1. **Aislamiento multi-cooperativa desde el servidor:** en toda operación protegida de catálogo, pedidos o ventas, `cooperativaId` se extrae exclusivamente del token firmado (HMAC-SHA256 con `node:crypto`) y nunca del cuerpo enviado por el cliente, respondiendo `403 ACCESO_DENEGADO_COOPERATIVA` ante cualquier intento cruzado.
2. **Descuento atómico con control optimista:** `POST /api/pedidos` corre dentro de una transacción SQL (`BEGIN / COMMIT / ROLLBACK`) que actualiza el inventario con verificación optimista (`WHERE id = $2 AND stock_disponible = $3`) y revierte por completo devolviendo `409 STOCK_INSUFICIENTE` con el detalle exacto si falta stock.

### Cómo usé la IA con criterio
El desarrollo se realizó con **Antigravity** gobernado por reglas explícitas en [`AGENTS.md`](./AGENTS.md) y una biblioteca propia de 6 skills en [`.agents/skills/`](./.agents/skills/). Cada salida de la IA fue auditada con controles deterministas:
- **Revisión de contrato:** detecté que la IA había anidado `POST /api/cooperativas/:id/pedidos` y lo corregí a `POST /api/pedidos` antes de implementar.
- **Tipado estricto:** `tsc --noEmit` atrapó la omisión de la propiedad `.mensaje` en las clases de error personalizadas.
- **Pruebas y CI reales:** Supertest detectó un error `500` por inferencia de parámetros SQL en `pg-mem`, y la primera corrida en GitHub Actions detectó un fallo de binarios nativos entre Windows y Ubuntu; ambos se corrigieron y verificaron en verde. Todo el registro está documentado en [`docs/bitacora.md`](./docs/bitacora.md).

### Impacto y resultados verificados
- **5/5 requerimientos funcionales implementados:** login con roles `cooperativa` y `comprador`, CRUD de productos y stock, pedidos por cooperativa única, secuencia estricta `recibido → preparado → entregado` y panel de ventas SQL por producto y por mes.
- **44/44 pruebas automatizadas aprobadas** en 10 archivos (unitarias, casos borde, integración Supertest, seguridad OWASP A07/A01, componentes con Testing Library y recorrido completo de 8 pasos).
- **0 errores de compilación** bajo TypeScript estricto (`strict: true`, cero `any`) y **CI en verde en GitHub Actions** sobre `postgres:16-alpine`.

### Enlaces del proyecto
- **Repositorio:** https://github.com/LuisLeon06/feria-andina
- **Tablero Scrum / Kanban (GitHub Projects):** https://github.com/users/LuisLeon06/projects/1
- **Especificación OpenAPI 3.0:** [`docs/openapi.yaml`](./docs/openapi.yaml)
- **Pitch (Módulo 8 — presentación y guion 90 s):** [`docs/pitch-modulo-8.md`](./docs/pitch-modulo-8.md)
- **Demo (guía de ejecución local y cuentas de prueba):** [`Cómo ejecutar frontend y backend`](#7-cómo-ejecutar-frontend-y-backend)

---

## 1. Objetivo del MVP

Las cooperativas artesanales y agroecológicas suelen vender en ferias presenciales y por WhatsApp sin registro unificado de inventario, lo que provoca pérdida de pedidos, sobreventa de piezas agotadas y desconocimiento sobre qué productos y meses generan mayores ingresos.

**Feria Andina** resuelve este problema mediante un MVP centrado en cinco pilares:
1. **Autenticación y roles diferenciados (`cooperativa` y `comprador`).**
2. **Gestión autónoma de catálogo y stock por cada cooperativa.**
3. **Armado y confirmación transaccional de pedidos para una sola cooperativa con aviso inmediato ante falta de stock (`409`).**
4. ** Flujo secuencial obligatorio de preparación (`recibido → preparado → entregado`).**
5. **Panel de ventas real por producto y por mes aislado estrictamente por cooperativa.**

---

## 2. Tecnologías Utilizadas

- **Frontend:** React 19, TypeScript estricto (`strict: true`, sin `any`), Tailwind CSS v4, Vite 8, Lucide Icons.
- **Backend:** Node.js, Express 4, TypeScript (`tsx`).
- **Base de datos:** PostgreSQL (`pg`) con consultas SQL parametrizadas y soporte automático de motor compatible en memoria (`pg-mem`) para desarrollo inmediato y pruebas herméticas.
- **Seguridad:** Hash de contraseñas con `node:crypto` (`scrypt` + sal aleatoria + `timingSafeEqual`) y tokens de sesión firmados con HMAC-SHA256.
- **Testing:** Vitest 3, Supertest, React Testing Library, User Event y JSDOM.
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml`) con servicio real `postgres:16-alpine`.

---

## 3. Requisitos Previos

- **Node.js** `>= 20.x` (recomendado `22.x` o `24.x`) y **npm** `>= 10.x`.
- **PostgreSQL** `>= 16` *(opcional en local: si no se define `DATABASE_URL` o la instancia local no está disponible en desarrollo, el servidor inicializa automáticamente `pg-mem` con el mismo esquema SQL y datos semilla)*.

---

## 4. Instalación

```bash
git clone https://github.com/LuisLeon06/feria-andina.git
cd feria-andina
npm ci
```

*(Si agregás dependencias en desarrollo, usá `npm install`; para instalación limpia y reproducible en cualquier entorno usá `npm ci`.)*

---

## 5. Variables de Entorno

Copiá el archivo `.env.example` a `.env` en la raíz del proyecto (el archivo `.env` está excluido por `.gitignore` y nunca debe subirse al repositorio). En local, si omitís crear `.env`, el backend igual levanta automáticamente usando `pg-mem` con datos semilla:

```bash
# Linux / macOS / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

```env
PORT=3001
AUTH_SECRET="reemplazar_por_una_clave_larga_y_segura"
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/feria_andina"
```

- `PORT`: puerto del servidor backend Express (por defecto `3001`).
- `AUTH_SECRET`: clave secreta para firmar y verificar tokens Bearer HMAC-SHA256 (obligatoria en `NODE_ENV=production`).
- `DATABASE_URL`: cadena de conexión a PostgreSQL. En entorno de desarrollo o test, si se omite o se establece en `pg-mem`, se ejecuta el esquema SQL sobre `pg-mem`.

---

## 6. Configuración de Base de Datos y Cuentas de Prueba

Al iniciar el servidor (`server/index.ts`), `inicializarBaseDatos` ejecuta automáticamente el DDL (`CREATE TABLE IF NOT EXISTS ...`) para `cooperativas`, `usuarios`, `productos`, `pedidos` e `items_pedido`. Si la base está vacía, inserta datos semilla iniciales con contraseñas hasheadas mediante `scrypt`.

### Cuentas semilla para prueba local
| Rol | Organización / Usuario | Email | Contraseña local |
| :--- | :--- | :--- | :--- |
| `cooperativa` | Manos de la Quebrada (Rosa Vilte) | `rosa@manosquebrada.org` | `quechua2026` |
| `cooperativa` | Puna Viva (Juana Choque) | `juana@punaviva.org` | `puna2026` |
| `comprador` | Comprador de Feria (Martín Quispe) | `martin@comprador.com` | `comprador2026` |

---

## 7. Cómo Ejecutar Frontend y Backend

### Desarrollo conjunto (API + Frontend con un solo comando)
```bash
npm run dev
```
- **Frontend (Vite):** http://localhost:3000 (con proxy `/api` y `/productos` hacia `http://localhost:3001`)
- **Backend (Express):** http://localhost:3001/api/salud

### Ejecución en terminales separadas
```bash
# Terminal 1: Backend API
npm run dev:api

# Terminal 2: Frontend Web
npm run dev:web
```

### Build y ejecución de producción
```bash
npm run build
npm start
```

---

## 8. Cómo Ejecutar Tests y Verificación de Tipos

```bash
# Chequeo estricto de TypeScript (cero errores y sin uso de any)
npm run lint

# Ejecución completa de pruebas unitarias, de integración API y de UI
npm test

# Reporte de cobertura con V8
npm run test:coverage

# Verificación integral previa a un PR (lint + tests + build)
npm run check
```

---

## 9. Funcionalidades Implementadas

- **RF1 · Autenticación y roles:** inicio de sesión diferenciado para `cooperativa` y `comprador`, persistencia de sesión y autorización estricta en rutas y vistas.
- **RF2 · Productos y stock:** creación, consulta filtrada por cooperativa y categoría, edición de precio/stock y eliminación lógica resguardando ventas históricas.
- **RF3 · Pedidos seguros:** carrito restringido a una sola cooperativa por pedido, validación inmediata de límite de stock en UI y transacción atómica en PostgreSQL (`409 STOCK_INSUFICIENTE` con rollback completo si falta stock).
- **RF4 · Estados secuenciales:** avance controlado `recibido → preparado → entregado`, rechazando saltos o retrocesos (`409`) y bloqueando acceso a pedidos de otras cooperativas (`403`).
- **RF5 · Panel de ventas:** reporte SQL real de ingresos y unidades vendidas **por producto** y facturación **por mes**, visible exclusivamente para cada cooperativa sobre sus propios datos.

---

## 10. Documentación Adicional del Proyecto

- Especificación OpenAPI 3.0: [`docs/openapi.yaml`](./docs/openapi.yaml)
- Planificación y backlog: [`docs/plan.md`](./docs/plan.md)
- Bitácora de uso de IA: [`docs/bitacora.md`](./docs/bitacora.md)
- Medición de impacto de IA: [`docs/impacto.md`](./docs/impacto.md)
- Cheatsheet del equipo: [`docs/cheatsheet.md`](./docs/cheatsheet.md)
- Biblioteca de skills: [`.agents/skills/`](./.agents/skills/)
- Estructura de carpetas y archivos: [`docs/ESTRUCTURA.md`](./docs/ESTRUCTURA.md)
- Historial de versiones: [`CHANGELOG.md`](./CHANGELOG.md)
- Informe ejecutivo PDF: [`docs/entrega/ENTREGA_FINAL_FERIA_ANDINA.pdf`](./docs/entrega/ENTREGA_FINAL_FERIA_ANDINA.pdf)

---

## 11. Próximos Pasos Fuera del MVP

1. Integración opcional con pasarelas de cobro electrónico y señas (explícitamente excluido del MVP actual por pedido de las cooperativas).
2. Módulo de cálculo logístico y seguimiento de envíos interprovinciales.
3. Notificaciones automáticas por WhatsApp Business API cuando el pedido cambia a `preparado` o `entregado`.
4. Carga directa de fotografías de productos a almacenamiento en la nube con compresión automática.
