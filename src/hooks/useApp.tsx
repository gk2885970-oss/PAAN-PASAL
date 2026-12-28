
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react';
import type { ReactNode } from 'react';

import type { AppSettings, Customer, Transaction } from '../types';

import {
  getSettings,
  saveSettings,
  getAllCustomers,
  getAllTransactions,
  getTodaySummary
} from '../database/db';

import {
  syncCloudSafely,
  cloudSaveSettings
} from '../database/cloud';

import { isSupabaseConfigured } from '../lib/supabase';
import type { Language } from '../localization';
import { t as translate } from '../localization';

interface AppContextValue {
  settings: AppSettings;
  setLanguage: (lang: Language) => Promise<void>;
  updateSettings: (s: Partial<AppSettings>) => Promise<void>;
  customers: Customer[];
  transactions: Transaction[];
  refresh: () => Promise<void>;
  syncCloud: () => Promise<{ ok: boolean; error?: string }>;
  todaySummary: {
    totalSales: number;
    cashReceived: number;
    totalUdhaar: number;
    creditSales: number;
    paymentsReceived: number;
    transactionCount: number;
  };
  online: boolean;
  cloudEnabled: boolean;
  t: (key: Parameters<typeof translate>[1]) => string;
  loading: boolean;
  syncing: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>({
    language: 'en',
    shopName: 'PAAN PASAL',
    currency: 'NPR'
  });

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [todaySummary, setTodaySummary] = useState({
    totalSales: 0,
    cashReceived: 0,
    totalUdhaar: 0,
    creditSales: 0,
    paymentsReceived: 0,
    transactionCount: 0
  });

  const [online, setOnline] = useState(navigator.onLine);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const cloudEnabled = isSupabaseConfigured;

  // Refresh data from local IndexedDB
  const refresh = useCallback(async () => {
    try {
      const [s, c, tx, sum] = await Promise.all([
        getSettings(),
        getAllCustomers(),
        getAllTransactions(),
        getTodaySummary()
      ]);

      setSettings(s);
      setCustomers(c);
      setTransactions(tx);
      setTodaySummary(sum);
    } catch (e) {
      console.error('Refresh failed:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Safe manual cloud sync
  const syncCloud = useCallback(async () => {
    if (!cloudEnabled || !navigator.onLine) {
      return {
        ok: false,
        error: 'Offline or cloud not configured'
      };
    }

    setSyncing(true);

    try {
      await syncCloudSafely();
      await refresh();

      return { ok: true };
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Sync failed';

      console.error('Cloud sync failed:', msg);

      return {
        ok: false,
        error: msg
      };
    } finally {
      setSyncing(false);
    }
  }, [cloudEnabled, refresh]);

  // Initial app load
  useEffect(() => {
    let cancelled = false;

    const initialize = async () => {
      try {
        if (cloudEnabled && navigator.onLine) {
          setSyncing(true);

          try {
            await syncCloudSafely();
          } catch (e) {
            console.warn(
              'Cloud sync failed. Keeping local data:',
              e
            );
          } finally {
            if (!cancelled) {
              setSyncing(false);
            }
          }
        }

        if (!cancelled) {
          await refresh();
        }
      } catch (e) {
        console.error('App initialization failed:', e);

        if (!cancelled) {
          await refresh();
        }
      }
    };

    initialize();

    return () => {
      cancelled = true;
    };
  }, [cloudEnabled, refresh]);

  // Detect internet connection changes
  useEffect(() => {
    const onOnline = () => {
      setOnline(true);

      if (cloudEnabled) {
        setSyncing(true);

        syncCloudSafely()
          .then(() => refresh())
          .catch((e) => {
            console.warn('Auto sync failed:', e);
          })
          .finally(() => {
            setSyncing(false);
          });
      }
    };

    const onOffline = () => {
      setOnline(false);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [cloudEnabled, refresh]);

  // Change app language
  const setLanguage = async (lang: Language) => {
    const next = {
      ...settings,
      language: lang
    };

    await saveSettings(next);
    setSettings(next);

    if (cloudEnabled && navigator.onLine) {
      cloudSaveSettings(next).catch((e) => {
        console.warn('Cloud settings save failed:', e);
      });
    }
  };

  // Update shop settings
  const updateSettings = async (partial: Partial<AppSettings>) => {
    const next = {
      ...settings,
      ...partial
    };

    await saveSettings(next);
    setSettings(next);

    if (cloudEnabled && navigator.onLine) {
      cloudSaveSettings(next).catch((e) => {
        console.warn('Cloud settings save failed:', e);
      });
    }
  };

  // Translation helper
  const t = useCallback(
    (key: Parameters<typeof translate>[1]) =>
      translate(settings.language, key),
    [settings.language]
  );

  return (
    <AppContext.Provider
      value={{
        settings,
        setLanguage,
        updateSettings,
        customers,
        transactions,
        refresh,
        syncCloud,
        todaySummary,
        online,
        cloudEnabled,
        t,
        loading,
        syncing
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);

  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }

  return ctx;
}

