import * as SQLite from 'expo-sqlite';
import { Account, Category, Transaction, Budget } from '../types';

class SQLiteService {
  private db: SQLite.SQLiteDatabase | null = null;
  
  async init(): Promise<void> {
    this.db = await SQLite.openDatabaseAsync('expense_tracker.db');
    await this.createTables();
  }
  
  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.execAsync(`
      PRAGMA journal_mode = WAL;
      
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        balance REAL DEFAULT 0,
        currency TEXT NOT NULL,
        note TEXT,
        is_archived INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        synced_at INTEGER,
        is_dirty INTEGER DEFAULT 0
      );
      
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        type TEXT NOT NULL,
        is_default INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        synced_at INTEGER,
        is_dirty INTEGER DEFAULT 0
      );
      
      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL,
        category_id TEXT NOT NULL,
        account_id TEXT NOT NULL,
        note TEXT,
        date INTEGER NOT NULL,
        receipt_url TEXT,
        is_recurring INTEGER DEFAULT 0,
        recurring_frequency TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        synced_at INTEGER,
        is_deleted INTEGER DEFAULT 0,
        is_dirty INTEGER DEFAULT 0,
        FOREIGN KEY (category_id) REFERENCES categories(id),
        FOREIGN KEY (account_id) REFERENCES accounts(id)
      );
      
      CREATE TABLE IF NOT EXISTS budgets (
        id TEXT PRIMARY KEY NOT NULL,
        category_id TEXT,
        amount REAL NOT NULL,
        period TEXT NOT NULL,
        start_date INTEGER NOT NULL,
        end_date INTEGER,
        alert_threshold INTEGER NOT NULL,
        is_active INTEGER DEFAULT 1,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        synced_at INTEGER,
        is_dirty INTEGER DEFAULT 0
      );
      
      CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
      CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);
      CREATE INDEX IF NOT EXISTS idx_transactions_account ON transactions(account_id);
      CREATE INDEX IF NOT EXISTS idx_dirty_accounts ON accounts(is_dirty);
      CREATE INDEX IF NOT EXISTS idx_dirty_categories ON categories(is_dirty);
      CREATE INDEX IF NOT EXISTS idx_dirty_transactions ON transactions(is_dirty);
    `);
  }
  
  // Accounts
  async getAccounts(): Promise<Account[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const rows = await this.db.getAllAsync<any>(
      'SELECT * FROM accounts WHERE is_archived = 0 ORDER BY created_at DESC'
    );
    
    return rows.map(row => this.mapRowToAccount(row));
  }
  
  async insertAccount(account: Account, dirty: boolean = true): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.runAsync(
      `INSERT OR REPLACE INTO accounts 
       (id, name, type, icon, color, balance, currency, note, is_archived, created_at, updated_at, synced_at, is_dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      account.id,
      account.name,
      account.type,
      account.icon,
      account.color,
      account.balance,
      account.currency,
      account.note || null,
      account.isArchived ? 1 : 0,
      account.createdAt.getTime(),
      account.updatedAt.getTime(),
      account.syncedAt?.getTime() || null,
      dirty ? 1 : 0
    );
  }
  
  async updateAccountBalance(accountId: string, newBalance: number): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.runAsync(
      `UPDATE accounts SET balance = ?, updated_at = ?, is_dirty = 1 WHERE id = ?`,
      newBalance,
      Date.now(),
      accountId
    );
  }
  
  // Categories
  async getCategories(): Promise<Category[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const rows = await this.db.getAllAsync<any>(
      'SELECT * FROM categories ORDER BY created_at DESC'
    );
    
    return rows.map(row => this.mapRowToCategory(row));
  }
  
  async insertCategory(category: Category, dirty: boolean = true): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.runAsync(
      `INSERT OR REPLACE INTO categories 
       (id, name, icon, color, type, is_default, created_at, updated_at, synced_at, is_dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      category.id,
      category.name,
      category.icon,
      category.color,
      category.type,
      category.isDefault ? 1 : 0,
      category.createdAt.getTime(),
      category.updatedAt.getTime(),
      category.syncedAt?.getTime() || null,
      dirty ? 1 : 0
    );
  }
  
  // Transactions
  async getTransactions(limit?: number): Promise<Transaction[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    let query = 'SELECT * FROM transactions WHERE is_deleted = 0 ORDER BY date DESC';
    if (limit) {
      query += ` LIMIT ${limit}`;
    }
    
    const rows = await this.db.getAllAsync<any>(query);
    return rows.map(row => this.mapRowToTransaction(row));
  }
  
  async getTransactionsByDateRange(startDate: Date, endDate: Date): Promise<Transaction[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const rows = await this.db.getAllAsync<any>(
      `SELECT * FROM transactions 
       WHERE is_deleted = 0 
       AND date >= ? AND date <= ? 
       ORDER BY date DESC`,
      startDate.getTime(),
      endDate.getTime()
    );
    
    return rows.map(row => this.mapRowToTransaction(row));
  }
  
  async getTransactionsByCategory(categoryId: string): Promise<Transaction[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const rows = await this.db.getAllAsync<any>(
      `SELECT * FROM transactions 
       WHERE is_deleted = 0 AND category_id = ? 
       ORDER BY date DESC`,
      categoryId
    );
    
    return rows.map(row => this.mapRowToTransaction(row));
  }
  
  async getTransactionsByAccount(accountId: string): Promise<Transaction[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const rows = await this.db.getAllAsync<any>(
      `SELECT * FROM transactions 
       WHERE is_deleted = 0 AND account_id = ? 
       ORDER BY date DESC`,
      accountId
    );
    
    return rows.map(row => this.mapRowToTransaction(row));
  }
  
  async insertTransaction(transaction: Transaction, dirty: boolean = true): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.runAsync(
      `INSERT OR REPLACE INTO transactions 
       (id, amount, type, category_id, account_id, note, date, receipt_url, 
        is_recurring, recurring_frequency, created_at, updated_at, synced_at, is_deleted, is_dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      transaction.id,
      transaction.amount,
      transaction.type,
      transaction.categoryId,
      transaction.accountId,
      transaction.note || null,
      transaction.date.getTime(),
      transaction.receiptUrl || null,
      transaction.isRecurring ? 1 : 0,
      transaction.recurringFrequency || null,
      transaction.createdAt.getTime(),
      transaction.updatedAt.getTime(),
      transaction.syncedAt?.getTime() || null,
      transaction.isDeleted ? 1 : 0,
      dirty ? 1 : 0
    );
  }
  
  async markTransactionDeleted(transactionId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.runAsync(
      `UPDATE transactions SET is_deleted = 1, is_dirty = 1, updated_at = ? WHERE id = ?`,
      Date.now(),
      transactionId
    );
  }
  
  async getDirtyTransactions(): Promise<Transaction[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    const rows = await this.db.getAllAsync<any>(
      'SELECT * FROM transactions WHERE is_dirty = 1'
    );
    
    return rows.map(row => this.mapRowToTransaction(row));
  }
  
  async markTransactionSynced(transactionId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.runAsync(
      `UPDATE transactions SET is_dirty = 0, synced_at = ? WHERE id = ?`,
      Date.now(),
      transactionId
    );
  }
  
  // Sync operations
  async getAllDirtyData(): Promise<{ accounts: Account[]; categories: Category[]; transactions: Transaction[] }> {
    if (!this.db) throw new Error('Database not initialized');
    
    const [accountRows, categoryRows, transactionRows] = await Promise.all([
      this.db.getAllAsync<any>('SELECT * FROM accounts WHERE is_dirty = 1'),
      this.db.getAllAsync<any>('SELECT * FROM categories WHERE is_dirty = 1'),
      this.db.getAllAsync<any>('SELECT * FROM transactions WHERE is_dirty = 1'),
    ]);
    
    return {
      accounts: accountRows.map(row => this.mapRowToAccount(row)),
      categories: categoryRows.map(row => this.mapRowToCategory(row)),
      transactions: transactionRows.map(row => this.mapRowToTransaction(row)),
    };
  }
  
  async clearAllData(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    await this.db.runAsync('DELETE FROM transactions');
    await this.db.runAsync('DELETE FROM accounts');
    await this.db.runAsync('DELETE FROM categories');
    await this.db.runAsync('DELETE FROM budgets');
  }
  
  // Helper methods
  private mapRowToAccount(row: any): Account {
    return {
      id: row.id,
      name: row.name,
      type: row.type,
      icon: row.icon,
      color: row.color,
      balance: row.balance,
      currency: row.currency,
      note: row.note,
      isArchived: row.is_archived === 1,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      syncedAt: row.synced_at ? new Date(row.synced_at) : undefined,
    };
  }
  
  private mapRowToCategory(row: any): Category {
    return {
      id: row.id,
      name: row.name,
      icon: row.icon,
      color: row.color,
      type: row.type,
      isDefault: row.is_default === 1,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      syncedAt: row.synced_at ? new Date(row.synced_at) : undefined,
    };
  }
  
  private mapRowToTransaction(row: any): Transaction {
    return {
      id: row.id,
      amount: row.amount,
      type: row.type,
      categoryId: row.category_id,
      accountId: row.account_id,
      note: row.note,
      date: new Date(row.date),
      receiptUrl: row.receipt_url,
      isRecurring: row.is_recurring === 1,
      recurringFrequency: row.recurring_frequency,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      syncedAt: row.synced_at ? new Date(row.synced_at) : undefined,
      isDeleted: row.is_deleted === 1,
    };
  }
}

export const sqliteService = new SQLiteService();
