import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, usersTable, commandLogsTable } from "@workspace/db";
import { GetMeResponse, AcceptContractResponse, GetMyLogsResponse } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.use(requireAuth);

router.get("/me", async (req, res): Promise<void> => {
  res.json(GetMeResponse.parse(req.appUser));
});

router.post("/me/contract-accept", async (req, res): Promise<void> => {
  const [updated] = await db
    .update(usersTable)
    .set({ contractAccepted: true })
    .where(eq(usersTable.id, req.appUser!.id))
    .returning();

  res.json(AcceptContractResponse.parse(updated));
});

router.get("/me/logs", async (req, res): Promise<void> => {
  const logs = await db
    .select()
    .from(commandLogsTable)
    .where(eq(commandLogsTable.userId, req.appUser!.id))
    .orderBy(desc(commandLogsTable.createdAt));

  res.json(GetMyLogsResponse.parse(logs));
});

export default router;
