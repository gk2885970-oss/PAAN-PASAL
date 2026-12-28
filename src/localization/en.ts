export const en = {
  appName: 'PAAN PASAL',
  dashboard: 'Dashboard',
  newSale: 'New Sale',
  khata: 'Customer Khata',
  receivePayment: 'Receive Payment',
  history: 'History',
  reports: 'Reports',
  settings: 'Settings',
  backup: 'Backup & Restore',

  // Dashboard
  todaysSales: "Today's Sales",
  cashReceived: 'Cash Received',
  totalUdhaar: 'Total Udhaar',
  creditSales: 'Credit Sales',
  paymentsToday: 'Payments Today',
  transactionsToday: 'Transactions Today',
  quickActions: 'Quick Actions',

  // Sale
  amount: 'Amount (Rs.)',
  paymentMethod: 'Payment Method',
  description: 'Description (optional)',
  saveSale: 'Save Sale',
  cash: 'Cash',
  esewa: 'eSewa',
  khalti: 'Khalti',
  bank: 'Bank',
  other: 'Other',
  saleSaved: 'Sale recorded successfully',

  // Khata
  customers: 'Customers',
  addCustomer: 'Add Customer',
  customerName: 'Customer Name',
  phone: 'Phone (optional)',
  notes: 'Notes (optional)',
  balance: 'Balance',
  owes: 'Owes',
  noCustomers: 'No customers yet',
  addCredit: 'Add Credit (Udhaar)',
  recordCredit: 'Record Credit',
  creditSaved: 'Credit recorded',
  viewKhata: 'View Khata',
  deleteCustomer: 'Delete',
  cannotDeleteWithBalance: 'Cannot delete customer with outstanding balance',

  // Payment
  selectCustomer: 'Select Customer',
  paymentAmount: 'Payment Amount',
  recordPayment: 'Record Payment',
  paymentSaved: 'Payment recorded',
  outstanding: 'Outstanding',

  // History
  search: 'Search...',
  filterAll: 'All',
  filterSales: 'Sales',
  filterCredit: 'Credit',
  filterPayments: 'Payments',
  noTransactions: 'No transactions found',
  type: 'Type',
  date: 'Date',
  delete: 'Delete',
  confirmDelete: 'Delete this transaction?',

  // Reports
  period: 'Period',
  today: 'Today',
  thisWeek: 'This Week',
  thisMonth: 'This Month',
  totalSales: 'Total Sales',
  cashSales: 'Cash Sales',
  paymentsReceived: 'Payments Received',
  transactionCount: 'Transactions',

  // Backup
  exportJson: 'Export Backup (JSON)',
  exportCsv: 'Export CSV',
  importJson: 'Import Backup',
  restoreWarning: 'Import will replace all current data. Continue?',
  backupSuccess: 'Backup exported',
  restoreSuccess: 'Data restored successfully',
  restoreFailed: 'Restore failed',

  // Settings
  language: 'Language',
  english: 'English',
  nepali: 'नेपाली',
  shopName: 'Shop Name',
  save: 'Save',
  settingsSaved: 'Settings saved',

  // Common
  cancel: 'Cancel',
  confirm: 'Confirm',
  back: 'Back',
  loading: 'Loading...',
  error: 'Something went wrong',
  required: 'Required',
  offline: 'Offline',
  online: 'Online',
  empty: '—',
  rs: 'Rs.',
  home: 'Home',
  more: 'More'
} as const;

export type TranslationKeys = {
  [K in keyof typeof en]: string;
};
