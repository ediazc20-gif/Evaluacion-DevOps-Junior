# Sección 3: Diseño de base de datos

**Modelo Entidad-Relación**

Una categoría puede tener muchos productos, y cada producto pertenece a exactamente una categoría (1:N, obligatoria del lado de producto).

![Diagrama ER (DBeaver)](./modelo-er.png)

Un producto no puede existir sin categoría (`id_categoria` es `NOT NULL`), pero una categoría sí puede existir sin productos, por eso en los datos de prueba dejé "Oficina" sin ninguno.

Para el borrado lógico, usé `producto.activo`: así se puede "eliminar" un producto sin borrar la fila de verdad, y se conserva el historial (el enunciado lo pide explícitamente). Por la misma razón la FK tiene `ON DELETE RESTRICT`, no se puede borrar una categoría mientras tenga productos, ni siquiera inactivos, para no perder esa relación.

`producto.codigo` es único en toda la tabla, incluyendo los inactivos. Esto significa que si un código se da de baja, no se puede reutilizar en un producto nuevo. Me pareció la opción más simple y segura para no generar ambigüedad en el historial.

**Diccionario de datos**

Tabla `categoria`

| Columna       | Tipo         | Restricciones          | Descripción                       |
|---------------|--------------|------------------------|------------------------------------|
| id_categoria  | SERIAL       | PK                     | Identificador autoincremental      |
| nombre        | VARCHAR(100) | NOT NULL, UNIQUE       | Nombre de la categoría             |

Tabla `producto`

| Columna       | Tipo          | Restricciones                          | Descripción                                   |
|---------------|---------------|------------------------------------------|------------------------------------------------|
| id_producto   | SERIAL        | PK                                        | Identificador autoincremental                   |
| codigo        | VARCHAR(50)   | NOT NULL, UNIQUE                          | Código único de producto (lo ingresa el usuario) |
| nombre        | VARCHAR(150)  | NOT NULL                                  | Nombre descriptivo del producto                 |
| stock         | INTEGER       | NOT NULL, DEFAULT 0, CHECK (stock >= 0)   | Existencias actuales, nunca negativas           |
| activo        | BOOLEAN       | NOT NULL, DEFAULT TRUE                    | Baja lógica: FALSE = producto desactivado       |
| id_categoria  | INTEGER       | NOT NULL, FK → categoria(id_categoria)    | Categoría a la que pertenece                    |

Datos de prueba (`seed.sql`)

3 categorías: Bebidas, Limpieza y Oficina (esta última sin productos, a propósito). Y 5 productos: 4 activos repartidos entre Bebidas y Limpieza, y 1 inactivo (BEB-003, jugo de naranja, stock 0) para poder probar el filtro de baja lógica tanto en las consultas como en el endpoint `GET /productos`.
