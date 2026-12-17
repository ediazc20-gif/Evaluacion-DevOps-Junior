# Evaluación DevOps Junior - GS1 Guatemala

API REST para manejar productos de una bodega (categorías y productos). La hice para la evaluación técnica de la plaza de Desarrollador Junior de Aplicaciones y Operaciones TI.

Las respuestas de las preguntas de explicación (secciones 1, 2, 5.1, 5.2, 5.3 y 7) están en [RESPUESTAS.md](./RESPUESTAS.md). El modelo entidad-relación y el diccionario de datos están en [docs/modelo-er.md](./docs/modelo-er.md), y la evidencia de las pruebas con Postman en [docs/evidencia-pruebas.md](./docs/evidencia-pruebas.md).

## Demo en vivo

La subí a un Droplet de DigitalOcean (Ubuntu 24.04 + Docker) para que se pueda probar sin tener que levantarla localmente:

```
http://159.65.39.44:8080/productos
```

> Este servidor es temporal, solo para la evaluación. Después de la fecha de entrega lo voy a apagar.

## Con qué está hecha

Node.js 20 + Express para la API, PostgreSQL 16 de base de datos, y pg (node-postgres) con consultas parametrizadas en vez de ORM, el enunciado daba a elegir y me quedé con SQL puro para tener control directo de las queries. Todo corre con Docker + Docker Compose.

## Estructura

```
/
├── README.md
├── RESPUESTAS.md            # preguntas de explicación (secciones 1,2,5.1,5.2,5.3,7)
├── PROMPTS.md               # uso de IA (Sección 8)
├── database/
│   ├── schema.sql           # tablas, restricciones e índices
│   ├── seed.sql             # datos de prueba
│   └── queries.sql          # consultas de la Sección 4
├── docs/
│   ├── modelo-er.md         # modelo ER y diccionario de datos
│   ├── modelo-er.png        # diagrama ER exportado de DBeaver
│   └── evidencia-pruebas.md # evidencia de pruebas con Postman (Sección 6)
├── postman/                 # colecciones de Postman (local y servidor)
├── src/
│   ├── server.js            # arranque de la API
│   ├── db/pool.js           # conexión a PostgreSQL
│   └── routes/productos.js  # endpoints de /productos
├── Dockerfile
├── compose.yml
├── .env.example
└── .gitignore
```

## Qué necesitas para correrla

Solo Docker y Docker Compose (v2, el comando `docker compose`). No hace falta tener Node ni PostgreSQL instalados, todo corre en contenedores.

## Para levantarla

1. Configurar las variables de entorno
```bash
cp .env.example .env
```
Y editas `.env` con el usuario/clave que quieras para la base. Ese archivo no se sube al repo (está en `.gitignore`); lo que sí se versiona es `.env.example`, que solo documenta qué variables existen, sin valores reales.

2. Levantar los contenedores
```bash
docker compose up --build
```
Eso levanta dos contenedores. El de `db` corre `schema.sql` y `seed.sql` solo la primera vez, y el puerto 5432 no se publica al host, solo lo ve la API dentro de la red del proyecto. El de `api` escucha en el 3000 adentro pero queda publicado en el 8080 del host.

3. Ver cómo van los servicios
```bash
docker compose ps
docker compose logs -f api
```

4. Apagar todo (sin perder los datos)
```bash
docker compose down
```

5. Empezar desde cero, si hace falta (esto sí borra los datos)
```bash
docker compose down -v
```

## Endpoints

Base local: `http://localhost:8080`

| Método | Ruta              | Qué hace                                  |
|--------|-------------------|--------------------------------------------|
| POST   | `/productos`      | Crea un producto                           |
| GET    | `/productos`      | Lista los productos activos                |
| GET    | `/productos/:id`  | Trae un producto puntual (activo o no)     |
| PUT    | `/productos/:id`  | Modifica un producto                       |
| DELETE | `/productos/:id`  | Baja lógica (deja `activo` en false)       |

### Ejemplos con curl

1. Crear un producto (id_categoria=1 es "Bebidas" según seed.sql)
```bash
curl -i -X POST http://localhost:8080/productos \
  -H "Content-Type: application/json" \
  -d '{"codigo":"BEB-004","nombre":"Te helado 500ml","stock":40,"id_categoria":1}'
```

2. Listar activos
```bash
curl -i http://localhost:8080/productos
```

3. Consultar uno
```bash
curl -i http://localhost:8080/productos/1
```

4. Modificar
```bash
curl -i -X PUT http://localhost:8080/productos/1 \
  -H "Content-Type: application/json" \
  -d '{"codigo":"BEB-001","nombre":"Agua pura 600ml","stock":150,"id_categoria":1}'
```

5. Baja lógica
```bash
curl -i -X DELETE http://localhost:8080/productos/1
```

### Validaciones y códigos de respuesta

- `201`: producto creado.
- `200`: consulta, modificación o baja exitosas.
- `400`: falta `codigo`/`nombre`, `stock` no es un entero ≥ 0, o `id_categoria` no existe.
- `404`: el `id` del producto no existe.
- `409`: el `codigo` ya lo tiene otro producto.

## Decisiones que tomé

Para este alcance (2 tablas, 5 endpoints) no vi la necesidad de meter un ORM, así se ve explícito cómo se previene la inyección SQL. El `DELETE` no borra nada, solo marca `activo = false`, porque el enunciado pide conservar los productos desactivados. El puerto de Postgres no está publicado, solo la API le habla dentro de la red de Docker. Y las credenciales van siempre por variables de entorno, nunca escritas en el código ni en `compose.yml`.
