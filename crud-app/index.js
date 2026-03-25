const express = require("express");
const { Pool } = require("pg");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// conexión a PostgreSQL (Render o local)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

app.use(express.json());
app.use(express.static("public"));

// 🔹 Obtener usuarios
app.get("/usuarios", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM usuarios ORDER BY id DESC");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
});

// 🔹 Crear usuario
app.post("/usuarios", async (req, res) => {
  try {
    const { nombre } = req.body;

    if (!nombre) {
      return res.status(400).json({ error: "Nombre requerido" });
    }

    const result = await pool.query(
      "INSERT INTO usuarios(nombre) VALUES($1) RETURNING *",
      [nombre]
    );

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Error al crear usuario" });
  }
});

// 🔹 Actualizar usuario
app.put("/usuarios/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre } = req.body;

    const result = await pool.query(
      "UPDATE usuarios SET nombre=$1 WHERE id=$2 RETURNING *",
      [nombre, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Error al actualizar" });
  }
});

// 🔹 Eliminar usuario
app.delete("/usuarios/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM usuarios WHERE id=$1", [id]);

    res.json({ mensaje: "Eliminado" });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar" });
  }
});

// iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});