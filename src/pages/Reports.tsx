import { useState, useEffect } from 'react';
import { useApp } from '../hooks/useApp';
import { getPeriodSummary } from '../database/db';
import { getDateRange } from '../utils/date';
import { formatNpr } from '../utils/money';

type Period = 'today' | 'week' | 'month';

export default function Reports() {
  const { t } = useApp();
  const [period, setPeriod] = useState<Period>('today');
  const [summary, setSummary] = useState({
    totalSales: 0,
    cashSales: 0,
    creditSales: 0,
    paymentsReceived: 0,
    transactionCount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const range = getDateRange(period);
      const s = await getPeriodSummary(range.start, range.end);
      if (!cancelled) {
        setSummary(s);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [period]);

  const periods: { key: Period; label: string }[] = [
    { key: 'today', label: t('today') },
    { key: 'week', label: t('thisWeek') },
    { key: 'month', label: t('thisMonth') }
  ];

  return (
    <div className="p-4 space-y-5">
      <h2 className="text-xl font-bold text-primary-800">{t('reports')}</h2>

      <div className="flex gap-2">
        {periods.map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold ${
              period === p.key ? 'bg-primary-700 text-white' : 'bg-cream-200 text-primary-800'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-center text-gray-500 py-8">{t('loading')}</p>
      ) : (
        <div className="space-y-3">
          <div className="stat-card">
            <span className="text-sm text-gray-500">{t('totalSales')}</span>
            <span className="text-2xl font-bold text-primary-700 mt-1">{formatNpr(summary.totalSales)}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="card">
              <span className="text-xs text-gray-500">{t('cashSales')}</span>
              <p className="text-lg font-semibold text-emerald-700 mt-0.5">{formatNpr(summary.cashSales)}</p>
            </div>
            <div className="card">
              <span className="text-xs text-gray-500">{t('creditSales')}</span>
              <p className="text-lg font-semibold text-amber-700 mt-0.5">{formatNpr(summary.creditSales)}</p>
            </div>
          </div>
          <div className="card">
            <span className="text-xs text-gray-500">{t('paymentsReceived')}</span>
            <p className="text-lg font-semibold text-blue-700 mt-0.5">{formatNpr(summary.paymentsReceived)}</p>
          </div>
          <div className="card text-center">
            <span className="text-sm text-gray-500">{t('transactionCount')}</span>
            <p className="text-2xl font-bold text-primary-800 mt-1">{summary.transactionCount}</p>
          </div>
        </div>
      )}
    </div>
  );
}
