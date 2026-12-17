# Evidencia de pruebas (Sección 6)

Estas pruebas las corrí con Postman, contra la API ya desplegada en el Droplet de DigitalOcean (`http://159.65.39.44:8080`), usando la colección `postman/GS1-DevOps-Servidor.postman_collection.json`. Cubren las 5 operaciones y los casos de error que pide el enunciado.

## Las 5 operaciones

**1. Crear producto (POST)** — `201 Created`

![Crear producto](./postman-01-crear.png)

**2. Listar productos activos (GET)** — `200 OK`

![Listar productos](./postman-02-listar.png)

**3. Consultar producto por id (GET)** — `200 OK`

![Consultar producto](./postman-03-consultar.png)

**4. Modificar producto (PUT)** — `200 OK`

![Modificar producto](./postman-04-modificar.png)

**5. Eliminar producto, baja lógica (DELETE)** — `200 OK`, `activo: false`

![Eliminar producto](./postman-05-eliminar.png)

## Casos de error esperados

**1. Código duplicado** — `409 Conflict`

![Error código duplicado](./postman-06-error-codigo-duplicado.png)

**2. Stock negativo** — `400 Bad Request`

![Error stock negativo](./postman-07-error-stock-negativo.png)

**3. Categoría inexistente** — `400 Bad Request`

![Error categoría inexistente](./postman-08-error-categoria-inexistente.png)

**4. Id inexistente** — `404 Not Found`

![Error id inexistente](./postman-09-error-id-inexistente.png)

## Consultas SQL

Las tres consultas de la Sección 4 (`database/queries.sql`) también las corrí directamente contra PostgreSQL, y confirmé que la categoría "Oficina" aparece con 0 productos activos cuando no tiene ninguno (ver `docs/modelo-er.md` y `database/seed.sql`).
