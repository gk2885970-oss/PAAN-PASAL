import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import { recordPayment } from '../database/db';
import { formatNpr } from '../utils/money';
import AmountInput from '../components/AmountInput';
import Toast from '../components/Toast';
import type { PaymentMethod } from '../types';

const METHODS: PaymentMethod[] = ['cash', 'esewa', 'khalti', 'bank', 'other'];

export default function ReceivePayment() {
  const { t, customers, refresh } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [customerId, setCustomerId] = useState(params.get('customer') || '');
  const [amountStr, setAmountStr] = useState('');
  const [paisa, setPaisa] = useState(0);
  const [valid, setValid] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [desc, setDesc] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const selected = customers.find((c) => c.id === customerId);

  useEffect(() => {
    const q = params.get('customer');
    if (q) setCustomerId(q);
  }, [params]);

  const handleSave = async () => {
    if (!valid || !customerId || paisa <= 0) return;
    setSaving(true);
    try {
      await recordPayment({
        amountPaisa: paisa,
        customerId,
        paymentMethod: method,
        description: desc || undefined
      });
      await refresh();
      setToast(t('paymentSaved'));
      setTimeout(() => navigate('/khata'), 1200);
    } catch {
      setToast(t('error'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 space-y-5">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <h2 className="text-xl font-bold text-primary-800">{t('receivePayment')}</h2>

      <div>
        <label className="block text-sm font-medium text-primary-800 mb-1.5">{t('selectCustomer')}</label>
        <select
          className="input-field"
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
        >
          <option value="">— {t('selectCustomer')} —</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({formatNpr(c.balance)})
            </option>
          ))}
        </select>
      </div>

      {selected && (
        <div className="card bg-amber-50 border border-amber-200">
          <span className="text-sm text-gray-600">{t('outstanding')}</span>
          <p className="text-xl font-bold text-amber-800">{formatNpr(selected.balance)}</p>
        </div>
      )}

      <AmountInput
        value={amountStr}
        onChange={(v, p, val) => {
          setAmountStr(v);
          setPaisa(p);
          setValid(val);
        }}
        label={t('paymentAmount')}
      />

      <div>
        <label className="block text-sm font-medium text-primary-800 mb-2">{t('paymentMethod')}</label>
        <div className="grid grid-cols-3 gap-2">
          {METHODS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMethod(m)}
              className={`py-2.5 rounded-xl text-sm font-medium border ${
                method === m ? 'bg-primary-700 text-white border-primary-700' : 'bg-white text-primary-800 border-cream-300'
              }`}
            >
              {t(m)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-primary-800 mb-1.5">{t('description')}</label>
        <input
          className="input-field"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder={t('description')}
        />
      </div>

      <button
        className="btn-primary"
        onClick={handleSave}
        disabled={!valid || !customerId || saving}
      >
        {saving ? t('loading') : t('recordPayment')}
      </button>
    </div>
  );
}
