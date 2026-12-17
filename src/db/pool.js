const { Pool } = require('pg');

// La configuración de conexión se toma únicamente de variables de entorno
// (ver .env.example). Así, cambiar de host/usuario/clave no requiere tocar
// el código fuente, solo el .env de cada ambiente.
const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

module.exports = pool;
