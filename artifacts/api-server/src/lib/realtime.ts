import type { Server as HttpServer } from "node:http";
import { Server as SocketIOServer, type Socket } from "socket.io";
import * as cookie from "cookie";
import { type User } from "@workspace/db";
import { db, chatMessagesTable } from "@workspace/db";
import { SESSION_COOKIE_NAME, getUserForSession } from "./auth";
import { executeAndLogCommand } from "./executeCommand";
import { logger } from "./logger";

/**
 * Socket.IO is mounted at "/api/socket.io/" (not the default "/socket.io/")
 * so Replit's path-based artifact proxy — which routes "/api/*" to this
 * service — forwards the handshake correctly. The frontend socket client
 * must use the same `path`.
 */
const SOCKET_PATH = "/api/socket.io/";

/** Single shared room every approved user co-occupies for the co-op terminal. */
const SHARED_TERMINAL_ROOM = "shared-terminal";
const CHAT_ROOM = "team-chat";

const MAX_CHAT_MESSAGE_LENGTH = 2000;
const MAX_TERMINAL_COMMAND_LENGTH = 500;

declare module "socket.io" {
  interface Socket {
    appUser: User;
  }
}

function participantsIn(io: SocketIOServer, room: string): string[] {
  const usernames = new Set<string>();
  const socketIds = io.sockets.adapter.rooms.get(room);
  if (!socketIds) return [];
  for (const id of socketIds) {
    const s = io.sockets.sockets.get(id);
    if (s?.appUser) usernames.add(s.appUser.username);
  }
  return Array.from(usernames);
}

export function attachRealtime(httpServer: HttpServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    path: SOCKET_PATH,
    cors: { origin: true, credentials: true },
  });

  // Auth gate: every socket connection must present a valid, approved
  // session cookie — same trust boundary as the REST API.
  io.use(async (socket: Socket, next) => {
    try {
      const rawCookie = socket.handshake.headers.cookie ?? "";
      const parsed = cookie.parse(rawCookie);
      const token = parsed[SESSION_COOKIE_NAME];
      if (!token) {
        next(new Error("Unauthorized"));
        return;
      }

      const user = await getUserForSession(token);
      if (!user || user.status !== "approved" || !user.contractAccepted) {
        next(new Error("Unauthorized"));
        return;
      }

      socket.appUser = user;
      next();
    } catch (err) {
      logger.error({ err }, "Socket auth failed");
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const user = socket.appUser;

    // --- Team Chat -----------------------------------------------------
    socket.join(CHAT_ROOM);

    socket.on("chat:message", async (payload: unknown) => {
      const content =
        typeof payload === "object" && payload !== null && "content" in payload
          ? String((payload as { content: unknown }).content ?? "")
          : "";

      const trimmed = content.trim().slice(0, MAX_CHAT_MESSAGE_LENGTH);
      if (!trimmed) return;

      const [row] = await db
        .insert(chatMessagesTable)
        .values({ userId: user.id, username: user.username, content: trimmed })
        .returning();

      io.to(CHAT_ROOM).emit("chat:message", row);
    });

    // --- Co-op terminal --------------------------------------------------
    socket.on("terminal:join", () => {
      socket.join(SHARED_TERMINAL_ROOM);
      io.to(SHARED_TERMINAL_ROOM).emit(
        "terminal:participants",
        participantsIn(io, SHARED_TERMINAL_ROOM),
      );
    });

    socket.on("terminal:leave", () => {
      socket.leave(SHARED_TERMINAL_ROOM);
      io.to(SHARED_TERMINAL_ROOM).emit(
        "terminal:participants",
        participantsIn(io, SHARED_TERMINAL_ROOM),
      );
    });

    socket.on("terminal:command", async (payload: unknown) => {
      if (!socket.rooms.has(SHARED_TERMINAL_ROOM)) return;

      const command =
        typeof payload === "object" && payload !== null && "command" in payload
          ? String((payload as { command: unknown }).command ?? "")
          : "";

      const trimmed = command.trim().slice(0, MAX_TERMINAL_COMMAND_LENGTH);
      if (!trimmed) return;

      const ipAddress =
        (socket.handshake.headers["x-forwarded-for"] as string | undefined)
          ?.split(",")[0]
          ?.trim() ??
        socket.handshake.address ??
        "unknown";

      const { output, createdAt } = await executeAndLogCommand(
        user,
        trimmed,
        ipAddress,
      );

      io.to(SHARED_TERMINAL_ROOM).emit("terminal:output", {
        username: user.username,
        command: trimmed,
        output,
        createdAt,
      });
    });

    socket.on("disconnect", () => {
      io.to(SHARED_TERMINAL_ROOM).emit(
        "terminal:participants",
        participantsIn(io, SHARED_TERMINAL_ROOM),
      );
    });
  });

  return io;
}
