/**
 * Cloud sync layer – Supabase is source of truth when online + logged in.
 * Local IndexedDB remains cache for offline use.
 */
import { getSupabase } from '../lib/supabase';
import type { Customer, Transaction, AppSettings, BackupData } from '../types';
import {
  getAllCustomers,
  getAllTransactions,
  getSettings,
  importBackup
} from './db';

type CloudCustomer = {
  id: string;
  name: string;
  phone: string | null;
  notes: string | null;
  balance: number;
  created_at: string;
  updated_at: string;
};

type CloudTransaction = {
  id: string;
  type: string;
  amount: number;
  amount_npr: number;
  payment_method: string | null;
  customer_id: string | null;
  customer_name: string | null;
  description: string | null;
  date: string;
  created_at: string;
  related_transaction_id: string | null;
};

function toLocalCustomer(c: CloudCustomer): Customer {
  return {
    id: c.id,
    name: c.name,
    phone: c.phone || undefined,
    notes: c.notes || undefined,
    balance: Number(c.balance),
    createdAt: c.created_at,
    updatedAt: c.updated_at
  };
}

function toCloudCustomer(c: Customer): CloudCustomer {
  return {
    id: c.id,
    name: c.name,
    phone: c.phone ?? null,
    notes: c.notes ?? null,
    balance: c.balance,
    created_at: c.createdAt,
    updated_at: c.updatedAt
  };
}

function toLocalTx(t: CloudTransaction): Transaction {
  return {
    id: t.id,
    type: t.type as Transaction['type'],
    amount: Number(t.amount),
    amountNpr: Number(t.amount_npr),
    paymentMethod: (t.payment_method as Transaction['paymentMethod']) || undefined,
    customerId: t.customer_id || undefined,
    customerName: t.customer_name || undefined,
    description: t.description || undefined,
    date: t.date,
    createdAt: t.created_at,
    relatedTransactionId: t.related_transaction_id || undefined
  };
}

function toCloudTx(t: Transaction): CloudTransaction {
  return {
    id: t.id,
    type: t.type,
    amount: t.amount,
    amount_npr: t.amountNpr,
    payment_method: t.paymentMethod ?? null,
    customer_id: t.customerId ?? null,
    customer_name: t.customerName ?? null,
    description: t.description ?? null,
    date: t.date,
    created_at: t.createdAt,
    related_transaction_id: t.relatedTransactionId ?? null
  };
}

/** Pull everything from cloud and replace local IndexedDB */
export async function pullFromCloud(): Promise<void> {
  const supabase = getSupabase();

  const [custRes, txRes, setRes] = await Promise.all([
    supabase.from('customers').select('*'),
    supabase.from('transactions').select('*'),
    supabase.from('settings').select('*').eq('id', 'shop').maybeSingle()
  ]);

  if (custRes.error) throw new Error(custRes.error.message);
  if (txRes.error) throw new Error(txRes.error.message);

  const customers = (custRes.data as CloudCustomer[]).map(toLocalCustomer);
  const transactions = (txRes.data as CloudTransaction[]).map(toLocalTx);

  let settings: AppSettings = {
    language: 'en',
    shopName: 'PAAN PASAL',
    currency: 'NPR'
  };
  if (setRes.data) {
    settings = {
      language: (setRes.data.language as 'en' | 'ne') || 'en',
      shopName: setRes.data.shop_name || 'PAAN PASAL',
      currency: setRes.data.currency || 'NPR'
    };
  }

  const backup: BackupData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    customers,
    transactions,
    settings
  };

  await importBackup(backup, 'replace');
}

/** Push full local state to cloud (replace strategy for simplicity) */
export async function pushToCloud(): Promise<void> {
  const supabase = getSupabase();
  const [customers, transactions, settings] = await Promise.all([
    getAllCustomers(),
    getAllTransactions(),
    getSettings()
  ]);

  // Upsert customers
  if (customers.length > 0) {
    const { error } = await supabase
      .from('customers')
      .upsert(customers.map(toCloudCustomer), { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }

  // Upsert transactions
  if (transactions.length > 0) {
    const { error } = await supabase
      .from('transactions')
      .upsert(transactions.map(toCloudTx), { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }

  // Settings
  const { error: sErr } = await supabase.from('settings').upsert(
    {
      id: 'shop',
      language: settings.language,
      shop_name: settings.shopName,
      currency: settings.currency,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'id' }
  );
  if (sErr) throw new Error(sErr.message);
}

/** Upsert a single customer to cloud */
export async function cloudUpsertCustomer(c: Customer): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from('customers').upsert(toCloudCustomer(c), { onConflict: 'id' });
  if (error) throw new Error(error.message);
}

/** Upsert a single transaction to cloud */
export async function cloudUpsertTransaction(t: Transaction): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from('transactions').upsert(toCloudTx(t), { onConflict: 'id' });
  if (error) throw new Error(error.message);
}

/** Delete transaction from cloud */
export async function cloudDeleteTransaction(id: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/** Delete customer from cloud */
export async function cloudDeleteCustomer(id: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from('customers').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function cloudSaveSettings(settings: AppSettings): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from('settings').upsert(
    {
      id: 'shop',
      language: settings.language,
      shop_name: settings.shopName,
      currency: settings.currency,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'id' }
  );
  if (error) throw new Error(error.message);
}

/**
 * Safe first sync:
 * If cloud has no customers or transactions, upload local data first.
 * Otherwise, download cloud data.
 */
export async function syncCloudSafely(): Promise<void> {
  const supabase = getSupabase();

  const [cloudCustomers, cloudTransactions, localCustomers, localTransactions] =
    await Promise.all([
      supabase.from('customers').select('id', { count: 'exact', head: true }),
      supabase.from('transactions').select('id', { count: 'exact', head: true }),
      getAllCustomers(),
      getAllTransactions()
    ]);

  if (cloudCustomers.error) {
    throw new Error(cloudCustomers.error.message);
  }

  if (cloudTransactions.error) {
    throw new Error(cloudTransactions.error.message);
  }

  const cloudIsEmpty =
    (cloudCustomers.count ?? 0) === 0 &&
    (cloudTransactions.count ?? 0) === 0;

  const localHasData =
    localCustomers.length > 0 || localTransactions.length > 0;

  // First migration: preserve and upload existing local records.
  if (cloudIsEmpty && localHasData) {
    await pushToCloud();
  }

  // After migration, load cloud data into local IndexedDB.
  await pullFromCloud();
}