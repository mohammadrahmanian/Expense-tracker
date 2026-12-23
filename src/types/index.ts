export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt?: Date;
}

export type AuthResponse = { user: User };

export interface Category {
  id: string;
  name: string;
  color: string;
  type: "INCOME" | "EXPENSE";
  /** Lucide icon name, e.g. "utensils" */
  icon?: string;
  parentId?: string | null;
  /** Budget amount in account currency */
  budgetAmount?: number | null;
  /** How often the budget applies (API may add more values later) */
  budgetPeriod?: "MONTHLY" | null;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  date: Date;
  categoryId: string;
  category?: Category;
  userId: string;
  description?: string;
  isRecurring?: boolean;
  recurrenceFrequency?: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";
  createdAt: Date;
  updatedAt: Date;
}

export interface Budget {
  id: string;
  categoryId: string;
  category?: Category;
  amount: number;
  period: "monthly" | "yearly";
  userId: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isInitializingAuth: boolean;
}

export interface DashboardStats {
  totalIncome: number;
  totalExpenses: number;
  currentBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySaving: number;
  /** Prior month total income; when set, UI can show MoM % on dashboard income card */
  previousMonthIncome?: number;
  /** Prior month total expenses; when set, UI can show MoM % on dashboard expenses card */
  previousMonthExpenses?: number;
  /** Prior month savings; when set, UI can show MoM % on dashboard savings card */
  previousMonthSaving?: number;
}

export interface CategorySpending {
  categoryId: string;
  categoryName: string;
  amount: number;
  color: string;
  percentage: number;
  transactionCount?: number;
}

export interface MonthlyData {
  month: string;
  monthLabel?: string;
  income: {
    total: number;
    categories: { [categoryId: string]: number };
  };
  expenses: {
    total: number;
    categories: { [categoryId: string]: number };
  };
  savings: number;
}

export interface ReportsResponse {
  summary: {
    totalIncome: number;
    totalExpenses: number;
    netSavings: number;
  };
  monthlyData: MonthlyData[];
  categoryBreakdown: {
    expenses: CategorySpending[];
    income: CategorySpending[];
  };
}

export interface OAuthConsentInfo {
  clientName: string | null;
  scope: string | null;
}

export interface OAuthDecisionResponse {
  redirect_to: string;
}

export interface RecurringTransaction {
  id: string;
  title: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  date: string;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  description?: string;
  nextOccurrence: string;
  categoryId: string;
  category?: Category;
  recurrenceFrequency: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";
}

export type RecurringStatus = "active" | "paused" | "ended";
