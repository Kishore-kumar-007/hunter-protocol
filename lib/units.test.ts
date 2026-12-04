import { displayToKg, formatLoad, kgToDisplay } from '@/lib/units';

describe('units', () => {
  it('converts kg to lb to one decimal', () => {
    expect(kgToDisplay(100, 'lb')).toBe(220.5);
  });
  it('converts lb back to kg to two decimals', () => {
    // 220.5 lb / 2.2046226218 = 100.0171…, stored to two decimals.
    expect(displayToKg(220.5, 'lb')).toBe(100.02);
  });
  it('round-trips within 0.1 kg', () => {
    const kg = 72.5;
    expect(Math.abs(displayToKg(kgToDisplay(kg, 'lb'), 'lb') - kg)).toBeLessThan(0.1);
  });
  it('formats a load with its unit', () => {
    expect(formatLoad(60, 'kg')).toBe('60 kg');
    expect(formatLoad(60, 'lb')).toBe('132.3 lb');
  });
  it('leaves kg unchanged', () => {
    expect(kgToDisplay(60, 'kg')).toBe(60);
    expect(displayToKg(60, 'kg')).toBe(60);
  });
});
