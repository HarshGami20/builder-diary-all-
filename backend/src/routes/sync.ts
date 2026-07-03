import { Router, type IRouter } from "express";
import { z } from "zod";
import type { AuthRequest } from "../middleware/auth";
import { requireAuth } from "../middleware/auth";
import { pullFullSync, pullSync, pushSync } from "../services/sync";

const router: IRouter = Router();

router.use(requireAuth);

const pushSchema = z.object({
  projects: z.array(z.any()).optional(),
  units: z.array(z.any()).optional(),
  payments: z.array(z.any()).optional(),
  expenses: z.array(z.any()).optional(),
  investors: z.array(z.any()).optional(),
  deletions: z.array(z.any()).optional(),
});

router.post("/push", async (req: AuthRequest, res, next) => {
  try {
    const payload = pushSchema.parse(req.body);
    const result = await pushSync(req.userId!, payload);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/pull", async (req: AuthRequest, res, next) => {
  try {
    const since = typeof req.query.since === "string" ? req.query.since : undefined;
    const full = req.query.full === "true";
    const result = full ? await pullFullSync(req.userId!) : await pullSync(req.userId!, since);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
