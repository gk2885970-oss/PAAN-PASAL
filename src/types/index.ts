export type PaymentMethod = 'cash' | 'esewa' | 'khalti' | 'bank' | 'other';

export type TransactionType = 'sale' | 'credit' | 'payment';

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  notes?: string;
  balance: number; // positive = customer owes us (udhaar)
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // always positive, stored in paisa (integer) for precision
  amountNpr: number; // display value in NPR (amount / 100)
  paymentMethod?: PaymentMethod;
  customerId?: string;
  customerName?: string;
  description?: string;
  date: string; // ISO date YYYY-MM-DD
  createdAt: string;
  // For payments: how much was applied to which credit
  relatedTransactionId?: string;
}

export interface DailySummary {
  date: string;
  totalSales: number;
  cashReceived: number;
  creditSales: number;
  paymentsReceived: number;
  transactionCount: number;
}

export interface AppSettings {
  language: 'en' | 'ne';
  shopName: string;
  currency: string;
}

export interface BackupData {
  version: number;
  exportedAt: string;
  customers: Customer[];
  transactions: Transaction[];
  settings: AppSettings;
}
