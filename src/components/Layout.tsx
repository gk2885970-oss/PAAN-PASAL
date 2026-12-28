import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../hooks/useApp';

const navItems = [
  { path: '/', labelKey: 'home' as const, icon: HomeIcon },
  { path: '/sale', labelKey: 'newSale' as const, icon: SaleIcon },
  { path: '/khata', labelKey: 'khata' as const, icon: KhataIcon },
  { path: '/history', labelKey: 'history' as const, icon: HistoryIcon },
  { path: '/more', labelKey: 'more' as const, icon: MoreIcon }
];

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? 'currentColor' : '#6b7280'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function SaleIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? 'currentColor' : '#6b7280'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function KhataIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? 'currentColor' : '#6b7280'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function HistoryIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? 'currentColor' : '#6b7280'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function MoreIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? 'currentColor' : '#6b7280'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );
}

export default function Layout() {
  const { t, online, settings, syncing, cloudEnabled } = useApp();
  const location = useLocation();

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto bg-cream-100">
      {/* Header */}
      <header
        className="bg-primary-700 text-white px-4 pt-3 pb-3 flex items-center justify-between shrink-0"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <div>
          <h1 className="text-lg font-bold tracking-wide">{settings.shopName || t('appName')}</h1>
        </div>
        <div className="flex items-center gap-2">
          {syncing && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500 text-white">Sync…</span>
          )}
          {cloudEnabled && online && !syncing && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary-500 text-white">Cloud</span>
          )}
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${online ? 'bg-primary-500 text-white' : 'bg-amber-500 text-white'}`}
          >
            {online ? t('online') : t('offline')}
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto hide-scrollbar pb-20">
        <Outlet />
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white border-t border-cream-300 bottom-nav z-50">
        <div className="flex justify-around items-center py-1">
          {navItems.map((item) => {
            const active = item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center py-1.5 px-2 min-w-[64px] ${active ? 'text-primary-700' : 'text-gray-500'}`}
              >
                <Icon active={active} />
                <span className={`text-[10px] mt-0.5 font-medium ${active ? 'text-primary-700' : 'text-gray-500'}`}>
                  {t(item.labelKey)}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
