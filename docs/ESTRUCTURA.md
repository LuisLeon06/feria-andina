# Estructura del proyecto · Feria Andina

Referencia rápida de para qué sirve cada carpeta y archivo.

## Raíz

| Archivo / carpeta | Para qué sirve |
| :--- | :--- |
| `package.json` | Dependencias y scripts (`dev`, `build`, `lint`, `test`, `start`). |
| `package-lock.json` | Versiones exactas de las dependencias instaladas. |
| `tsconfig.json` | Configuración de TypeScript estricto. |
| `vite.config.ts` | Configuración de Vite: puerto 3000, proxy `/api` y limpieza de Service Workers y caché en desarrollo. |
| `index.html` | Página base donde se monta la app de React. |
| `metadata.json` | Datos del proyecto exportado desde AI Studio. |
| `.env.example` | Ejemplo de variables de entorno (sin valores reales). |
| `.gitignore` | Archivos que Git no versiona (`node_modules`, `dist`, `.env`, etc.). |
| `AGENTS.md` | Reglas del proyecto para los asistentes de IA. |
| `README.md` | Cómo instalar, ejecutar y probar el proyecto. |
| `CHANGELOG.md` | Historial de cambios por versión. |

## `scripts/`

| Archivo | Para qué sirve |
| :--- | :--- |
| `dev.mjs` | Levanta la API (3001), espera a que responda y después abre el frontend (3000). Lo usa `npm run dev`. |

## `src/` · Frontend (React)

| Archivo / carpeta | Para qué sirve |
| :--- | :--- |
| `main.tsx` | Punto de entrada: monta `App` dentro de un límite de errores. |
| `App.tsx` | Pantalla principal: encabezado, inicio, métricas, catálogo, carrito y "Mis pedidos". |
| `index.css` | Estilos globales, Tailwind y tablas que pasan a tarjetas en celular. |
| `components/TarjetaProducto.tsx` | Tarjeta de un producto con stock, precio y botón "Agregar". |
| `components/PanelCarrito.tsx` | Carrito desplegable para revisar y confirmar el pedido. |
| `components/ModalLogin.tsx` | Ventana de inicio de sesión con las cuentas de prueba. |
| `components/PanelCooperativa.tsx` | Panel de la cooperativa: ABM de productos, pedidos y ventas. |
| `services/api.ts` | Cliente HTTP tipado que llama a la API. |
| `store/carritoStore.tsx` | Estado del carrito (una sola cooperativa por pedido). |
| `types/dominio.ts` | Tipos del dominio: producto, pedido, cooperativa, sesión. |
| `data/catalogoInicial.ts` | Imágenes y datos de respaldo del catálogo. |
| `assets/images/` | Fotos del inicio y de los productos. |

## `server/` · Backend (Express + PostgreSQL)

| Archivo / carpeta | Para qué sirve |
| :--- | :--- |
| `index.ts` | Arranca el servidor en el puerto 3001 y conecta la base de datos. |
| `app.ts` | Define todas las rutas `/api/...` (auth, productos, pedidos, ventas). |
| `db/conexion.ts` | Esquema SQL, datos semilla y conexión a PostgreSQL o `pg-mem` en memoria. |
| `servicios/tiendaServicio.ts` | Lógica de negocio: productos, pedidos con stock transaccional, estados y ventas. |
| `middlewares/autenticacion.ts` | Verifica el token y el rol de cada pedido a la API. |
| `seguridad/cripto.ts` | Hash de contraseñas con `scrypt` y firma de tokens. |
| `validaciones/esquemas.ts` | Valida los datos que llegan en cada request. |
| `types.ts` | Tipos compartidos del backend. |

## `tests/`

| Archivo | Para qué sirve |
| :--- | :--- |
| `setup.ts` | Configuración común de las pruebas. |
| `unit/reglasNegocio.test.ts` | Pruebas de reglas: hash, tokens, estados, validaciones y carrito. |
| `integration/api.test.ts` | Pruebas de la API con base de datos: roles, stock, estados y ventas. |
| `integration/recorridoCompleto.test.ts` | Recorrido completo desde publicar un producto hasta ver la venta. |
| `ui/catalogoCarrito.test.tsx` | Pruebas de la tarjeta de producto y el botón "Agregar". |

## `docs/` · Documentación

| Archivo / carpeta | Para qué sirve |
| :--- | :--- |
| `brief-rosa.md` | Relevamiento del negocio con la cooperativa. |
| `plan.md` | Plan de trabajo, historias de usuario y riesgos. |
| `paso-1-modelo-datos.md` | Diseño del modelo de datos SQL. |
| `paso-2-contrato-api.md` | Diseño del contrato de la API REST. |
| `openapi.yaml` | Especificación OpenAPI de todos los endpoints. |
| `cadena.md` | Cadena de prompts usada con la IA y su revisión. |
| `bitacora.md` | Bitácora de uso de IA y problemas resueltos. |
| `impacto.md` | Medición del impacto de la IA por tarea. |
| `cheatsheet.md` | Resumen de prompts, scripts y reglas en una página. |
| `ESTRUCTURA.md` | Este archivo. |
| `historico-clase-2/` | Versiones originales de los documentos de la clase 2. |
| `entrega/` | Informe final en HTML y PDF, con sus capturas en `capturas/`. |

## Otras carpetas

| Carpeta | Para qué sirve |
| :--- | :--- |
| `.github/workflows/ci.yml` | Pipeline de GitHub Actions: instala, revisa tipos, corre tests y compila. |
| `.agents/skills/` | Skills para la IA: componentes, endpoints, consultas, testing, documentación y code review. |
| `node_modules/` | Dependencias instaladas (no se versiona). |
| `dist/` | Resultado de `npm run build` (no se versiona). |
