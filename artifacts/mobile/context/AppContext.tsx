import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Expense, Investor, Payment, Project, Unit } from "@/types";

const KEYS = {
  PROJECTS: "re_projects",
  UNITS: "re_units",
  PAYMENTS: "re_payments",
  EXPENSES: "re_expenses",
  INVESTORS: "re_investors",
};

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

interface AppContextType {
  projects: Project[];
  units: Unit[];
  payments: Payment[];
  expenses: Expense[];
  investors: Investor[];
  loading: boolean;
  addProject: (data: Omit<Project, "id" | "createdAt">) => Promise<Project>;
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
  getSoldCount: (projectId: string) => number;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      load<Project[]>(KEYS.PROJECTS, []),
      load<Unit[]>(KEYS.UNITS, []),
      load<Payment[]>(KEYS.PAYMENTS, []),
      load<Expense[]>(KEYS.EXPENSES, []),
      load<Investor[]>(KEYS.INVESTORS, []),
    ]).then(([p, u, pay, exp, inv]) => {
      setProjects(p);
      setUnits(u);
      setPayments(pay);
      setExpenses(exp);
      setInvestors(inv);
      setLoading(false);
    });
  }, []);

  async function addProject(data: Omit<Project, "id" | "createdAt">): Promise<Project> {
    const item: Project = { ...data, id: genId(), createdAt: new Date().toISOString() };
    const next = [...projects, item];
    setProjects(next);
    await persist(KEYS.PROJECTS, next);
    return item;
  }

  async function deleteProject(id: string) {
    const deadUnitIds = units.filter((u) => u.projectId === id).map((u) => u.id);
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
  }

  async function addUnit(data: Omit<Unit, "id">): Promise<Unit> {
    const item: Unit = { ...data, id: genId() };
    const next = [...units, item];
    setUnits(next);
    await persist(KEYS.UNITS, next);
    return item;
  }

  async function updateUnit(id: string, data: Partial<Omit<Unit, "id" | "projectId">>) {
    const next = units.map((u) => (u.id === id ? { ...u, ...data } : u));
    setUnits(next);
    await persist(KEYS.UNITS, next);
  }

  async function deleteUnit(id: string) {
    const nextUnits = units.filter((u) => u.id !== id);
    const nextPayments = payments.filter((p) => p.unitId !== id);
    setUnits(nextUnits);
    setPayments(nextPayments);
    await Promise.all([persist(KEYS.UNITS, nextUnits), persist(KEYS.PAYMENTS, nextPayments)]);
  }

  async function addPayment(data: Omit<Payment, "id">): Promise<Payment> {
    const item: Payment = { ...data, id: genId() };
    const next = [...payments, item];
    setPayments(next);
    await persist(KEYS.PAYMENTS, next);
    return item;
  }

  async function updatePayment(id: string, data: Partial<Omit<Payment, "id" | "unitId">>) {
    const next = payments.map((p) => (p.id === id ? { ...p, ...data } : p));
    setPayments(next);
    await persist(KEYS.PAYMENTS, next);
  }

  async function deletePayment(id: string) {
    const next = payments.filter((p) => p.id !== id);
    setPayments(next);
    await persist(KEYS.PAYMENTS, next);
  }

  async function addExpense(data: Omit<Expense, "id">): Promise<Expense> {
    const item: Expense = { ...data, id: genId() };
    const next = [...expenses, item];
    setExpenses(next);
    await persist(KEYS.EXPENSES, next);
    return item;
  }

  async function updateExpense(id: string, data: Partial<Omit<Expense, "id" | "projectId">>) {
    const next = expenses.map((e) => (e.id === id ? { ...e, ...data } : e));
    setExpenses(next);
    await persist(KEYS.EXPENSES, next);
  }

  async function deleteExpense(id: string) {
    const next = expenses.filter((e) => e.id !== id);
    setExpenses(next);
    await persist(KEYS.EXPENSES, next);
  }

  async function addInvestor(data: Omit<Investor, "id">): Promise<Investor> {
    const item: Investor = { ...data, id: genId() };
    const next = [...investors, item];
    setInvestors(next);
    await persist(KEYS.INVESTORS, next);
    return item;
  }

  async function updateInvestor(id: string, data: Partial<Omit<Investor, "id" | "projectId">>) {
    const next = investors.map((i) => (i.id === id ? { ...i, ...data } : i));
    setInvestors(next);
    await persist(KEYS.INVESTORS, next);
  }

  async function deleteInvestor(id: string) {
    const next = investors.filter((i) => i.id !== id);
    setInvestors(next);
    await persist(KEYS.INVESTORS, next);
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

  const getSoldCount = useCallback(
    (projectId: string) =>
      units
        .filter((u) => u.projectId === projectId)
        .filter((u) => u.price > 0 && getUnitDue(u.id) === 0).length,
    [units, getUnitDue]
  );

  return (
    <AppContext.Provider
      value={{
        projects,
        units,
        payments,
        expenses,
        investors,
        loading,
        addProject,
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
        getSoldCount,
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
