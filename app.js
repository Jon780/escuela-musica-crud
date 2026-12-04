// Servidor Express - Escuela de Música Armonía
require('dotenv').config();
const express = require('express');
const path = require('path');
const pool = require('./conexion');
const { validarInstrumento, validarId } = require('./validaciones');

const app = express();
const PORT = process.env.PORT || 3000;

// Para recibir datos en formato JSON en req.body
app.use(express.json());

// Sirve el sitio web (HTML, CSS y JS del frontend)
app.use(express.static(path.join(__dirname, 'public')));

const CAMPOS = 'id, nombre, categoria, marca, anio, cantidad';

// GET /instrumentos -> obtener todos
app.get('/instrumentos', async (req, res) => {
  try {
    const [filas] = await pool.query(`SELECT ${CAMPOS} FROM instrumentos ORDER BY id`);
    res.status(200).json(filas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET /instrumentos/:id -> buscar por identificador
app.get('/instrumentos/:id', async (req, res) => {
  try {
    const id = validarId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'El id debe ser un número entero positivo' });
    }
    const [filas] = await pool.query(`SELECT ${CAMPOS} FROM instrumentos WHERE id = ?`, [id]);
    if (filas.length === 0) {
      return res.status(404).json({ error: `No existe un instrumento con el id ${id}` });
    }
    res.status(200).json(filas[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /instrumentos -> registrar uno nuevo
app.post('/instrumentos', async (req, res) => {
  try {
    const { errores, datos } = validarInstrumento(req.body);
    if (errores.length > 0) {
      return res.status(400).json({ error: 'Datos inválidos', detalles: errores });
    }
    const [resultado] = await pool.query(
      'INSERT INTO instrumentos (nombre, categoria, marca, anio, cantidad) VALUES (?, ?, ?, ?, ?)',
      [datos.nombre, datos.categoria, datos.marca, datos.anio, datos.cantidad]
    );
    res.status(201).json({
      mensaje: 'Instrumento registrado correctamente',
      instrumento: { id: resultado.insertId, ...datos }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// PUT /instrumentos/:id -> actualizar
app.put('/instrumentos/:id', async (req, res) => {
  try {
    const id = validarId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'El id debe ser un número entero positivo' });
    }
    const { errores, datos } = validarInstrumento(req.body);
    if (errores.length > 0) {
      return res.status(400).json({ error: 'Datos inválidos', detalles: errores });
    }
    const [existe] = await pool.query('SELECT id FROM instrumentos WHERE id = ?', [id]);
    if (existe.length === 0) {
      return res.status(404).json({ error: `No existe un instrumento con el id ${id}` });
    }
    await pool.query(
      'UPDATE instrumentos SET nombre = ?, categoria = ?, marca = ?, anio = ?, cantidad = ? WHERE id = ?',
      [datos.nombre, datos.categoria, datos.marca, datos.anio, datos.cantidad, id]
    );
    res.status(200).json({
      mensaje: 'Instrumento actualizado correctamente',
      instrumento: { id, ...datos }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// DELETE /instrumentos/:id -> eliminar
app.delete('/instrumentos/:id', async (req, res) => {
  try {
    const id = validarId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'El id debe ser un número entero positivo' });
    }
    const [resultado] = await pool.query('DELETE FROM instrumentos WHERE id = ?', [id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: `No existe un instrumento con el id ${id}` });
    }
    res.status(200).json({ mensaje: 'Instrumento eliminado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// JSON mal formado en el cuerpo de la petición
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Cualquier otra ruta
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.listen(PORT, async () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
  try {
    await pool.query('SELECT 1');
    console.log('Conexión a MySQL correcta');
  } catch (error) {
    console.error('No se pudo conectar a MySQL:', error.message);
  }
});
