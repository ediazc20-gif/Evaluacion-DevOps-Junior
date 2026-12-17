# Sección 8: Uso de inteligencia artificial

Usé Claude (Anthropic, vía Claude Code) como apoyo mientras hacía este ejercicio. Principalmente para avanzar más rápido con código repetitivo y documentación, y como una especie de "caja de resonancia" para validar decisiones antes de tomarlas. Todo lo que quedó en el proyecto lo probé y entendí yo antes de entregarlo, las decisiones de diseño son mías.

**Algunos prompts que usé** (no textuales, pero así era la idea)

- Armar la estructura de carpetas para una API REST con Node + Express + PostgreSQL, usando consultas parametrizadas (sin ORM), con un Dockerfile y un compose.yml de dos servicios (api/db), sin publicar el puerto de la base de datos al host.
- Generar el schema.sql y seed.sql para categoría/producto: borrado lógico con `activo`, código de producto único, stock no negativo, una categoría sin productos y un producto inactivo entre los datos de prueba.
- Revisar los endpoints de /productos para que validen código y nombre requeridos, stock entero no negativo, categoría existente y código único, devolviendo los códigos HTTP correctos (400/404/409).
- Explicar la causa más probable del error ECONNREFUSED 127.0.0.1:5432 cuando la API no logra conectar a la base, y cómo arreglarlo sin perder datos.
- Preparar un cloud-init para un Droplet de Ubuntu: instalar Docker, crear el directorio de trabajo con permisos sin usar 777, y abrir solo los puertos que hacen falta en el firewall.

**Qué verifiqué yo mismo**

- Levanté todo con `docker compose up --build` y probé las 5 operaciones de /productos con Postman, incluyendo los errores esperados (código duplicado → 409, stock negativo → 400, categoría inexistente → 400, id inexistente → 404). Queda como evidencia en [docs/evidencia-pruebas.md](./docs/evidencia-pruebas.md).
- Corrí directo contra PostgreSQL las tres consultas de la Sección 4 para confirmar que dan lo esperado, incluyendo que la categoría "Oficina" (sin productos) aparece con 0 en el conteo.
- Decidí no usar un ORM y quedarme con consultas parametrizadas, justamente para que el mecanismo de prevención de inyección SQL quede visible y lo entienda yo, no escondido detrás de una librería.
- Desplegué el proyecto en un Droplet real de DigitalOcean y confirmé desde mi propia máquina (con curl a la IP pública) que la API responde bien antes de darlo por terminado.
