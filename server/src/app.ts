
import cors from "cors";
import express from "express";
import type { Environment } from "./config/env.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import authRoutes from "./auth/authRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp(config: Pick<Environment, "CLIENT_ORIGIN">) {
  const app = express();

  app.use(
    cors({
      origin: (origin, callback) => {
        callback(null, origin === config.CLIENT_ORIGIN);
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );

  app.use(express.json({ limit: "32kb" }));

  app.get("/", (_request, response) => {
    response.send("Placement Tracker API is running.");
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/applications", applicationRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
