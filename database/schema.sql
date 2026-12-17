-- Esquema de base de datos para el control de productos de una bodega.
-- Motor: PostgreSQL 15+

CREATE TABLE IF NOT EXISTS categoria (
    id_categoria    SERIAL PRIMARY KEY,
    nombre          VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS producto (
    id_producto     SERIAL PRIMARY KEY,
    codigo          VARCHAR(50)  NOT NULL UNIQUE,
    nombre          VARCHAR(150) NOT NULL,
    stock           INTEGER      NOT NULL DEFAULT 0 CHECK (stock >= 0),
    activo          BOOLEAN      NOT NULL DEFAULT TRUE,
    id_categoria    INTEGER      NOT NULL REFERENCES categoria(id_categoria) ON DELETE RESTRICT
);

-- Un producto desactivado se conserva (no se borra físicamente, ver DELETE /productos/:id).
-- La FK usa ON DELETE RESTRICT: no se puede eliminar una categoría que tenga productos asociados.

CREATE INDEX IF NOT EXISTS idx_producto_categoria ON producto(id_categoria);
CREATE INDEX IF NOT EXISTS idx_producto_activo ON producto(activo);
