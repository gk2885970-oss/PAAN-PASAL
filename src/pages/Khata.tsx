import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import { addCustomer, recordCredit } from '../database/db';
import { formatNpr } from '../utils/money';
import AmountInput from '../components/AmountInput';
import Toast from '../components/Toast';

export default function Khata() {
  const { t, customers, refresh } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [showCredit, setShowCredit] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [paisa, setPaisa] = useState(0);
  const [valid, setValid] = useState(false);
  const [desc, setDesc] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const handleAddCustomer = async () => {
    if (!name.trim()) return;
    try {
      await addCustomer({ name: name.trim(), phone: phone.trim() || undefined });
      await refresh();
      setName('');
      setPhone('');
      setShowAdd(false);
      setToast(t('addCustomer') + ' ✓');
      setToastType('success');
    } catch {
      setToast(t('error'));
      setToastType('error');
    }
  };

  const handleCredit = async () => {
    if (!showCredit || !valid || paisa <= 0) return;
    try {
      await recordCredit({
        amountPaisa: paisa,
        customerId: showCredit,
        description: desc || undefined
      });
      await refresh();
      setShowCredit(null);
      setAmountStr('');
      setDesc('');
      setToast(t('creditSaved'));
      setToastType('success');
    } catch {
      setToast(t('error'));
      setToastType('error');
    }
  };

  return (
    <div className="p-4 space-y-4">
      {toast && <Toast message={toast} type={toastType} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-primary-800">{t('khata')}</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-primary-700 text-white text-sm font-semibold px-4 py-2 rounded-xl"
        >
          + {t('addCustomer')}
        </button>
      </div>

      {/* Add customer modal */}
      {showAdd && (
        <div className="card space-y-3 border border-primary-200">
          <h3 className="font-semibold text-primary-800">{t('addCustomer')}</h3>
          <input
            className="input-field"
            placeholder={t('customerName')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <input
            className="input-field"
            placeholder={t('phone')}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
          />
          <div className="flex gap-2">
            <button className="btn-secondary flex-1" onClick={() => setShowAdd(false)}>{t('cancel')}</button>
            <button className="btn-primary flex-1" onClick={handleAddCustomer} disabled={!name.trim()}>{t('save')}</button>
          </div>
        </div>
      )}

      {/* Credit form */}
      {showCredit && (
        <div className="card space-y-3 border border-amber-300">
          <h3 className="font-semibold text-primary-800">{t('addCredit')}</h3>
          <AmountInput
            value={amountStr}
            onChange={(v, p, val) => {
              setAmountStr(v);
              setPaisa(p);
              setValid(val);
            }}
            label={t('amount')}
            autoFocus
          />
          <input
            className="input-field"
            placeholder={t('description')}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <div className="flex gap-2">
            <button className="btn-secondary flex-1" onClick={() => { setShowCredit(null); setAmountStr(''); }}>{t('cancel')}</button>
            <button className="btn-primary flex-1" onClick={handleCredit} disabled={!valid}>{t('recordCredit')}</button>
          </div>
        </div>
      )}

      {/* Customer list */}
      {customers.length === 0 ? (
        <p className="text-center text-gray-500 py-12">{t('noCustomers')}</p>
      ) : (
        <div className="space-y-2">
          {customers.map((c) => (
            <div key={c.id} className="card flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-primary-900 truncate">{c.name}</p>
                {c.phone && <p className="text-xs text-gray-500">{c.phone}</p>}
                <p className={`text-sm font-medium mt-0.5 ${c.balance > 0 ? 'text-amber-700' : c.balance < 0 ? 'text-emerald-700' : 'text-gray-500'}`}>
                  {c.balance > 0 ? t('owes') + ': ' : c.balance < 0 ? 'Credit: ' : ''}
                  {formatNpr(Math.abs(c.balance))}
                </p>
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                <button
                  onClick={() => setShowCredit(c.id)}
                  className="text-xs bg-amber-100 text-amber-800 font-medium px-3 py-1.5 rounded-lg"
                >
                  {t('addCredit')}
                </button>
                <Link
                  to={`/payment?customer=${c.id}`}
                  className="text-xs bg-primary-100 text-primary-800 font-medium px-3 py-1.5 rounded-lg text-center"
                >
                  {t('receivePayment')}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
