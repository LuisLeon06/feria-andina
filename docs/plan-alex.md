# Preparen a su candidato · Alex

## Ficha de Alex

Dev junior. Trabajó en Feria Andina. Puede estudiar **martes y jueves de 19:00 a 20:00** (2 horas semanales).

- Cambió la regla del precio mayorista y la rompió. Un test lo detectó antes del merge.
- Tuvo que aprender Docker en una semana para que otra persona pudiera levantar el proyecto.
- Le pidió tests a la IA, vio que faltaba el caso de 10 unidades exactas y lo agregó.
- Quería reescribir el módulo de stock. El equipo prefirió corregirlo de a poco y Alex aceptó.

**Objetivo original:** «Quiero aprender Docker y mejorar en backend».

**Objetivo reescrito (con plazo y evidencia mostrable):**
> En **4 semanas (8 horas reales, martes y jueves de 19 a 20)**, dockerizar el backend del proyecto (API + base de datos) con `Dockerfile` y `docker-compose.yml` y sumar validaciones con tests de borde en el módulo de stock; **evidencia:** un Pull Request en GitHub donde otra persona pueda levantar el proyecto con `docker compose up`, tests en verde y pasos documentados en el `README.md`.

---

## Su plan

| Pregunta | Respuesta |
| :--- | :--- |
| **Objetivo con plazo y evidencia que se pueda mostrar** | En **4 semanas** (8 h reales, a razón de 2 h/semana), levantar el backend + base de datos del proyecto con un solo comando `docker compose up` y reforzar de a poco el módulo de stock con tests de borde. **Evidencia:** Pull Request aprobado en GitHub con `Dockerfile`, `docker-compose.yml`, tests en verde (incluyendo el límite de 10 unidades exactas) y guía reproducible en el `README.md`. |
| **Recursos oficiales, con links que funcionen** | 1. **Docker (Get Started oficial):** https://docs.docker.com/get-started/ <br> 2. **Docker Compose (Guía oficial):** https://docs.docker.com/compose/gettingstarted/ <br> 3. **Express (Manejo de errores oficial):** https://expressjs.com/en/guide/error-handling.html <br> 4. **PostgreSQL (Transacciones oficiales):** https://www.postgresql.org/docs/current/tutorial-transactions.html |
| **Bloques fijos y realistas en el calendario** | **Martes y jueves de 19:00 a 20:00** (2 h/semana reales): <br> • **Semana 1 (2 h):** Mar: guía oficial Docker + `Dockerfile`. Jue: build y variables de entorno. <br> • **Semana 2 (2 h):** Mar: `docker-compose.yml` (API + base de datos). Jue: validar `docker compose up` en otra máquina y documentar en `README.md`. <br> • **Semana 3 (2 h):** Mar: manejo de errores en Express y transacciones SQL. Jue: correcciones incrementales en el módulo de stock (sin reescribirlo completo). <br> • **Semana 4 (2 h):** Mar: tests de casos borde (10 unidades exactas y falta de stock). Jue: abrir PR final y verificar tests en verde. |
| **Qué hace la semana que no llega** | 1. **Rescate mínimo (20–30 min):** si un martes o jueves se complica, hace una micro-tarea corta para no cortar el hábito. <br> 2. **Mover, nunca apilar:** si pierde la semana completa, corre todo el plan 1 semana hacia adelante en vez de sobrecargar el fin de semana. <br> 3. **Recorte prioritario:** prioriza cerrar primero la evidencia mínima (`docker compose up` + 1 test) y pasa el refactor extra al siguiente ciclo. |

---

## Simulacro de Entrevista · 3 Respuestas STAR de Alex

### 1. «Contame de un conflicto en tu equipo y cómo lo resolviste.»
- **S (Situación):** En el proyecto había problemas en el módulo de stock; yo quería reescribirlo completo desde cero, pero el resto del equipo prefería corregirlo de a poco.
- **T (Tarea):** Tenía que resolver el desacuerdo técnico sin imponer mi postura ni frenar el trabajo del equipo.
- **A (Acción propia):** Escuché sus argumentos sobre el riesgo de romper otras partes, acepté su propuesta y organicé mis arreglos en cambios chicos uno por uno.
- **R (Resultado con dato):** En **2 sprints** dejamos el módulo estable sin cortar ninguna entrega y con **0 bloqueos** para el resto del equipo.
- **Defensa ante repregunta (*¿hoy lo reescribirías igual?*):** *"No, el equipo tenía razón: ir de a poco bajó el riesgo y permitió entregar valor sin frenar el sprint."*

---

### 2. «Contame de un error que cometiste y qué aprendiste.»
- **S (Situación):** Me tocó modificar la regla del precio mayorista y, al cambiar la condición, terminé rompiendo el cálculo anterior.
- **T (Tarea):** Tenía que detectar el problema antes de integrar el cambio y dejar la regla funcionando bien.
- **A (Acción propia):** Corrí los tests antes de hacer el merge; una prueba falló y me mostró exactamente dónde se había roto. Corregí la regla y agregué además el caso borde de **10 unidades exactas** que faltaba.
- **R (Resultado con dato):** El error se frenó antes del merge (**0 fallos en producción**) y aprendí a validar siempre con tests —incluso los valores límite— antes de subir código.
- **Defensa ante repregunta (*¿cómo viste que faltaba el caso de 10 unidades?*):** *"Revisé los valores frontera (9, 10 y 11) contra la regla de negocio en vez de confiar solo en los tests que había generado la IA."*

---

### 3. «Contame de una decisión técnica que tomaste y qué alternativas consideraste.»
- **S (Situación):** Un compañero no lograba levantar el proyecto en su computadora por diferencias de configuración local.
- **T (Tarea):** Necesitaba definir una solución para que cualquier persona del equipo pudiera correr el proyecto rápido.
- **A (Acción propia):** Evalué **dos alternativas**: armar un instructivo manual largo para instalar todo a mano o aprender **Docker en 1 semana** para dejar un entorno reproducible. Elegí Docker, estudié en mis bloques fijos y armé la configuración del contenedor.
- **R (Resultado con dato):** En **7 días** mi compañero levantó el proyecto en su máquina en **menos de 5 minutos**, sin errores de versión ni de entorno.
- **Defensa ante repregunta (*¿qué te costó más de Docker?*):** *"Conectar la app con la base y las variables de entorno; fui a la guía oficial de Docker Compose y probé en limpio hasta aislarlo."*
