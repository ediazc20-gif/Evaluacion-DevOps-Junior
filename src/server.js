const express = require('express');
const productosRouter = require('./routes/productos');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/productos', productosRouter);

app.use((_req, res) => {
    res.status(404).json({ errores: ['Ruta no encontrada.'] });
});

// Manejador de errores centralizado: cualquier error no controlado llega
// aquí (incluye errores de Postgres como violación de CHECK/FK) y se
// responde siempre en JSON, sin filtrar detalles internos al cliente.
app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ errores: ['Error interno del servidor.'] });
});

app.listen(PORT, () => {
    console.log(`API escuchando en el puerto ${PORT}`);
});
