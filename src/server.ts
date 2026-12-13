

import express from "express";
import helmet from "helmet";
import cors from "cors";

import { env } from "./config/env";
import apiRoutes from "./routes";
import notFoundHandler from "./middleware/not-found";
import errorHandler from "./middleware/error-handler";
import csrfProtection from "./middleware/csrf-protection";

import pool from "./config/database";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

// CORS: permite cookies únicamente desde el frontend autorizado.
app.use(cors({
  origin: env.corsOrigin,
  credentials: true
}));

app.use(express.json({
  limit: "1mb"
}));

// Protección CSRF para las solicitudes que modifican información.
app.use("/api", csrfProtection);

// Rutas principales de la API.
app.use("/api", apiRoutes);

// Manejo de rutas inexistentes.
app.use(notFoundHandler);

// Manejo centralizado de errores.
app.use(errorHandler);

const server = app.listen(env.apiPort, "0.0.0.0", () => {
  console.log(`KEIK API listening on port ${env.apiPort}`);
});

async function shutdown(): Promise<void> {
  console.log("Shutting down KEIK API...");

  server.close(async () => {
    try {
      await pool.end();
      process.exit(0);
    } catch (error) {
      console.error("Error closing database pool:", error);
      process.exit(1);
    }
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

