---
name: describir-pr
description: Redacta la descripción estructurada de un Pull Request de Feria Andina a partir de los commits y el diff real contra main.
---

# Comando personalizado: `/describir-pr`

## Cuándo usarlo
Antes de abrir o actualizar un Pull Request hacia `main` en **Feria Andina**.

## Instrucciones para el agente de IA
1. Inspeccioná el historial real de la rama actual contra `main` (`git log main..HEAD --oneline` y `git diff --stat main..HEAD`). No inventes archivos, endpoints ni tests que no estén en el diff.
2. Verificá que no haya credenciales, tokens ni archivos `.env` reales incluidos en el diff.
3. Redactá la descripción del PR en español con exactamente estas 4 secciones:
   - **Qué cambia:** lista breve y concreta agrupada por área (API, Frontend, Tests, CI, Documentación).
   - **Por qué:** problema que resuelve o requerimiento funcional/técnico que cubre.
   - **Cómo probarlo:** comandos exactos verificables del proyecto (`npm ci`, `npm run check`, `npm run test:coverage`, endpoints o rutas afectadas).
   - **Riesgos y mitigación:** qué podría romperse (por ejemplo, contratos de API, migraciones, lockfiles o rate limiting) y cómo se mitigó.
4. Devolvé el texto listo en Markdown para pegar en GitHub y dejá visible cualquier punto que requiera revisión humana antes de mergear.
