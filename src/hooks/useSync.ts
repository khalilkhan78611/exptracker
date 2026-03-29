import { useEffect, useCallback } from 'react';
import { useAppStore } from '../store/appStore';
import { firestoreService } from '../services/firestoreService';
import { sqliteService } from '../services/sqliteService';
import { Account, Category, Transaction } from '../types';

export const useSync = () => {
  const { 
    user, 
    accounts, 
    categories, 
    transactions,
    setAccounts, 
    setCategories, 
    setTransactions,
    addAccount,
    addCategory,
    addTransaction,
  } = useAppStore();
  
  const syncFromCloud = useCallback(async () => {
    if (!user) return;
    
    try {
      // Sync accounts
      const cloudAccounts = await firestoreService.getAccounts(user.id);
      for (const account of cloudAccounts) {
        await sqliteService.insertAccount(account, false);
      }
      setAccounts(cloudAccounts);
      
      // Sync categories
      const cloudCategories = await firestoreService.getCategories(user.id);
      for (const category of cloudCategories) {
        await sqliteService.insertCategory(category, false);
      }
      setCategories(cloudCategories);
      
      // Sync transactions
      const cloudTransactions = await firestoreService.getTransactions(user.id);
      for (const transaction of cloudTransactions) {
        await sqliteService.insertTransaction(transaction, false);
      }
      setTransactions(cloudTransactions);
      
    } catch (error) {
      console.error('Sync from cloud error:', error);
    }
  }, [user, setAccounts, setCategories, setTransactions]);
  
  const syncToCloud = useCallback(async () => {
    if (!user) return;
    
    try {
      const dirtyData = await sqliteService.getAllDirtyData();
      
      // Sync dirty accounts
      for (const account of dirtyData.accounts) {
        await firestoreService.updateAccount(user.id, account.id, account);
      }
      
      // Sync dirty categories
      for (const category of dirtyData.categories) {
        await firestoreService.updateCategory(user.id, category.id, category);
      }
      
      // Sync dirty transactions
      for (const transaction of dirtyData.transactions) {
        if (transaction.isDeleted) {
          await firestoreService.permanentlyDeleteTransaction(user.id, transaction.id);
        } else {
          await firestoreService.updateTransaction(user.id, transaction.id, transaction);
        }
        await sqliteService.markTransactionSynced(transaction.id);
      }
      
    } catch (error) {
      console.error('Sync to cloud error:', error);
    }
  }, [user]);
  
  // Setup real-time listeners
  useEffect(() => {
    if (!user) return;
    
    const unsubscribers: (() => void)[] = [];
    
    // Listen to accounts changes
    const accountsUnsub = firestoreService.onAccountsChange(user.id, (updatedAccounts) => {
      setAccounts(updatedAccounts);
    });
    unsubscribers.push(accountsUnsub);
    
    // Listen to categories changes
    const categoriesUnsub = firestoreService.onCategoriesChange(user.id, (updatedCategories) => {
      setCategories(updatedCategories);
    });
    unsubscribers.push(categoriesUnsub);
    
    // Listen to transactions changes
    const transactionsUnsub = firestoreService.onTransactionsChange(user.id, (updatedTransactions) => {
      setTransactions(updatedTransactions);
    });
    unsubscribers.push(transactionsUnsub);
    
    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [user, setAccounts, setCategories, setTransactions]);
  
  // Initial sync from local DB
  useEffect(() => {
    const loadLocalData = async () => {
      try {
        await sqliteService.init();
        const localAccounts = await sqliteService.getAccounts();
        const localCategories = await sqliteService.getCategories();
        const localTransactions = await sqliteService.getTransactions();
        
        setAccounts(localAccounts);
        setCategories(localCategories);
        setTransactions(localTransactions);
      } catch (error) {
        console.error('Error loading local data:', error);
      }
    };
    
    loadLocalData();
  }, [setAccounts, setCategories, setTransactions]);
  
  return {
    syncFromCloud,
    syncToCloud,
  };
};
