const express = require("express")
const cors = require("cors")
const Database = require("better-sqlite3")

const app = express()
app.use(cors())
app.use(express.json())

const db = new Database("database.db")

/* ======================
   TABLAS
====================== */
db.prepare(`
  CREATE TABLE IF NOT EXISTS motos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT,
    activa INTEGER DEFAULT 1
  )
`).run()

db.prepare(`
  CREATE TABLE IF NOT EXISTS reservas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    moto_id INTEGER,
    start TEXT,
    end TEXT,
    cliente TEXT,
    whatsapp TEXT,
    precio TEXT,
    notas TEXT,
    pagado INTEGER DEFAULT 0
  )
`).run()

/* ======================
   MOTOS
====================== */
app.get("/motos", (req, res) => {
  res.json(db.prepare("SELECT * FROM motos").all())
})

/* ======================
   RESERVAS
====================== */
app.get("/reservas", (req, res) => {
  res.json(db.prepare("SELECT * FROM reservas").all())
})

app.post("/reservas", (req, res) => {
  const { moto_id, start, end, cliente, whatsapp, precio, notas } = req.body

  db.prepare(`
    INSERT INTO reservas (moto_id, start, end, cliente, whatsapp, precio, notas, pagado)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0)
  `).run(moto_id, start, end, cliente, whatsapp, precio, notas)

  res.json({ success: true })
})

app.delete("/reservas/:id", (req, res) => {
  db.prepare("DELETE FROM reservas WHERE id = ?").run(req.params.id)
  res.json({ success: true })
})

/* 👉 CAMBIO DE ESTADO (CLAVE) */
app.put("/reservas/:id/pagado", (req, res) => {
  db.prepare("UPDATE reservas SET pagado = 1 WHERE id = ?")
    .run(req.params.id)
  res.json({ success: true })
})

app.put("/reservas/:id/pendiente", (req, res) => {
  db.prepare("UPDATE reservas SET pagado = 0 WHERE id = ?")
    .run(req.params.id)
  res.json({ success: true })
})

app.listen(4000, () => {
  console.log("Backend corriendo en http://localhost:4000")
})

// ACTUALIZAR FECHAS DE RESERVA (drag / resize)
app.put("/reservas/:id/fechas", (req, res) => {
  const { start, end, moto_id } = req.body

  db.prepare(`
    UPDATE reservas
    SET start = ?, end = ?, moto_id = ?
    WHERE id = ?
  `).run(start, end, moto_id, req.params.id)

  res.json({ success: true })
})
