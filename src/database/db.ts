import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type { Customer, Transaction, AppSettings, BackupData } from '../types';
import { generateId } from '../utils/id';
import { toNpr, addPaisa, subPaisa } from '../utils/money';
import { todayIso } from '../utils/date';
import { isSupabaseConfigured } from '../lib/supabase';

/** Fire-and-forget cloud sync when online + configured */
async function tryCloudUpsertCustomer(c: Customer): Promise<void> {
  if (!isSupabaseConfigured || !navigator.onLine) return;
  try {
    const { cloudUpsertCustomer } = await import('./cloud');
    await cloudUpsertCustomer(c);
  } catch (e) {
    console.warn('Cloud customer sync failed', e);
  }
}

async function tryCloudUpsertTx(t: Transaction): Promise<void> {
  if (!isSupabaseConfigured || !navigator.onLine) return;
  try {
    const { cloudUpsertTransaction } = await import('./cloud');
    await cloudUpsertTransaction(t);
  } catch (e) {
    console.warn('Cloud transaction sync failed', e);
  }
}

async function tryCloudDeleteTx(id: string): Promise<void> {
  if (!isSupabaseConfigured || !navigator.onLine) return;
  try {
    const { cloudDeleteTransaction } = await import('./cloud');
    await cloudDeleteTransaction(id);
  } catch (e) {
    console.warn('Cloud delete tx failed', e);
  }
}

async function tryCloudDeleteCustomer(id: string): Promise<void> {
  if (!isSupabaseConfigured || !navigator.onLine) return;
  try {
    const { cloudDeleteCustomer } = await import('./cloud');
    await cloudDeleteCustomer(id);
  } catch (e) {
    console.warn('Cloud delete customer failed', e);
  }
}


interface PaanPasalDB extends DBSchema {
  customers: {
    key: string;
    value: Customer;
    indexes: { 'by-name': string };
  };
  transactions: {
    key: string;
    value: Transaction;
    indexes: { 'by-date': string; 'by-customer': string; 'by-type': string };
  };
  settings: {
    key: string;
    value: AppSettings;
  };
  meta: {
    key: string;
    value: { key: string; value: string };
  };
}

const DB_NAME = 'paan-pasal-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<PaanPasalDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<PaanPasalDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PaanPasalDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Customers
        if (!db.objectStoreNames.contains('customers')) {
          const cs = db.createObjectStore('customers', { keyPath: 'id' });
          cs.createIndex('by-name', 'name');
        }
        // Transactions
        if (!db.objectStoreNames.contains('transactions')) {
          const ts = db.createObjectStore('transactions', { keyPath: 'id' });
          ts.createIndex('by-date', 'date');
          ts.createIndex('by-customer', 'customerId');
          ts.createIndex('by-type', 'type');
        }
        // Settings
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' as never });
        }
        // Meta (for schema version etc.)
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' });
        }
      }
    });
  }
  return dbPromise;
}

// ─── Settings ───────────────────────────────────────────────

const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  shopName: 'PAAN PASAL',
  currency: 'NPR'
};

export async function getSettings(): Promise<AppSettings> {
  const db = await getDB();
  // We store settings under a fixed key using a wrapper
  const row = await db.get('meta', 'settings');
  if (row && row.value) {
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(row.value) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }
  return DEFAULT_SETTINGS;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDB();
  await db.put('meta', { key: 'settings', value: JSON.stringify(settings) });
}

// ─── Customers ──────────────────────────────────────────────

export async function getAllCustomers(): Promise<Customer[]> {
  const db = await getDB();
  const list = await db.getAll('customers');
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCustomer(id: string): Promise<Customer | undefined> {
  const db = await getDB();
  return db.get('customers', id);
}

export async function addCustomer(data: {
  name: string;
  phone?: string;
  notes?: string;
}): Promise<Customer> {
  const db = await getDB();
  const now = new Date().toISOString();
  const customer: Customer = {
    id: generateId(),
    name: data.name.trim(),
    phone: data.phone?.trim() || undefined,
    notes: data.notes?.trim() || undefined,
    balance: 0,
    createdAt: now,
    updatedAt: now
  };
  await db.put('customers', customer);
  await tryCloudUpsertCustomer(customer);
  return customer;
}

export async function updateCustomer(id: string, data: Partial<Pick<Customer, 'name' | 'phone' | 'notes'>>): Promise<Customer | null> {
  const db = await getDB();
  const existing = await db.get('customers', id);
  if (!existing) return null;
  const updated: Customer = {
    ...existing,
    ...data,
    name: data.name?.trim() ?? existing.name,
    phone: data.phone !== undefined ? (data.phone.trim() || undefined) : existing.phone,
    notes: data.notes !== undefined ? (data.notes.trim() || undefined) : existing.notes,
    updatedAt: new Date().toISOString()
  };
  await db.put('customers', updated);
  await tryCloudUpsertCustomer(updated);
  return updated;
}

export async function deleteCustomer(id: string): Promise<boolean> {
  const db = await getDB();
  const existing = await db.get('customers', id);
  if (!existing) return false;
  // Prevent delete if balance != 0
  if (existing.balance !== 0) return false;
  await db.delete('customers', id);
  await tryCloudDeleteCustomer(id);
  return true;
}

/** Recalculate customer balance from all related transactions (source of truth) */
export async function recalculateCustomerBalance(customerId: string): Promise<number> {
  const db = await getDB();
  const all = await db.getAllFromIndex('transactions', 'by-customer', customerId);
  let balance = 0;
  for (const t of all) {
    if (t.type === 'credit') {
      balance = addPaisa(balance, t.amount);
    } else if (t.type === 'payment') {
      balance = subPaisa(balance, t.amount);
    }
  }
  const customer = await db.get('customers', customerId);
  if (customer) {
    customer.balance = balance;
    customer.updatedAt = new Date().toISOString();
    await db.put('customers', customer);
  }
  return balance;
}

// ─── Transactions ───────────────────────────────────────────

export async function getAllTransactions(): Promise<Transaction[]> {
  const db = await getDB();
  const list = await db.getAll('transactions');
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getTransactionsByDate(date: string): Promise<Transaction[]> {
  const db = await getDB();
  const list = await db.getAllFromIndex('transactions', 'by-date', date);
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getTransactionsByCustomer(customerId: string): Promise<Transaction[]> {
  const db = await getDB();
  const list = await db.getAllFromIndex('transactions', 'by-customer', customerId);
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Record a cash (or digital) sale – no customer balance impact.
 */
export async function recordSale(data: {
  amountPaisa: number;
  paymentMethod: import('../types').PaymentMethod;
  description?: string;
  date?: string;
}): Promise<Transaction> {
  if (data.amountPaisa <= 0) throw new Error('Amount must be positive');
  const db = await getDB();
  const now = new Date().toISOString();
  const tx: Transaction = {
    id: generateId(),
    type: 'sale',
    amount: data.amountPaisa,
    amountNpr: toNpr(data.amountPaisa),
    paymentMethod: data.paymentMethod,
    description: data.description?.trim() || undefined,
    date: data.date || todayIso(),
    createdAt: now
  };
  await db.put('transactions', tx);
  await tryCloudUpsertTx(tx);
  return tx;
}

/**
 * Record credit (udhaar) sale against a customer.
 */
export async function recordCredit(data: {
  amountPaisa: number;
  customerId: string;
  description?: string;
  date?: string;
}): Promise<Transaction> {
  if (data.amountPaisa <= 0) throw new Error('Amount must be positive');
  const db = await getDB();
  const customer = await db.get('customers', data.customerId);
  if (!customer) throw new Error('Customer not found');

  const now = new Date().toISOString();
  const tx: Transaction = {
    id: generateId(),
    type: 'credit',
    amount: data.amountPaisa,
    amountNpr: toNpr(data.amountPaisa),
    customerId: data.customerId,
    customerName: customer.name,
    description: data.description?.trim() || undefined,
    date: data.date || todayIso(),
    createdAt: now
  };
  await db.put('transactions', tx);

  // Update balance
  customer.balance = addPaisa(customer.balance, data.amountPaisa);
  customer.updatedAt = now;
  await db.put('customers', customer);
  await tryCloudUpsertTx(tx);
  await tryCloudUpsertCustomer(customer);

  return tx;
}

/**
 * Record a payment received from a customer (reduces udhaar).
 */
export async function recordPayment(data: {
  amountPaisa: number;
  customerId: string;
  paymentMethod?: import('../types').PaymentMethod;
  description?: string;
  date?: string;
}): Promise<Transaction> {
  if (data.amountPaisa <= 0) throw new Error('Amount must be positive');
  const db = await getDB();
  const customer = await db.get('customers', data.customerId);
  if (!customer) throw new Error('Customer not found');

  const now = new Date().toISOString();
  const tx: Transaction = {
    id: generateId(),
    type: 'payment',
    amount: data.amountPaisa,
    amountNpr: toNpr(data.amountPaisa),
    customerId: data.customerId,
    customerName: customer.name,
    paymentMethod: data.paymentMethod || 'cash',
    description: data.description?.trim() || undefined,
    date: data.date || todayIso(),
    createdAt: now
  };
  await db.put('transactions', tx);

  // Update balance (can go negative if overpaid – allowed)
  customer.balance = subPaisa(customer.balance, data.amountPaisa);
  customer.updatedAt = now;
  await db.put('customers', customer);
  await tryCloudUpsertTx(tx);
  await tryCloudUpsertCustomer(customer);

  return tx;
}

export async function deleteTransaction(id: string): Promise<boolean> {
  const db = await getDB();
  const tx = await db.get('transactions', id);
  if (!tx) return false;

  // Reverse balance impact
  if (tx.customerId && (tx.type === 'credit' || tx.type === 'payment')) {
    const customer = await db.get('customers', tx.customerId);
    if (customer) {
      if (tx.type === 'credit') {
        customer.balance = subPaisa(customer.balance, tx.amount);
      } else {
        customer.balance = addPaisa(customer.balance, tx.amount);
      }
      customer.updatedAt = new Date().toISOString();
      await db.put('customers', customer);
    }
  }

  await db.delete('transactions', id);
  await tryCloudDeleteTx(id);
  return true;
}

// ─── Aggregates ─────────────────────────────────────────────

export async function getTodaySummary(): Promise<{
  totalSales: number; // paisa – cash + credit sales
  cashReceived: number; // paisa – cash sales + payments
  totalUdhaar: number; // paisa – sum of all customer balances
  creditSales: number;
  paymentsReceived: number;
  transactionCount: number;
}> {
  const today = todayIso();
  const txs = await getTransactionsByDate(today);
  let cashSales = 0;
  let creditSales = 0;
  let payments = 0;

  for (const t of txs) {
    if (t.type === 'sale') cashSales = addPaisa(cashSales, t.amount);
    else if (t.type === 'credit') creditSales = addPaisa(creditSales, t.amount);
    else if (t.type === 'payment') payments = addPaisa(payments, t.amount);
  }

  const customers = await getAllCustomers();
  const totalUdhaar = customers.reduce((sum, c) => addPaisa(sum, Math.max(0, c.balance)), 0);

  return {
    totalSales: addPaisa(cashSales, creditSales),
    cashReceived: addPaisa(cashSales, payments),
    totalUdhaar,
    creditSales,
    paymentsReceived: payments,
    transactionCount: txs.length
  };
}

export async function getPeriodSummary(startDate: string, endDate: string): Promise<{
  totalSales: number;
  cashSales: number;
  creditSales: number;
  paymentsReceived: number;
  transactionCount: number;
}> {
  const all = await getAllTransactions();
  let cashSales = 0;
  let creditSales = 0;
  let payments = 0;
  let count = 0;

  for (const t of all) {
    if (t.date >= startDate && t.date <= endDate) {
      count++;
      if (t.type === 'sale') cashSales = addPaisa(cashSales, t.amount);
      else if (t.type === 'credit') creditSales = addPaisa(creditSales, t.amount);
      else if (t.type === 'payment') payments = addPaisa(payments, t.amount);
    }
  }

  return {
    totalSales: addPaisa(cashSales, creditSales),
    cashSales,
    creditSales,
    paymentsReceived: payments,
    transactionCount: count
  };
}

// ─── Backup / Restore ───────────────────────────────────────

export async function exportBackup(): Promise<BackupData> {
  const customers = await getAllCustomers();
  const transactions = await getAllTransactions();
  const settings = await getSettings();
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    customers,
    transactions,
    settings
  };
}

export async function importBackup(data: BackupData, mode: 'replace' | 'merge' = 'replace'): Promise<void> {
  if (!data || data.version !== 1) throw new Error('Unsupported backup version');
  const db = await getDB();

  if (mode === 'replace') {
    // Clear existing
    const allCust = await db.getAllKeys('customers');
    for (const k of allCust) await db.delete('customers', k);
    const allTx = await db.getAllKeys('transactions');
    for (const k of allTx) await db.delete('transactions', k);
  }

  for (const c of data.customers) {
    await db.put('customers', c);
  }
  for (const t of data.transactions) {
    await db.put('transactions', t);
  }
  if (data.settings) {
    await saveSettings(data.settings);
  }
}

export async function exportCsv(): Promise<string> {
  const txs = await getAllTransactions();
  const header = 'id,type,amount_npr,payment_method,customer_id,customer_name,description,date,created_at';
  const rows = txs.map(t =>
    [
      t.id,
      t.type,
      t.amountNpr.toFixed(2),
      t.paymentMethod || '',
      t.customerId || '',
      t.customerName ? `"${t.customerName.replace(/"/g, '""')}"` : '',
      t.description ? `"${t.description.replace(/"/g, '""')}"` : '',
      t.date,
      t.createdAt
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

// ─── Clear all data (for testing) ───────────────────────────

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  const allCust = await db.getAllKeys('customers');
  for (const k of allCust) await db.delete('customers', k);
  const allTx = await db.getAllKeys('transactions');
  for (const k of allTx) await db.delete('transactions', k);
}
