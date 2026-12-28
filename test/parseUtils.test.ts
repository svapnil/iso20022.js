import { exportAmountToString, parseAmountToMinorUnits } from '../src/parseUtils';

// TODO: Continue adding some testing for currencies that have a precision of NOT 2
describe('parseAmountToMinorUnits', () => {
  test('converts USD amount to minor units', () => {
    expect(parseAmountToMinorUnits(10.5, 'USD')).toBe(1050);
    expect(parseAmountToMinorUnits(0.01, 'USD')).toBe(1);
    expect(parseAmountToMinorUnits(100, 'USD')).toBe(10000);
  });

  // Figure out why JPY has a precision of 2, instead of 0
  // Fix the precision by currency with the lib/currencies.ts 
  test('converts JPY amount to minor units', () => {
    expect(parseAmountToMinorUnits(100000, 'JPY')).toBe(100000);
  });

  // Minor units as published in ISO 4217 List One
  test.each([
    ['CLP', 150000, 150000, '150000'],
    ['BYN', 120.55, 12055, '120.55'],
    ['CVE', 1250.5, 125050, '1250.50'],
    ['UYW', 1.2345, 12345, '1.2345'],
  ])('uses the ISO 4217 minor units of %s', (currency, amount, minorUnits, text) => {
    expect(parseAmountToMinorUnits(amount, currency)).toBe(minorUnits);
    expect(exportAmountToString(minorUnits, currency)).toBe(text);
  });

  test('handles string input for amount', () => {
    expect(parseAmountToMinorUnits('10.50' as any, 'USD')).toBe(1050);
  });

  test('uses USD as default currency', () => {
    expect(parseAmountToMinorUnits(10.5)).toBe(1050);
    expect(parseAmountToMinorUnits(0.01)).toBe(1);
  });
});
