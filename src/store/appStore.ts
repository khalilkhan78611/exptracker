import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, Account, Category, Transaction, Budget, Currency, AppState } from '../types';

interface AppStore extends AppState {
  // Actions
  setUser: (user: UserProfile | null) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  setLoading: (isLoading: boolean) => void;
  setOnboardingComplete: (completed: boolean) => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  
  // Data
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  selectedCurrency: Currency | null;
  
  // Data Actions
  setAccounts: (accounts: Account[]) => void;
  addAccount: (account: Account) => void;
  updateAccount: (account: Account) => void;
  deleteAccount: (accountId: string) => void;
  
  setCategories: (categories: Category[]) => void;
  addCategory: (category: Category) => void;
  updateCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => void;
  
  setTransactions: (transactions: Transaction[]) => void;
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (transaction: Transaction) => void;
  deleteTransaction: (transactionId: string) => void;
  
  setBudgets: (budgets: Budget[]) => void;
  addBudget: (budget: Budget) => void;
  updateBudget: (budget: Budget) => void;
  deleteBudget: (budgetId: string) => void;
  
  setSelectedCurrency: (currency: Currency | null) => void;
  
  // Reset
  reset: () => void;
}

const initialState: AppState = {
  isLoading: true,
  isAuthenticated: false,
  user: null,
  hasCompletedOnboarding: false,
};

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      accounts: [],
      categories: [],
      transactions: [],
      budgets: [],
      selectedCurrency: null,
      
      setUser: (user) => set({ user }),
      setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      setLoading: (isLoading) => set({ isLoading }),
      setOnboardingComplete: (completed) => set({ hasCompletedOnboarding: completed }),
      
      updateUserProfile: (updates) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...updates, updatedAt: new Date() } });
        }
      },
      
      setAccounts: (accounts) => set({ accounts }),
      addAccount: (account) => set((state) => ({ accounts: [...state.accounts, account] })),
      updateAccount: (account) => set((state) => ({
        accounts: state.accounts.map((a) => (a.id === account.id ? account : a))
      })),
      deleteAccount: (accountId) => set((state) => ({
        accounts: state.accounts.filter((a) => a.id !== accountId)
      })),
      
      setCategories: (categories) => set({ categories }),
      addCategory: (category) => set((state) => ({ categories: [...state.categories, category] })),
      updateCategory: (category) => set((state) => ({
        categories: state.categories.map((c) => (c.id === category.id ? category : c))
      })),
      deleteCategory: (categoryId) => set((state) => ({
        categories: state.categories.filter((c) => c.id !== categoryId)
      })),
      
      setTransactions: (transactions) => set({ transactions }),
      addTransaction: (transaction) => set((state) => ({ 
        transactions: [transaction, ...state.transactions] 
      })),
      updateTransaction: (transaction) => set((state) => ({
        transactions: state.transactions.map((t) => (t.id === transaction.id ? transaction : t))
      })),
      deleteTransaction: (transactionId) => set((state) => ({
        transactions: state.transactions.filter((t) => t.id !== transactionId)
      })),
      
      setBudgets: (budgets) => set({ budgets }),
      addBudget: (budget) => set((state) => ({ budgets: [...state.budgets, budget] })),
      updateBudget: (budget) => set((state) => ({
        budgets: state.budgets.map((b) => (b.id === budget.id ? budget : b))
      })),
      deleteBudget: (budgetId) => set((state) => ({
        budgets: state.budgets.filter((b) => b.id !== budgetId)
      })),
      
      setSelectedCurrency: (currency) => set({ selectedCurrency: currency }),
      
      reset: () => set({
        ...initialState,
        accounts: [],
        categories: [],
        transactions: [],
        budgets: [],
        selectedCurrency: null,
      }),
    }),
    {
      name: 'expense-tracker-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        selectedCurrency: state.selectedCurrency,
      }),
    }
  )
);
