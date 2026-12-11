import { Server } from "socket.io";
import logger from "../config/logger.js";
import { setIO } from "../utils/notify.js";

/**
 * Initializes Socket.IO on the HTTP server with CORS matching CLIENT_ORIGIN.
 */
export function initSockets(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
      credentials: true,
    },
  });

  setIO(io);

  io.on("connection", (socket) => {
    logger.debug(`Socket connected: ${socket.id}`);
    socket.on("disconnect", () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}
