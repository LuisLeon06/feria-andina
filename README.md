# Feria Andina · Plataforma Cooperativa de Catálogo, Pedidos y Ventas

Aplicación web full-stack desarrollada para que las cooperativas de productores y artesanos de la **Quebrada de Humahuaca y la Puna** publiquen su catálogo con control de stock en tiempo real, reciban pedidos sin mezclar organizaciones, gestionen la preparación de entregas y consulten sus métricas reales de ventas.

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
npm install
```

---

## 5. Variables de Entorno

Copiá el archivo `.env.example` a `.env` en la raíz del proyecto (el archivo `.env` está excluido por `.gitignore` y nunca debe subirse al repositorio):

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
- **Frontend (Vite):** http://localhost:3000 (con proxy `/api` hacia `http://localhost:3001`)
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
