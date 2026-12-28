import { useState } from 'react';
import { useApp } from '../hooks/useApp';
import { useAuth } from '../hooks/useAuth';
import Toast from '../components/Toast';
import type { Language } from '../localization';

export default function Settings() {
  const { t, settings, setLanguage, updateSettings, syncCloud, cloudEnabled, syncing } = useApp();
  const { user, signOut, configured } = useAuth();
  const [shopName, setShopName] = useState(settings.shopName);
  const [toast, setToast] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const handleSave = async () => {
    await updateSettings({ shopName: shopName.trim() || 'PAAN PASAL' });
    setToast(t('settingsSaved'));
    setToastType('success');
  };

  const handleLang = async (lang: Language) => {
    await setLanguage(lang);
  };

  const handleSync = async () => {
    const res = await syncCloud();
    if (res.ok) {
      setToast('Cloud se sync ho gaya');
      setToastType('success');
    } else {
      setToast(res.error || 'Sync fail');
      setToastType('error');
    }
  };

  const handleLogout = async () => {
    if (!window.confirm('Logout? Data cloud pe safe rahega.')) return;
    await signOut();
  };

  return (
    <div className="p-4 space-y-5">
      {toast && <Toast message={toast} type={toastType} onClose={() => setToast(null)} />}

      <h2 className="text-xl font-bold text-primary-800">{t('settings')}</h2>

      {configured && user && (
        <div className="card space-y-2">
          <p className="text-xs text-gray-500">Logged in</p>
          <p className="text-sm font-medium text-primary-900 break-all">{user.email}</p>
          {cloudEnabled && (
            <button
              className="btn-secondary mt-2"
              onClick={handleSync}
              disabled={syncing}
            >
              {syncing ? 'Syncing…' : 'Sync from cloud'}
            </button>
          )}
          <button className="btn-danger mt-2" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-primary-800 mb-1.5">{t('shopName')}</label>
        <input
          className="input-field"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-primary-800 mb-2">{t('language')}</label>
        <div className="flex gap-2">
          <button
            onClick={() => handleLang('en')}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
              settings.language === 'en' ? 'bg-primary-700 text-white' : 'bg-cream-200 text-primary-800'
            }`}
          >
            {t('english')}
          </button>
          <button
            onClick={() => handleLang('ne')}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
              settings.language === 'ne' ? 'bg-primary-700 text-white' : 'bg-cream-200 text-primary-800'
            }`}
          >
            {t('nepali')}
          </button>
        </div>
      </div>

      <button className="btn-primary" onClick={handleSave}>
        {t('save')}
      </button>

      <p className="text-center text-xs text-gray-400 pt-4">PAAN PASAL v1.1.0 · Cloud + Login</p>
    </div>
  );
}
