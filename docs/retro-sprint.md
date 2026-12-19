# Retro · Sprint del proyecto integrador

**Fecha:** 2026-12-18 · **Formato:** Empezar · Dejar · Seguir  
**Modalidad:** Trabajo individual (Luis Emanuel León) integrando también hechos concretos surgidos de las revisiones técnicas y de entrega del sprint. Todas las notas fueron redactadas en silencio sin culpables y agrupadas por tema antes de definir los acuerdos.

---

## Empezar
- Probar explícitamente entradas malformadas (como JSON inválido o números que desbordan `NUMERIC(12,2)` en PostgreSQL) para garantizar respuestas `400` en lugar de `500`.
- Verificar el `README.md` en un clon limpio y ejecutar `npm run check` (`lint + test + build`) antes de abrir cualquier Pull Request.
- Registrar en la bitácora las propuestas de la IA **descartadas** (no solo las aceptadas/ajustadas) y completar las mediciones de impacto el mismo día del cambio.
- Mantener la protección de la rama `main` activa para que ningún PR pueda mergearse si falla el pipeline de CI.

## Dejar
- Dejar de postergar la carga de tiempos estimados en `docs/impacto.md` con etiquetas `PENDIENTE DE CONFIRMACIÓN` hasta el cierre del sprint.
- Dejar de usar workarounds sobre `package-lock.json` sin verificar primero `npm ci` en un entorno limpio.
- Dejar de aceptar borradores de código de la IA en el primer intento sin contrastarlos contra las reglas de negocio del brief (como ocurrió en el prototipo inicial que permitía mezclar cooperativas en el carrito o anidó rutas en el contrato).
- Dejar de atacar síntomas en bugs complejos antes de inspeccionar la causa raíz (como pasó con la pantalla en blanco causada por un Service Worker cacheado en el perfil del navegador).

## Seguir
- Mantener `AGENTS.md`, `.github/copilot-instructions.md` y las skills en `.agents/skills/` actualizados como fuente única de convenciones del repositorio.
- Validar los tests rompiendo código o una aserción a propósito (corrida en rojo → corrida en verde en GitHub Actions) para comprobar que la red de seguridad realmente protege.
- Usar transacciones SQL con control optimista (`409 STOCK_INSUFICIENTE`) y aislamiento estricto por token firmado en el servidor (`403` entre cooperativas).
- Escribir PRs chicos con un único propósito vinculados a su issue (`Closes #N`) y avisos breves sin jerga cuando un cambio impacta a las cooperativas.

---

## Acuerdos de acción

| Acuerdo | Responsable | Se revisa |
| :--- | :--- | :--- |
| Ejecutar `npm run check` (`lint + test + build`) e incluir al menos un test de entrada malformada/límite (`400`/`409`) en todo PR que toque API o validaciones. | Luis Emanuel León (Desarrollo Full-Stack) | En cada PR antes de mergear y al cierre del Sprint 2 (`2026-12-28`). |
| Mantener activa la regla de Branch Protection en `main` exigiendo el check `Instalación, Lint, Tests y Build` en verde y validar `README.md` en clon limpio antes de cada versión SemVer. | Luis Emanuel León (CI / Calidad) | En cada release (`v1.x`) y en la retro del próximo sprint. |
| Actualizar `docs/bitacora.md` (incluyendo propuestas descartadas) y `docs/impacto.md` (sin campos pendientes) el mismo día en que se cierra cada módulo o historia de usuario. | Luis Emanuel León (Documentación) | Al finalizar cada hito semanal (viernes). |
