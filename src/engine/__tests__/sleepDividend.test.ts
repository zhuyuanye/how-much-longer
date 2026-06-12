import { sleepDividend } from '../sleepDividend';
import { localDate } from './helpers';

describe('sleepDividend', () => {
  it('latestStart 在 now 之后 -> 返回正分钟数（向下取整）', () => {
    const latestStart = localDate(2026, 5, 12, 8, 10);
    const now = localDate(2026, 5, 12, 7, 40);
    now.setSeconds(45);

    expect(sleepDividend(latestStart, now)).toBe(29);
  });

  it('now 已过 latestStart -> clamp 到 0（负红利态）', () => {
    expect(sleepDividend(localDate(2026, 5, 12, 8, 0), localDate(2026, 5, 12, 8, 1))).toBe(
      0,
    );
  });

  it('now 恰等于 latestStart -> 0', () => {
    const same = localDate(2026, 5, 12, 8, 0);

    expect(sleepDividend(same, same)).toBe(0);
  });
});
