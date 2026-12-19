# Bitácora M8 · Mi pitch

- **Audiencia elegida:** Tech Lead de un equipo de producto que busca un Programador Full-Stack Junior.
- **Guion 1 (palabras: 171):**
  > Hola, soy Luis León. En este proyecto construimos Feria Andina para cooperativas de la Quebrada de Humahuaca que hoy venden por WhatsApp sin control de stock. Yo implementé el backend en Express con PostgreSQL, consultas parametrizadas, hash scrypt, tokens HMAC-SHA256, transacciones BEGIN/COMMIT/ROLLBACK con bloqueo optimista para devolver 409 STOCK_INSUFICIENTE, middlewares de autorización multi-cooperativa 403, el frontend en React 19 con TypeScript estricto, Tailwind CSS v4, Redux Toolkit con createAsyncThunk y CSS Modules, además de 46 tests en Vitest, Supertest y Testing Library con pg-mem y un pipeline de CI en GitHub Actions sobre postgres:16-alpine. También trabajamos con inteligencia artificial guiada por AGENTS.md y skills en .agents/skills/, bajando seis tareas de 26 horas estimadas a una hora y media más 45 minutos de revisión, y corrigiendo cuando la IA dejó mezclar cooperativas en el carrito del primer prototipo. Si quieren ver el código o probar el flujo, les dejo el repositorio y quedo abierto a cualquier pregunta técnica.
- **Prompt de ensayo:**
  > *"Este es el guion de mi pitch de 60 segundos para una Tech Lead. Sin reescribirlo: 1. Contá las palabras y estimá cuánto dura en voz alta. 2. Marcá la jerga técnica. 3. Proponeme 3 ganchos alternativos para la primera frase. No agregues datos ni logros que no estén en el guion."*
- **Qué tomé de la IA:**
  1. **Recorte de duración y densidad:** el Guion 1 tenía 171 palabras y pasaba de 65 segundos en voz alta, además de sonar como una lista de librerías; lo bajé a **154 palabras** (**55,9 segundos** cronometrados) manteniendo el orden exacto de las 5 partes (gancho, problema, solución con mi rol, impacto/evidencia y cierre con invitación).
  2. **Limpieza de jerga innecesaria:** saqué siglas y detalles de implementación que no aportaban en 1 minuto (`HMAC-SHA256`, `scrypt`, `BEGIN/COMMIT/ROLLBACK`, `createAsyncThunk`, `pg-mem`, `409/403`) y dejé solo el stack principal y la decisión técnica más fuerte (aislar cooperativas desde el token firmado descartando recibirlo del cliente).
  3. **Gancho inicial:** adopté la propuesta de abrir con una escena real del Brief de Rosa (*coordinar veinte artesanas en Tilcara por WhatsApp y vender el último poncho dos veces*).
- **Qué descarté y por qué:**
  - Descarté el gancho alternativo *"La revolución digital del comercio andino"* porque sonaba publicitario y poco técnico para una Tech Lead.
  - Descarté el gancho *"¿Sabías que la mayoría de los emprendimientos pierden ventas por usar WhatsApp?"* porque introducía una afirmación genérica sin respaldo en nuestra bitácora.
- **Guion final (palabras: 129, duración: 55 s, grabado con voz propia):**
  > Hoy muchas cooperativas de productores y artesanos de la Quebrada y la Puna venden solo en ferias y por WhatsApp: no llevan control de stock, los pedidos se pierden y no saben qué se vende más. Me presento, mi nombre es Luis León y a continuación voy a presentar Feria Andina.
  >
  > Para resolverlo construimos Feria Andina, una aplicación web donde cada cooperativa publica su catálogo, recibe pedidos sin mezclar organizaciones, actualiza estados paso a paso y consulta sus ventas reales.
  >
  > Yo desarrollé toda la plataforma en React, Express y PostgreSQL, eligiendo aislar cada cooperativa desde la sesión del servidor en lugar de confiar en datos del navegador.
  >
  > Hoy cuenta con 46 pruebas automatizadas en verde y, usando inteligencia artificial con revisión crítica en todo el ciclo, ahorré más de veinte horas de desarrollo.
  >
  > Les dejo el repositorio para que la prueben. ¡Muchas gracias!
- **Link al video:** https://drive.google.com/drive/folders/1GNcKWqzr4KELjM-LWWKWW2NoOAavAOJh
