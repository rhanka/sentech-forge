import { describe, expect, it } from 'vitest';
// The weekly scripts are plain .mjs modules without type declarations;
// vitest transpiles the imports without type-checking them.
// @ts-expect-error -- untyped .mjs script module
import { countTestCases, getIsoWeek, isoWeekKey } from '../../scripts/generate-weekly-dev-metrics.mjs';
// @ts-expect-error -- untyped .mjs script module
import {
  formatPython2f,
  formatThousands,
  linearRegression,
  movingAverage,
  niceAxisMax,
} from '../../scripts/generate-weekly-sloc-chart.mjs';

describe('ISO week (Python date.isocalendar equivalent)', () => {
  it('maps 2024-12-30 to 2025-W01 (week-year ahead of calendar year)', () => {
    expect(isoWeekKey('2024-12-30')).toBe('2025-W01');
  });

  it('maps 2021-01-03 to 2020-W53 (week-year behind calendar year)', () => {
    expect(isoWeekKey('2021-01-03')).toBe('2020-W53');
  });

  it('maps 2026-02-20 to 2026-W08', () => {
    expect(isoWeekKey('2026-02-20')).toBe('2026-W08');
  });

  it('handles the other year-boundary shapes', () => {
    expect(isoWeekKey('2019-12-29')).toBe('2019-W52');
    expect(isoWeekKey('2019-12-30')).toBe('2020-W01');
    expect(isoWeekKey('2023-01-01')).toBe('2022-W52');
    expect(isoWeekKey('2025-01-01')).toBe('2025-W01');
  });

  it('exposes isoYear and week numerically', () => {
    expect(getIsoWeek(2025, 1, 1)).toEqual({ isoYear: 2025, week: 1 });
    expect(getIsoWeek(2024, 12, 30)).toEqual({ isoYear: 2025, week: 1 });
  });
});

describe('test-case regex counts', () => {
  it('counts it(, test(, test.skip(, it.each( and foo.it(', () => {
    expect(countTestCases("it('a', () => {})")).toBe(1);
    expect(countTestCases("test('b', () => {})")).toBe(1);
    expect(countTestCases("test.skip('c', () => {})")).toBe(1);
    expect(countTestCases("it.each([[1]])('d', () => {})")).toBe(1);
    expect(countTestCases("foo.it('e', () => {})")).toBe(1);
  });

  it('does not count fit( or mytest( (identifier character before it/test)', () => {
    expect(countTestCases("fit('f', () => {})")).toBe(0);
    expect(countTestCases("mytest('g', () => {})")).toBe(0);
  });

  it('counts several cases across lines and skips the non-cases', () => {
    const content = [
      "it('a', () => {})",
      "test('b', () => {})",
      "test.skip('c', () => {})",
      "it.each([[1]])('d', () => {})",
      "foo.it('e', () => {})",
      "fit('f', () => {})",
      "mytest('g', () => {})",
      "  test.only('h', () => {})",
      "x.test ('i', () => {})",
    ].join('\n');
    expect(countTestCases(content)).toBe(7);
  });

  it('counts other chained modifiers and space before the parenthesis', () => {
    expect(countTestCases("test.concurrent('j', () => {})")).toBe(1);
    expect(countTestCases("it.todo('k')")).toBe(1);
    expect(countTestCases("test ('x', () => {})")).toBe(1);
  });
});

describe('moving average', () => {
  it('computes the trailing average with a shrinking head window', () => {
    expect(movingAverage([10, 20, 30, 40, 50], 4)).toEqual([10, 15, 20, 25, 35]);
  });

  it('handles a single value and a window of 1', () => {
    expect(movingAverage([100], 4)).toEqual([100]);
    expect(movingAverage([3, 7], 1)).toEqual([3, 7]);
  });
});

describe('linear regression', () => {
  it('fits an exact line', () => {
    expect(linearRegression([0, 10, 20, 30])).toEqual([10, 0]);
    expect(linearRegression([1, 2, 3])).toEqual([1, 1]);
  });

  it('returns a flat line through the single value when denominator is 0', () => {
    expect(linearRegression([5])).toEqual([0, 5]);
  });

  it('matches a hand-computed slope and intercept', () => {
    const [slope, intercept] = linearRegression([2, 4, 5, 8]);
    expect(slope).toBeCloseTo(1.9);
    expect(intercept).toBeCloseTo(1.9);
  });
});

describe('nice axis max', () => {
  it('returns the default axis for a non-positive max', () => {
    expect(niceAxisMax(0)).toEqual([1000, 6000]);
  });

  it('picks step 2 for the committed chart range', () => {
    expect(niceAxisMax(120000)).toEqual([20000, 120000]);
    expect(niceAxisMax(94303 * 1.08)).toEqual([20000, 120000]);
  });

  it('picks steps 1, 2.5 and 10 in their normalized bands', () => {
    expect(niceAxisMax(6000)).toEqual([1000, 6000]);
    expect(niceAxisMax(6500)).toEqual([2000, 12000]);
    expect(niceAxisMax(13000)).toEqual([2500, 15000]);
    expect(niceAxisMax(35000)).toEqual([10000, 60000]);
  });
});

describe('Python-compatible .2f formatting', () => {
  it('rounds exact binary ties half-to-even (where toFixed rounds up)', () => {
    expect(formatPython2f(0.125)).toBe('0.12');
    expect(formatPython2f(0.375)).toBe('0.38');
    expect(formatPython2f(0.625)).toBe('0.62');
    expect(formatPython2f(0.875)).toBe('0.88');
    expect(formatPython2f(1.125)).toBe('1.12');
  });

  it('matches Python on values stored just below the decimal tie', () => {
    expect(formatPython2f(2.675)).toBe('2.67');
    expect(formatPython2f(1.005)).toBe('1.00');
  });

  it('keeps Python sign behaviour for negatives and zeroes', () => {
    expect(formatPython2f(-0.125)).toBe('-0.12');
    expect(formatPython2f(0)).toBe('0.00');
    expect(formatPython2f(-0)).toBe('-0.00');
  });

  it('formats ordinary values with two decimals', () => {
    expect(formatPython2f(2.5)).toBe('2.50');
    expect(formatPython2f(586.8)).toBe('586.80');
    expect(formatPython2f(1234.567)).toBe('1234.57');
    expect(formatPython2f(0.005)).toBe('0.01');
  });
});

describe('thousands formatting (Python f"{tick:,}")', () => {
  it('groups digits by three with commas', () => {
    expect(formatThousands(0)).toBe('0');
    expect(formatThousands(999)).toBe('999');
    expect(formatThousands(1000)).toBe('1,000');
    expect(formatThousands(20000)).toBe('20,000');
    expect(formatThousands(120000)).toBe('120,000');
    expect(formatThousands(1000000)).toBe('1,000,000');
  });

  it('keeps a leading minus on negatives', () => {
    expect(formatThousands(-1234567)).toBe('-1,234,567');
  });
});
