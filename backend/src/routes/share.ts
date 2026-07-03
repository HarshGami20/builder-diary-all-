import { Router, type IRouter } from "express";
import { z } from "zod";
import type { AuthRequest } from "../middleware/auth";
import { requireAuth } from "../middleware/auth";
import {
  acceptShare,
  listPendingShares,
  listProjectMembers,
  revokeShare,
  shareProject,
} from "../services/share";

const router: IRouter = Router();

function param(value: string | string[]): string {
  return Array.isArray(value) ? value[0]! : value;
}

router.use(requireAuth);

router.post("/projects/:projectId/share", async (req: AuthRequest, res, next) => {
  try {
    const { phone, role } = z
      .object({
        phone: z.string().min(10),
        role: z.enum(["EDITOR", "VIEWER"]).default("EDITOR"),
      })
      .parse(req.body);
    const member = await shareProject(req.userId!, param(req.params.projectId), phone, role);
    res.json({
      id: member.id,
      projectId: member.projectId,
      invitedPhone: member.invitedPhone,
      role: member.role,
      status: member.status,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/projects/:projectId/members", async (req: AuthRequest, res, next) => {
  try {
    const members = await listProjectMembers(req.userId!, param(req.params.projectId));
    res.json(members);
  } catch (err) {
    next(err);
  }
});

router.delete("/projects/:projectId/share/:memberId", async (req: AuthRequest, res, next) => {
  try {
    await revokeShare(req.userId!, param(req.params.projectId), param(req.params.memberId));
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.get("/pending", async (req: AuthRequest, res, next) => {
  try {
    const pending = await listPendingShares(req.userId!, req.userPhone!);
    res.json(
      pending.map((p) => ({
        id: p.id,
        projectId: p.projectId,
        projectName: p.project.name,
        role: p.role,
        invitedPhone: p.invitedPhone,
        status: p.status,
      })),
    );
  } catch (err) {
    next(err);
  }
});

router.post("/:memberId/accept", async (req: AuthRequest, res, next) => {
  try {
    const member = await acceptShare(req.userId!, param(req.params.memberId));
    res.json({ id: member.id, projectId: member.projectId, status: member.status });
  } catch (err) {
    next(err);
  }
});

export default router;
