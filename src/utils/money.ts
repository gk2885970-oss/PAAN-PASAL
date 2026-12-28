/**
 * Decimal-safe monetary helpers.
 * All internal amounts are stored as integer paisa (1 NPR = 100 paisa).
 * Display uses NPR with 2 decimal places.
 */

/** Convert NPR (float or string) to integer paisa */
export function toPaisa(npr: number | string): number {
  const n = typeof npr === 'string' ? parseFloat(npr) : npr;
  if (isNaN(n) || !isFinite(n)) return 0;
  // Round to nearest paisa to avoid floating-point drift
  return Math.round(n * 100);
}

/** Convert integer paisa to NPR number */
export function toNpr(paisa: number): number {
  return paisa / 100;
}

/** Format paisa as NPR string, e.g. "1,250.50" */
export function formatNpr(paisa: number, showSymbol = true): string {
  const npr = toNpr(paisa);
  const formatted = npr.toLocaleString('en-NP', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return showSymbol ? `Rs. ${formatted}` : formatted;
}

/** Format NPR number for display */
export function formatNprValue(npr: number, showSymbol = true): string {
  return formatNpr(toPaisa(npr), showSymbol);
}

/** Safe addition of paisa amounts */
export function addPaisa(...amounts: number[]): number {
  return amounts.reduce((sum, a) => sum + (a || 0), 0);
}

/** Safe subtraction */
export function subPaisa(a: number, b: number): number {
  return (a || 0) - (b || 0);
}

/** Validate that a user-entered amount string is a valid positive monetary value */
export function parseAmountInput(input: string): { valid: boolean; paisa: number; error?: string } {
  const cleaned = input.trim().replace(/,/g, '');
  if (!cleaned) {
    return { valid: false, paisa: 0, error: 'Amount is required' };
  }
  const n = parseFloat(cleaned);
  if (isNaN(n) || !isFinite(n)) {
    return { valid: false, paisa: 0, error: 'Invalid amount' };
  }
  if (n < 0) {
    return { valid: false, paisa: 0, error: 'Amount cannot be negative' };
  }
  if (n > 10_000_000) {
    return { valid: false, paisa: 0, error: 'Amount too large' };
  }
  // Allow at most 2 decimal places
  const parts = cleaned.split('.');
  if (parts[1] && parts[1].length > 2) {
    return { valid: false, paisa: 0, error: 'Max 2 decimal places' };
  }
  return { valid: true, paisa: toPaisa(n) };
}
