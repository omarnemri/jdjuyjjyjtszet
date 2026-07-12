import { createServer } from "node:http";
import app from "./app";
import { attachRealtime } from "./lib/realtime";
import { logger } from "./lib/logger";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

// A raw http.Server (rather than app.listen) is required so Socket.IO can
// share the same port as the Express app for WebSocket upgrades.
const httpServer = createServer(app);
attachRealtime(httpServer);

httpServer.listen(port, (err?: Error) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening (HTTP + WebSocket)");
});
