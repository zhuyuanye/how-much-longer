import {
  addLocalMinutes,
  clockToMinutes,
  diffMinutes,
  formatClock,
  parseClock,
} from '../time';
import { expectLocalClock, localDate } from './helpers';

describe('time helpers', () => {
  it('parseClock builds a local Date on the service date', () => {
    const serviceDate = localDate(2026, 10, 3, 22, 15);

    const parsed = parseClock('09:05', serviceDate);

    expectLocalClock(parsed, 2026, 10, 3, 9, 5);
  });

  it('clockToMinutes converts HH:MM into minutes since local midnight', () => {
    expect(clockToMinutes('00:00')).toBe(0);
    expect(clockToMinutes('07:23')).toBe(443);
    expect(clockToMinutes('23:59')).toBe(1439);
  });

  it('rejects malformed or out-of-range clock values', () => {
    expect(() => clockToMinutes('7')).toThrow('Invalid clock');
    expect(() => clockToMinutes('24:00')).toThrow('Invalid clock');
    expect(() => parseClock('08:60', localDate(2026, 5, 12, 0, 0))).toThrow(
      'Invalid clock',
    );
  });

  it('diffMinutes returns floor(a - b) in minutes', () => {
    const a = localDate(2026, 5, 12, 7, 2);
    a.setSeconds(59);
    const b = localDate(2026, 5, 12, 7, 1);

    expect(diffMinutes(a, b)).toBe(1);
    expect(diffMinutes(b, a)).toBe(-2);
  });

  it('formatClock renders H:MM without a leading hour zero', () => {
    expect(formatClock(localDate(2026, 5, 12, 7, 3))).toBe('7:03');
    expect(formatClock(localDate(2026, 5, 12, 12, 30))).toBe('12:30');
  });

  it('addLocalMinutes crosses midnight with local-time field arithmetic', () => {
    const shifted = addLocalMinutes(localDate(2026, 5, 13, 0, 30), -50);

    expectLocalClock(shifted, 2026, 5, 12, 23, 40);
  });
});
