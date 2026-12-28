import { parseAmountInput } from '../utils/money';

interface AmountInputProps {
  value: string;
  onChange: (value: string, paisa: number, valid: boolean) => void;
  label: string;
  placeholder?: string;
  autoFocus?: boolean;
}

export default function AmountInput({ value, onChange, label, placeholder = '0.00', autoFocus }: AmountInputProps) {
  const result = value ? parseAmountInput(value) : { valid: false, paisa: 0, error: undefined as string | undefined };

  const handleChange = (raw: string) => {
    const v = raw.replace(/[^0-9.]/g, '');
    const parts = v.split('.');
    const cleaned = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : v;
    if (!cleaned) {
      onChange('', 0, false);
      return;
    }
    const parsed = parseAmountInput(cleaned);
    onChange(cleaned, parsed.paisa, parsed.valid);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-primary-800 mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">Rs.</span>
        <input
          type="text"
          inputMode="decimal"
          className="input-field pl-12 text-xl font-semibold"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
        />
      </div>
      {result.error && <p className="text-red-600 text-xs mt-1">{result.error}</p>}
    </div>
  );
}
