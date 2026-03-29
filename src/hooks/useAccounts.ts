import { useState, useCallback } from 'react';
import { firestoreService } from '../services/firestoreService';
import { sqliteService } from '../services/sqliteService';
import { useAppStore } from '../store/appStore';
import { Account } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const useAccounts = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user, addAccount, updateAccount, deleteAccount } = useAppStore();
  
  const createAccount = useCallback(async (
    accountData: Omit<Account, 'id' | 'createdAt' | 'updatedAt' | 'syncedAt'>
  ): Promise<Account> => {
    if (!user) throw new Error('User not authenticated');
    
    setLoading(true);
    setError(null);
    
    try {
      const newAccount: Account = {
        ...accountData,
        id: uuidv4(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      await sqliteService.insertAccount(newAccount, true);
      await firestoreService.createAccount(user.id, newAccount);
      
      addAccount(newAccount);
      return newAccount;
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, addAccount]);
  
  const editAccount = useCallback(async (
    accountId: string,
    updates: Partial<Account>
  ): Promise<void> => {
    if (!user) throw new Error('User not authenticated');
    
    setLoading(true);
    setError(null);
    
    try {
      await firestoreService.updateAccount(user.id, accountId, updates);
      
      const updatedAccount = { ...updates, id: accountId } as Account;
      await sqliteService.insertAccount(updatedAccount, false);
      
      updateAccount(updatedAccount);
    } catch (err: any) {
      setError(err.message || 'Failed to update account');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, updateAccount]);
  
  const removeAccount = useCallback(async (accountId: string): Promise<void> => {
    if (!user) throw new Error('User not authenticated');
    
    setLoading(true);
    setError(null);
    
    try {
      await firestoreService.deleteAccount(user.id, accountId);
      await sqliteService.insertAccount({ id: accountId, isArchived: true } as Account, false);
      
      deleteAccount(accountId);
    } catch (err: any) {
      setError(err.message || 'Failed to delete account');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, deleteAccount]);
  
  return {
    createAccount,
    editAccount,
    removeAccount,
    loading,
    error,
  };
};
