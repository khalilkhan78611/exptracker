import { v4 as uuidv4 } from 'uuid';
import { sqliteService } from '../services/sqliteService';
import { DEFAULT_CATEGORIES } from '../constants';
import { Category } from '../types';

export async function createDefaultCategories(): Promise<void> {
  const now = new Date();
  
  for (const category of DEFAULT_CATEGORIES) {
    const newCategory: Category = {
      id: uuidv4(),
      name: category.name,
      icon: category.icon,
      color: category.color,
      type: category.type,
      isDefault: category.isDefault,
      createdAt: now,
      updatedAt: now,
    };
    
    await sqliteService.insertCategory(newCategory, false);
  }
}
