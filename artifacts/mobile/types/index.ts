export interface Project {
  id: string;
  name: string;
  numUnits: number;
  location: string;
  startDate: string;
  createdAt: string;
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
}

export interface Investor {
  id: string;
  projectId: string;
  name: string;
  amount: number;
  date: string;
  note?: string;
  proofUri?: string;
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
