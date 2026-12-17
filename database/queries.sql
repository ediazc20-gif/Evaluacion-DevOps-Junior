-- Sección 4: SQL (6 pts)

-- 8. Productos activos: código, nombre, stock y nombre de categoría.
--    Ordenados por categoría y luego por nombre del producto. (2 pts)
SELECT
    p.codigo,
    p.nombre,
    p.stock,
    c.nombre AS categoria
FROM producto p
JOIN categoria c ON c.id_categoria = p.id_categoria
WHERE p.activo = TRUE
ORDER BY c.nombre, p.nombre;

-- 9. Total de productos activos por categoría, incluyendo categorías sin
--    productos activos (ej. "Oficina", que no tiene productos; y una
--    categoría cuyo único producto esté inactivo contaría 0). (2 pts)
--    Se usa LEFT JOIN con la condición "activo" dentro del ON, no en el
--    WHERE, para no descartar las categorías sin coincidencias.
SELECT
    c.nombre AS categoria,
    COUNT(p.id_producto) AS total_productos_activos
FROM categoria c
LEFT JOIN producto p
    ON p.id_categoria = c.id_categoria
   AND p.activo = TRUE
GROUP BY c.nombre
ORDER BY c.nombre;

-- 10. Desactivar un producto a partir de su identificador, sin eliminar
--     físicamente el registro (baja lógica). (2 pts)
UPDATE producto
SET activo = FALSE
WHERE id_producto = $1;   -- reemplazar $1 por el id_producto a desactivar
