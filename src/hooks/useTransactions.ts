import { useState, useCallback } from 'react';
import { firestoreService } from '../services/firestoreService';
import { sqliteService } from '../services/sqliteService';
import { storageService } from '../services/storageService';
import { useAppStore } from '../store/appStore';
import { Transaction, Account } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const useTransactions = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user, addTransaction, updateTransaction, deleteTransaction, accounts } = useAppStore();
  
  const createTransaction = useCallback(async (
    transactionData: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt' | 'syncedAt'>
  ): Promise<Transaction> => {
    if (!user) throw new Error('User not authenticated');
    
    setLoading(true);
    setError(null);
    
    try {
      const newTransaction: Transaction = {
        ...transactionData,
        id: uuidv4(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      // Save to local DB
      await sqliteService.insertTransaction(newTransaction, true);
      
      // Update account balance
      const account = accounts.find(a => a.id === newTransaction.accountId);
      if (account) {
        const balanceChange = newTransaction.type === 'income' ? newTransaction.amount : -newTransaction.amount;
        await sqliteService.updateAccountBalance(account.id, account.balance + balanceChange);
      }
      
      // Save to cloud
      await firestoreService.createTransaction(user.id, newTransaction);
      await sqliteService.markTransactionSynced(newTransaction.id);
      
      addTransaction(newTransaction);
      return newTransaction;
    } catch (err: any) {
      setError(err.message || 'Failed to create transaction');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, addTransaction, accounts]);
  
  const editTransaction = useCallback(async (
    transactionId: string,
    updates: Partial<Transaction>
  ): Promise<void> => {
    if (!user) throw new Error('User not authenticated');
    
    setLoading(true);
    setError(null);
    
    try {
      const updatedTransaction = {
        ...updates,
        updatedAt: new Date(),
      };
      
      await sqliteService.insertTransaction({
        ...updates,
        id: transactionId,
      } as Transaction, true);
      
      await firestoreService.updateTransaction(user.id, transactionId, updatedTransaction);
      await sqliteService.markTransactionSynced(transactionId);
      
      updateTransaction({ ...updates, id: transactionId } as Transaction);
    } catch (err: any) {
      setError(err.message || 'Failed to update transaction');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, updateTransaction]);
  
  const removeTransaction = useCallback(async (transactionId: string): Promise<void> => {
    if (!user) throw new Error('User not authenticated');
    
    setLoading(true);
    setError(null);
    
    try {
      await sqliteService.markTransactionDeleted(transactionId);
      await firestoreService.deleteTransaction(user.id, transactionId);
      await sqliteService.markTransactionSynced(transactionId);
      
      deleteTransaction(transactionId);
    } catch (err: any) {
      setError(err.message || 'Failed to delete transaction');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, deleteTransaction]);
  
  const uploadReceipt = useCallback(async (
    transactionId: string,
    uri: string
  ): Promise<string> => {
    if (!user) throw new Error('User not authenticated');
    
    setLoading(true);
    setError(null);
    
    try {
      const downloadURL = await storageService.uploadReceipt(user.id, transactionId, uri);
      await editTransaction(transactionId, { receiptUrl: downloadURL });
      return downloadURL;
    } catch (err: any) {
      setError(err.message || 'Failed to upload receipt');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, editTransaction]);
  
  return {
    createTransaction,
    editTransaction,
    removeTransaction,
    uploadReceipt,
    loading,
    error,
  };
};
