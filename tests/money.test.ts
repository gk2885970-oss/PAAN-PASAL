import { describe, it, expect } from 'vitest';
import { toPaisa, toNpr, formatNpr, addPaisa, subPaisa, parseAmountInput } from '../src/utils/money';

describe('money utilities', () => {
  it('converts NPR to paisa correctly', () => {
    expect(toPaisa(10)).toBe(1000);
    expect(toPaisa(10.5)).toBe(1050);
    expect(toPaisa(0.01)).toBe(1);
    expect(toPaisa('125.50')).toBe(12550);
    expect(toPaisa(0)).toBe(0);
  });

  it('handles floating point safely', () => {
    // Classic 0.1 + 0.2 problem
    expect(toPaisa(0.1 + 0.2)).toBe(30);
    expect(toPaisa(1.005)).toBe(101); // rounds to nearest
  });

  it('converts paisa to NPR', () => {
    expect(toNpr(1000)).toBe(10);
    expect(toNpr(1050)).toBe(10.5);
    expect(toNpr(1)).toBe(0.01);
  });

  it('formats NPR display', () => {
    expect(formatNpr(125050)).toContain('1,250.50');
    expect(formatNpr(100, false)).toBe('1.00');
  });

  it('adds and subtracts paisa safely', () => {
    expect(addPaisa(100, 200, 50)).toBe(350);
    expect(subPaisa(500, 150)).toBe(350);
    expect(subPaisa(100, 200)).toBe(-100);
  });

  it('parses amount input', () => {
    expect(parseAmountInput('100').valid).toBe(true);
    expect(parseAmountInput('100').paisa).toBe(10000);
    expect(parseAmountInput('10.50').paisa).toBe(1050);
    expect(parseAmountInput('').valid).toBe(false);
    expect(parseAmountInput('-5').valid).toBe(false);
    expect(parseAmountInput('10.999').valid).toBe(false);
    expect(parseAmountInput('abc').valid).toBe(false);
  });

  it('maintains balance accuracy across operations', () => {
    // Simulate: credit 100.50, payment 50.25 → balance 50.25
    let balance = 0;
    balance = addPaisa(balance, toPaisa(100.5));
    balance = subPaisa(balance, toPaisa(50.25));
    expect(balance).toBe(toPaisa(50.25));
    expect(toNpr(balance)).toBe(50.25);
  });
});
