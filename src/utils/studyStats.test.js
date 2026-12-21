import { describe, expect, it } from 'vitest';
import { calculateStudyStreak, formatStudyTime, getLocalDayKey } from './studyStats';

describe('study statistics', () => {
  it('formats a local calendar day without UTC shifting', () => {
    expect(getLocalDayKey(new Date(2026, 11, 22, 23, 30))).toBe('2026-12-22');
  });

  it('formats accumulated learning time', () => {
    expect(formatStudyTime(45)).toBe('0 мин');
    expect(formatStudyTime(125)).toBe('2 мин');
    expect(formatStudyTime(3665)).toBe('1 ч 1 мин');
  });

  it('counts consecutive days with at least one minute of learning', () => {
    const now = new Date(2026, 11, 22, 12);
    expect(calculateStudyStreak({
      '2026-12-20': 60,
      '2026-12-21': 300,
      '2026-12-22': 75,
    }, now)).toBe(3);
  });

  it('keeps yesterday streak when today has not reached one minute', () => {
    const now = new Date(2026, 11, 22, 12);
    expect(calculateStudyStreak({
      '2026-12-20': 80,
      '2026-12-21': 100,
      '2026-12-22': 45,
    }, now)).toBe(2);
  });

  it('resets the streak after an inactive day', () => {
    const now = new Date(2026, 11, 22, 12);
    expect(calculateStudyStreak({
      '2026-12-19': 100,
      '2026-12-21': 100,
      '2026-12-22': 100,
    }, now)).toBe(2);
  });
});
