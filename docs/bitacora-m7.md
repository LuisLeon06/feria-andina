# Bitácora M7 · Antes y después

## Issue (https://github.com/LuisLeon06/feria-andina/issues/17)

- **Mi borrador:**
  > Agregar aviso de stock bajo en el panel de la cooperativa cuando queden pocas unidades de un producto, porque hoy solo se ve el número y Rosa no se da cuenta rápido qué tiene que reponer.
- **Prompt de revisión:**
  > *"Revisá este issue como si lo tuvieras que resolver vos. Marcá qué falta para poder reproducirlo y qué frases son ambiguas. No lo reescribas: devolveme una lista de preguntas."*
- **Qué le sumé por la IA:**
  1. Definí el umbral exacto de «pocas unidades» (`1` y `2` → **«Stock bajo»**, `0` → **«Sin stock»**, `>= 3` → sin alerta) porque «pocas» era ambiguo para cualquiera que tomara el issue.
  2. Especifiqué el archivo y pantalla exacta (`src/components/PanelCooperativa.tsx`, pestaña **Productos**, rol `cooperativa`).
  3. Agregué criterios de aceptación verificables (incluyendo los valores límite `0`, `1`, `2` y `3`, y que no se modifica la API ni la base de datos).
- **Qué descarté y por qué:**
  - La IA preguntó si convenía agregar un campo editable de umbral mínimo por producto en la base de datos y una notificación por WhatsApp/correo. **Lo descarté** porque excedía un cambio chico de un solo propósito (ya existe `HU-02` en el backlog para el umbral editable en un sprint posterior) y habría mezclado cambios de esquema SQL con una mejora puntual de interfaz.

## PR (https://github.com/LuisLeon06/feria-andina/pull/16)

- **Qué tuve que aclarar para que se entienda sin mí:**
  1. Explicité el alcance exacto (solo 2 archivos: `src/components/PanelCooperativa.tsx` y `tests/ui/avisoStockBajo.test.tsx`) para dejar claro que el PR tiene un único propósito y no altera el catálogo público ni la API.
  2. Agregué los pasos concretos en **Cómo probarlo** (`npm run check` con **48/48 tests en verde** + recorrido visual con la cuenta de Rosa Vilte en `http://localhost:3000`) y la referencia de cierre (`Closes #17`) vinculada al issue.

## Mensaje a Rosa

- **Borrador:**
  > Hola Rosa, hicimos un deploy del nuevo feature en el frontend (`PanelCooperativa.tsx`): agregamos badges condicionales con un umbral de stock <= 2 para renderizar "Stock bajo" y "Sin stock" sin tocar el backend ni la base de datos. Ya pasó los unit tests y el CI en GitHub. No tenés que hacer nada, en breve vamos a sumar alertas configurables por WhatsApp.
- **Versión final (96 palabras):**
  > Hola Rosa, ¿cómo estás?
  >
  > A partir de hoy, cuando entres a la pestaña **Productos** de Feria Andina, vas a ver un cartelito amarillo que dice **«Stock bajo»** al lado de los productos a los que les queden 1 o 2 unidades, y uno rojo que dice **«Sin stock»** en los que llegaron a 0. Así podés ver de un vistazo qué piezas conviene reponer antes de quedarte sin disponibilidad.
  >
  > No tenés que configurar ni cambiar nada: el aviso aparece solo en tu lista apenas actualices la página. Cualquier duda me escribís.
- **Jerga que saqué:**
  - `deploy`, `feature`, `frontend`, `PanelCooperativa.tsx`, `badges condicionales`, `umbral de stock <= 2`, `renderizar`, `backend`, `base de datos`, `unit tests`, `CI en GitHub`.
  - Además **eliminé la promesa no comprometida** (*«en breve vamos a sumar alertas configurables por WhatsApp»*) y reordené el mensaje para empezar directamente por lo que cambia para Rosa.
