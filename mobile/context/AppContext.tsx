import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type {
  ActivityAction,
  ActivityEntity,
  ActivityLog,
  Expense,
  Investor,
  Payment,
  Project,
  Unit,
} from "@/types";

const KEYS = {
  PROJECTS: "re_projects",
  UNITS: "re_units",
  PAYMENTS: "re_payments",
  EXPENSES: "re_expenses",
  INVESTORS: "re_investors",
  ACTIVITY: "re_activity",
};

const MAX_LOG_ENTRIES = 500;

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function persist(key: string, value: unknown) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export interface ExportPayload {
  version: 1;
  exportedAt: string;
  projects: Project[];
  units: Unit[];
  payments: Payment[];
  expenses: Expense[];
  investors: Investor[];
  activity: ActivityLog[];
}

export interface ProjectExportPayload {
  version: 2;
  type: "project";
  exportedAt: string;
  project: Project;
  units: Unit[];
  payments: Payment[];
  expenses: Expense[];
  investors: Investor[];
}

interface AppContextType {
  projects: Project[];
  units: Unit[];
  payments: Payment[];
  expenses: Expense[];
  investors: Investor[];
  activity: ActivityLog[];
  loading: boolean;
  addProject: (data: Omit<Project, "id" | "createdAt">) => Promise<Project>;
  updateProject: (id: string, data: Partial<Omit<Project, "id" | "createdAt">>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addUnit: (data: Omit<Unit, "id">) => Promise<Unit>;
  updateUnit: (id: string, data: Partial<Omit<Unit, "id" | "projectId">>) => Promise<void>;
  deleteUnit: (id: string) => Promise<void>;
  addPayment: (data: Omit<Payment, "id">) => Promise<Payment>;
  updatePayment: (id: string, data: Partial<Omit<Payment, "id" | "unitId">>) => Promise<void>;
  deletePayment: (id: string) => Promise<void>;
  addExpense: (data: Omit<Expense, "id">) => Promise<Expense>;
  updateExpense: (id: string, data: Partial<Omit<Expense, "id" | "projectId">>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addInvestor: (data: Omit<Investor, "id">) => Promise<Investor>;
  updateInvestor: (id: string, data: Partial<Omit<Investor, "id" | "projectId">>) => Promise<void>;
  deleteInvestor: (id: string) => Promise<void>;
  getProjectUnits: (projectId: string) => Unit[];
  getUnitPayments: (unitId: string) => Payment[];
  getProjectExpenses: (projectId: string) => Expense[];
  getProjectInvestors: (projectId: string) => Investor[];
  getUnitReceived: (unitId: string) => number;
  getUnitDue: (unitId: string) => number;
  getProjectReceived: (projectId: string) => number;
  getProjectDue: (projectId: string) => number;
  getProjectExpenseTotal: (projectId: string) => number;
  getProjectInvestmentTotal: (projectId: string) => number;
  getSoldCount: (projectId: string) => number;
  exportData: () => Promise<ExportPayload>;
  importData: (payload: ExportPayload, mode: "replace" | "merge") => Promise<void>;
  exportProject: (projectId: string) => Promise<ProjectExportPayload>;
  importProject: (payload: ProjectExportPayload) => Promise<{
    projectIsNew: boolean;
    units: { added: number; updated: number };
    payments: { added: number; updated: number };
    expenses: { added: number; updated: number };
    investors: { added: number; updated: number };
  }>;
  clearActivity: () => Promise<void>;
  logActivity: (action: ActivityAction, entity: ActivityEntity, description: string) => Promise<void>;
  getSyncPayload: () => {
    projects: Project[];
    units: Unit[];
    payments: Payment[];
    expenses: Expense[];
    investors: Investor[];
  };
  applyServerSync: (data: {
    projects: Project[];
    units: Unit[];
    payments: Payment[];
    expenses: Expense[];
    investors: Investor[];
    deletions?: { entityType: string; entityId: string }[];
  }) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      load<Project[]>(KEYS.PROJECTS, []),
      load<Unit[]>(KEYS.UNITS, []),
      load<Payment[]>(KEYS.PAYMENTS, []),
      load<Expense[]>(KEYS.EXPENSES, []),
      load<Investor[]>(KEYS.INVESTORS, []),
      load<ActivityLog[]>(KEYS.ACTIVITY, []),
    ]).then(([p, u, pay, exp, inv, act]) => {
      setProjects(p);
      setUnits(u);
      setPayments(pay);
      setExpenses(exp);
      setInvestors(inv);
      setActivity(act);
      setLoading(false);
    });
  }, []);

  const logActivity = useCallback(
    async (action: ActivityAction, entity: ActivityEntity, description: string) => {
      const entry: ActivityLog = {
        id: genId(),
        timestamp: new Date().toISOString(),
        action,
        entity,
        description,
      };
      let nextRef: ActivityLog[] = [];
      setActivity((prev) => {
        const next = [entry, ...prev].slice(0, MAX_LOG_ENTRIES);
        nextRef = next;
        return next;
      });
      await persist(KEYS.ACTIVITY, nextRef).catch(() => {});
    },
    []
  );

  async function addProject(data: Omit<Project, "id" | "createdAt">): Promise<Project> {
    const now = new Date().toISOString();
    const item: Project = { ...data, id: genId(), createdAt: now, updatedAt: now };
    const next = [...projects, item];
    setProjects(next);
    await persist(KEYS.PROJECTS, next);
    await logActivity("create", "project", `Created project "${item.name}"`);
    return item;
  }

  async function updateProject(id: string, data: Partial<Omit<Project, "id" | "createdAt">>) {
    const now = new Date().toISOString();
    const next = projects.map((p) => (p.id === id ? { ...p, ...data, updatedAt: now } : p));
    setProjects(next);
    await persist(KEYS.PROJECTS, next);
    await logActivity("update", "project", `Updated project "${next.find((p) => p.id === id)?.name}"`);
  }

  async function deleteProject(id: string) {
    const target = projects.find((p) => p.id === id);
    const deadUnitIds = units.filter((u) => u.projectId === id).map((u) => u.id);
    const unitCount = deadUnitIds.length;
    const paymentCount = payments.filter((p) => deadUnitIds.includes(p.unitId)).length;
    const expenseCount = expenses.filter((e) => e.projectId === id).length;
    const investorCount = investors.filter((i) => i.projectId === id).length;
    const nextUnits = units.filter((u) => u.projectId !== id);
    const nextPayments = payments.filter((p) => !deadUnitIds.includes(p.unitId));
    const nextExpenses = expenses.filter((e) => e.projectId !== id);
    const nextInvestors = investors.filter((i) => i.projectId !== id);
    const nextProjects = projects.filter((p) => p.id !== id);
    setProjects(nextProjects);
    setUnits(nextUnits);
    setPayments(nextPayments);
    setExpenses(nextExpenses);
    setInvestors(nextInvestors);
    await Promise.all([
      persist(KEYS.PROJECTS, nextProjects),
      persist(KEYS.UNITS, nextUnits),
      persist(KEYS.PAYMENTS, nextPayments),
      persist(KEYS.EXPENSES, nextExpenses),
      persist(KEYS.INVESTORS, nextInvestors),
    ]);
    await logActivity(
      "delete",
      "project",
      `Deleted project "${target?.name ?? id}" (${unitCount} units, ${paymentCount} payments, ${expenseCount} expenses, ${investorCount} investors)`
    );
  }

  function projectNameOf(projectId: string): string {
    return projects.find((p) => p.id === projectId)?.name ?? "(unknown project)";
  }

  async function addUnit(data: Omit<Unit, "id">): Promise<Unit> {
    const item: Unit = { status: "unsold", ...data, id: genId(), updatedAt: new Date().toISOString() };
    const next = [...units, item];
    setUnits(next);
    await persist(KEYS.UNITS, next);
    const customerBit = item.customerName ? ` for ${item.customerName}` : "";
    await logActivity(
      "create",
      "unit",
      `Added unit "${item.title}" (${item.status ?? "unsold"})${customerBit} in project "${projectNameOf(item.projectId)}"`
    );
    return item;
  }

  async function updateUnit(id: string, data: Partial<Omit<Unit, "id" | "projectId">>) {
    const target = units.find((u) => u.id === id);
    const now = new Date().toISOString();
    const next = units.map((u) => (u.id === id ? { ...u, ...data, updatedAt: now } : u));
    setUnits(next);
    await persist(KEYS.UNITS, next);
    const merged = { ...target, ...data } as Unit | undefined;
    const project = target ? projectNameOf(target.projectId) : "(unknown project)";
    const statusBit = merged?.status ? ` [${merged.status}]` : "";
    await logActivity(
      "update",
      "unit",
      `Updated unit "${target?.title ?? id}"${statusBit} in project "${project}"`
    );
  }

  async function deleteUnit(id: string) {
    const target = units.find((u) => u.id === id);
    const project = target ? projectNameOf(target.projectId) : "(unknown project)";
    const nextUnits = units.filter((u) => u.id !== id);
    const nextPayments = payments.filter((p) => p.unitId !== id);
    setUnits(nextUnits);
    setPayments(nextPayments);
    await Promise.all([persist(KEYS.UNITS, nextUnits), persist(KEYS.PAYMENTS, nextPayments)]);
    await logActivity(
      "delete",
      "unit",
      `Deleted unit "${target?.title ?? id}" from project "${project}"`
    );
  }

  async function addPayment(data: Omit<Payment, "id">): Promise<Payment> {
    const item: Payment = { ...data, id: genId(), updatedAt: new Date().toISOString() };
    const next = [...payments, item];
    setPayments(next);
    await persist(KEYS.PAYMENTS, next);
    const unit = units.find((u) => u.id === item.unitId);
    const project = unit ? projectNameOf(unit.projectId) : "(unknown project)";
    const methodBit = item.method ? ` via ${item.method}` : "";
    await logActivity(
      "create",
      "payment",
      `Payment ₹${item.amount.toLocaleString("en-IN")}${methodBit} for "${unit?.title ?? "unit"}" in "${project}"`
    );
    return item;
  }

  async function updatePayment(id: string, data: Partial<Omit<Payment, "id" | "unitId">>) {
    const target = payments.find((p) => p.id === id);
    const now = new Date().toISOString();
    const next = payments.map((p) => (p.id === id ? { ...p, ...data, updatedAt: now } : p));
    setPayments(next);
    await persist(KEYS.PAYMENTS, next);
    const unit = target ? units.find((u) => u.id === target.unitId) : undefined;
    const project = unit ? projectNameOf(unit.projectId) : "(unknown project)";
    const merged = { ...target, ...data } as Payment | undefined;
    const methodBit = merged?.method ? ` via ${merged.method}` : "";
    await logActivity(
      "update",
      "payment",
      `Updated payment ₹${(merged?.amount ?? 0).toLocaleString("en-IN")}${methodBit} for "${unit?.title ?? "unit"}" in "${project}"`
    );
  }

  async function deletePayment(id: string) {
    const target = payments.find((p) => p.id === id);
    const next = payments.filter((p) => p.id !== id);
    setPayments(next);
    await persist(KEYS.PAYMENTS, next);
    if (target) {
      const unit = units.find((u) => u.id === target.unitId);
      const project = unit ? projectNameOf(unit.projectId) : "(unknown project)";
      await logActivity(
        "delete",
        "payment",
        `Deleted payment ₹${target.amount.toLocaleString("en-IN")} from "${unit?.title ?? "unit"}" in "${project}"`
      );
    }
  }

  async function addExpense(data: Omit<Expense, "id">): Promise<Expense> {
    const item: Expense = { ...data, id: genId(), updatedAt: new Date().toISOString() };
    const next = [...expenses, item];
    setExpenses(next);
    await persist(KEYS.EXPENSES, next);
    await logActivity(
      "create",
      "expense",
      `Expense "${item.title}" (${item.category}) ₹${item.amount.toLocaleString("en-IN")} in "${projectNameOf(item.projectId)}"`
    );
    return item;
  }

  async function updateExpense(id: string, data: Partial<Omit<Expense, "id" | "projectId">>) {
    const target = expenses.find((e) => e.id === id);
    const now = new Date().toISOString();
    const next = expenses.map((e) => (e.id === id ? { ...e, ...data, updatedAt: now } : e));
    setExpenses(next);
    await persist(KEYS.EXPENSES, next);
    const project = target ? projectNameOf(target.projectId) : "(unknown project)";
    await logActivity(
      "update",
      "expense",
      `Updated expense "${target?.title ?? id}" in "${project}"`
    );
  }

  async function deleteExpense(id: string) {
    const target = expenses.find((e) => e.id === id);
    const next = expenses.filter((e) => e.id !== id);
    setExpenses(next);
    await persist(KEYS.EXPENSES, next);
    const project = target ? projectNameOf(target.projectId) : "(unknown project)";
    await logActivity(
      "delete",
      "expense",
      `Deleted expense "${target?.title ?? id}" from "${project}"`
    );
  }

  async function addInvestor(data: Omit<Investor, "id">): Promise<Investor> {
    const item: Investor = { ...data, id: genId(), updatedAt: new Date().toISOString() };
    const next = [...investors, item];
    setInvestors(next);
    await persist(KEYS.INVESTORS, next);
    await logActivity(
      "create",
      "investor",
      `Investor "${item.name}" ₹${item.amount.toLocaleString("en-IN")} into "${projectNameOf(item.projectId)}"`
    );
    return item;
  }

  async function updateInvestor(id: string, data: Partial<Omit<Investor, "id" | "projectId">>) {
    const target = investors.find((i) => i.id === id);
    const now = new Date().toISOString();
    const next = investors.map((i) => (i.id === id ? { ...i, ...data, updatedAt: now } : i));
    setInvestors(next);
    await persist(KEYS.INVESTORS, next);
    const project = target ? projectNameOf(target.projectId) : "(unknown project)";
    await logActivity(
      "update",
      "investor",
      `Updated investor "${target?.name ?? id}" in "${project}"`
    );
  }

  async function deleteInvestor(id: string) {
    const target = investors.find((i) => i.id === id);
    const next = investors.filter((i) => i.id !== id);
    setInvestors(next);
    await persist(KEYS.INVESTORS, next);
    const project = target ? projectNameOf(target.projectId) : "(unknown project)";
    await logActivity(
      "delete",
      "investor",
      `Deleted investor "${target?.name ?? id}" from "${project}"`
    );
  }

  const getProjectUnits = useCallback(
    (projectId: string) => units.filter((u) => u.projectId === projectId),
    [units]
  );

  const getUnitPayments = useCallback(
    (unitId: string) => payments.filter((p) => p.unitId === unitId),
    [payments]
  );

  const getProjectExpenses = useCallback(
    (projectId: string) => expenses.filter((e) => e.projectId === projectId),
    [expenses]
  );

  const getProjectInvestors = useCallback(
    (projectId: string) => investors.filter((i) => i.projectId === projectId),
    [investors]
  );

  const getUnitReceived = useCallback(
    (unitId: string) =>
      payments.filter((p) => p.unitId === unitId).reduce((s, p) => s + p.amount, 0),
    [payments]
  );

  const getUnitDue = useCallback(
    (unitId: string) => {
      const unit = units.find((u) => u.id === unitId);
      if (!unit) return 0;
      return Math.max(
        0,
        unit.price -
          payments.filter((p) => p.unitId === unitId).reduce((s, p) => s + p.amount, 0)
      );
    },
    [units, payments]
  );

  const getProjectReceived = useCallback(
    (projectId: string) => {
      const ids = units.filter((u) => u.projectId === projectId).map((u) => u.id);
      return payments.filter((p) => ids.includes(p.unitId)).reduce((s, p) => s + p.amount, 0);
    },
    [units, payments]
  );

  const getProjectDue = useCallback(
    (projectId: string) =>
      units.filter((u) => u.projectId === projectId).reduce((s, u) => s + getUnitDue(u.id), 0),
    [units, getUnitDue]
  );

  const getProjectExpenseTotal = useCallback(
    (projectId: string) =>
      expenses.filter((e) => e.projectId === projectId).reduce((s, e) => s + e.amount, 0),
    [expenses]
  );

  const getProjectInvestmentTotal = useCallback(
    (projectId: string) =>
      investors.filter((i) => i.projectId === projectId).reduce((s, i) => s + i.amount, 0),
    [investors]
  );

  const getSoldCount = useCallback(
    (projectId: string) =>
      units.filter((u) => u.projectId === projectId && u.status === "sold").length,
    [units]
  );

  const exportData = useCallback(async (): Promise<ExportPayload> => {
    const payload: ExportPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      projects,
      units,
      payments,
      expenses,
      investors,
      activity,
    };
    await logActivity("create", "settings", "Exported database");
    return payload;
  }, [projects, units, payments, expenses, investors, activity, logActivity]);

  const importData = useCallback(
    async (payload: ExportPayload, mode: "replace" | "merge") => {
      if (!payload || payload.version !== 1) {
        throw new Error("Invalid backup file");
      }
      const safe = {
        projects: Array.isArray(payload.projects) ? payload.projects : [],
        units: Array.isArray(payload.units) ? payload.units : [],
        payments: Array.isArray(payload.payments) ? payload.payments : [],
        expenses: Array.isArray(payload.expenses) ? payload.expenses : [],
        investors: Array.isArray(payload.investors) ? payload.investors : [],
      };
      const mergeById = <T extends { id: string }>(current: T[], incoming: T[]): T[] => {
        const map = new Map<string, T>();
        current.forEach((i) => map.set(i.id, i));
        incoming.forEach((i) => map.set(i.id, i));
        return Array.from(map.values());
      };
      const nextProjects = mode === "replace" ? safe.projects : mergeById(projects, safe.projects);
      const nextUnits = mode === "replace" ? safe.units : mergeById(units, safe.units);
      const nextPayments = mode === "replace" ? safe.payments : mergeById(payments, safe.payments);
      const nextExpenses = mode === "replace" ? safe.expenses : mergeById(expenses, safe.expenses);
      const nextInvestors = mode === "replace" ? safe.investors : mergeById(investors, safe.investors);
      setProjects(nextProjects);
      setUnits(nextUnits);
      setPayments(nextPayments);
      setExpenses(nextExpenses);
      setInvestors(nextInvestors);
      await Promise.all([
        persist(KEYS.PROJECTS, nextProjects),
        persist(KEYS.UNITS, nextUnits),
        persist(KEYS.PAYMENTS, nextPayments),
        persist(KEYS.EXPENSES, nextExpenses),
        persist(KEYS.INVESTORS, nextInvestors),
      ]);
      await logActivity(
        "update",
        "settings",
        `Imported database (${mode}): ${safe.projects.length} projects, ${safe.units.length} units`
      );
    },
    [projects, units, payments, expenses, investors, logActivity]
  );

  const exportProject = useCallback(
    async (projectId: string): Promise<ProjectExportPayload> => {
      const project = projects.find((p) => p.id === projectId);
      if (!project) throw new Error("Project not found");
      const projectUnits = units.filter((u) => u.projectId === projectId);
      const unitIds = new Set(projectUnits.map((u) => u.id));
      const projectPayments = payments.filter((p) => unitIds.has(p.unitId));
      const projectExpenses = expenses.filter((e) => e.projectId === projectId);
      const projectInvestors = investors.filter((i) => i.projectId === projectId);
      const payload: ProjectExportPayload = {
        version: 2,
        type: "project",
        exportedAt: new Date().toISOString(),
        project,
        units: projectUnits,
        payments: projectPayments,
        expenses: projectExpenses,
        investors: projectInvestors,
      };
      await logActivity("create", "project", `Exported project "${project.name}"`);
      return payload;
    },
    [projects, units, payments, expenses, investors, logActivity]
  );

  const importProject = useCallback(
    async (payload: ProjectExportPayload): Promise<{
      projectIsNew: boolean;
      units: { added: number; updated: number };
      payments: { added: number; updated: number };
      expenses: { added: number; updated: number };
      investors: { added: number; updated: number };
    }> => {
      if (!payload || payload.version !== 2 || payload.type !== "project") {
        throw new Error("Invalid project sync file");
      }
      const mergeById = <T extends { id: string; updatedAt?: string }>(
        current: T[],
        incoming: T[]
      ): { next: T[]; added: number; updated: number } => {
        const existingMap = new Map<string, T>(current.map((i) => [i.id, i]));
        let added = 0;
        let updated = 0;
        for (const item of incoming) {
          const existing = existingMap.get(item.id);
          if (!existing) {
            existingMap.set(item.id, item);
            added++;
          } else {
            // LWW policy:
            //  - incoming has updatedAt, local doesn't → incoming is newer (overwrite)
            //  - both have updatedAt → overwrite only if incoming >= existing
            //  - incoming has no updatedAt → cannot determine recency, keep local
            const incomingNewer =
              !!item.updatedAt &&
              (!existing.updatedAt || item.updatedAt >= existing.updatedAt);
            if (incomingNewer) {
              existingMap.set(item.id, item);
              updated++;
            }
          }
        }
        return { next: Array.from(existingMap.values()), added, updated };
      };
      const existingProject = projects.find((p) => p.id === payload.project.id);
      const projectIsNew = !existingProject;
      let nextProjects: Project[];
      if (!existingProject) {
        nextProjects = [...projects, payload.project];
      } else {
        // Apply same LWW policy to the project record itself
        const incomingProjectNewer =
          !!payload.project.updatedAt &&
          (!existingProject.updatedAt || payload.project.updatedAt >= existingProject.updatedAt);
        nextProjects = incomingProjectNewer
          ? projects.map((p) => (p.id === payload.project.id ? payload.project : p))
          : projects;
      }
      const unitsRes = mergeById(units, payload.units);
      const paymentsRes = mergeById(payments, payload.payments);
      const expensesRes = mergeById(expenses, payload.expenses);
      const investorsRes = mergeById(investors, payload.investors);
      setProjects(nextProjects);
      setUnits(unitsRes.next);
      setPayments(paymentsRes.next);
      setExpenses(expensesRes.next);
      setInvestors(investorsRes.next);
      await Promise.all([
        persist(KEYS.PROJECTS, nextProjects),
        persist(KEYS.UNITS, unitsRes.next),
        persist(KEYS.PAYMENTS, paymentsRes.next),
        persist(KEYS.EXPENSES, expensesRes.next),
        persist(KEYS.INVESTORS, investorsRes.next),
      ]);
      const totalAdded = unitsRes.added + paymentsRes.added + expensesRes.added + investorsRes.added;
      const totalUpdated = unitsRes.updated + paymentsRes.updated + expensesRes.updated + investorsRes.updated;
      await logActivity("update", "project", `Imported project "${payload.project.name}": ${totalAdded} added, ${totalUpdated} updated`);
      return {
        projectIsNew,
        units: { added: unitsRes.added, updated: unitsRes.updated },
        payments: { added: paymentsRes.added, updated: paymentsRes.updated },
        expenses: { added: expensesRes.added, updated: expensesRes.updated },
        investors: { added: investorsRes.added, updated: investorsRes.updated },
      };
    },
    [projects, units, payments, expenses, investors, logActivity]
  );

  const clearActivity = useCallback(async () => {
    setActivity([]);
    await persist(KEYS.ACTIVITY, []);
  }, []);

  const getSyncPayload = useCallback(() => {
    return { projects, units, payments, expenses, investors };
  }, [projects, units, payments, expenses, investors]);

  const applyServerSync = useCallback(
    async (data: {
      projects: Project[];
      units: Unit[];
      payments: Payment[];
      expenses: Expense[];
      investors: Investor[];
      deletions?: { entityType: string; entityId: string }[];
    }) => {
      let nextProjects = data.projects;
      let nextUnits = data.units;
      let nextPayments = data.payments;
      let nextExpenses = data.expenses;
      let nextInvestors = data.investors;

      for (const del of data.deletions ?? []) {
        if (del.entityType === "project") {
          nextProjects = nextProjects.filter((p) => p.id !== del.entityId);
          nextUnits = nextUnits.filter((u) => u.projectId !== del.entityId);
          nextExpenses = nextExpenses.filter((e) => e.projectId !== del.entityId);
          nextInvestors = nextInvestors.filter((i) => i.projectId !== del.entityId);
        } else if (del.entityType === "unit") {
          nextUnits = nextUnits.filter((u) => u.id !== del.entityId);
          nextPayments = nextPayments.filter((p) => p.unitId !== del.entityId);
        } else if (del.entityType === "payment") {
          nextPayments = nextPayments.filter((p) => p.id !== del.entityId);
        } else if (del.entityType === "expense") {
          nextExpenses = nextExpenses.filter((e) => e.id !== del.entityId);
        } else if (del.entityType === "investor") {
          nextInvestors = nextInvestors.filter((i) => i.id !== del.entityId);
        }
      }

      setProjects(nextProjects);
      setUnits(nextUnits);
      setPayments(nextPayments);
      setExpenses(nextExpenses);
      setInvestors(nextInvestors);
      await Promise.all([
        persist(KEYS.PROJECTS, nextProjects),
        persist(KEYS.UNITS, nextUnits),
        persist(KEYS.PAYMENTS, nextPayments),
        persist(KEYS.EXPENSES, nextExpenses),
        persist(KEYS.INVESTORS, nextInvestors),
      ]);
    },
    []
  );

  return (
    <AppContext.Provider
      value={{
        projects,
        units,
        payments,
        expenses,
        investors,
        activity,
        loading,
        addProject,
        updateProject,
        deleteProject,
        addUnit,
        updateUnit,
        deleteUnit,
        addPayment,
        updatePayment,
        deletePayment,
        addExpense,
        updateExpense,
        deleteExpense,
        addInvestor,
        updateInvestor,
        deleteInvestor,
        getProjectUnits,
        getUnitPayments,
        getProjectExpenses,
        getProjectInvestors,
        getUnitReceived,
        getUnitDue,
        getProjectReceived,
        getProjectDue,
        getProjectExpenseTotal,
        getProjectInvestmentTotal,
        getSoldCount,
        exportData,
        importData,
        exportProject,
        importProject,
        clearActivity,
        logActivity,
        getSyncPayload,
        applyServerSync,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
