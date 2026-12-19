# Mi plan de aprendizaje · 8 semanas

**Autor:** Luis Emanuel León · **Rol objetivo:** Programador Full-Stack Junior (React, TypeScript, Node.js, PostgreSQL)  
**Repositorio de práctica:** https://github.com/LuisLeon06/feria-andina

---

## Diagnóstico

- **Lo que ya sé hacer (con evidencia en Feria Andina):**
  - Desarrollar APIs REST en Node.js + Express + PostgreSQL con consultas SQL parametrizadas y transacciones atómicas (`server/servicios/tiendaServicio.ts`, `docs/openapi.yaml`).
  - Implementar autenticación segura sin dependencias externas innecesarias (`scrypt` + sal aleatoria + `timingSafeEqual` + tokens HMAC-SHA256 en `server/seguridad/cripto.ts`) y protección contra fuerza bruta (`429 DEMASIADOS_INTENTOS` en `server/middlewares/rateLimitLogin.ts`).
  - Construir interfaces en React 19 + TypeScript estricto (`strict: true`, cero `any`), Redux Toolkit con `createAsyncThunk` y CSS Modules (`src/` y `web/src/`).
  - Escribir pruebas unitarias, de casos borde, de integración con Supertest y de componentes con Testing Library (**48/48 tests en verde**), configurar GitHub Actions sobre `postgres:16-alpine` (`.github/workflows/ci.yml`) y trabajar con IA bajo revisión crítica (`AGENTS.md`, `.agents/skills/`, bitácoras M1–M8).
- **Lo que me falta para un rol de Programador Full-Stack Junior en producción:**
  - **Contenedorización reproducible con Docker y Docker Compose:** hoy el proyecto levanta en local con `pg-mem` o PostgreSQL instalado manualmente; para entornos de equipo y despliegue real necesito empaquetar API, Frontend y PostgreSQL 16 con un solo comando `docker compose up`.
  - **Pruebas End-to-End (E2E) en navegador integradas en CI:** la medición de cobertura con V8 mostró que `src/App.tsx` y los flujos completos de interfaz (`ModalLogin`, `PanelCarrito`, `PanelCooperativa`) están en 0% de cobertura E2E automatizada (`HU-13` en el backlog de Feria Andina).

---

## Objetivos

*(Límite estricto: máximo 2 objetivos en 8 semanas, ejecutando solo 1 a la vez.)*

1. **En 4 semanas (Semanas 1 a 4):** Contenedorizar **Feria Andina** (API Express, Frontend Vite y PostgreSQL 16) usando `Dockerfile` multi-stage y `docker-compose.yml` para levantar toda la app en un entorno limpio con un solo comando `docker compose up`.  
   - **Evidencia:** Pull Request en `LuisLeon06/feria-andina` con `Dockerfile`, `docker-compose.yml`, `.dockerignore`, instrucciones verificadas en limpio en `README.md` y prueba de `/api/salud` devolviendo `motor: "postgresql"`.
2. **En 4 semanas (Semanas 5 a 8):** Implementar una suite de pruebas **End-to-End (E2E) con Playwright** cubriendo el recorrido crítico completo de Feria Andina (login cooperativa → publicar producto → login comprador → confirmar pedido → cambiar estados → panel de ventas) y ejecutarla automáticamente en GitHub Actions.  
   - **Evidencia:** Pull Request vinculado con `Closes #13` con tests en `tests/e2e/`, corrida en verde en GitHub Actions y reporte de ejecución documentado.

---

## Recursos (verificados)

| Recurso | Link | Lo propuso | Verificado |
| :--- | :--- | :--- | :---: |
| Docker Docs · Get Started (contenedores e imágenes) | https://docs.docker.com/get-started/ | IA (Antigravity) | ✅ `200 OK` (18/12/2026) |
| Docker Compose · Documentación oficial v2 | https://docs.docker.com/compose/ | IA (Antigravity) | ✅ `200 OK` (18/12/2026) |
| Playwright · Introducción y primeros tests (`@playwright/test`) | https://playwright.dev/docs/intro | IA (Antigravity) | ✅ `200 OK` (18/12/2026) |
| Playwright · Integración continua (CI / GitHub Actions) | https://playwright.dev/docs/ci | Propio (tras corregir 404 de la IA) | ✅ `200 OK` (18/12/2026) |
| PostgreSQL 16 · Documentación oficial de transacciones | https://www.postgresql.org/docs/16/tutorial-transactions.html | IA (Antigravity) | ✅ `200 OK` (18/12/2026) |

- **Descartados al verificar:**
  - `https://playwright.dev/docs/ci-github` (propuesto inicialmente por la IA): devolvió **`404 Not Found`** al abrirlo/verificarlo; se reemplazó por la ruta oficial vigente `https://playwright.dev/docs/ci`.
  - Tutoriales de terceros con sintaxis antigua `docker-compose` v1 (con guion) y configuraciones de Playwright con Jest en lugar de `@playwright/test`: descartados por usar versiones obsoletas.

---

## Proyecto de práctica

Todo el plan se practica directamente sobre **Feria Andina** (`https://github.com/LuisLeon06/feria-andina`) para evitar ejercicios sueltos sin contexto:
- **Semanas 1–4 (Docker):** crear `Dockerfile` multi-stage para producción, `.dockerignore` (excluyendo `node_modules/` y `.env`) y `docker-compose.yml` conectando la API con `postgres:16-alpine` mediante variables de entorno de ejemplo.
- **Semanas 5–8 (Playwright E2E):** resolver la historia `HU-13` (`issues/13`) agregando tests E2E reales sobre la interfaz de Feria Andina y sumando el job E2E al workflow `.github/workflows/ci.yml`.

---

## Hábitos

- **Bloques fijos en calendario:**
  - **Martes y jueves de 19:00 a 20:30 (ART):** lectura de documentación oficial y práctica guiada (3 h/semana).
  - **Sábados de 10:00 a 11:30 (ART):** aplicación directa en rama de Feria Andina y pruebas en local (1,5 h/semana).
  - **Total semanal:** 4,5 horas realistas y sostenibles.
- **Límite de objetivos abiertos:** máximo **1 objetivo en progreso a la vez** (no arrancar Playwright hasta tener el PR de Docker mergeado y verificado).
- **Revisión:** cada **domingo a las 19:00**, reviso los commits reales de la semana, el avance frente al plazo de 4 semanas y anoto qué bloqueó el progreso.
- **Si me atraso una semana:** recorto el alcance semanal a la pieza mínima verificable (por ejemplo, primero `Dockerfile` del backend funcionando antes de optimizar el build multi-stage) y **nunca** agrego temas de la lista de espera ni extiendo horas irreales de madrugada.

---

## Lista de espera

Temas útiles para mi rol que **no** voy a tocar durante estas 8 semanas para mantener el foco:
- TanStack Query (React Query) para cacheo de estado servidor en frontend.
- Redis para rate limiting distribuido y sesiones escalables en múltiples instancias.
- Despliegue continuo (CD) en la nube (Render / Railway / Fly.io) con migraciones automatizadas.
- Fundamentos de Kubernetes y observabilidad (logs estructurados + métricas Prometheus).
