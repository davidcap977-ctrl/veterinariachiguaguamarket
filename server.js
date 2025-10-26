const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());


const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'veterinaria_db'
});

db.connect(err => {
  if (err) console.error('❌ Error al conectar a MySQL:', err);
  else console.log('✅ Conectado a MySQL');
});


app.get('/productos', (req, res) => {
  db.query('SELECT * FROM productos', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});


app.post('/productos', (req, res) => {
  const { nombre, precio, stock, img_url } = req.body;
  db.query('INSERT INTO productos (nombre, precio, stock, img_url) VALUES (?,?,?,?)',
    [nombre, precio, stock, img_url],
    (err, results) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ id: results.insertId });
    });
});


app.post('/ventas', (req, res) => {
  const { cliente_nombre, cliente_contacto, subtotal, iva, total, items } = req.body;
  db.query('INSERT INTO ventas (cliente_nombre, cliente_contacto, subtotal, iva, total) VALUES (?,?,?,?,?)',
    [cliente_nombre, cliente_contacto, subtotal, iva, total],
    (err, results) => {
      if (err) return res.status(500).json({ error: err });
      const venta_id = results.insertId;
      items.forEach(item => {
        db.query('INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal) VALUES (?,?,?,?,?)',
          [venta_id, item.id || 0, item.cantidad, item.precio, item.precio * item.cantidad]);
      });
      res.json({ mensaje: 'Venta registrada correctamente', venta_id });
    });
});

app.listen(port, () => console.log(`🚀 Servidor corriendo en http://localhost:${port}`));