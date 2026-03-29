import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  Timestamp,
  writeBatch,
  onSnapshot,
  QuerySnapshot,
  DocumentData
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Account, Category, Transaction, Budget, TransactionType } from '../types';

class FirestoreService {
  private accountsRef(userId: string) {
    return collection(db, 'users', userId, 'accounts');
  }
  
  private categoriesRef(userId: string) {
    return collection(db, 'users', userId, 'categories');
  }
  
  private transactionsRef(userId: string) {
    return collection(db, 'users', userId, 'transactions');
  }
  
  private budgetsRef(userId: string) {
    return collection(db, 'users', userId, 'budgets');
  }
  
  // Accounts
  async getAccounts(userId: string): Promise<Account[]> {
    const q = query(this.accountsRef(userId), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return this.mapSnapshotToAccounts(snapshot);
  }
  
  async createAccount(userId: string, account: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>): Promise<Account> {
    const docRef = await addDoc(this.accountsRef(userId), {
      ...account,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    return {
      ...account,
      id: docRef.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Account;
  }
  
  async updateAccount(userId: string, accountId: string, updates: Partial<Account>): Promise<void> {
    const docRef = doc(this.accountsRef(userId), accountId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }
  
  async deleteAccount(userId: string, accountId: string): Promise<void> {
    const docRef = doc(this.accountsRef(userId), accountId);
    await deleteDoc(docRef);
  }
  
  // Categories
  async getCategories(userId: string): Promise<Category[]> {
    const q = query(this.categoriesRef(userId), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return this.mapSnapshotToCategories(snapshot);
  }
  
  async createCategory(userId: string, category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    const docRef = await addDoc(this.categoriesRef(userId), {
      ...category,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    return {
      ...category,
      id: docRef.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Category;
  }
  
  async updateCategory(userId: string, categoryId: string, updates: Partial<Category>): Promise<void> {
    const docRef = doc(this.categoriesRef(userId), categoryId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }
  
  async deleteCategory(userId: string, categoryId: string): Promise<void> {
    const docRef = doc(this.categoriesRef(userId), categoryId);
    await deleteDoc(docRef);
  }
  
  // Transactions
  async getTransactions(userId: string, limit?: number): Promise<Transaction[]> {
    let q = query(this.transactionsRef(userId), orderBy('date', 'desc'));
    if (limit) {
      // Note: Firestore requires a composite index for orderBy + limit combination
      // When using this in production, create the index in Firebase Console
    }
    const snapshot = await getDocs(q);
    return this.mapSnapshotToTransactions(snapshot);
  }
  
  async getTransactionsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<Transaction[]> {
    const q = query(
      this.transactionsRef(userId),
      where('date', '>=', Timestamp.fromDate(startDate)),
      where('date', '<=', Timestamp.fromDate(endDate)),
      orderBy('date', 'desc')
    );
    const snapshot = await getDocs(q);
    return this.mapSnapshotToTransactions(snapshot);
  }
  
  async createTransaction(userId: string, transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction> {
    const docRef = await addDoc(this.transactionsRef(userId), {
      ...transaction,
      date: Timestamp.fromDate(transaction.date),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    return {
      ...transaction,
      id: docRef.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Transaction;
  }
  
  async updateTransaction(userId: string, transactionId: string, updates: Partial<Transaction>): Promise<void> {
    const docRef = doc(this.transactionsRef(userId), transactionId);
    const updateData: Record<string, any> = { ...updates, updatedAt: serverTimestamp() };
    
    if (updates.date) {
      updateData.date = Timestamp.fromDate(updates.date);
    }
    
    await updateDoc(docRef, updateData);
  }
  
  async deleteTransaction(userId: string, transactionId: string): Promise<void> {
    const docRef = doc(this.transactionsRef(userId), transactionId);
    await updateDoc(docRef, { isDeleted: true, updatedAt: serverTimestamp() });
  }
  
  async permanentlyDeleteTransaction(userId: string, transactionId: string): Promise<void> {
    const docRef = doc(this.transactionsRef(userId), transactionId);
    await deleteDoc(docRef);
  }
  
  // Batch operations for sync
  async batchCreateTransactions(userId: string, transactions: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<void> {
    const batch = writeBatch(db);
    
    transactions.forEach((transaction) => {
      const docRef = doc(this.transactionsRef(userId));
      batch.set(docRef, {
        ...transaction,
        date: Timestamp.fromDate(transaction.date),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    
    await batch.commit();
  }
  
  // Budgets
  async getBudgets(userId: string): Promise<Budget[]> {
    const q = query(this.budgetsRef(userId), where('isActive', '==', true));
    const snapshot = await getDocs(q);
    return this.mapSnapshotToBudgets(snapshot);
  }
  
  async createBudget(userId: string, budget: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>): Promise<Budget> {
    const docRef = await addDoc(this.budgetsRef(userId), {
      ...budget,
      startDate: Timestamp.fromDate(budget.startDate),
      endDate: budget.endDate ? Timestamp.fromDate(budget.endDate) : null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    return {
      ...budget,
      id: docRef.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Budget;
  }
  
  async updateBudget(userId: string, budgetId: string, updates: Partial<Budget>): Promise<void> {
    const docRef = doc(this.budgetsRef(userId), budgetId);
    const updateData: Record<string, any> = { ...updates, updatedAt: serverTimestamp() };
    
    if (updates.startDate) {
      updateData.startDate = Timestamp.fromDate(updates.startDate);
    }
    if (updates.endDate) {
      updateData.endDate = Timestamp.fromDate(updates.endDate);
    }
    
    await updateDoc(docRef, updateData);
  }
  
  async deleteBudget(userId: string, budgetId: string): Promise<void> {
    const docRef = doc(this.budgetsRef(userId), budgetId);
    await deleteDoc(docRef);
  }
  
  // Real-time listeners
  onTransactionsChange(userId: string, callback: (transactions: Transaction[]) => void) {
    const q = query(this.transactionsRef(userId), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      callback(this.mapSnapshotToTransactions(snapshot));
    });
  }
  
  onAccountsChange(userId: string, callback: (accounts: Account[]) => void) {
    const q = query(this.accountsRef(userId), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      callback(this.mapSnapshotToAccounts(snapshot));
    });
  }
  
  onCategoriesChange(userId: string, callback: (categories: Category[]) => void) {
    const q = query(this.categoriesRef(userId), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      callback(this.mapSnapshotToCategories(snapshot));
    });
  }
  
  // Helper methods
  private mapSnapshotToAccounts(snapshot: QuerySnapshot<DocumentData>): Account[] {
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as Account[];
  }
  
  private mapSnapshotToCategories(snapshot: QuerySnapshot<DocumentData>): Category[] {
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as Category[];
  }
  
  private mapSnapshotToTransactions(snapshot: QuerySnapshot<DocumentData>): Transaction[] {
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        date: data.date?.toDate() || new Date(),
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        syncedAt: new Date(),
      } as Transaction;
    }).filter((t) => !t.isDeleted);
  }
  
  private mapSnapshotToBudgets(snapshot: QuerySnapshot<DocumentData>): Budget[] {
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        startDate: data.startDate?.toDate() || new Date(),
        endDate: data.endDate?.toDate() || undefined,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Budget;
    });
  }
}

export const firestoreService = new FirestoreService();
