---
name: frontend-components
description: Guía para construir y modificar componentes React + TypeScript de Feria Andina manteniendo accesibilidad, diseño responsive e identidad visual andina.
---

# Skill: `frontend-components`

## Nombre
`frontend-components` — Desarrollo de Componentes de Interfaz en Feria Andina

## Descripción
Estandariza la creación y edición de componentes en `src/components/` utilizando React 19, TypeScript estricto y Tailwind CSS v4, preservando la paleta cálida (`#FAF8F5`, `stone`, `amber-800`), tipografía (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`) y accesibilidad WCAG AA.

## Cuándo utilizarla
- Al agregar nuevas vistas o modales para los roles `cooperativa` o `comprador`.
- Al refactorizar tarjetas de catálogo, formularios de ABM de productos, tablas de pedidos o paneles de métricas.
- Al corregir problemas de visualización responsive en celular, tablet o escritorio.

## Instrucciones
1. Tipar explícitamente todas las `props` mediante una `interface` en español (prohibido usar `any`).
2. Asociar cada `<input>`, `<select>` y `<textarea>` con su `<label htmlFor="...">` correspondiente.
3. Usar `role="alert"` para errores de negocio (ej. falta de stock `409` o mezcla de cooperativas) y `role="status"` para confirmaciones.
4. Aplicar la clase `.font-mono-tabular` a todos los precios, cantidades de stock, códigos de pedido y porcentajes.
5. Garantizar controles táctiles con altura mínima `min-h-[40px]` y tablas envueltas en contenedores `overflow-x-auto` en pantallas móviles.
6. Incluir fallback visual cuando falle la carga de una imagen (`onError`).

## Ejemplo de uso
> **Prompt:** "Usando la skill `frontend-components`, agregá un filtro por estado (`todos`, `recibido`, `preparado`, `entregado`) en la pestaña de Pedidos de `PanelCooperativa.tsx`, manteniendo tipado estricto y diseño responsive en móvil."
