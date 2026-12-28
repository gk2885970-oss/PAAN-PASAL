import { useRef, useState } from 'react';
import { useApp } from '../hooks/useApp';
import { exportBackup, importBackup, exportCsv } from '../database/db';
import Toast from '../components/Toast';
import type { BackupData } from '../types';

export default function Backup() {
  const { t, refresh } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const downloadJson = async () => {
    const data = await exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paan-pasal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToast(t('backupSuccess'));
    setToastType('success');
  };

  const downloadCsv = async () => {
    const csv = await exportCsv();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paan-pasal-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast(t('backupSuccess'));
    setToastType('success');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!window.confirm(t('restoreWarning'))) {
      e.target.value = '';
      return;
    }
    try {
      const text = await file.text();
      const data = JSON.parse(text) as BackupData;
      await importBackup(data, 'replace');
      await refresh();
      setToast(t('restoreSuccess'));
      setToastType('success');
    } catch {
      setToast(t('restoreFailed'));
      setToastType('error');
    }
    e.target.value = '';
  };

  return (
    <div className="p-4 space-y-5">
      {toast && <Toast message={toast} type={toastType} onClose={() => setToast(null)} />}

      <h2 className="text-xl font-bold text-primary-800">{t('backup')}</h2>

      <div className="space-y-3">
        <button className="btn-primary" onClick={downloadJson}>
          {t('exportJson')}
        </button>
        <button className="btn-secondary" onClick={downloadCsv}>
          {t('exportCsv')}
        </button>
        <button className="btn-secondary" onClick={() => fileRef.current?.click()}>
          {t('importJson')}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleImport}
        />
      </div>

      <p className="text-xs text-gray-500 leading-relaxed">
        JSON backup includes customers, transactions and settings. CSV exports transaction history only.
        All data is stored locally on your device.
      </p>
    </div>
  );
}
