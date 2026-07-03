import { prisma } from "../db";
import { getAccessibleProjectIds } from "./share";

interface SyncProject {
  id: string;
  name: string;
  numUnits: number;
  location: string;
  startDate: string;
  projectType?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

interface SyncUnit {
  id: string;
  projectId: string;
  title: string;
  price: number;
  status?: string | null;
  customerName?: string | null;
  customerNumber?: string | null;
  customerRef?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

interface SyncPayment {
  id: string;
  unitId: string;
  amount: number;
  date: string;
  method?: string | null;
  proofUri?: string | null;
  note?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

interface SyncExpense {
  id: string;
  projectId: string;
  title: string;
  category: string;
  date: string;
  amount: number;
  note?: string | null;
  documentUri?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

interface SyncInvestor {
  id: string;
  projectId: string;
  name: string;
  amount: number;
  date: string;
  note?: string | null;
  proofUri?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export interface SyncPushPayload {
  projects?: SyncProject[];
  units?: SyncUnit[];
  payments?: SyncPayment[];
  expenses?: SyncExpense[];
  investors?: SyncInvestor[];
  deletions?: { entityType: string; entityId: string; deletedAt: string }[];
}

function parseDate(iso?: string | null): Date {
  return iso ? new Date(iso) : new Date();
}

function isNewer(incoming?: string | null, existing?: Date | null): boolean {
  if (!incoming) return false;
  if (!existing) return true;
  return new Date(incoming) >= existing;
}

export async function pushSync(userId: string, payload: SyncPushPayload) {
  const accessibleIds = new Set(await getAccessibleProjectIds(userId));

  for (const p of payload.projects ?? []) {
    const existing = await prisma.project.findUnique({ where: { id: p.id } });
    if (existing) {
      if (!accessibleIds.has(p.id) && existing.ownerId !== userId) continue;
      if (p.deletedAt) {
        await prisma.project.update({
          where: { id: p.id },
          data: { deletedAt: parseDate(p.deletedAt) },
        });
        continue;
      }
      if (isNewer(p.updatedAt, existing.updatedAt)) {
        await prisma.project.update({
          where: { id: p.id },
          data: {
            name: p.name,
            numUnits: p.numUnits,
            location: p.location,
            startDate: p.startDate,
            projectType: p.projectType ?? null,
            updatedAt: parseDate(p.updatedAt),
            deletedAt: null,
          },
        });
      }
    } else if (!p.deletedAt) {
      await prisma.project.create({
        data: {
          id: p.id,
          ownerId: userId,
          name: p.name,
          numUnits: p.numUnits,
          location: p.location,
          startDate: p.startDate,
          projectType: p.projectType ?? null,
          createdAt: parseDate(p.createdAt),
          updatedAt: parseDate(p.updatedAt),
        },
      });
      accessibleIds.add(p.id);
    }
  }

  for (const u of payload.units ?? []) {
    if (!accessibleIds.has(u.projectId)) continue;
    const existing = await prisma.unit.findUnique({ where: { id: u.id } });
    if (u.deletedAt) {
      if (existing) {
        await prisma.unit.update({ where: { id: u.id }, data: { deletedAt: parseDate(u.deletedAt) } });
      }
      continue;
    }
    if (!existing) {
      await prisma.unit.create({
        data: {
          id: u.id,
          projectId: u.projectId,
          title: u.title,
          price: u.price,
          status: u.status ?? null,
          customerName: u.customerName ?? null,
          customerNumber: u.customerNumber ?? null,
          customerRef: u.customerRef ?? null,
          updatedAt: parseDate(u.updatedAt),
        },
      });
    } else if (isNewer(u.updatedAt, existing.updatedAt)) {
      await prisma.unit.update({
        where: { id: u.id },
        data: {
          title: u.title,
          price: u.price,
          status: u.status ?? null,
          customerName: u.customerName ?? null,
          customerNumber: u.customerNumber ?? null,
          customerRef: u.customerRef ?? null,
          updatedAt: parseDate(u.updatedAt),
          deletedAt: null,
        },
      });
    }
  }

  for (const pay of payload.payments ?? []) {
    const unit = await prisma.unit.findUnique({ where: { id: pay.unitId } });
    if (!unit || !accessibleIds.has(unit.projectId)) continue;
    const existing = await prisma.payment.findUnique({ where: { id: pay.id } });
    if (pay.deletedAt) {
      if (existing) {
        await prisma.payment.update({ where: { id: pay.id }, data: { deletedAt: parseDate(pay.deletedAt) } });
      }
      continue;
    }
    if (!existing) {
      await prisma.payment.create({
        data: {
          id: pay.id,
          unitId: pay.unitId,
          amount: pay.amount,
          date: pay.date,
          method: pay.method ?? null,
          proofUri: pay.proofUri ?? null,
          note: pay.note ?? null,
          updatedAt: parseDate(pay.updatedAt),
        },
      });
    } else if (isNewer(pay.updatedAt, existing.updatedAt)) {
      await prisma.payment.update({
        where: { id: pay.id },
        data: {
          amount: pay.amount,
          date: pay.date,
          method: pay.method ?? null,
          proofUri: pay.proofUri ?? null,
          note: pay.note ?? null,
          updatedAt: parseDate(pay.updatedAt),
          deletedAt: null,
        },
      });
    }
  }

  for (const e of payload.expenses ?? []) {
    if (!accessibleIds.has(e.projectId)) continue;
    const existing = await prisma.expense.findUnique({ where: { id: e.id } });
    if (e.deletedAt) {
      if (existing) {
        await prisma.expense.update({ where: { id: e.id }, data: { deletedAt: parseDate(e.deletedAt) } });
      }
      continue;
    }
    if (!existing) {
      await prisma.expense.create({
        data: {
          id: e.id,
          projectId: e.projectId,
          title: e.title,
          category: e.category,
          date: e.date,
          amount: e.amount,
          note: e.note ?? null,
          documentUri: e.documentUri ?? null,
          updatedAt: parseDate(e.updatedAt),
        },
      });
    } else if (isNewer(e.updatedAt, existing.updatedAt)) {
      await prisma.expense.update({
        where: { id: e.id },
        data: {
          title: e.title,
          category: e.category,
          date: e.date,
          amount: e.amount,
          note: e.note ?? null,
          documentUri: e.documentUri ?? null,
          updatedAt: parseDate(e.updatedAt),
          deletedAt: null,
        },
      });
    }
  }

  for (const inv of payload.investors ?? []) {
    if (!accessibleIds.has(inv.projectId)) continue;
    const existing = await prisma.investor.findUnique({ where: { id: inv.id } });
    if (inv.deletedAt) {
      if (existing) {
        await prisma.investor.update({ where: { id: inv.id }, data: { deletedAt: parseDate(inv.deletedAt) } });
      }
      continue;
    }
    if (!existing) {
      await prisma.investor.create({
        data: {
          id: inv.id,
          projectId: inv.projectId,
          name: inv.name,
          amount: inv.amount,
          date: inv.date,
          note: inv.note ?? null,
          proofUri: inv.proofUri ?? null,
          updatedAt: parseDate(inv.updatedAt),
        },
      });
    } else if (isNewer(inv.updatedAt, existing.updatedAt)) {
      await prisma.investor.update({
        where: { id: inv.id },
        data: {
          name: inv.name,
          amount: inv.amount,
          date: inv.date,
          note: inv.note ?? null,
          proofUri: inv.proofUri ?? null,
          updatedAt: parseDate(inv.updatedAt),
          deletedAt: null,
        },
      });
    }
  }

  for (const del of payload.deletions ?? []) {
    await prisma.deletedRecord.upsert({
      where: { entityType_entityId: { entityType: del.entityType, entityId: del.entityId } },
      create: {
        entityType: del.entityType,
        entityId: del.entityId,
        userId,
        deletedAt: parseDate(del.deletedAt),
      },
      update: { deletedAt: parseDate(del.deletedAt) },
    });
  }

  return { success: true, syncedAt: new Date().toISOString() };
}

export async function pullSync(userId: string, since?: string) {
  const projectIds = await getAccessibleProjectIds(userId);
  const sinceDate = since ? new Date(since) : new Date(0);

  const projects = await prisma.project.findMany({
    where: {
      id: { in: projectIds },
      updatedAt: { gte: sinceDate },
    },
  });

  const units = await prisma.unit.findMany({
    where: { projectId: { in: projectIds }, updatedAt: { gte: sinceDate } },
  });

  const allUnitIds = (
    await prisma.unit.findMany({
      where: { projectId: { in: projectIds }, deletedAt: null },
      select: { id: true },
    })
  ).map((u) => u.id);

  const payments = await prisma.payment.findMany({
    where: { unitId: { in: allUnitIds }, updatedAt: { gte: sinceDate } },
  });

  const expenses = await prisma.expense.findMany({
    where: { projectId: { in: projectIds }, updatedAt: { gte: sinceDate } },
  });

  const investors = await prisma.investor.findMany({
    where: { projectId: { in: projectIds }, updatedAt: { gte: sinceDate } },
  });

  const deletions = await prisma.deletedRecord.findMany({
    where: { deletedAt: { gte: sinceDate } },
  });

  return {
    syncedAt: new Date().toISOString(),
    projects: projects.map((p) => ({
      id: p.id,
      name: p.name,
      numUnits: p.numUnits,
      location: p.location,
      startDate: p.startDate,
      projectType: p.projectType,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
      deletedAt: p.deletedAt?.toISOString() ?? null,
    })),
    units: units.map((u) => ({
      id: u.id,
      projectId: u.projectId,
      title: u.title,
      price: u.price,
      status: u.status,
      customerName: u.customerName,
      customerNumber: u.customerNumber,
      customerRef: u.customerRef,
      updatedAt: u.updatedAt.toISOString(),
      deletedAt: u.deletedAt?.toISOString() ?? null,
    })),
    payments: payments.map((p) => ({
      id: p.id,
      unitId: p.unitId,
      amount: p.amount,
      date: p.date,
      method: p.method,
      proofUri: p.proofUri,
      note: p.note,
      updatedAt: p.updatedAt.toISOString(),
      deletedAt: p.deletedAt?.toISOString() ?? null,
    })),
    expenses: expenses.map((e) => ({
      id: e.id,
      projectId: e.projectId,
      title: e.title,
      category: e.category,
      date: e.date,
      amount: e.amount,
      note: e.note,
      documentUri: e.documentUri,
      updatedAt: e.updatedAt.toISOString(),
      deletedAt: e.deletedAt?.toISOString() ?? null,
    })),
    investors: investors.map((i) => ({
      id: i.id,
      projectId: i.projectId,
      name: i.name,
      amount: i.amount,
      date: i.date,
      note: i.note,
      proofUri: i.proofUri,
      updatedAt: i.updatedAt.toISOString(),
      deletedAt: i.deletedAt?.toISOString() ?? null,
    })),
    deletions: deletions.map((d) => ({
      entityType: d.entityType,
      entityId: d.entityId,
      deletedAt: d.deletedAt.toISOString(),
    })),
  };
}

export async function pullFullSync(userId: string) {
  return pullSync(userId, new Date(0).toISOString());
}
