import { desc } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, chatMessagesTable } from "@workspace/db";
import { ListChatMessagesResponse } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.use(requireAuth);

router.get("/chat/messages", async (_req, res): Promise<void> => {
  const recent = await db
    .select()
    .from(chatMessagesTable)
    .orderBy(desc(chatMessagesTable.createdAt))
    .limit(100);

  // Re-sort oldest-first for display; the query above needed DESC to grab
  // the most recent 100 rows via LIMIT.
  const ordered = recent.sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );

  res.json(ListChatMessagesResponse.parse(ordered));
});

export default router;
