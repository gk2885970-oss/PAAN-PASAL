import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import { recordSale } from '../database/db';
import AmountInput from '../components/AmountInput';
import Toast from '../components/Toast';
import type { PaymentMethod } from '../types';

const METHODS: PaymentMethod[] = ['cash', 'esewa', 'khalti', 'bank', 'other'];

export default function NewSale() {
  const { t, refresh } = useApp();
  const navigate = useNavigate();
  const [amountStr, setAmountStr] = useState('');
  const [paisa, setPaisa] = useState(0);
  const [valid, setValid] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const handleSave = async () => {
    if (!valid || paisa <= 0) return;
    setSaving(true);
    try {
      await recordSale({
        amountPaisa: paisa,
        paymentMethod: method,
        description: description || undefined
      });
      await refresh();
      setToast(t('saleSaved'));
      setAmountStr('');
      setDescription('');
      setMethod('cash');
      setTimeout(() => navigate('/'), 1200);
    } catch (e) {
      setToast(t('error'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 space-y-5">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <h2 className="text-xl font-bold text-primary-800">{t('newSale')}</h2>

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

      <div>
        <label className="block text-sm font-medium text-primary-800 mb-2">{t('paymentMethod')}</label>
        <div className="grid grid-cols-3 gap-2">
          {METHODS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMethod(m)}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                method === m
                  ? 'bg-primary-700 text-white border-primary-700'
                  : 'bg-white text-primary-800 border-cream-300'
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
          type="text"
          className="input-field"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t('description')}
        />
      </div>

      <button
        className="btn-primary"
        onClick={handleSave}
        disabled={!valid || saving}
      >
        {saving ? t('loading') : t('saveSale')}
      </button>
    </div>
  );
}
