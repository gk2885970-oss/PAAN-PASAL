import { useState, useMemo } from 'react';
import { useApp } from '../hooks/useApp';
import { deleteTransaction } from '../database/db';
import { formatNpr } from '../utils/money';
import { formatDisplayDate, formatTime } from '../utils/date';
import Toast from '../components/Toast';
import type { TransactionType } from '../types';

export default function History() {
  const { t, transactions, refresh, settings } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<TransactionType | 'all'>('all');
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (filter !== 'all' && tx.type !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${tx.customerName || ''} ${tx.description || ''} ${tx.amountNpr} ${tx.paymentMethod || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, filter, search]);

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('confirmDelete'))) return;
    await deleteTransaction(id);
    await refresh();
    setToast(t('delete') + ' ✓');
  };

  const typeLabel = (type: TransactionType) => {
    if (type === 'sale') return t('filterSales');
    if (type === 'credit') return t('filterCredit');
    return t('filterPayments');
  };

  const typeColor = (type: TransactionType) => {
    if (type === 'sale') return 'bg-emerald-100 text-emerald-800';
    if (type === 'credit') return 'bg-amber-100 text-amber-800';
    return 'bg-blue-100 text-blue-800';
  };

  return (
    <div className="p-4 space-y-4">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <h2 className="text-xl font-bold text-primary-800">{t('history')}</h2>

      <input
        className="input-field"
        placeholder={t('search')}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="flex gap-2 overflow-x-auto hide-scrollbar">
        {(['all', 'sale', 'credit', 'payment'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium ${
              filter === f ? 'bg-primary-700 text-white' : 'bg-cream-200 text-primary-800'
            }`}
          >
            {f === 'all' ? t('filterAll') : f === 'sale' ? t('filterSales') : f === 'credit' ? t('filterCredit') : t('filterPayments')}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-gray-500 py-12">{t('noTransactions')}</p>
      ) : (
        <div className="space-y-2">
          {filtered.map((tx) => (
            <div key={tx.id} className="card">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${typeColor(tx.type)}`}>
                      {typeLabel(tx.type)}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatDisplayDate(tx.date, settings.language)} {formatTime(tx.createdAt)}
                    </span>
                  </div>
                  <p className="text-lg font-bold text-primary-900 mt-1">{formatNpr(tx.amount)}</p>
                  {tx.customerName && <p className="text-sm text-gray-600">{tx.customerName}</p>}
                  {tx.paymentMethod && <p className="text-xs text-gray-400">{t(tx.paymentMethod)}</p>}
                  {tx.description && <p className="text-sm text-gray-500 mt-0.5">{tx.description}</p>}
                </div>
                <button
                  onClick={() => handleDelete(tx.id)}
                  className="text-xs text-red-600 font-medium px-2 py-1 shrink-0"
                >
                  {t('delete')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
