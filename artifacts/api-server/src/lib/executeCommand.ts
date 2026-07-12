import { eq } from "drizzle-orm";
import { db, commandLogsTable, type User } from "@workspace/db";
import { runSimulatedCommand } from "./terminalSimulator";
import { isRealCommand, runRealCommand } from "./realCommandRunner";
import { logger } from "./logger";

/**
 * Shared command-execution + forensic-logging pipeline used by both the
 * REST endpoint (solo terminal) and the WebSocket co-op terminal, so both
 * paths get identical logging guarantees and identical real/simulated
 * command dispatch.
 *
 * The forensic log row (user, command, IP, timestamp) is inserted BEFORE
 * execution with a placeholder output, then updated afterward — a record
 * exists even if execution hangs or crashes.
 */
export async function executeAndLogCommand(
  user: User,
  rawCommand: string,
  ipAddress: string,
): Promise<{ output: string; createdAt: Date }> {
  const [log] = await db
    .insert(commandLogsTable)
    .values({
      userId: user.id,
      username: user.username,
      command: rawCommand,
      output: "",
      ipAddress,
    })
    .returning();

  logger.info(
    { userId: user.id, username: user.username, command: rawCommand },
    "Terminal command received and logged",
  );

  const [cmdName, ...cmdArgs] = rawCommand.trim().split(/\s+/);
  const normalizedCmd = (cmdName ?? "").toLowerCase();

  const output = isRealCommand(normalizedCmd)
    ? await runRealCommand(normalizedCmd, cmdArgs)
    : runSimulatedCommand(rawCommand);

  await db
    .update(commandLogsTable)
    .set({ output })
    .where(eq(commandLogsTable.id, log!.id));

  return { output, createdAt: log!.createdAt };
}
