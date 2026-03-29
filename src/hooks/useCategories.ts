import { useState, useCallback } from 'react';
import { firestoreService } from '../services/firestoreService';
import { sqliteService } from '../services/sqliteService';
import { useAppStore } from '../store/appStore';
import { Category } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const useCategories = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user, addCategory, updateCategory, deleteCategory } = useAppStore();
  
  const createCategory = useCallback(async (
    categoryData: Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'syncedAt'>
  ): Promise<Category> => {
    if (!user) throw new Error('User not authenticated');
    
    setLoading(true);
    setError(null);
    
    try {
      const newCategory: Category = {
        ...categoryData,
        id: uuidv4(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      await sqliteService.insertCategory(newCategory, true);
      await firestoreService.createCategory(user.id, newCategory);
      
      addCategory(newCategory);
      return newCategory;
    } catch (err: any) {
      setError(err.message || 'Failed to create category');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, addCategory]);
  
  const editCategory = useCallback(async (
    categoryId: string,
    updates: Partial<Category>
  ): Promise<void> => {
    if (!user) throw new Error('User not authenticated');
    
    setLoading(true);
    setError(null);
    
    try {
      await firestoreService.updateCategory(user.id, categoryId, updates);
      
      const updatedCategory = { ...updates, id: categoryId } as Category;
      await sqliteService.insertCategory(updatedCategory, false);
      
      updateCategory(updatedCategory);
    } catch (err: any) {
      setError(err.message || 'Failed to update category');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, updateCategory]);
  
  const removeCategory = useCallback(async (categoryId: string): Promise<void> => {
    if (!user) throw new Error('User not authenticated');
    
    setLoading(true);
    setError(null);
    
    try {
      await firestoreService.deleteCategory(user.id, categoryId);
      deleteCategory(categoryId);
    } catch (err: any) {
      setError(err.message || 'Failed to delete category');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, deleteCategory]);
  
  return {
    createCategory,
    editCategory,
    removeCategory,
    loading,
    error,
  };
};
