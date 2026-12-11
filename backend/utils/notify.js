let ioInstance = null;

/**
 * Stores the Socket.IO server instance for route-level event emission.
 */
export function setIO(io) {
  ioInstance = io;
}

/**
 * Emits a real-time event to all connected clients if Socket.IO is active.
 */
export function emitRealtime(event, payload) {
  if (ioInstance) {
    ioInstance.emit(event, payload);
  }
}
