

import cors from "cors";
import express from "express";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { Environment } from "./config/env.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import authRoutes from "./auth/authRoutes.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middleware/errorHandler.js";

export function createApp(config: Pick<Environment, "CLIENT_ORIGIN">) {
  const app = express();

  const clientDistPath = resolve(process.cwd(), "../client/dist");
  const clientIndexPath = resolve(clientDistPath, "index.html");

  app.use(
    cors({
      origin: (origin, callback) => {
        callback(null, !origin || origin === config.CLIENT_ORIGIN);
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );

  app.use(express.json({ limit: "32kb" }));

  app.use("/api/auth", authRoutes);
  app.use("/api/applications", applicationRoutes);

  // Serve the React frontend
  app.use(express.static(clientDistPath));

  // Support React client-side routing
  app.get("*", (request, response, next) => {
    if (request.path.startsWith("/api/")) {
      return next();
    }

    if (existsSync(clientIndexPath)) {
      return response.sendFile(clientIndexPath);
    }

    return response.send("Placement Tracker API is running.");
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
