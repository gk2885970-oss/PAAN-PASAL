import { Link } from 'react-router-dom';
import { useApp } from '../hooks/useApp';

export default function More() {
  const { t } = useApp();

  const links = [
    { to: '/payment', label: t('receivePayment') },
    { to: '/reports', label: t('reports') },
    { to: '/backup', label: t('backup') },
    { to: '/settings', label: t('settings') }
  ];

  return (
    <div className="p-4 space-y-3">
      <h2 className="text-xl font-bold text-primary-800 mb-4">{t('more')}</h2>
      {links.map((l) => (
        <Link
          key={l.to}
          to={l.to}
          className="card flex items-center justify-between active:bg-cream-100"
        >
          <span className="font-medium text-primary-900">{l.label}</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
      ))}
    </div>
  );
}
