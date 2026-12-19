# Acuerdos de Trabajo Remoto · Feria Andina

Acuerdos operativos para trabajar de forma ordenada y asíncrona en el repositorio de **Feria Andina**, actualizados tras la retrospectiva del sprint del proyecto integrador (`docs/retro-sprint.md`).

---

## 1. Horario de superposición y trabajo asíncrono
- **Franja de superposición sincrónica:** Lunes a viernes de **18:00 a 21:00 (ART · UTC-3)** para revisiones conjuntas, destrabe de bloqueos y demos.
- **Trabajo asíncrono:** Fuera de esa franja cada tarea avanza en su rama propia dejando contexto escrito en Issues y Pull Requests para no depender de reuniones en vivo.
- **Sin obligación de respuesta inmediata** fuera del horario de superposición ni fines de semana.

## 2. Qué va por cada canal
- **GitHub Issues (`.github/ISSUE_TEMPLATE/bug.md`):** bugs reproducibles, mejoras chicas y criterios de aceptación de historias de usuario. Nada entra al código sin issue previo.
- **GitHub Pull Requests (`.github/pull_request_template.md`):** revisión técnica de código, decisiones de arquitectura y evidencia de pruebas (`Qué cambia`, `Por qué`, `Cómo probarlo`, `Closes #N`).
- **Mensajería / Slack del equipo:** avisos rápidos de estado, pedidos de review o bloqueos que lleven más de **30 minutos** sin resolverse.
- **Videollamada breve (máx. 15–30 min):** solo para demos, retrospectivas o decisiones de arquitectura que no se resuelvan en dos mensajes escritos.
- **Aviso a la clienta (cooperativas):** mensaje breve (< 120 palabras) y sin jerga técnica cuando un cambio afecta su operación diaria.

## 3. Tiempos máximos de respuesta
- **Revisión de Pull Request (Code Review):** máximo **24 horas hábiles** desde que el PR pasa el CI en verde (PRs chicos de un solo propósito para agilizar la revisión).
- **Bloqueos técnicos en horario de superposición:** máximo **2 horas**.
- **Consultas asíncronas generales:** máximo **24 horas hábiles**.

## 4. Definición de Terminado (Definition of Done)
Una historia de usuario o mejora se considera **terminada** únicamente cuando cumple todos estos puntos:
1. Tiene un **issue claro** con criterios de aceptación y un **PR de un solo propósito** vinculado con `Closes #N`.
2. Pasa **`npm run check`** en local sin errores (`tsc --noEmit` en modo estricto sin `any`, suite de tests Vitest/Supertest/Testing Library en verde y `vite build`).
3. Incluye tests de **casos borde y límites** (incluyendo validación `400` ante entradas malformadas o fuera de rango y `403`/`409` en reglas de seguridad y stock).
4. El pipeline **CI Feria Andina** en GitHub Actions corre y termina en **verde** sobre el PR.
5. La documentación afectada está sincronizada (`README.md`, `docs/openapi.yaml`, `CHANGELOG.md` y bitácora sin campos pendientes).
6. No existen credenciales, tokens ni archivos `.env` reales en el diff ni en el historial.

## 5. Qué cambió después de la retro del sprint
Tras la retrospectiva (`docs/retro-sprint.md`), se incorporaron tres reglas nuevas a los acuerdos:
- **Validación negativa obligatoria:** todo cambio relevante en tests o CI se valida comprobando al menos una vez que detecta un fallo real (rojo → verde).
- **Cobertura explícita de payloads malformados:** no se cierra un endpoint sin probar JSON inválido y valores límite (`400`, nunca `500`).
- **Cierre diario de bitácora e impacto:** las propuestas descartadas y mediciones de tiempo se completan en el mismo sprint, prohibiendo dejar marcadores `PENDIENTE DE CONFIRMACIÓN` al entregar.
