import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'profile_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function initDB() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'profile_db'}\``);
    await connection.end();

    await pool.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        emoji VARCHAR(10) NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS wallets (
        id VARCHAR(255) PRIMARY KEY,
        profile_id VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        address VARCHAR(255) NOT NULL,
        FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS links (
        id VARCHAR(255) PRIMARY KEY,
        profile_id VARCHAR(255) NOT NULL,
        label VARCHAR(255) NOT NULL,
        url TEXT NOT NULL,
        FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
      )
    `);
    console.log("Database initialized successfully");
  } catch (err) {
    console.error("Warning: Database connection failed. Please ensure MySQL is running locally and credentials are correct in .env");
    console.error(err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  await initDB();

  // API Routes
  app.get("/api/profiles", async (req, res) => {
    try {
      const [profiles] = await pool.query<any[]>("SELECT * FROM profiles");
      const [wallets] = await pool.query<any[]>("SELECT * FROM wallets");
      const [links] = await pool.query<any[]>("SELECT * FROM links");

      const enrichedProfiles = profiles.map(p => ({
        ...p,
        wallets: wallets.filter(w => w.profile_id === p.id),
        links: links.filter(l => l.profile_id === p.id)
      }));

      res.json(enrichedProfiles);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to fetch profiles", details: err.message });
    }
  });

  app.post("/api/profiles", async (req, res) => {
    try {
      const { id, name, emoji, wallets, links } = req.body;
      const connection = await pool.getConnection();

      try {
        await connection.beginTransaction();

        await connection.query(
          "INSERT INTO profiles (id, name, emoji) VALUES (?, ?, ?)",
          [id, name, emoji]
        );

        if (wallets && wallets.length > 0) {
          const walletValues = wallets.map((w: any) => [w.id, id, w.name, w.address]);
          await connection.query(
            "INSERT INTO wallets (id, profile_id, name, address) VALUES ?",
            [walletValues]
          );
        }

        if (links && links.length > 0) {
          const linkValues = links.map((l: any) => [l.id, id, l.label, l.url]);
          await connection.query(
            "INSERT INTO links (id, profile_id, label, url) VALUES ?",
            [linkValues]
          );
        }

        await connection.commit();
        res.status(201).json({ success: true });
      } catch (err) {
        await connection.rollback();
        throw err;
      } finally {
        connection.release();
      }
    } catch (err: any) {
      res.status(500).json({ error: "Failed to create profile", details: err.message });
    }
  });

  app.put("/api/profiles/:id", async (req, res) => {
    try {
      const profileId = req.params.id;
      const { name, emoji, wallets, links } = req.body;
      const connection = await pool.getConnection();

      try {
        await connection.beginTransaction();

        await connection.query(
          "UPDATE profiles SET name = ?, emoji = ? WHERE id = ?",
          [name, emoji, profileId]
        );

        await connection.query("DELETE FROM wallets WHERE profile_id = ?", [profileId]);
        if (wallets && wallets.length > 0) {
          const walletValues = wallets.map((w: any) => [w.id, profileId, w.name, w.address]);
          await connection.query(
            "INSERT INTO wallets (id, profile_id, name, address) VALUES ?",
            [walletValues]
          );
        }

        await connection.query("DELETE FROM links WHERE profile_id = ?", [profileId]);
        if (links && links.length > 0) {
          const linkValues = links.map((l: any) => [l.id, profileId, l.label, l.url]);
          await connection.query(
            "INSERT INTO links (id, profile_id, label, url) VALUES ?",
            [linkValues]
          );
        }

        await connection.commit();
        res.json({ success: true });
      } catch (err) {
        await connection.rollback();
        throw err;
      } finally {
        connection.release();
      }
    } catch (err: any) {
      res.status(500).json({ error: "Failed to update profile", details: err.message });
    }
  });

  app.delete("/api/profiles/:id", async (req, res) => {
    try {
      await pool.query("DELETE FROM profiles WHERE id = ?", [req.params.id]);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to delete profile", details: err.message });
    }
  });

  app.delete("/api/reset", async (req, res) => {
    try {
      await pool.query("DELETE FROM profiles");
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to reset database", details: err.message });
    }
  });


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
