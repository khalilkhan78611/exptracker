import { useMemo } from 'react';
import { useAppStore } from '../store/appStore';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval } from 'date-fns';
import { InsightData } from '../types';

export const useInsights = () => {
  const { transactions, categories, user } = useAppStore();
  
  const getWeeklyInsights = useMemo((): InsightData => {
    const now = new Date();
    const weekStart = startOfWeek(now);
    const weekEnd = endOfWeek(now);
    
    const weeklyTransactions = transactions.filter(t => 
      isWithinInterval(t.date, { start: weekStart, end: weekEnd })
    );
    
    return calculateInsights(weeklyTransactions, categories, 'week');
  }, [transactions, categories]);
  
  const getMonthlyInsights = useMemo((): InsightData => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    
    const monthlyTransactions = transactions.filter(t => 
      isWithinInterval(t.date, { start: monthStart, end: monthEnd })
    );
    
    return calculateInsights(monthlyTransactions, categories, 'month');
  }, [transactions, categories]);
  
  const getYearlyInsights = useMemo((): InsightData => {
    const now = new Date();
    const yearStart = startOfYear(now);
    const yearEnd = endOfYear(now);
    
    const yearlyTransactions = transactions.filter(t => 
      isWithinInterval(t.date, { start: yearStart, end: yearEnd })
    );
    
    return calculateInsights(yearlyTransactions, categories, 'year');
  }, [transactions, categories]);
  
  const getTotalBalance = useMemo(() => {
    return transactions.reduce((acc, t) => {
      if (t.type === 'income') return acc + t.amount;
      return acc - t.amount;
    }, 0);
  }, [transactions]);
  
  const getTopSpendingCategories = useMemo(() => {
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const categoryTotals: Record<string, number> = {};
    
    expenseTransactions.forEach(t => {
      categoryTotals[t.categoryId] = (categoryTotals[t.categoryId] || 0) + t.amount;
    });
    
    return Object.entries(categoryTotals)
      .map(([categoryId, amount]) => ({
        categoryId,
        categoryName: categories.find(c => c.id === categoryId)?.name || 'Unknown',
        amount,
        color: categories.find(c => c.id === categoryId)?.color || '#64748B',
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [transactions, categories]);
  
  return {
    weekly: getWeeklyInsights,
    monthly: getMonthlyInsights,
    yearly: getYearlyInsights,
    totalBalance: getTotalBalance,
    topSpendingCategories: getTopSpendingCategories,
    currency: user?.currency || 'USD',
  };
};

function calculateInsights(
  transactions: any[],
  categories: any[],
  period: string
): InsightData {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const categoryBreakdown: Record<string, { amount: number; category: any }> = {};
  
  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      if (!categoryBreakdown[t.categoryId]) {
        categoryBreakdown[t.categoryId] = {
          amount: 0,
          category: categories.find(c => c.id === t.categoryId),
        };
      }
      categoryBreakdown[t.categoryId].amount += t.amount;
    });
  
  const totalExpense = Object.values(categoryBreakdown).reduce((sum, c) => sum + c.amount, 0);
  
  const categoryData = Object.entries(categoryBreakdown)
    .map(([categoryId, data]) => ({
      categoryId,
      categoryName: data.category?.name || 'Unknown',
      amount: data.amount,
      percentage: totalExpense > 0 ? Math.round((data.amount / totalExpense) * 100) : 0,
      color: data.category?.color || '#64748B',
    }))
    .sort((a, b) => b.amount - a.amount);
  
  // Generate trend data
  const trend: { date: string; income: number; expense: number }[] = [];
  const dateMap = new Map<string, { income: number; expense: number }>();
  
  transactions.forEach(t => {
    const dateStr = t.date.toISOString().split('T')[0];
    if (!dateMap.has(dateStr)) {
      dateMap.set(dateStr, { income: 0, expense: 0 });
    }
    const data = dateMap.get(dateStr)!;
    if (t.type === 'income') {
      data.income += t.amount;
    } else {
      data.expense += t.amount;
    }
  });
  
  Array.from(dateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([date, data]) => {
      trend.push({ date, income: data.income, expense: data.expense });
    });
  
  return {
    period,
    totalIncome: income,
    totalExpense: expense,
    netBalance: income - expense,
    categoryBreakdown: categoryData,
    trend,
  };
}
