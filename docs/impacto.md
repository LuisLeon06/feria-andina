# Medición del Impacto de la IA · Feria Andina

Análisis cuantitativo y cualitativo del uso de **Antigravity** a lo largo del desarrollo de **Feria Andina**.

> **Nota de rigor metodológico:** Los valores de *Tiempo real con IA* surgen de las marcas temporales reales registradas en la sesión de trabajo y en los commits del proyecto (25/11/2026, 27/11/2026 y 04/12/2026). La columna *Estimado sin IA* corresponde a la **estimación retrospectiva aprobada por el autor (Luis Emanuel León)** según su velocidad habitual de desarrollo manual.

---

## 1. Tabla Comparativa por Tarea (6 Tareas Evaluadas)

| Tarea | Estimado sin IA *(retrospectivo del autor)* | Tiempo real con IA *(evidencia en sesión/commits)* | Errores encontrados | Retrabajo necesario | ¿Valió la pena? |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **1. Prototipo UI de catálogo y carrito en React + Tailwind** *(25/11)* | **~4 h** *(estimación retrospectiva)* | **~15 min** *(generación + prueba local)* | Conflicto `esbuild` en template base; faltaba `"strict": true` y permitía mezclar cooperativas. | Bajo: activar `strict` y ajustar dependencias. | **Sí** |
| **2. Modelado de datos SQL en PostgreSQL** *(27/11 y extensión 04/12)* | **~2 h** *(estimación retrospectiva)* | **~10 min** | El primer alcance cubría 2 estados (`pendiente/preparado`); luego se extendió a 3 estados + tabla `usuarios`. | Bajo: evolución natural del esquema al sumar RF1 y RF4. | **Sí** |
| **3. Diseño de contrato API REST y especificación `openapi.yaml`** *(27/11 y 04/12)* | **~3 h** *(estimación retrospectiva)* | **~15 min** | En la primera versión la IA anidó rutas (`/cooperativas/:id/pedidos`) por falta de restricción en el prompt. | Medio: refactor de rutas en el contrato tras revisión cruzada. | **Sí** |
| **4. Backend Express + PostgreSQL + Auth `scrypt` + RF1–RF5** *(04/12)* | **~8 h** *(estimación retrospectiva)* | **~20 min** | `tsc --noEmit` detectó que faltaba declarar la propiedad `.mensaje` en español en `ErrorHttpDominio`. | Muy bajo: corrección de 2 líneas en las clases de error. | **Sí** |
| **5. Integración Frontend con Roles, ABM, Estados y Panel de Ventas** *(04/12)* | **~5 h** *(estimación retrospectiva)* | **~15 min** | Uso de `.mensaje` en `ErrorClienteApi` detectado en compilación; ajuste de menú móvil responsive. | Bajo: corrección inmediata guiada por TypeScript. | **Sí** |
| **6. Suite de Tests Automatizados (Vitest + Supertest + RTL) y CI** *(04/12)* | **~4 h** *(estimación retrospectiva)* | **~15 min** | Ningún test roto; requirió asegurar aislamiento por instancia `pg-mem` en cada `beforeEach`. | Mínimo: verificación directa con `npm test`. | **Sí** |
| **Total estimado (6 tareas)** | **~26 h** | **~1 h 30 min** *(+ ~45 min de revisión y pruebas)* | 5 incidencias detectadas y corregidas antes de entrega. | Bajo-Medio, contenido por `tsc`, tests y CI. | **Sí** |

---

## 2. Evaluación Cualitativa

### Calidad del resultado
El código resultante mantiene una arquitectura limpia por capas (`validaciones → servicios → rutas Express` en backend y `api → store → componentes` en frontend), tipado estricto al 100% sin recurrir a `any`, consultas SQL parametrizadas y separación rigurosa de datos entre cooperativas.

### Tiempo de revisión invertido
Aproximadamente un **30% a 35% del tiempo total con IA** se destinó a **revisión humana y verificación técnica**: lectura del Brief de Rosa frente al modelo relacional, contraste de códigos HTTP (`409` vs `400` vs `422`), ejecución de `tsc --noEmit`, corrida de tests de casos borde y auditoría de no exposición de archivos `.env`.

### Correcciones realizadas sobre propuestas de la IA
1. **Unificación de rutas planas (`/api/pedidos`)** cuando la IA tendió a sobre-anidar endpoints en la etapa de contrato.
2. **Restricción de cooperativa única en el carrito frontend**, que en el primer prototipo rápido no estaba contemplada.
3. **Tipado explícito de clases de error en español (`mensaje`)**, detectado gracias al compilador de TypeScript en modo estricto.
4. **Resolución de `esbuild`** en `package.json` para garantizar instalaciones reproducibles con `npm ci`.

### Tareas donde la IA ahorró más tiempo
- Escritura repetitiva pero crítica de boilerplate tipado: DTOs en español, formularios accesibles con Tailwind CSS, esquemas `openapi.yaml` extensos y casos de prueba de integración con Supertest cubriendo múltiples roles y códigos de error.
- Generación de consultas SQL agregadas para el **Panel de Ventas** (agrupación por producto y por mes) y armado de semillas realistas con precios históricos.

### Tareas donde la IA generó fricción o problemas
- **Suposiciones implícitas cuando el prompt fue abierto:** al no fijar inicialmente el estilo de URLs ni la prohibición de mezclar cooperativas en el primer prompt del 25/11, el agente tomó decisiones por defecto que luego exigieron retrabajo.
- **Diferencias de idioma entre APIs estándar de JS (`Error.message`) y convenciones del dominio en español (`.mensaje`)**, donde sin `tsc --noEmit` habría quedado un bug silencioso (`undefined` al mostrar mensajes de error en pantalla).

---

## 3. Conclusión General

El uso de **Antigravity** aceleró drásticamente la construcción de un MVP completo y documentado por una sola persona, pero demostró que **la velocidad de generación no reemplaza la verificación ingenieril**: el valor real apareció al combinar instrucciones claras (`AGENTS.md`), revisión crítica entre etapas y redes de seguridad deterministas (`tsc --noEmit`, transacciones SQL con `CHECK` y pruebas de integración automatizadas).
