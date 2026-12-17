-- Datos de prueba: 3 categorías (una sin productos) y 5 productos (uno inactivo).

INSERT INTO categoria (nombre) VALUES
    ('Bebidas'),
    ('Limpieza'),
    ('Oficina');          -- sin productos asociados

INSERT INTO producto (codigo, nombre, stock, activo, id_categoria) VALUES
    ('BEB-001', 'Agua pura 600ml',           120, TRUE,  (SELECT id_categoria FROM categoria WHERE nombre = 'Bebidas')),
    ('BEB-002', 'Gaseosa 1 litro',            80, TRUE,  (SELECT id_categoria FROM categoria WHERE nombre = 'Bebidas')),
    ('BEB-003', 'Jugo de naranja 1 litro',     0, FALSE, (SELECT id_categoria FROM categoria WHERE nombre = 'Bebidas')), -- inactivo
    ('LIM-001', 'Detergente en polvo 1kg',     35, TRUE,  (SELECT id_categoria FROM categoria WHERE nombre = 'Limpieza')),
    ('LIM-002', 'Desinfectante 1 litro',       50, TRUE,  (SELECT id_categoria FROM categoria WHERE nombre = 'Limpieza'));
