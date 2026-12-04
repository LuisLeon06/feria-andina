# Cheatsheet · Desarrollo con IA en Feria Andina

Guía rápida de 1 página con los comandos reales, reglas críticas y control de calidad para trabajar con agentes de IA en este repositorio.

---

## 1. Los 5 Prompts / Skills Más Útiles del Proyecto

1. **Auditoría antes de codificar (`code-review`):**
   > *"Inspeccioná el repositorio completo contra los 5 requerimientos funcionales sin modificar archivos aún; listá qué funciona, qué falta, errores de dependencias y riesgos de aislamiento entre cooperativas."*
2. **Endpoint seguro multi-cooperativa (`backend-endpoints`):**
   > *"Implementá `<MÉTODO> /api/<ruta>` tomando `cooperativaId` exclusivamente desde `req.usuario`, validando entrada sin `any` y devolviendo `403` si el recurso pertenece a otra cooperativa."*
3. **Transacción SQL de stock y métricas (`database-queries`):**
   > *"Escribí la operación en PostgreSQL usando parámetros `$1, $2` dentro de `BEGIN / COMMIT / ROLLBACK`, devolviendo `409 STOCK_INSUFICIENTE` si `cantidad > stock_disponible`."*
4. **Tests de casos borde y permisos (`testing`):**
   > *"Creá tests con Vitest y Supertest que verifiquen no solo el caso `201`, sino también `409` por falta de stock (comprobando el rollback), saltos de estado inválidos y `403` entre cooperativas."*
5. **Sincronización de contrato (`api-documentation`):**
   > *"Revisá `server/app.ts` y actualizá `docs/openapi.yaml` documentando únicamente los endpoints, payloads y errores realmente implementados."*

---

## 2. Comandos `npm` Reales del Proyecto (`package.json`)

| Comando | Qué hace |
| :--- | :--- |
| `npm install` / `npm ci` | Instala todas las dependencias de forma limpia sin flags adicionales. |
| `npm run dev` | Levanta en paralelo la API Express (`http://localhost:3001`) y el front Vite (`http://localhost:3000`). |
| `npm run dev:api` | Inicia únicamente el servidor backend con recarga automática (`tsx watch server/index.ts`). |
| `npm run dev:web` | Inicia únicamente el servidor de desarrollo de Vite en el puerto `3000`. |
| `npm run lint` | Ejecuta el chequeo estricto de TypeScript (`tsc --noEmit`). |
| `npm test` | Ejecuta toda la suite de tests unitarios, de integración y de UI (`vitest run`). |
| `npm run build` | Compila el frontend optimizado para producción en `dist/`. |
| `npm start` | Inicia Express en modo producción sirviendo tanto `/api` como el bundle de `dist/`. |

---

## 3. Reglas Innegociables del `AGENTS.md`

- **TypeScript estricto:** `"strict": true`, prohibido `any`.
- **Dominio en español:** entidades, estados (`recibido → preparado → entregado`) y códigos de error en español.
- **Aislamiento por cooperativa:** nunca confiar en un `cooperativaId` enviado por el cliente para editar catálogo, cambiar estados o ver ventas.
- **Sin secretos ni texto plano:** no tocar ni subir `.env`; hashear contraseñas siempre con `scrypt`.
- **Alcance acotado al MVP:** sin pasarelas de pago ni envíos web.

---

## 4. Errores Frecuentes de la IA y Cómo Detectarlos

| Error frecuente de la IA | Cómo detectarlo a tiempo |
| :--- | :--- |
| Anidar rutas o cambiar firmas respecto del contrato previo (`POST /cooperativas/:id/pedidos` vs `POST /pedidos`). | Cruzar el contrato (`openapi.yaml`) contra los tests de integración antes de escribir el frontend. |
| Asumir propiedades heredadas en clases personalizadas (`Error.message` en inglés vs `.mensaje` en español). | Correr `npm run lint` (`tsc --noEmit`) inmediatamente después de cada edición. |
| Olvidar validar pertenencia a la cooperativa en `PUT`, `DELETE` o `PATCH` (vulnerabilidad IDOR). | Incluir siempre dos cooperativas en el seed y un test donde Cooperativa B intente alterar datos de Cooperativa A (`403`). |
| Inventar campos fuera del alcance (dirección de envío, método de pago) o paquetes no instalados. | Revisar `git diff package.json` y contrastar cada tabla/DTO contra el Brief de Rosa. |

---

## 5. Cuándo NO Conviene Confiar en la IA sin Verificación Humana

- **Autorización y control de acceso entre organizaciones (multi-tenancy):** requiere revisión manual línea por línea de los `WHERE cooperativa_id = $1`.
- **Manejo de secretos, variables `.env` y criptografía:** nunca delegar credenciales reales ni aceptar comparaciones de hashes sin `timingSafeEqual`.
- **Afirmaciones de que "los tests o el pipeline pasan":** exigir siempre la ejecución real del comando y verificar el código de salida (`exit code 0`).
- **Tiempos de trabajo, métricas de equipo o historial real:** la IA no conoce hechos ocurridos fuera del repositorio; esos datos siempre debe confirmarlos la persona autora.
