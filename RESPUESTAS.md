# Respuestas - GS1 Guatemala

Lo de código/SQL/Docker lo dejé como archivos del repo (`database/`, `src/`, `Dockerfile`, `compose.yml`, `docs/`). Acá van las preguntas de explicación desde la Sección 3, porque la 1 y 2 ya las respondí hablando en la entrevista de ayer.

## Sección 5.1

**11. Preparar un servidor Debian/Ubuntu para alojar una API (4 pts)**

1. Confirmar usuario y sistema
```bash
whoami
pwd
cat /etc/os-release
```

2. Actualizar paquetes
```bash
sudo apt update
sudo apt upgrade -y
```

3. Instalar Docker
```bash
curl -fsSL https://get.docker.com | sh
```

4. Verificar que Docker quedó bien instalado
```bash
docker --version
docker compose version
docker run --rm hello-world
```

5. Crear un usuario de trabajo, no usar root
```bash
sudo adduser --disabled-password --gecos "" appuser
sudo usermod -aG docker appuser
```

6. Preparar el directorio del proyecto
```bash
sudo mkdir -p /opt/bodega-api
sudo chown -R appuser:appuser /opt/bodega-api
```

7. Abrir solo los puertos necesarios en el firewall
```bash
sudo ufw allow 22/tcp
sudo ufw allow 8080/tcp
sudo ufw enable
sudo ufw reload
sudo ufw status verbose
```

8. Confirmar qué quedó escuchando
```bash
ss -tuln
```

De ahí en adelante todo (clonar el repo, levantar los contenedores) se hace con `appuser`, no con `root`.

**12. Estado del servicio Docker y sus logs (3 pts)**

1. Ver si el servicio de Docker está corriendo
```bash
sudo systemctl status docker
```

2. Ver el estado de los contenedores del proyecto
```bash
docker compose ps
```

3. Ver los logs
```bash
docker compose logs -f api
docker logs <id_o_nombre>
```

4. Confirmar qué puertos quedaron escuchando
```bash
ss -tuln
```

**13. Memoria, CPU, almacenamiento y permisos sin 777 (3 pts)**

1. Revisar memoria y CPU
```bash
free -h
top
```

2. Revisar espacio en disco
```bash
df -h
```

3. Dar permisos sin usar 777 (dueño y grupo, acceso más cerrado)
```bash
sudo chown -R appuser:appgroup /opt/bodega-api
sudo chmod -R 750 /opt/bodega-api
```

## Sección 5.2

**14. Dockerfile de la API (5 pts)**

Uso `node:20-alpine` de base, es la versión LTS de Node pero en una imagen chica, de las pocas decenas de MB en vez de los cientos que pesa la imagen completa de Node. Primero copio solo `package.json` (y el lock) y corro `npm install`, antes de copiar el resto del código. Así, si después cambio solo el código fuente, Docker no vuelve a instalar las dependencias, reusa esa capa de la cache. Ya instalado, copio `src/` y corro la app con el usuario `node` que ya viene en la imagen oficial, en vez de dejarla como root. El comando de inicio es `node src/server.js`, sin build porque es JavaScript plano, no hay nada que compilar.

**15. compose.yml con api y db (6 pts)**

Son los dos servicios que pide el enunciado. `api` se construye del Dockerfile local y queda publicada en el puerto 8080 del host (adentro escucha en el 3000). `db` usa la imagen oficial de `postgres:16-alpine`, con un volumen (`db-data`) para que los datos no se pierdan si se reinicia el contenedor, y monta `schema.sql`/`seed.sql` en `/docker-entrypoint-initdb.d/` para que se ejecuten solos la primera vez que arranca. Los dos servicios están en la misma red de Docker (`bodega-net`), así `api` le puede hablar a `db` usando el nombre del servicio. El puerto de la base no se publica al host, como pide el enunciado.

**16. Variables de entorno y comandos (4 pts)**

Las credenciales de la base (`DB_USER`, `DB_PASSWORD`, `DB_NAME`) van en un `.env` que nunca se sube a Git, está en `.gitignore`. Lo que sí se versiona es `.env.example`, con los nombres de las variables pero sin valores reales, para que cualquiera sepa qué tiene que configurar.

1. Configurar las variables de entorno
```bash
cp .env.example .env    # y editar con los valores reales
```

2. Levantar los contenedores
```bash
docker compose up --build
```

3. Revisar que esté bien
```bash
docker compose ps
docker compose logs -f api
```

## Sección 5.3

**17. ECONNREFUSED 127.0.0.1:5432 (5 pts)**

Lo más probable es que la API tenga `DB_HOST=localhost`. Dentro de un contenedor, `localhost` apunta al mismo contenedor de la API, no al de la base. Por eso aunque Postgres ya esté arriba, la API nunca lo encuentra ahí.

Se arregla cambiando `DB_HOST` por el nombre del servicio de `compose.yml` (acá es `db`), que Docker resuelve solo por DNS interno. Es nada más cambiar la variable y reiniciar la API, sin tocar el contenedor de la base ni su volumen:

1. Corregir la variable y reiniciar solo la API
```bash
# .env: DB_HOST=db
docker compose up -d --build api
```

2. Confirmar que ya conecta
```bash
docker compose logs -f api
curl -i http://localhost:8080/productos
docker exec -it <contenedor_db> pg_isready -U <usuario>
```

## Sección 7

**18. Git, CI/CD y secretos (5 pts)**

Trabajo con una rama `main` estable y ramas aparte por cada cosa (`feature/...`, `fix/...`). Commits chiquitos explicando qué y por qué, no solo "fix". Antes de meter algo a `main` reviso el diff, y si hay equipo, pido revisión por pull request.

Un pipeline básico: build (instalar dependencias), test (pruebas automatizadas), lint (estilo y errores comunes), build de la imagen Docker y subirla a un registro, y deploy al ambiente que toque, solo si todo lo anterior pasó.

De secretos: nada de contraseñas o cadenas de conexión reales en el repo, para eso `.env` + `.env.example`, y `.gitignore` excluye el `.env` real. En un pipeline de verdad esos secretos van en el gestor de secretos del CI/CD (GitHub Actions, GitLab CI), nunca en el código. Los permisos de deploy también por rol, y los contenedores corren con usuario normal, no root (`USER node` en el Dockerfile).

**19. Demostración, pruebas, pendientes y escalamiento (5 pts)**

Levanté todo con `docker compose up --build` y probé las 5 operaciones de `/productos` con Postman: crear, listar, consultar, modificar, baja lógica. También los errores: código duplicado (409), stock negativo (400), categoría que no existe (400), id que no existe (404). La evidencia queda en [docs/evidencia-pruebas.md](./docs/evidencia-pruebas.md). Confirmé que los datos sobreviven si reinicio la API, y corrí a mano las 3 consultas de la Sección 4 contra la base.

Quedó pendiente: pruebas automatizadas (lo validé todo a mano con Postman), un pipeline CI/CD real (solo explico cómo lo haría), y autenticación en la API, porque no era parte del alcance.

Si un problema se me sale de las manos: documento qué intenté y qué error me dio exactamente, para no cambiar cosas a ciegas. Si necesito un acceso que no tengo, se lo paso a quien sí lo tiene explicando qué pasó. Prefiero preguntar antes que arriesgarme a romper algo compartido.
