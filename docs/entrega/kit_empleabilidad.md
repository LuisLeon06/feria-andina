# Kit de Empleabilidad · Cardón Software / Alkemy (Luis Emanuel Leon Arancibia)

Documento listo para copiar y usar en **Paso 3 (LinkedIn)**, **Paso 4 (Respuestas STAR)** y la **Clase en vivo 8 (Simulacro de entrevista)**. Todo el contenido coincide 100% con tu CV actualizado y el `README.md` real de **Feria Andina**, sin agregar tecnologías ni logros inexistentes.

---

## Paso 3 · LinkedIn (coherente con tu CV y el README)

### 3 opciones de Titular para *Programador Full-Stack Junior*
*(Usando únicamente lo que está en tu CV y el README de Feria Andina)*

1. **Opción recomendada (equilibrio Full-Stack + Datos):**
   `Programador Full-Stack Junior (React, TypeScript, Node.js, PostgreSQL) | Estudiante de Ciencia de Datos e IA`
2. **Opción enfocada en ingeniería de software y calidad:**
   `Programador Full-Stack Junior | React · TypeScript · Express · PostgreSQL · Testing y CI/CD`
3. **Opción orientada a experiencia + proyecto real:**
   `Desarrollador Full-Stack & Analista de Datos Junior | TypeScript, React, Node.js, Python y SQL`

---

### Sección «Acerca de» (en primera persona, sin frases genéricas)

> Soy **Programador Full-Stack Junior** y estudiante de la **Tecnicatura Superior en Ciencia de Datos e IA** (IES N°7, Jujuy), con formación en desarrollo web en **Digital House** y **Alkemy**.
>
> Tuve experiencia desarrollando un sistema web de control vehicular, módulos de gestión, generación automática de comprobantes y dashboards operativos en **Nortechly (Servi Car Robles)**, además de bases de datos relacionales y aplicaciones web internas para instituciones educativas en mi práctica profesional en la **Agencia de Ciencia, Tecnología e Innovación de Jujuy**.
>
> Mi proyecto técnico más reciente es **Feria Andina**, una aplicación full-stack (React 19, TypeScript estricto, Node.js, Express y PostgreSQL) para que cooperativas de productores y artesanos de la Quebrada y la Puna gestionen catálogo, stock, pedidos y ventas sin depender de WhatsApp. Allí implementé autenticación por roles con `scrypt` y tokens HMAC, aislamiento estricto entre cooperativas (`403`), transacciones SQL contra sobreventas (`409 STOCK_INSUFICIENTE`), panel de ventas real por producto y mes, **19 pruebas automatizadas** (Vitest, Supertest y Testing Library), especificación OpenAPI 3.0 y CI en verde en GitHub Actions sobre PostgreSQL 16.
>
> Me interesa integrarme a un equipo como **Programador Full-Stack Junior** donde pueda aportar desarrollo web, bases de datos y uso crítico de IA con verificación técnica real.
>
> Repositorio y tablero del proyecto: https://github.com/LuisLeon06/feria-andina

#### Revisión de frases genéricas (cumpliendo el prompt de la consigna)
Frases típicas que detectamos y descartamos por sonar genéricas:
- ❌ *"Tengo 20 años y un fuerte interés por la Ciencia de Datos... busco seguir creciendo técnicamente y participar en proyectos desafiantes"* → **Genérica y con dato innecesario (edad)**. Reemplazada por experiencia concreta en Nortechly, Agencia de Ciencia de Jujuy y los resultados verificables de Feria Andina.
- ❌ *"Apasionado por la tecnología, proactivo y orientado a resultados"* → **Sin respaldo concreto**. Reemplazada por hechos verificables (*19 tests automatizados, TypeScript estricto sin `any`, transacciones SQL y CI en verde*).

---

### Bloque para LinkedIn · Destacados / Proyectos

- **Nombre del proyecto:** Feria Andina — Plataforma Cooperativa de Catálogo, Pedidos y Ventas
- **Descripción:**
  Aplicación web full-stack (React 19, TypeScript estricto, Tailwind CSS v4, Node.js, Express y PostgreSQL) para que cooperativas de la Quebrada y la Puna publiquen su catálogo, controlen stock, gestionen pedidos y consulten ventas reales. Implementé autenticación con `scrypt` y tokens HMAC, separación estricta entre cooperativas (`403`), transacciones SQL con control optimista de stock (`409`), 19 pruebas automatizadas (Vitest, Supertest, Testing Library), documentación OpenAPI 3.0 y pipeline CI en GitHub Actions sobre PostgreSQL 16.
- **URL:** https://github.com/LuisLeon06/feria-andina

---

## Paso 4 · Dos Respuestas STAR (listas para pegar en la plataforma)

### Respuesta STAR 1 · Error real detectado y uso de IA con criterio
*(Pregunta elegida: Un error técnico en el proyecto y cómo usaste la IA con criterio)*

- **Situación:** Durante el desarrollo de **Feria Andina** con asistencia de IA (Antigravity), al implementar el backend en Express + PostgreSQL y configurar GitHub Actions, aparecieron dos fallos reales que no se veían leyendo el código a simple vista: el endpoint `POST /api/pedidos` devolvía `500` en las pruebas de integración, y la primera corrida del pipeline en GitHub Actions falló en Ubuntu durante `npm ci` por el `package-lock.json` generado en Windows.
- **Tarea:** Tenía que encontrar la causa raíz de ambos problemas sin desactivar tests ni dar por aprobado un CI que no había pasado realmente en GitHub, dejando tanto el control transaccional de stock como el pipeline 100% operativos.
- **Acción:** En vez de confiar en la primera salida de la IA, corrí la suite real de Supertest y rastreé el error en `server/servicios/tiendaServicio.ts`. Detecté que `SET stock_disponible = stock_disponible - $1` fallaba en la inferencia de tipos del motor `pg-mem` y que la consulta del pedido se ejecutaba antes de liberar el cliente de la transacción. Le pedí a la IA refactorizar la actualización a un control optimista explícito (`SET stock_disponible = $1 WHERE id = $2 AND stock_disponible = $3`) liberando el cliente en `finally`. Después, revisé los pasos fallidos del job en GitHub Actions, identifiqué el conflicto de binarios nativos entre Windows y Linux y ajusté `.github/workflows/ci.yml` a Node.js 24 con instalación limpia en Ubuntu, documentando ambos casos en `docs/bitacora.md`.
- **Resultado:** Pasé de 3 tests fallidos y un workflow en rojo a **19/19 pruebas automatizadas aprobadas** (incluyendo rollback ante `409 STOCK_INSUFICIENTE` y recorrido completo de 8 pasos) y ejecuciones reales en verde en GitHub Actions sobre `postgres:16-alpine`.

---

### Respuesta STAR 2 · Decisión técnica clave (Seguridad y aislamiento entre cooperativas)
*(Pregunta elegida: Una decisión técnica importante en el proyecto)*

- **Situación:** En el relevamiento de **Feria Andina** (Brief de Rosa, de *Manos de la Quebrada*), había tres restricciones estrictas: varias cooperativas debían convivir administrando cada una solo lo suyo, cada pedido debía pertenecer a una única cooperativa y no podíamos agregar dependencias sin justificación ni guardar contraseñas en texto plano.
- **Tarea:** Debía diseñar la autenticación por roles (`cooperativa` y `comprador`), el aislamiento de datos entre cooperativas y la validación de stock de forma segura y simple.
- **Acción:** Decidí usar `node:crypto` nativo para hashear contraseñas con `scryptSync` + sal aleatoria de 16 bytes, compararlas con `timingSafeEqual` y firmar tokens Bearer con HMAC-SHA256. Fijé como regla en `AGENTS.md` y en los middlewares que el servidor nunca confíe en un `cooperativaId` enviado por el cliente en operaciones de cooperativa, sino que lo tome exclusivamente del token verificado. Además, protegí edición/eliminación de productos, cambio de estados y panel de ventas con verificación de propiedad (`403 ACCESO_DENEGADO_COOPERATIVA`), bloqueé la mezcla de cooperativas en el carrito y en `POST /api/pedidos` (`422`), y creé pruebas cruzadas entre dos cooperativas semilla (*Manos de la Quebrada* y *Puna Viva*).
- **Resultado:** Logré aislamiento multi-cooperativa verificado automáticamente en cada corrida de tests, cero contraseñas en texto plano y cero dependencias criptográficas externas añadidas.

---

## Notas breves para «Para reflexionar» (Clase 8)

1. **¿Qué línea del CV te costó más convertir en logro?**
   Transformar listas de tareas de mi CV anterior (*"Creación de dashboards"*, *"Desarrollo de páginas web"*, *"Hice tests"*) en frases con **verbo + qué + resultado concreto** sin inventar métricas que no tenía medidas.
2. **¿Qué sugerencia de la IA para el titular descartaste porque no sonaba a vos?**
   Títulos inflados como *"Full-Stack Engineer | AI Architect"* — los reemplacé por **Programador Full-Stack Junior** y **Estudiante de Ciencia de Datos e IA**, que refleja exactamente mi perfil real.
3. **¿Qué historia STAR te gustaría tener y todavía no tenés?**
   Resolver un incidente real en producción con cooperativas jujeñas usando Feria Andina en una feria presencial y medir la reducción de pedidos perdidos frente a WhatsApp.
