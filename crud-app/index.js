const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

// 🔹 conexión a PostgreSQL (Render compatible)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL
    ? { rejectUnauthorized: false }
    : false
});

app.use(express.json());
app.use(express.static("public"));

/* ============================
   🔥 CREAR TABLA AUTOMÁTICAMENTE
============================ */
async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id SERIAL PRIMARY KEY,
        nombre TEXT NOT NULL
      );
    `);
    console.log("✅ Tabla 'usuarios' lista");
  } catch (error) {
    console.error("❌ Error creando tabla:", error);
  }
}

/* ============================
   📌 RUTAS CRUD
============================ */

// 🔹 Obtener usuarios
app.get("/usuarios", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM usuarios ORDER BY id DESC");
    res.json(result.rows);
  } catch (error) {
    console.error(error);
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
    console.error(error);
    res.status(500).json({ error: "Error al crear usuario" });
  }
});

// 🔹 Actualizar usuario
app.put("/usuarios/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre } = req.body;

    if (!nombre) {
      return res.status(400).json({ error: "Nombre requerido" });
    }

    const result = await pool.query(
      "UPDATE usuarios SET nombre=$1 WHERE id=$2 RETURNING *",
      [nombre, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar" });
  }
});

// 🔹 Eliminar usuario
app.delete("/usuarios/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM usuarios WHERE id=$1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json({ mensaje: "Usuario eliminado" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al eliminar" });
  }
});

/* ============================
   🚀 INICIAR SERVIDOR
============================ */
async function startServer() {
  try {
    await initDB(); // 👈 primero crea tabla

    app.listen(PORT, () => {
      console.log(`🚀 Servidor en puerto ${PORT}`);
    });

  } catch (error) {
    console.error("❌ Error iniciando servidor:", error);
  }
}

startServer();