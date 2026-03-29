export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
  syncedAt?: Date;
}

export interface Account {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'wallet' | 'credit' | 'savings' | 'other';
  icon: string;
  color: string;
  balance: number;
  currency: string;
  note?: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
  syncedAt?: Date;
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  category?: Category;
  accountId: string;
  account?: Account;
  note?: string;
  date: Date;
  receiptUrl?: string;
  isRecurring: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  createdAt: Date;
  updatedAt: Date;
  syncedAt?: Date;
  isDeleted: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  currency: string;
  language: string;
  theme: 'light' | 'dark' | 'system';
  monthlyBudget?: number;
  notificationsEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Budget {
  id: string;
  categoryId?: string;
  amount: number;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate?: Date;
  alertThreshold: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface InsightData {
  period: string;
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  categoryBreakdown: {
    categoryId: string;
    categoryName: string;
    amount: number;
    percentage: number;
    color: string;
  }[];
  trend: {
    date: string;
    income: number;
    expense: number;
  }[];
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag: string;
}

export type NavigationTab = 'Home' | 'Transactions' | 'Insights' | 'Profile';

export interface AppState {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: UserProfile | null;
  hasCompletedOnboarding: boolean;
}
