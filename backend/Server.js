import "dotenv/config";
import http from "http";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import logger from "./config/logger.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { initSockets } from "./sockets/index.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import movementRoutes from "./routes/movementRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import forecastRoutes from "./routes/forecastRoutes.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);
app.use(requestLogger);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "track-ease-backend",
    dbState: mongoose.connection.readyState,
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/movements", movementRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/forecasts", forecastRoutes);

app.use((err, _req, res, _next) => {
  logger.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/track-ease";

if (process.env.NODE_ENV !== "test") {
  const httpServer = http.createServer(app);
  initSockets(httpServer);

  mongoose
    .connect(MONGO_URI)
    .then(() => {
      logger.info("Connected to MongoDB");
      httpServer.listen(PORT, () => {
        logger.info(`TRACK EASE API listening on port ${PORT}`);
      });
    })
    .catch((err) => {
      logger.error("MongoDB connection error:", err);
      process.exit(1);
    });
}

export default app;
