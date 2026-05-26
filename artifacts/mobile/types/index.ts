export const PROJECT_TYPES = [
  "Commercial",
  "Residential",
  "High Rise",
  "Low Rise",
  "Row House",
  "Gala",
  "Hotel",
] as const;

export type ProjectType = typeof PROJECT_TYPES[number];

export interface Project {
  id: string;
  name: string;
  numUnits: number;
  location: string;
  startDate: string;
  projectType?: ProjectType;
  createdAt: string;
  updatedAt?: string;
}

export type UnitStatus = "sold" | "unsold";

export interface Unit {
  id: string;
  projectId: string;
  title: string;
  price: number;
  status?: UnitStatus;
  customerName?: string;
  customerNumber?: string;
  customerRef?: string;
  updatedAt?: string;
}

export type PaymentMethod = "Cash" | "Cheque" | "UPI";
export const PAYMENT_METHODS: PaymentMethod[] = ["Cash", "Cheque", "UPI"];

export interface Payment {
  id: string;
  unitId: string;
  amount: number;
  date: string;
  method?: PaymentMethod;
  proofUri?: string;
  note?: string;
  updatedAt?: string;
}

export interface Expense {
  id: string;
  projectId: string;
  title: string;
  category: string;
  date: string;
  amount: number;
  note?: string;
  documentUri?: string;
  updatedAt?: string;
}

export interface Investor {
  id: string;
  projectId: string;
  name: string;
  amount: number;
  date: string;
  note?: string;
  proofUri?: string;
  updatedAt?: string;
}

export type ActivityAction = "create" | "update" | "delete";
export type ActivityEntity =
  | "project"
  | "unit"
  | "payment"
  | "expense"
  | "investor"
  | "settings";

export interface ActivityLog {
  id: string;
  timestamp: string;
  action: ActivityAction;
  entity: ActivityEntity;
  description: string;
}
