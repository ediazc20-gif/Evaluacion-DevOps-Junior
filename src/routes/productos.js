const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

// --- Validación ---------------------------------------------------------

function validarProducto(body, { parcial = false } = {}) {
    const errores = [];
    const { codigo, nombre, stock, id_categoria } = body;

    if (!parcial || codigo !== undefined) {
        if (typeof codigo !== 'string' || codigo.trim() === '') {
            errores.push('codigo es requerido y debe ser texto no vacío.');
        }
    }
    if (!parcial || nombre !== undefined) {
        if (typeof nombre !== 'string' || nombre.trim() === '') {
            errores.push('nombre es requerido y debe ser texto no vacío.');
        }
    }
    if (!parcial || stock !== undefined) {
        if (!Number.isInteger(stock) || stock < 0) {
            errores.push('stock es requerido y debe ser un entero no negativo.');
        }
    }
    if (!parcial || id_categoria !== undefined) {
        if (!Number.isInteger(id_categoria)) {
            errores.push('id_categoria es requerido y debe ser un entero.');
        }
    }

    return errores;
}

async function categoriaExiste(id_categoria) {
    const { rows } = await pool.query(
        'SELECT 1 FROM categoria WHERE id_categoria = $1',
        [id_categoria]
    );
    return rows.length > 0;
}

async function codigoEnUso(codigo, idExcluir = null) {
    const { rows } = await pool.query(
        idExcluir
            ? 'SELECT 1 FROM producto WHERE codigo = $1 AND id_producto <> $2'
            : 'SELECT 1 FROM producto WHERE codigo = $1',
        idExcluir ? [codigo, idExcluir] : [codigo]
    );
    return rows.length > 0;
}

// --- POST /productos : alta ---------------------------------------------

router.post('/', async (req, res, next) => {
    try {
        const errores = validarProducto(req.body);
        if (errores.length > 0) {
            return res.status(400).json({ errores });
        }

        const { codigo, nombre, stock, id_categoria } = req.body;

        if (!(await categoriaExiste(id_categoria))) {
            return res.status(400).json({ errores: ['id_categoria no existe.'] });
        }
        if (await codigoEnUso(codigo)) {
            return res.status(409).json({ errores: ['codigo ya está en uso.'] });
        }

        const { rows } = await pool.query(
            `INSERT INTO producto (codigo, nombre, stock, id_categoria)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [codigo.trim(), nombre.trim(), stock, id_categoria]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        next(err);
    }
});

// --- GET /productos : listar solo activos --------------------------------

router.get('/', async (req, res, next) => {
    try {
        const { rows } = await pool.query(
            `SELECT p.*, c.nombre AS categoria_nombre
             FROM producto p
             JOIN categoria c ON c.id_categoria = p.id_categoria
             WHERE p.activo = TRUE
             ORDER BY c.nombre, p.nombre`
        );
        res.json(rows);
    } catch (err) {
        next(err);
    }
});

// --- GET /productos/:id : consulta individual ----------------------------

router.get('/:id', async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            return res.status(400).json({ errores: ['id debe ser un entero.'] });
        }

        const { rows } = await pool.query(
            `SELECT p.*, c.nombre AS categoria_nombre
             FROM producto p
             JOIN categoria c ON c.id_categoria = p.id_categoria
             WHERE p.id_producto = $1`,
            [id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ errores: ['Producto no encontrado.'] });
        }
        res.json(rows[0]);
    } catch (err) {
        next(err);
    }
});

// --- PUT /productos/:id : modificación ------------------------------------

router.put('/:id', async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            return res.status(400).json({ errores: ['id debe ser un entero.'] });
        }

        const errores = validarProducto(req.body);
        if (errores.length > 0) {
            return res.status(400).json({ errores });
        }

        const { codigo, nombre, stock, id_categoria } = req.body;

        const existente = await pool.query(
            'SELECT 1 FROM producto WHERE id_producto = $1',
            [id]
        );
        if (existente.rows.length === 0) {
            return res.status(404).json({ errores: ['Producto no encontrado.'] });
        }
        if (!(await categoriaExiste(id_categoria))) {
            return res.status(400).json({ errores: ['id_categoria no existe.'] });
        }
        if (await codigoEnUso(codigo, id)) {
            return res.status(409).json({ errores: ['codigo ya está en uso por otro producto.'] });
        }

        const { rows } = await pool.query(
            `UPDATE producto
             SET codigo = $1, nombre = $2, stock = $3, id_categoria = $4
             WHERE id_producto = $5
             RETURNING *`,
            [codigo.trim(), nombre.trim(), stock, id_categoria, id]
        );
        res.json(rows[0]);
    } catch (err) {
        next(err);
    }
});

// --- DELETE /productos/:id : baja lógica ----------------------------------

router.delete('/:id', async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            return res.status(400).json({ errores: ['id debe ser un entero.'] });
        }

        const { rows } = await pool.query(
            `UPDATE producto
             SET activo = FALSE
             WHERE id_producto = $1
             RETURNING *`,
            [id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ errores: ['Producto no encontrado.'] });
        }
        res.json(rows[0]);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
