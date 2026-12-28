import { Link } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import { formatNpr } from '../utils/money';

export default function Dashboard() {
  const { t, todaySummary, loading } = useApp();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">{t('loading')}</p>
      </div>
    );
  }

  const stats = [
    { label: t('todaysSales'), value: formatNpr(todaySummary.totalSales), color: 'text-primary-700' },
    { label: t('cashReceived'), value: formatNpr(todaySummary.cashReceived), color: 'text-emerald-700' },
    { label: t('totalUdhaar'), value: formatNpr(todaySummary.totalUdhaar), color: 'text-amber-700' }
  ];

  return (
    <div className="p-4 space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-1 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <span className="text-sm text-gray-500 font-medium">{s.label}</span>
            <span className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <span className="text-xs text-gray-500">{t('creditSales')}</span>
          <p className="text-lg font-semibold text-primary-800 mt-0.5">{formatNpr(todaySummary.creditSales)}</p>
        </div>
        <div className="card">
          <span className="text-xs text-gray-500">{t('paymentsToday')}</span>
          <p className="text-lg font-semibold text-primary-800 mt-0.5">{formatNpr(todaySummary.paymentsReceived)}</p>
        </div>
      </div>

      <p className="text-sm text-gray-500 text-center">
        {todaySummary.transactionCount} {t('transactionsToday').toLowerCase()}
      </p>

      {/* Quick actions */}
      <div>
        <h2 className="text-sm font-semibold text-primary-800 mb-3 uppercase tracking-wide">{t('quickActions')}</h2>
        <div className="grid grid-cols-2 gap-3">
          <Link to="/sale" className="btn-primary text-center">
            {t('newSale')}
          </Link>
          <Link to="/payment" className="btn-secondary text-center">
            {t('receivePayment')}
          </Link>
          <Link to="/khata" className="btn-secondary text-center">
            {t('khata')}
          </Link>
          <Link to="/reports" className="btn-secondary text-center">
            {t('reports')}
          </Link>
        </div>
      </div>
    </div>
  );
}
