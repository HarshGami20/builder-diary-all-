export interface Project {
  id: string;
  name: string;
  numUnits: number;
  location: string;
  startDate: string;
  createdAt: string;
}

export interface Unit {
  id: string;
  projectId: string;
  title: string;
  price: number;
}

export interface Payment {
  id: string;
  unitId: string;
  amount: number;
  date: string;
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
