---
name: database-queries
description: Escritura de consultas PostgreSQL parametrizadas, transaccionales y compatibles tanto con PostgreSQL real como con pg-mem.
---

# Skill: `database-queries`

## Nombre
`database-queries` — Consultas SQL Parametrizadas y Transacciones en PostgreSQL

## Descripción
Guía la escritura de esquemas DDL, consultas agregadas y transacciones en `server/db/` y `server/servicios/` asegurando cero inyecciones SQL, integridad de stock y compatibilidad entre PostgreSQL 16/18 y `pg-mem`.

## Cuándo utilizarla
- Al escribir consultas `SELECT`, `INSERT`, `UPDATE` o reportes para el Panel de Ventas.
- Al modificar tablas o restricciones `CHECK` / `FOREIGN KEY` en `server/db/conexion.ts`.

## Instrucciones
1. Utilizar exclusivamente consultas parametrizadas (`$1, $2, ...`); nunca interpolar variables en el texto SQL.
2. En operaciones que afecten stock y múltiples tablas (como confirmar un pedido), abrir un cliente dedicado (`pool.connect()`) con `BEGIN`, `COMMIT` y `ROLLBACK` en bloque `try / catch / finally { cliente.release() }`.
3. Usar `NUMERIC(12, 2)` para importes monetarios y convertir resultados agregados (`SUM`, `COUNT`) explícitamente con `Number(...)` en TypeScript.
4. Filtrar siempre por `cooperativa_id = $1` en todas las métricas y listados del rol `cooperativa`.
5. Preferir funciones SQL estándar ANSI (`EXTRACT(YEAR FROM ...)`, `IN ($1, $2)`) para que corran idénticas en PostgreSQL de producción/CI y en `pg-mem`.

## Ejemplo de uso
> **Prompt:** "Con la skill `database-queries`, escribí una consulta parametrizada que obtenga los 5 productos con menor stock disponible de la cooperativa autenticada."
