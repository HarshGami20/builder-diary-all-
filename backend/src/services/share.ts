import type { ProjectRole } from "@prisma/client";
import { prisma } from "../db";
import { AppError } from "../lib/errors";
import { normalizePhone } from "../lib/phone";

export async function getAccessibleProjectIds(userId: string): Promise<string[]> {
  const owned = await prisma.project.findMany({
    where: { ownerId: userId, deletedAt: null },
    select: { id: true },
  });
  const shared = await prisma.projectMember.findMany({
    where: { userId, status: "ACCEPTED" },
    select: { projectId: true },
  });
  return [...new Set([...owned.map((p) => p.id), ...shared.map((s) => s.projectId)])];
}

export async function assertProjectAccess(
  userId: string,
  projectId: string,
  minRole: "VIEWER" | "EDITOR" | "OWNER" = "VIEWER",
) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, deletedAt: null },
    include: { members: true },
  });
  if (!project) throw new AppError(404, "Project not found");

  if (project.ownerId === userId) return project;

  const member = project.members.find((m) => m.userId === userId && m.status === "ACCEPTED");
  if (!member) throw new AppError(403, "Access denied");

  const roleRank: Record<ProjectRole, number> = { VIEWER: 1, EDITOR: 2, OWNER: 3 };
  if (roleRank[member.role] < roleRank[minRole === "OWNER" ? "OWNER" : minRole]) {
    throw new AppError(403, "Insufficient permissions");
  }
  return project;
}

export async function shareProject(
  userId: string,
  projectId: string,
  rawPhone: string,
  role: "EDITOR" | "VIEWER" = "EDITOR",
) {
  await assertProjectAccess(userId, projectId, "OWNER");
  const invitedPhone = normalizePhone(rawPhone);

  const owner = await prisma.user.findUnique({ where: { id: userId } });
  if (owner?.phone === invitedPhone) {
    throw new AppError(400, "Cannot share project with yourself");
  }

  const invitee = await prisma.user.findUnique({ where: { phone: invitedPhone } });

  const member = await prisma.projectMember.upsert({
    where: { projectId_invitedPhone: { projectId, invitedPhone } },
    create: {
      projectId,
      invitedPhone,
      userId: invitee?.id ?? null,
      role,
      status: invitee ? "ACCEPTED" : "PENDING",
      invitedById: userId,
    },
    update: {
      role,
      status: invitee ? "ACCEPTED" : "PENDING",
      userId: invitee?.id ?? null,
    },
  });

  return member;
}

export async function listProjectMembers(userId: string, projectId: string) {
  await assertProjectAccess(userId, projectId, "VIEWER");
  return prisma.projectMember.findMany({
    where: { projectId, status: { not: "REVOKED" } },
    orderBy: { createdAt: "asc" },
  });
}

export async function revokeShare(userId: string, projectId: string, memberId: string) {
  await assertProjectAccess(userId, projectId, "OWNER");
  await prisma.projectMember.update({
    where: { id: memberId, projectId },
    data: { status: "REVOKED" },
  });
}

export async function listPendingShares(userId: string, phone: string) {
  return prisma.projectMember.findMany({
    where: {
      OR: [{ userId }, { invitedPhone: phone, status: "PENDING" }],
      status: "PENDING",
    },
    include: { project: true },
  });
}

export async function acceptShare(userId: string, memberId: string) {
  const member = await prisma.projectMember.findUnique({
    where: { id: memberId },
    include: { project: true },
  });
  if (!member || member.status !== "PENDING") {
    throw new AppError(404, "Invite not found");
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || (member.userId && member.userId !== userId) || member.invitedPhone !== user.phone) {
    throw new AppError(403, "This invite is not for you");
  }
  return prisma.projectMember.update({
    where: { id: memberId },
    data: { userId, status: "ACCEPTED" },
  });
}
